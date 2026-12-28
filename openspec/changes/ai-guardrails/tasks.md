# Tasks

## 1. Política e decisão

- [x] 1.1 Criar `docs/GUARDRAILS.md` com regras para agentes no repositório, guardrails para features de IA (OWASP LLM Top 10, LGPD/GDPR/EU AI Act, auditoria, human-in-the-loop, limites/fallback) e checklists acionáveis.
- [x] 1.2 Criar `docs/adr/0003-guardrails-para-ia-e-agentes.md` (status `Aceita`, contexto, decisão, alternativas, consequências, validação) e adicionar ao índice em `docs/adr/README.md`.

## 2. Regras de agentes e pontos de entrada

- [x] 2.1 Atualizar `AGENTS.md` (regras de execução/segurança e referências) e a regra global `~/.config/opencode/AGENTS.md` com guardrails de conteúdo externo não confiável, confirmação de ações destrutivas/externas, segredos/PII e revisão de código de IA.
- [x] 2.2 Atualizar `SECURITY.md` (apontar `docs/GUARDRAILS.md` como política canônica e cobrir agentes), `CONTRIBUTING.md`, `.github/PULL_REQUEST_TEMPLATE.md` e `openspec/config.yaml` com guardrails.

## 3. Kickoff, revisão, testes e documentação

- [x] 3.1 Atualizar `docs/PROJECT_KICKOFF.md` com perguntas sobre IA/agentes, dados/PII, decisões de alto impacto, guardrails e testes; incluir seção no modelo de respostas e item no checklist de arranque.
- [x] 3.2 Atualizar `docs/REVIEW_CHECKLIST.md` (Definition of Done e seção de Segurança/IA) e `docs/TESTING.md` (testes de guardrail, `guardrailCommands`, exemplo de `verify.config.json`).
- [x] 3.3 Atualizar `docs/ARCHITECTURE.md`, `docs/STANDARDS.md`, `README.md` e `docs/CHANGELOG.md` com a camada de guardrails.

## 4. Verificação, testes e propagação

- [x] 4.1 Implementar `guardrailCommands` em `scripts/verify.mjs` (validação, execução após os testes, falha em comando não zero, etapa ignorada quando ausente) e adicionar testes em `scripts/tests/verify.test.mjs`; rodar `npm test`.
- [x] 4.2 Atualizar `scripts/adopt-standard.ps1` para copiar `docs/GUARDRAILS.md`; testar em diretório temporário com arquivo preexistente preservado e `verify.mjs --allow-no-tests` com `guardrailCommands`.
- [x] 4.3 Rodar `node scripts/verify.mjs` e `openspec validate --all --strict`.

## 5. Documento Archify da stack

- [x] 5.1 Atualizar `docs/diagrams/stack-padrao.archify.md` com o painel de guardrails (tabela de riscos/guardrails/verificação, fatos e regra de ouro), ajustar conclusão, portões, passos e checklist; regenerar `docs/diagrams/stack-padrao.html` com `finalize explainer --repo-root . --quality showcase --json` até `status: pass` e `diagnostics: []`; remover recibos locais e conferir que `.archify/` não aparece no `git status`.
- [x] 5.2 Referenciar `docs/GUARDRAILS.md` no `README.md` e na documentação afetada; revisar o diff.

## 6. Validação e entrega

- [x] 6.1 Executar `npm test`, `node scripts/verify.mjs`, `pre-commit run --all-files`, `pre-commit run --hook-stage pre-push --all-files` e `openspec validate --all --strict` sem falhas.
- [x] 6.2 Commitar com Conventional Commit, fazer push para `origin/main`, confirmar CI e Segurança verdes, arquivar a change com `openspec archive ai-guardrails --yes --json`, validar e commitar/push das specs.
