# local-quality-gates Specification

## Purpose

Define os portões locais e de CI que garantem verificações e testes executados antes do push, commits no padrão e propagação do padrão a outros projetos.

## Requirements

### Requirement: Verificação unificada antes do push

O projeto SHALL disponibilizar `scripts/verify.mjs` como ponto único de verificação local e de CI. O script SHALL validar as specs OpenSpec quando `openspec/` existir, executar os comandos de teste configurados ou detectados e falhar quando houver arquivo `.env` versionado. O script MUST retornar código diferente de zero quando qualquer verificação falhar ou quando nenhum comando de teste estiver definido, salvo `allowNoTests` explícito.

#### Scenario: Verificação bem-sucedida

- **WHEN** `node scripts/verify.mjs` é executado com OpenSpec válido, testes passando e nenhum `.env` versionado
- **THEN** o script SHALL sair com código zero e exibir o resumo das verificações.

#### Scenario: Teste falhando

- **WHEN** o comando de teste retorna código diferente de zero
- **THEN** `node scripts/verify.mjs` MUST sair com código diferente de zero, indicando qual verificação falhou.

#### Scenario: Nenhum teste definido

- **WHEN** não há comando de teste detectado nem configurado e `allowNoTests` não está habilitado
- **THEN** o script MUST falhar com orientação para declarar os testes em `verify.config.json` ou no `package.json`.

#### Scenario: Arquivo .env versionado

- **WHEN** o Git rastreia um arquivo `.env`, `.env.local` ou similar (exceto `.env.example`)
- **THEN** o script MUST falhar e listar os arquivos encontrados.

### Requirement: Hooks locais de pre-push e commit-msg

`.pre-commit-config.yaml` SHALL definir um hook `pre-push` que executa `node scripts/verify.mjs` e um hook `commit-msg` que valida Conventional Commits com `scripts/check-commit-msg.mjs`. A documentação SHALL orientar a instalação com `pre-commit install --hook-type pre-commit --hook-type pre-push --hook-type commit-msg`. Os hooks MUST bloquear o push quando a verificação falhar e rejeitar commits fora do padrão.

#### Scenario: Push bloqueado

- **WHEN** o hook `pre-push` é executado com testes ou verificações falhando
- **THEN** o push MUST ser interrompido com mensagem acionável.

#### Scenario: Commit fora do padrão

- **WHEN** uma mensagem de commit não segue `tipo(escopo opcional): descrição` nem é um caso permitido (`Merge`, `Revert`, `fixup!`, `squash!`)
- **THEN** o hook `commit-msg` MUST rejeitar o commit e exibir exemplos válidos.

#### Scenario: Commit válido

- **WHEN** a mensagem segue Conventional Commits, incluindo `feat(auth): ...`, `fix!: ...` ou `docs: ...`
- **THEN** o hook `commit-msg` SHALL permitir o commit.

### Requirement: Detecção e configuração de testes por stack

`scripts/verify.mjs` SHALL detectar comandos de teste de projetos Node (`package.json` com `scripts.test`, ignorando o placeholder do `npm init`), Python (pytest), Go, Rust e .NET, e SHALL permitir sobrescrever ou complementar os comandos via `verify.config.json` com `testCommands` e `allowNoTests`. `docs/TESTING.md` SHALL explicar detecção, configuração e execução.

#### Scenario: Configuração explícita

- **WHEN** `verify.config.json` define `testCommands`
- **THEN** o script SHALL executar esses comandos em vez dos detectados automaticamente.

#### Scenario: Detecção automática

- **WHEN** o projeto tem `package.json` com `scripts.test` útil e nenhum `verify.config.json`
- **THEN** o script SHALL executar `npm test`.

#### Scenario: Testes desabilitados explicitamente

- **WHEN** `verify.config.json` define `allowNoTests: true` e nenhum teste é detectado
- **THEN** o script SHALL registrar a ausência de testes como aviso e continuar as demais verificações.

### Requirement: CI executa a mesma verificação

`.github/workflows/ci.yml` SHALL executar `node scripts/verify.mjs` em push para `main` e em pull requests, com Node.js LTS e OpenSpec CLI disponíveis, usando os mesmos checks do hook `pre-push`.

#### Scenario: CI com falha de teste

- **WHEN** um push ou pull request contém teste falhando
- **THEN** o job de verificação da CI MUST falhar.

#### Scenario: CI com verificações aprovadas

- **WHEN** OpenSpec, testes e checagem de `.env` passam
- **THEN** o job de verificação SHALL concluir com sucesso.

### Requirement: Padrão propagado e testado

`scripts/adopt-standard.ps1` SHALL copiar `docs/PROJECT_KICKOFF.md`, `scripts/verify.mjs` e `scripts/check-commit-msg.mjs` sem sobrescrever arquivos existentes. O template SHALL manter testes automatizados dos scripts (`package.json` com `scripts.test`) que passam via `npm test`, e a decisão SHALL ser registrada em ADR em `docs/adr/`.

#### Scenario: Adoção em projeto existente

- **WHEN** `scripts/adopt-standard.ps1` é executado em projeto com arquivos preexistentes
- **THEN** os arquivos novos do padrão SHALL ser copiados e os existentes MUST ser preservados.

#### Scenario: Testes dos scripts no template

- **WHEN** `npm test` é executado no template
- **THEN** os testes de `verify.mjs` e `check-commit-msg.mjs` SHALL passar.

#### Scenario: Decisão registrada

- **WHEN** a mudança é arquivada
- **THEN** deve existir um ADR em `docs/adr/` registrando a decisão sobre a verificação unificada antes do push.

### Requirement: Comandos de guardrail no verify

`scripts/verify.mjs` SHALL aceitar `guardrailCommands` (lista de comandos de shell não vazios) em `verify.config.json` e executá-los após os testes de aplicação. Qualquer comando com código de saída diferente de zero MUST fazer a verificação falhar; configuração inválida MUST falhar com mensagem acionável; ausência de `guardrailCommands` SHALL pular a etapa sem falhar. `docs/TESTING.md` SHALL documentar `guardrailCommands` e os testes de guardrail exigidos para IA/agentes.

#### Scenario: Comando de guardrail aprovado

- **WHEN** `verify.config.json` define `guardrailCommands` com comandos que terminam com código zero
- **THEN** o script SHALL registrar a etapa `Guardrails` como aprovada e sair com código zero, desde que OpenSpec, testes e `.env` também passem.

#### Scenario: Comando de guardrail reprovado

- **WHEN** um comando de `guardrailCommands` termina com código diferente de zero
- **THEN** o script MUST sair com código diferente de zero, indicando o comando que falhou.

#### Scenario: Configuração de guardrail inválida

- **WHEN** `guardrailCommands` não é uma lista de strings não vazias
- **THEN** o script MUST falhar com mensagem explicando o formato esperado.

#### Scenario: Sem guardrails configurados

- **WHEN** `verify.config.json` não define `guardrailCommands`
- **THEN** o script SHALL registrar `Guardrails` como ignorada e continuar as demais verificações.
