# Proposal

## Why

A documentação de arquitetura e de fluxos feita à mão (ou com Mermaid) fica dispersa, difícil de validar e desatualizada com facilidade. O [Archify](https://github.com/tt-a1i/archify) (Apache-2.0) é uma Skill para agentes de IA que transforma descrições ou código em diagramas HTML interativos e validados, com evidência de fonte e Code Analysis opcional. Adotá-lo como padrão garante documentação visual consistente, revisável e offline em todos os projetos.

## What Changes

- Instalar o **Node.js LTS** (pré-requisito do Archify, hoje ausente na máquina) e as skills globais **`archify`** e **`archify-pr`** para OpenCode, Claude Code, Codex, Cursor e GitHub Copilot.
- Registrar no padrão global (`~/.config/opencode/AGENTS.md`) e no template (`AGENTS.md`, `docs/`, `README.md`, `openspec/config.yaml`) que diagramas e documentação visual devem ser produzidos com **Archify**, não com Mermaid escrito à mão.
- Versionar os artefatos em `docs/diagrams/` (JSON fonte + HTML gerado) e ignorar `.archify/` no Git (sessões e ledgers locais podem conter trechos de código).
- Atualizar `scripts/adopt-standard.ps1` para propagar a nova convenção a projetos existentes.
- Criar ADR em `docs/adr/` registrando a adoção do Archify e atualizar `docs/CHANGELOG.md`.

**Fora do escopo:** gerar diagramas para projetos existentes, instalar para Devin/Gemini, configurar `archify-action` na CI e remover Mermaid de documentos já existentes em outros repositórios.

## Capabilities

### New Capabilities

- `archify-documentation`: requisitos do padrão para disponibilidade das skills Archify, uso obrigatório em diagramas de documentação, armazenamento e verificação dos artefatos e propagação via script de adoção.

### Modified Capabilities

- Nenhuma (o projeto ainda não possui specs publicadas).

## Impact

- Ambiente global do desenvolvedor: Node.js LTS, skills globais dos agentes e regra global do OpenCode.
- Template: `AGENTS.md`, `README.md`, `docs/STANDARDS.md`, `docs/ARCHITECTURE.md`, `docs/REVIEW_CHECKLIST.md`, `docs/diagrams/`, `docs/adr/0001-archify-para-documentacao.md`, `docs/CHANGELOG.md`, `.gitignore`, `openspec/config.yaml` e `scripts/adopt-standard.ps1`.
- Sem impacto em código de aplicação nem em APIs; os projetos que adotarem o padrão passam a usar a convenção incrementalmente.
