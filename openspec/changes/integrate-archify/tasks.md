# Tasks

## 1. Ambiente global (Node.js e skills Archify)

- [x] 1.1 Instalar Node.js LTS na máquina e verificar `node --version` (≥ 18) e `npx --version` em um shell novo.
- [x] 1.2 Listar as skills de `https://archify.si` com `npx -y skills@latest add https://archify.si --list --full-depth`, confirmar exatamente `archify` e `archify-pr` e inspecionar os diretórios de destino dos cinco agentes (sem conflitos não gerenciados).
- [x] 1.3 Instalar `archify` e `archify-pr` globalmente (`--global --copy --yes`) para `opencode`, `claude-code`, `codex`, `cursor` e `github-copilot` e validar `node <diretório-instalado>/bin/archify.mjs doctor` em cada destino reportado pelo instalador.

## 2. Regra global do OpenCode

- [x] 2.1 Atualizar `~/.config/opencode/AGENTS.md` incluindo Archify na stack padrão e a regra de usar Archify para diagramas/documentação visual; verificar lendo o arquivo e conferindo as duas menções.

## 3. Template e convenção de diagramas

- [x] 3.1 Criar `docs/diagrams/README.md` com a convenção (`<nome>.<tipo>.json` + `<nome>.html`, `meta.locale: "pt-BR"`, privacidade de `.archify/`) e comandos de uso; verificar que os caminhos e comandos documentados correspondem ao design.
- [x] 3.2 Criar o ADR `docs/adr/0001-archify-para-documentacao.md` (status `Aceita`, contexto, decisão, alternativas e consequências) e atualizar o índice em `docs/adr/README.md`, se existir; verificar aderência ao `docs/adr/0000-template.md`.
- [x] 3.3 Atualizar `AGENTS.md`, `docs/STANDARDS.md`, `docs/ARCHITECTURE.md`, `docs/REVIEW_CHECKLIST.md`, `README.md`, `docs/CHANGELOG.md` e o `context` de `openspec/config.yaml` com a regra do Archify; verificar com `openspec validate --all --strict`.
- [x] 3.4 Adicionar `.archify/` ao `.gitignore` e verificar com `git check-ignore -v .archify/exemplo`.

## 4. Adoção em projetos existentes

- [x] 4.1 Atualizar `scripts/adopt-standard.ps1` para copiar `docs/diagrams/README.md` e testar em diretório temporário com `AGENTS.md` e `.gitignore` preexistentes, confirmando cópia do guia, preservação dos arquivos existentes, `config.yaml` sem `skillsScope` e saída sem erros.

## 5. Verificação final e publicação

- [x] 5.1 Executar `openspec validate --all --strict` e `pre-commit run --all-files` no repositório e confirmar que ambos passam sem alterações pendentes.
- [ ] 5.2 Revisar o diff, commitar com Conventional Commit, fazer push para `origin/main` e confirmar que os workflows de CI e Segurança concluem com sucesso no GitHub.

## Workflow follow-up

- Arquivar a change com `openspec-archive-change` após a revisão e o CI verde, atualizando `openspec/specs/`.
