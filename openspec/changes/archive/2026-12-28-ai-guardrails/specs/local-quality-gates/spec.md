# Spec Delta

## ADDED Requirements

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
