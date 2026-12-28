#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const TEST_PYTHON_FILE = /^(test_.*|.*_test)\.py$/;
const TRACKED_ENV_FILE = /(^|\/)\.env($|\.)/;
const ALLOWED_ENV_EXAMPLE = /(^|\/)\.env\.example$/;
const NPM_DEFAULT_TEST = /no test specified/i;
const SKIP_DIRS = new Set(['.git', '.venv', 'venv', 'node_modules', '__pycache__', 'dist', 'build']);

export function loadVerifyConfig(root) {
  const configPath = path.join(root, 'verify.config.json');
  if (!existsSync(configPath)) return {};

  let parsed;
  try {
    parsed = JSON.parse(readFileSync(configPath, 'utf8'));
  } catch (error) {
    throw new Error(`verify.config.json inválido: ${error.message}`);
  }

  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('verify.config.json deve conter um objeto JSON.');
  }

  if (parsed.testCommands !== undefined) {
    const valid =
      Array.isArray(parsed.testCommands) &&
      parsed.testCommands.every((command) => typeof command === 'string' && command.trim() !== '');
    if (!valid) {
      throw new Error('verify.config.json: "testCommands" deve ser uma lista de comandos não vazios.');
    }
  }

  if (parsed.guardrailCommands !== undefined) {
    const valid =
      Array.isArray(parsed.guardrailCommands) &&
      parsed.guardrailCommands.every((command) => typeof command === 'string' && command.trim() !== '');
    if (!valid) {
      throw new Error('verify.config.json: "guardrailCommands" deve ser uma lista de comandos não vazios.');
    }
  }

  if (parsed.allowNoTests !== undefined && typeof parsed.allowNoTests !== 'boolean') {
    throw new Error('verify.config.json: "allowNoTests" deve ser booleano.');
  }

  return parsed;
}

function hasPythonTestFiles(dir, depth = 0) {
  if (depth > 4 || !existsSync(dir)) return false;
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return false;
  }
  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      if (hasPythonTestFiles(path.join(dir, entry.name), depth + 1)) return true;
    } else if (entry.isFile() && TEST_PYTHON_FILE.test(entry.name)) {
      return true;
    }
  }
  return false;
}

function hasPytestConfig(root) {
  for (const file of ['pytest.ini', 'pyproject.toml', 'setup.cfg', 'tox.ini']) {
    const filePath = path.join(root, file);
    if (!existsSync(filePath)) continue;
    if (file === 'pytest.ini') return true;
    try {
      if (/pytest/i.test(readFileSync(filePath, 'utf8'))) return true;
    } catch {
      // Arquivo ilegível é tratado como ausência de configuração.
    }
  }
  return hasPythonTestFiles(path.join(root, 'tests'));
}

function hasDotnetProject(root) {
  try {
    return readdirSync(root, { withFileTypes: true }).some(
      (entry) => entry.isFile() && /\.(sln|csproj)$/i.test(entry.name),
    );
  } catch {
    return false;
  }
}

export function detectTestCommands(root, config = loadVerifyConfig(root)) {
  if (Array.isArray(config.testCommands) && config.testCommands.length > 0) {
    return config.testCommands.map((command) => ({
      name: `config: ${command}`,
      command: command.trim(),
    }));
  }

  const commands = [];

  const packagePath = path.join(root, 'package.json');
  if (existsSync(packagePath)) {
    let pkg;
    try {
      pkg = JSON.parse(readFileSync(packagePath, 'utf8'));
    } catch (error) {
      throw new Error(`package.json inválido: ${error.message}`);
    }
    const testScript = pkg?.scripts?.test;
    if (typeof testScript === 'string' && testScript.trim() !== '' && !NPM_DEFAULT_TEST.test(testScript)) {
      commands.push({ name: 'Node (npm test)', command: 'npm test' });
    }
  }

  if (hasPytestConfig(root)) {
    commands.push({ name: 'Python (pytest)', command: 'python -m pytest -q' });
  }

  if (existsSync(path.join(root, 'go.mod'))) {
    commands.push({ name: 'Go', command: 'go test ./...' });
  }

  if (existsSync(path.join(root, 'Cargo.toml'))) {
    commands.push({ name: 'Rust', command: 'cargo test' });
  }

  if (hasDotnetProject(root)) {
    commands.push({ name: '.NET', command: 'dotnet test --nologo' });
  }

  return commands;
}

function openspecCandidates(env) {
  if (env.OPENSPEC_BIN) return [env.OPENSPEC_BIN];
  const home = env.USERPROFILE || env.HOME || os.homedir();
  if (process.platform === 'win32') {
    const candidates = [];
    if (env.LOCALAPPDATA) candidates.push(path.join(env.LOCALAPPDATA, 'Programs', 'openspec', 'openspec.exe'));
    candidates.push('openspec.exe', 'openspec');
    return candidates;
  }
  return [path.join(home, '.local', 'bin', 'openspec'), 'openspec'];
}

export function defaultRunner({ command, args = [], cwd, env, shell = false, stdio = 'pipe' }) {
  return spawnSync(command, args, {
    cwd,
    env,
    shell,
    encoding: 'utf8',
    stdio,
    windowsHide: true,
  });
}

function runOpenspec(root, env, runner) {
  let lastError = null;
  for (const candidate of openspecCandidates(env)) {
    if ((candidate.includes('/') || candidate.includes('\\')) && !existsSync(candidate)) continue;
    const result = runner({ command: candidate, args: ['validate', '--all', '--strict'], cwd: root, env });
    if (result.error && result.error.code === 'ENOENT') {
      lastError = result.error;
      continue;
    }
    if (result.error) return { ok: false, detail: result.error.message };
    const output = `${result.stdout ?? ''}${result.stderr ?? ''}`.trim();
    if (result.status === 0) return { ok: true, detail: output };
    return { ok: false, detail: output || `openspec saiu com código ${result.status}` };
  }
  return {
    ok: false,
    detail: `OpenSpec CLI não encontrado (${lastError?.message ?? 'nenhum candidato disponível'}). Instale conforme https://openspec.dev/docs/installation ou defina OPENSPEC_BIN.`,
  };
}

export function checkTrackedEnv(root, env = process.env, runner = defaultRunner) {
  const result = runner({ command: 'git', args: ['ls-files', '-z'], cwd: root, env });
  if (result.error || result.status !== 0) {
    return { status: 'skipped', detail: 'Git indisponível ou diretório fora de um repositório.' };
  }
  const files = String(result.stdout ?? '').split('\0').filter(Boolean);
  const offenders = files.filter((file) => TRACKED_ENV_FILE.test(file) && !ALLOWED_ENV_EXAMPLE.test(file));
  if (offenders.length > 0) {
    return { status: 'failed', detail: `Arquivos .env rastreados pelo Git: ${offenders.join(', ')}` };
  }
  return { status: 'passed', detail: 'Nenhum .env rastreado (exceto .env.example).' };
}

export function parseArgs(argv) {
  const options = { root: process.cwd(), allowNoTests: false, help: false };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--root') {
      const value = argv[index + 1];
      if (!value) throw new Error('--root exige um diretório.');
      options.root = value;
      index += 1;
    } else if (arg === '--allow-no-tests') {
      options.allowNoTests = true;
    } else if (arg === '--help' || arg === '-h') {
      options.help = true;
    } else {
      throw new Error(`Argumento desconhecido: ${arg}`);
    }
  }
  return options;
}

function report(log, name, status, detail) {
  const label = status === 'passed' ? 'ok' : status === 'failed' ? 'FALHA' : 'aviso';
  log(`[${label}] ${name}${detail ? ` — ${detail}` : ''}`);
}

export function runVerification(options = {}) {
  const root = path.resolve(options.root ?? process.cwd());
  const env = options.env ?? process.env;
  const log = options.log ?? console.log;
  const runner = options.runner ?? defaultRunner;
  const allowNoTests = Boolean(options.allowNoTests) || env.VERIFY_ALLOW_NO_TESTS === '1';
  const results = [];
  const add = (name, status, detail = '') => {
    results.push({ name, status, detail });
    report(log, name, status, detail);
  };

  if (existsSync(path.join(root, 'openspec'))) {
    const openspec = runOpenspec(root, env, runner);
    add('OpenSpec (validate --all --strict)', openspec.ok ? 'passed' : 'failed', openspec.ok ? '' : openspec.detail);
  } else {
    add('OpenSpec (validate --all --strict)', 'skipped', 'diretório openspec/ ausente.');
  }

  let config = {};
  let configError = null;
  try {
    config = loadVerifyConfig(root);
  } catch (error) {
    configError = error;
    add('Configuração verify.config.json', 'failed', error.message);
  }

  if (!configError) {
    let commands = [];
    try {
      commands = detectTestCommands(root, config);
    } catch (error) {
      add('Detecção de testes', 'failed', error.message);
    }

    if (commands.length === 0) {
      if (allowNoTests || config.allowNoTests === true) {
        add('Testes', 'skipped', 'Nenhum comando de teste detectado (allowNoTests ativo).');
      } else {
        add(
          'Testes',
          'failed',
          'Nenhum comando de teste detectado. Declare "testCommands" em verify.config.json (veja docs/TESTING.md) ou defina scripts.test no package.json.',
        );
      }
    } else {
      for (const { name, command } of commands) {
        const result = runner({ command, shell: true, cwd: root, env, stdio: 'inherit' });
        if (result.error) {
          add(`Testes — ${name}`, 'failed', result.error.message);
        } else if (result.status !== 0) {
          add(`Testes — ${name}`, 'failed', `"${command}" terminou com código ${result.status ?? result.signal}.`);
        } else {
          add(`Testes — ${name}`, 'passed', command);
        }
      }
    }

    const guardrailCommands = Array.isArray(config.guardrailCommands) ? config.guardrailCommands : [];
    if (guardrailCommands.length === 0) {
      add(
        'Guardrails',
        'skipped',
        'Nenhum comando de guardrail configurado (use "guardrailCommands" em verify.config.json).',
      );
    } else {
      for (const rawCommand of guardrailCommands) {
        const command = rawCommand.trim();
        const name = `Guardrails — config: ${command}`;
        const result = runner({ command, shell: true, cwd: root, env, stdio: 'inherit' });
        if (result.error) {
          add(name, 'failed', result.error.message);
        } else if (result.status !== 0) {
          add(name, 'failed', `"${command}" terminou com código ${result.status ?? result.signal}.`);
        } else {
          add(name, 'passed', command);
        }
      }
    }
  }

  const envCheck = checkTrackedEnv(root, env, runner);
  add('.env versionado', envCheck.status, envCheck.detail);

  const failures = results.filter((result) => result.status === 'failed').length;
  const skipped = results.filter((result) => result.status === 'skipped').length;
  const passed = results.length - failures - skipped;
  log(`Resumo: ${passed} ok, ${failures} falha(s), ${skipped} ignorada(s).`);
  return failures > 0 ? 1 : 0;
}

function printUsage() {
  console.log('Uso: node scripts/verify.mjs [--root <diretório>] [--allow-no-tests]');
  console.log(
    'Executa OpenSpec (se openspec/ existir), testes configurados/detectados, guardrails configurados e checagem de .env rastreado.',
  );
}

export function main(argv = process.argv.slice(2), env = process.env) {
  let options;
  try {
    options = parseArgs(argv);
  } catch (error) {
    console.error(`Erro: ${error.message}`);
    return 2;
  }
  if (options.help) {
    printUsage();
    return 0;
  }
  return runVerification({ root: options.root, allowNoTests: options.allowNoTests, env });
}

function isDirectRun() {
  if (!process.argv[1]) return false;
  const current = path.resolve(process.argv[1]);
  const modulePath = fileURLToPath(import.meta.url);
  return process.platform === 'win32'
    ? current.toLowerCase() === modulePath.toLowerCase()
    : current === modulePath;
}

if (isDirectRun()) {
  process.exitCode = main();
}
