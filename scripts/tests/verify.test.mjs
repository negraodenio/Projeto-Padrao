import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { detectTestCommands, loadVerifyConfig } from '../verify.mjs';

const verifyScript = fileURLToPath(new URL('../verify.mjs', import.meta.url));

function makeTempDir() {
  return mkdtempSync(path.join(os.tmpdir(), 'verify-test-'));
}

function withTempDir(callback) {
  const dir = makeTempDir();
  try {
    return callback(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function runCli(dir, extraArgs = []) {
  return spawnSync(process.execPath, [verifyScript, '--root', dir, ...extraArgs], {
    encoding: 'utf8',
    env: { ...process.env, VERIFY_ALLOW_NO_TESTS: '0' },
    windowsHide: true,
  });
}

test('detecta npm test quando package.json tem script de teste útil', () => {
  withTempDir((dir) => {
    writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ scripts: { test: 'node --test' } }));
    assert.deepEqual(detectTestCommands(dir), [{ name: 'Node (npm test)', command: 'npm test' }]);
  });
});

test('ignora o placeholder padrão do npm init', () => {
  withTempDir((dir) => {
    writeFileSync(
      path.join(dir, 'package.json'),
      JSON.stringify({ scripts: { test: 'echo "Error: no test specified" && exit 1' } }),
    );
    assert.deepEqual(detectTestCommands(dir), []);
  });
});

test('verify.config.json tem precedência sobre a detecção automática', () => {
  withTempDir((dir) => {
    writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ scripts: { test: 'node --test' } }));
    writeFileSync(
      path.join(dir, 'verify.config.json'),
      JSON.stringify({ testCommands: ['node scripts/test-custom.mjs'] }),
    );
    assert.deepEqual(detectTestCommands(dir), [
      { name: 'config: node scripts/test-custom.mjs', command: 'node scripts/test-custom.mjs' },
    ]);
  });
});

test('detecta pytest por configuração e por arquivos de teste', () => {
  withTempDir((dir) => {
    writeFileSync(path.join(dir, 'pyproject.toml'), '[tool.pytest.ini_options]\naddopts = "-q"\n');
    assert.deepEqual(detectTestCommands(dir), [{ name: 'Python (pytest)', command: 'python -m pytest -q' }]);
  });

  withTempDir((dir) => {
    mkdirSync(path.join(dir, 'tests'));
    writeFileSync(path.join(dir, 'tests', 'test_exemplo.py'), 'def test_ok():\n    assert True\n');
    assert.deepEqual(detectTestCommands(dir), [{ name: 'Python (pytest)', command: 'python -m pytest -q' }]);
  });
});

test('detecta Go, Rust e .NET simultaneamente', () => {
  withTempDir((dir) => {
    writeFileSync(path.join(dir, 'go.mod'), 'module exemplo\n');
    writeFileSync(path.join(dir, 'Cargo.toml'), '[package]\nname = "exemplo"\n');
    writeFileSync(path.join(dir, 'Exemplo.csproj'), '<Project />\n');
    assert.deepEqual(detectTestCommands(dir), [
      { name: 'Go', command: 'go test ./...' },
      { name: 'Rust', command: 'cargo test' },
      { name: '.NET', command: 'dotnet test --nologo' },
    ]);
  });
});

test('rejeita verify.config.json inválido', () => {
  withTempDir((dir) => {
    writeFileSync(path.join(dir, 'verify.config.json'), '{ invalido');
    assert.throws(() => loadVerifyConfig(dir), /verify\.config\.json inválido/);
  });
  withTempDir((dir) => {
    writeFileSync(path.join(dir, 'verify.config.json'), JSON.stringify({ testCommands: 'npm test' }));
    assert.throws(() => loadVerifyConfig(dir), /testCommands/);
  });
  withTempDir((dir) => {
    writeFileSync(path.join(dir, 'verify.config.json'), JSON.stringify({ allowNoTests: 'sim' }));
    assert.throws(() => loadVerifyConfig(dir), /allowNoTests/);
  });
  withTempDir((dir) => {
    writeFileSync(path.join(dir, 'verify.config.json'), JSON.stringify({ guardrailCommands: 'npm test' }));
    assert.throws(() => loadVerifyConfig(dir), /guardrailCommands/);
  });
  withTempDir((dir) => {
    writeFileSync(path.join(dir, 'verify.config.json'), JSON.stringify({ guardrailCommands: [''] }));
    assert.throws(() => loadVerifyConfig(dir), /guardrailCommands/);
  });
});

test('CLI passa quando os testes passam', () => {
  withTempDir((dir) => {
    writeFileSync(
      path.join(dir, 'package.json'),
      JSON.stringify({ scripts: { test: 'node -e "process.exit(0)"' } }),
    );
    const result = runCli(dir);
    assert.equal(result.status, 0, result.stdout + result.stderr);
    assert.match(result.stdout, /Testes — Node \(npm test\)/);
    assert.match(result.stdout, /Resumo: .* 0 falha/);
  });
});

test('CLI falha quando um teste falha', () => {
  withTempDir((dir) => {
    writeFileSync(
      path.join(dir, 'package.json'),
      JSON.stringify({ scripts: { test: 'node -e "process.exit(1)"' } }),
    );
    const result = runCli(dir);
    assert.equal(result.status, 1, result.stdout + result.stderr);
    assert.match(result.stdout, /FALHA\] Testes — Node \(npm test\)/);
  });
});

test('CLI ignora guardrails quando guardrailCommands não está configurado', () => {
  withTempDir((dir) => {
    writeFileSync(
      path.join(dir, 'package.json'),
      JSON.stringify({ scripts: { test: 'node -e "process.exit(0)"' } }),
    );
    const result = runCli(dir);
    assert.equal(result.status, 0, result.stdout + result.stderr);
    assert.match(result.stdout, /\[aviso\] Guardrails — Nenhum comando de guardrail configurado/);
  });
});

test('CLI passa quando guardrailCommands passam', () => {
  withTempDir((dir) => {
    writeFileSync(
      path.join(dir, 'package.json'),
      JSON.stringify({ scripts: { test: 'node -e "process.exit(0)"' } }),
    );
    writeFileSync(
      path.join(dir, 'verify.config.json'),
      JSON.stringify({ guardrailCommands: ['node -e "process.exit(0)"'] }),
    );
    const result = runCli(dir);
    assert.equal(result.status, 0, result.stdout + result.stderr);
    assert.match(result.stdout, /\[ok\] Guardrails — config: node -e "process\.exit\(0\)"/);
  });
});

test('CLI falha quando um comando de guardrail falha', () => {
  withTempDir((dir) => {
    writeFileSync(
      path.join(dir, 'package.json'),
      JSON.stringify({ scripts: { test: 'node -e "process.exit(0)"' } }),
    );
    writeFileSync(
      path.join(dir, 'verify.config.json'),
      JSON.stringify({ guardrailCommands: ['node -e "process.exit(1)"'] }),
    );
    const result = runCli(dir);
    assert.equal(result.status, 1, result.stdout + result.stderr);
    assert.match(result.stdout, /\[FALHA\] Guardrails — config: node -e "process\.exit\(1\)"/);
    assert.match(result.stdout, /1 falha\(s\)/);
  });
});

test('CLI falha quando guardrailCommands tem formato inválido', () => {
  withTempDir((dir) => {
    writeFileSync(
      path.join(dir, 'package.json'),
      JSON.stringify({ scripts: { test: 'node -e "process.exit(0)"' } }),
    );
    writeFileSync(path.join(dir, 'verify.config.json'), JSON.stringify({ guardrailCommands: [42] }));
    const result = runCli(dir);
    assert.equal(result.status, 1, result.stdout + result.stderr);
    assert.match(result.stdout, /guardrailCommands/);
  });
});

test('CLI falha sem testes definidos e aceita --allow-no-tests', () => {
  withTempDir((dir) => {
    const failed = runCli(dir);
    assert.equal(failed.status, 1);
    assert.match(failed.stdout, /Nenhum comando de teste detectado/);

    const allowed = runCli(dir, ['--allow-no-tests']);
    assert.equal(allowed.status, 0, allowed.stdout + allowed.stderr);
    assert.match(allowed.stdout, /allowNoTests ativo/);
  });
});

test('CLI falha quando existe .env rastreado pelo Git', (context) => {
  const gitCheck = spawnSync('git', ['--version'], { encoding: 'utf8', windowsHide: true });
  if (gitCheck.status !== 0) {
    context.skip('Git não disponível neste ambiente.');
    return;
  }

  withTempDir((dir) => {
    writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ scripts: { test: 'node -e "process.exit(0)"' } }));
    writeFileSync(path.join(dir, '.env.example'), 'APP_ENV=development\n');
    writeFileSync(path.join(dir, '.env'), 'APP_ENV=development\n');
    spawnSync('git', ['init'], { cwd: dir, encoding: 'utf8', windowsHide: true });
    spawnSync('git', ['add', '.env', '.env.example', 'package.json'], { cwd: dir, encoding: 'utf8', windowsHide: true });

    const result = runCli(dir);
    assert.equal(result.status, 1, result.stdout + result.stderr);
    assert.match(result.stdout, /Arquivos \.env rastreados pelo Git: \.env/);
    assert.doesNotMatch(result.stdout, /\.env\.example,|Git: .*\.env\.example/);
  });
});
