# Proposal

## Why

O padrão já cobre OpenSpec, Archify, documentação e hooks de higiene, mas ainda deixa duas lacunas no ciclo real de um projeto: o início não tem um roteiro para descobrir requisitos com o usuário, e nada garante que os testes tenham rodado antes de um `git push` — falhas só aparecem na CI, tarde. Também falta uma visão única e visual da stack que está sendo montada e uma barreira local para o padrão de commits que o guia de contribuição já exige.

## What Changes

- Criar o guia **`docs/PROJECT_KICKOFF.md`** com perguntas pertinentes ao início do projeto (problema/objetivo, usuários, escopo, dados/privacidade/segurança, stack, qualidade/testes, operação e riscos), modelo de registro e checklist de arranque.
- Instruir agentes, template, regra global do OpenCode e `openspec/config.yaml` a fazer essas perguntas antes de propor e a registrar respostas, premissas e perguntas em aberto — nunca inventar requisitos.
- Criar **`scripts/verify.mjs`**: ponto único de verificação (OpenSpec, testes detectados ou configurados via `verify.config.json` e checagem de `.env` versionado), executado antes do push e na CI.
- Configurar hooks locais `pre-push` (executa `verify.mjs`) e `commit-msg` (valida Conventional Commits com **`scripts/check-commit-msg.mjs`**) no `.pre-commit-config.yaml`, com instalação documentada.
- Adicionar job `verify` na CI executando o mesmo `scripts/verify.mjs` e testes automatizados dos scripts (`node:test` + `package.json`).
- Atualizar `scripts/adopt-standard.ps1` para propagar o guia, os scripts e os hooks atualizados; documentar em `README`, `CONTRIBUTING`, `docs/TESTING`, `docs/STANDARDS`, `docs/ARCHITECTURE`, `docs/REVIEW_CHECKLIST`, `docs/CHANGELOG` e registrar a decisão em **ADR-0002**.
- Gerar com **Archify** uma página explicativa da stack em **`docs/diagrams/stack-padrao.html`** (fonte `docs/diagrams/stack-padrao.archify.md`) e atualizar a convenção de diagramas para incluir Explainers.

**Fora do escopo:** configurar branch protection no GitHub via API, adicionar linters/formatters específicos de linguagem, substituir o `pre-commit` por husky/lefthook, executar testes de aplicação que ainda não existem no template e publicar o documento da stack fora do repositório.

## Capabilities

### New Capabilities

- `project-kickoff`: guia e regra de perguntas pertinentes no início do projeto, registro de premissas e propagação.
- `local-quality-gates`: verificação unificada antes do push, hooks `pre-push` e `commit-msg`, job de CI e testes dos scripts.

### Modified Capabilities

- `archify-documentation`: a convenção de artefatos em `docs/diagrams/` passa a cobrir também páginas explicativas (Explainer) e o template mantém uma página Archify da stack.

## Impact

- Template: `docs/PROJECT_KICKOFF.md`, `docs/PROJECT_KICKOFF` referenciado em `AGENTS.md`, `CONTRIBUTING.md`, `README.md`; `scripts/verify.mjs`, `scripts/check-commit-msg.mjs`, `scripts/tests/`, `package.json`; `.pre-commit-config.yaml`, `.github/workflows/ci.yml`; `docs/TESTING.md`, `docs/STANDARDS.md`, `docs/ARCHITECTURE.md`, `docs/REVIEW_CHECKLIST.md`, `docs/CHANGELOG.md`, `docs/adr/0002-*`, `docs/diagrams/README.md`, `docs/diagrams/stack-padrao.archify.md`, `docs/diagrams/stack-padrao.html`, `openspec/config.yaml`, `scripts/adopt-standard.ps1`.
- Ambiente global: regra `~/.config/opencode/AGENTS.md` atualizada; hooks locais instalados no clone do template.
- Sem impacto em código de aplicação; projetos existentes recebem os arquivos novos via script de adoção sem sobrescrita.
