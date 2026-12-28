import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { extractSubject, validateCommitMessage } from '../check-commit-msg.mjs';

const scriptPath = fileURLToPath(new URL('../check-commit-msg.mjs', import.meta.url));

test('aceita Conventional Commits válidos', () => {
  for (const message of [
    'feat: adicionar autenticação',
    'feat(auth): suportar login com chave de API',
    'fix!: remover endpoint obsoleto',
    'perf(api)!: trocar formato de resposta',
    'docs: atualizar guia de contribuição',
    'chore(deps): atualizar dependências',
    'revert: desfazer mudança anterior',
  ]) {
    assert.equal(validateCommitMessage(message).ok, true, message);
  }
});

test('aceita mensagens permitidas: Merge, Revert, fixup e squash', () => {
  for (const message of [
    'Merge branch "main" into feature/auth',
    'Revert "feat: adicionar login"',
    'fixup! feat(auth): adicionar login',
    'squash! fix: tratar erro',
  ]) {
    assert.equal(validateCommitMessage(message).ok, true, message);
  }
});

test('rejeita mensagens fora do padrão', () => {
  for (const message of [
    'atualizar readme',
    'feature: adicionar login',
    'feat: ',
    'feat(Auth): escopo com maiúscula',
    'feat(auth) adicionar login',
    '',
    '   \n',
  ]) {
    assert.equal(validateCommitMessage(message).ok, false, JSON.stringify(message));
  }
});

test('extrai o assunto ignorando comentários e o diff após a tesoura', () => {
  const raw = [
    '# Please enter the commit message for your changes.',
    '',
    'feat(ci): adicionar job de verificação',
    '',
    '# ------------------------ >8 ------------------------',
    '# Do not modify or remove the line above.',
    'diff --git a/arquivo b/arquivo',
  ].join('\n');
  assert.equal(extractSubject(raw), 'feat(ci): adicionar job de verificação');
});

test('CLI retorna 0 para mensagem válida e 1 para inválida', () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'commit-msg-test-'));
  try {
    const validFile = path.join(dir, 'VALID');
    const invalidFile = path.join(dir, 'INVALID');
    writeFileSync(validFile, 'docs: documentar verificação antes do push\n');
    writeFileSync(invalidFile, 'mensagem qualquer\n');

    const valid = spawnSync(process.execPath, [scriptPath, validFile], { encoding: 'utf8', windowsHide: true });
    assert.equal(valid.status, 0, valid.stderr);

    const invalid = spawnSync(process.execPath, [scriptPath, invalidFile], { encoding: 'utf8', windowsHide: true });
    assert.equal(invalid.status, 1);
    assert.match(invalid.stderr, /Conventional Commits/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
