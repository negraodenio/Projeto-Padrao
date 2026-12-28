# Changelog

Todas as mudanças notáveis deste projeto serão documentadas aqui.

O formato segue [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e o versionamento segue [Semantic Versioning](https://semver.org/lang/pt-BR/).

## [Não publicado]

### Adicionado
- OpenSpec CLI 2.4.2 com integração para todas as ferramentas suportadas e 7 skills de workflow no projeto.
- Base de boas práticas: `AGENTS.md`, guia de contribuição, código de conduta, política de segurança, padrões de código, estratégia de testes, arquitetura/ADRs, checklist de revisão e releases.
- Configuração universal de editor (`.editorconfig`, `.gitattributes`, `.gitignore`, `.env.example`), hooks `pre-commit` e pipelines de CI/segurança.
- Script `scripts/adopt-standard.ps1` para aplicar o padrão a projetos existentes sem sobrescrever arquivos.
- Padrão global da máquina: skills OpenSpec em `~/.agents/skills` e regra global do OpenCode em `~/.config/opencode/AGENTS.md`.
- Archify 3.5.0 adotado como padrão de documentação visual: Node.js LTS 26.15.1, skills globais `archify`/`archify-pr`, convenção em `docs/diagrams/` (JSON fonte + HTML) e ADR-0001.
- Guia de kickoff `docs/PROJECT_KICKOFF.md` com perguntas pertinentes ao início do projeto, registro de premissas e checklist de arranque; regra replicada no `AGENTS.md`, na regra global do OpenCode e em `openspec/config.yaml`.
- Verificação antes do push: `scripts/verify.mjs` (OpenSpec + testes detectados/`verify.config.json` + `.env` rastreado), hooks `pre-push` e `commit-msg` (Conventional Commits via `scripts/check-commit-msg.mjs`), job `verify` na CI e testes com `node:test` (`npm test`), conforme ADR-0002.
- Página explicativa da stack em Archify: `docs/diagrams/stack-padrao.html` (fonte `docs/diagrams/stack-padrao.archify.md`) e convenção de Explainers em `docs/diagrams/README.md`.
- Guardrails para agentes e sistemas de IA: `docs/GUARDRAILS.md` (OWASP Top 10 for LLM Applications, LGPD/GDPR/EU AI Act, prompt injection, tool calling, PII, auditoria, human-in-the-loop, limites e fallback), regras em `AGENTS.md`, regra global do OpenCode, `SECURITY.md`, `CONTRIBUTING.md` e template de PR, perguntas de IA no kickoff, itens no checklist de revisão, ADR-0003, propagação via `scripts/adopt-standard.ps1`, `guardrailCommands` no `scripts/verify.mjs` e painel de guardrails na página Archify da stack.
