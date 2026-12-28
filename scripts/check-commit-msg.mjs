#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

export const COMMIT_TYPES = [
  'feat',
  'fix',
  'docs',
  'test',
  'refactor',
  'perf',
  'style',
  'build',
  'ci',
  'chore',
  'revert',
];

const CONVENTIONAL_PATTERN = new RegExp(
  `^(${COMMIT_TYPES.join('|')})(\\([a-z0-9][a-z0-9._/-]*\\))?!?: \\S(?:.*\\S)?$`,
);
const ALLOWED_PREFIXES = [/^Merge /, /^Revert "/, /^fixup! /, /^squash! /];
const SCISSORS = '# ------------------------ >8 ------------------------';

export function extractSubject(raw) {
  const lines = String(raw).replace(/\r\n/g, '\n').split('\n');
  const messageLines = [];
  for (const line of lines) {
    if (line.trim() === SCISSORS) break;
    if (line.startsWith('#')) continue;
    messageLines.push(line);
  }
  const firstLine = messageLines.find((line) => line.trim() !== '');
  return firstLine ? firstLine.trim() : '';
}

export function validateCommitMessage(raw) {
  const subject = extractSubject(raw);
  if (!subject) {
    return { ok: false, subject, error: 'Mensagem de commit vazia.' };
  }
  if (ALLOWED_PREFIXES.some((pattern) => pattern.test(subject))) {
    return { ok: true, subject };
  }
  if (CONVENTIONAL_PATTERN.test(subject)) {
    return { ok: true, subject };
  }
  return {
    ok: false,
    subject,
    error: `Mensagem fora do padrão Conventional Commits: "${subject}"`,
  };
}

function printUsage() {
  console.log('Uso: node scripts/check-commit-msg.mjs <arquivo-da-mensagem-de-commit>');
}

export function main(argv = process.argv.slice(2)) {
  const file = argv[0];
  if (!file) {
    printUsage();
    return 2;
  }
  if (file === '--help' || file === '-h') {
    printUsage();
    return 0;
  }

  let raw;
  try {
    raw = readFileSync(file, 'utf8');
  } catch (error) {
    console.error(`[commit-msg] Não foi possível ler a mensagem de commit: ${error.message}`);
    return 2;
  }

  const result = validateCommitMessage(raw);
  if (result.ok) return 0;

  console.error(`[commit-msg] ${result.error}`);
  console.error('Use: <tipo>(<escopo opcional>): <descrição no imperativo>');
  console.error(`Tipos aceitos: ${COMMIT_TYPES.join(', ')}`);
  console.error('Exemplos: feat(auth): adicionar login com chave de API | fix: tratar arquivo vazio | docs: atualizar guia');
  return 1;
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
