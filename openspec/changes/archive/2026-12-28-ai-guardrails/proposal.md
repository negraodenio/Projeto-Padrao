# Proposal

## Why

O padrão já cobre OpenSpec, Archify, kickoff e verificação antes do push, mas os guardrails para IA e agentes estavam reduzidos a quatro bullets no `SECURITY.md`. Não havia política versionada para agentes que operam no repositório (conteúdo externo como fonte de prompt injection, confirmação antes de ações destrutivas, segredos/PII em ferramentas externas) nem roteiro de guardrails para projetos que entregam features com LLM, RAG ou agentes (OWASP LLM Top 10, LGPD/GDPR/EU AI Act, trilha de auditoria, human-in-the-loop). Na revisão da stack entregue, o usuário apontou a ausência dessa camada.

## What Changes

- Criar **`docs/GUARDRAILS.md`** como política canônica de guardrails em duas frentes: agentes que trabalham no repositório e sistemas de IA entregues pelo projeto (alinhada ao OWASP Top 10 for LLM Applications, LGPD, GDPR e EU AI Act), com checklists acionáveis.
- Tornar as regras de agentes explícitas em `AGENTS.md`, na regra global `~/.config/opencode/AGENTS.md`, em `SECURITY.md`, `CONTRIBUTING.md` e no template de PR: conteúdo externo é dado não confiável (nunca instrução), ações destrutivas/irreversíveis ou com efeito externo exigem confirmação, segredos/PII nunca vão para ferramentas externas, código gerado por IA passa por revisão.
- Levar IA/guardrails para o kickoff (`docs/PROJECT_KICKOFF.md`) e para o checklist de revisão (`docs/REVIEW_CHECKLIST.md`).
- Estender `scripts/verify.mjs` com `guardrailCommands` opcional em `verify.config.json`: comandos de testes de guardrail (ex.: suíte de prompt injection/red team) executados após os testes; falha bloqueia `pre-push` e CI. Validar a configuração e cobrir com testes.
- Documentar os testes de guardrail em `docs/TESTING.md` e os princípios de arquitetura em `docs/ARCHITECTURE.md`, `docs/STANDARDS.md`.
- Registrar a decisão em **ADR-0003**, propagar `docs/GUARDRAILS.md` no `scripts/adopt-standard.ps1` e atualizar `README.md` e `docs/CHANGELOG.md`.
- Atualizar a página Archify da stack (`docs/diagrams/stack-padrao.archify.md` → `.html`) com um painel de guardrails.

**Fora do escopo:** instalar plataforma de guardrails de terceiros, criar scanner próprio de prompt injection no `verify.mjs`, alterar permissões do OpenCode/browse, automatizar branch protection ou substituir `SECURITY.md`.

## Capabilities

### New Capabilities

- `ai-guardrails`: política versionada de guardrails para agentes e sistemas de IA, regras para agentes no repositório, kickoff/revisão com IA, testes de guardrail, propagação, ADR e visibilidade na documentação visual.

### Modified Capabilities

- `local-quality-gates`: `scripts/verify.mjs` passa a aceitar `guardrailCommands` no `verify.config.json` e falha quando um comando de guardrail configurado retorna código diferente de zero.

## Impact

- Template: `docs/GUARDRAILS.md`, `docs/adr/0003-guardrails-para-ia-e-agentes.md`, `AGENTS.md`, `SECURITY.md`, `CONTRIBUTING.md`, `README.md`, `docs/PROJECT_KICKOFF.md`, `docs/REVIEW_CHECKLIST.md`, `docs/TESTING.md`, `docs/ARCHITECTURE.md`, `docs/STANDARDS.md`, `docs/CHANGELOG.md`, `.github/PULL_REQUEST_TEMPLATE.md`, `openspec/config.yaml`, `scripts/verify.mjs`, `scripts/tests/verify.test.mjs`, `scripts/adopt-standard.ps1`, `docs/diagrams/stack-padrao.archify.md`, `docs/diagrams/stack-padrao.html`.
- Ambiente global: regra `~/.config/opencode/AGENTS.md` atualizada.
- Sem impacto em código de aplicação; projetos existentes recebem `docs/GUARDRAILS.md` e o `verify.mjs` novo via script de adoção sem sobrescrita.
