# Tasks

## 1. Kickoff com perguntas pertinentes

- [x] 1.1 Criar `docs/PROJECT_KICKOFF.md` com questionário (problema/objetivo, escopo, usuários, dados/privacidade/segurança, stack/restrições, qualidade/testes, operação/entrega, riscos), modelo de brief e checklist de arranque; revisar contra o design.
- [x] 1.2 Atualizar `~/.config/opencode/AGENTS.md` com a regra de fazer perguntas pertinentes no início de projetos/frentes sem contexto, registrar premissas e não inventar requisitos; verificar as menções no arquivo.
- [x] 1.3 Atualizar `AGENTS.md`, `CONTRIBUTING.md`, `README.md` e `openspec/config.yaml` (`rules.proposal`) com o guia de kickoff e o registro de premissas/perguntas em aberto; validar YAML com `openspec validate --all --strict`.

## 2. Testes e verificações antes do push

- [x] 2.1 Criar `scripts/verify.mjs` (OpenSpec, detecção/configuração de testes via `verify.config.json`, checagem de `.env` rastreado) e `scripts/tests/verify.test.mjs`; validar com `npm test`.
- [x] 2.2 Criar `scripts/check-commit-msg.mjs` (Conventional Commits + exceções) e `scripts/tests/check-commit-msg.test.mjs`; validar com `npm test`.
- [x] 2.3 Adicionar `package.json` com `scripts.test` (`node:test`) e `scripts.verify`; confirmar que `node scripts/verify.mjs` executa `npm test` e retorna zero no template; testar falha de teste, ausência de testes e `allowNoTests` em diretório temporário.
- [x] 2.4 Atualizar `.pre-commit-config.yaml` (`default_install_hook_types: [pre-commit, pre-push, commit-msg]` e `stages` explícitos por hook, com hooks locais `pre-push` e `commit-msg`), instalar os hooks com `pre-commit install --hook-type pre-commit --hook-type pre-push --hook-type commit-msg` e validar os estágios `pre-push` e `commit-msg` com `pre-commit run --hook-stage ...`.
- [x] 2.5 Adicionar job `verify` em `.github/workflows/ci.yml` (Node LTS + OpenSpec CLI + `node scripts/verify.mjs`) e atualizar o comentário TODO da stack.
- [x] 2.6 Atualizar `docs/TESTING.md`, `docs/STANDARDS.md`, `docs/ARCHITECTURE.md`, `docs/REVIEW_CHECKLIST.md`, `CONTRIBUTING.md`, `README.md` e `docs/CHANGELOG.md` com kickoff, verificação antes do push, hooks, CI e `verify.config.json`.
- [x] 2.7 Atualizar `scripts/adopt-standard.ps1` para copiar `docs/PROJECT_KICKOFF.md`, `scripts/verify.mjs` e `scripts/check-commit-msg.mjs`; testar em diretório temporário com arquivos preexistentes, preservação, config sem `skillsScope` e `openspec validate --all --strict`.
- [x] 2.8 Criar `docs/adr/0002-verificacao-antes-do-push.md` (status `Aceita`, alternativas, consequências, validação) e atualizar o índice em `docs/adr/README.md`.

## 3. Documento Archify da stack

- [x] 3.1 Atualizar `docs/diagrams/README.md` com a convenção de Explainers (`<nome>.archify.md` + `<nome>.html`), comando `finalize explainer` e link para a página da stack.
- [x] 3.2 Escrever `docs/diagrams/stack-padrao.archify.md` (pt-BR, `@meta locale=pt-BR`) e gerar `docs/diagrams/stack-padrao.html` com `finalize explainer --repo-root <repo> --quality showcase --json`; corrigir até o receipt passar sem avisos de escrita relevantes e referenciar a página no `README.md`.
- [x] 3.3 Confirmar que `.archify/` e artefatos temporários do Archify não aparecem no `git status`.

## 4. Validação e entrega

- [x] 4.1 Executar `npm test`, `node scripts/verify.mjs`, `pre-commit run --all-files`, `pre-commit run --hook-stage pre-push` e `openspec validate --all --strict`; confirmar resultados sem falhas.
- [x] 4.2 Revisar o diff, commitar com Conventional Commit, fazer push para `origin/main` e confirmar CI e Segurança verdes no GitHub.
