# ADR-0001: Archify como padrão para documentação visual e diagramas

- **Status**: Aceita
- **Data**: 2026-12-28
- **Decisores**: Denio Negrão (@negraodenio)
- **Relacionado a**: change OpenSpec `integrate-archify`; `docs/diagrams/README.md`

## Contexto

A documentação de arquitetura, fluxos e modelos precisa de diagramas atualizados, revisáveis e legíveis offline. Diagramas Mermaid escritos à mão ficam dispersos, não passam por validação de layout nem trazem evidência de fonte, e tendem a divergir do código.

O [Archify](https://github.com/tt-a1i/archify) (v3.5.0, Apache-2.0) é uma Skill para agentes de IA que transforma descrições ou código em HTML interativo, autocontido e validado em 10 tipos de diagrama (architecture, workflow, sequence, dataflow, lifecycle, ERD, class, tree, timeline e waterfall), com evidência de fonte opt-in e Code Analysis de repositórios. Requer Node.js 18+.

## Decisão

Adotar o **Archify** como ferramenta obrigatória para diagramas de documentação em todos os projetos do padrão:

- Skills `archify` e `archify-pr` instaladas globalmente via instalador oficial (`npx -y skills@latest add https://archify.si ... --global --copy --yes`) para OpenCode, Claude Code, Codex, Cursor e GitHub Copilot, com Node.js LTS como pré-requisito.
- Diagramas de documentação são produzidos com a skill `archify` e versionados em `docs/diagrams/` como `<nome>.<tipo>.json` (fonte) + `<nome>.html` (artefato), com `meta.locale: "pt-BR"`.
- Mermaid escrito à mão não é mais o padrão para diagramas de documentação.
- `.archify/` (sessões e ledgers locais) fica fora do Git.
- A regra é registrada na regra global do OpenCode (`~/.config/opencode/AGENTS.md`), em `AGENTS.md`, `docs/STANDARDS.md`, `docs/ARCHITECTURE.md`, `docs/REVIEW_CHECKLIST.md`, no `context` do `openspec/config.yaml` e propagada por `scripts/adopt-standard.ps1`.

**Fora do escopo:** configurar `archify-action` na CI, instalar para Devin/Gemini CLI e converter diagramas legados.

## Alternativas consideradas

| Alternativa | Vantagens | Desvantagens / motivo da rejeição |
| --- | --- | --- |
| Mermaid escrito à mão | Texto simples, renderização nativa no GitHub | Sem validação de layout, sem interatividade/exportação rica, sem Code Analysis e sujeito a divergência manual |
| D2, PlantUML ou draw.io | Ecossistema maduro de diagramas | Edição/validação menos integrada aos agentes; sem Skill pronta para os cinco agentes; mais configuração por projeto |
| Archify (escolhida) | HTML interativo e validado offline, 10 tipos, Code Analysis, Skill oficial para os agentes, evidência de fonte | Exige Node.js 18+, HTMLs maiores no Git e atualização manual das skills |

## Consequências

**Positivas**

- Documentação visual padronizada, validada e utilizável offline em qualquer projeto.
- Agentes conseguem criar e atualizar diagramas com evidência do código e diagnóstico arquitetural.
- Uma única convenção de armazenamento e revisão, propagada pelo template e pelo script de adoção.

**Negativas / riscos e mitigações**

- Node.js LTS passa a ser um runtime global adicional → versão fixada em LTS e verificada por `node --version` e pelo `doctor` do Archify.
- HTMLs aumentam o tamanho do repositório → manter o JSON fonte enxuto e versionar apenas diagramas destinados à documentação.
- `.archify/` e diagramas com evidência podem conter trechos de código → `.archify/` no `.gitignore` e revisão obrigatória do diff antes do commit.
- Skills instaladas globalmente não são atualizadas automaticamente → documentar o comando de reinstalação e revisar quando o Archify evoluir.
- Diagramas podem ficar defasados em relação ao código → revisão no checklist e avaliação futura do `archify-action` na CI.

## Plano de validação

- `node "$env:USERPROFILE\.agents\skills\archify\bin\archify.mjs" doctor` deve reportar `Archify is ready.` (verificado em 2026-12-28).
- `openspec validate --all --strict` e `pre-commit run --all-files` devem passar no template.
- `scripts/adopt-standard.ps1` deve copiar `docs/diagrams/README.md` em projeto temporário sem sobrescrever arquivos existentes.
- Reavaliar em 90 dias (ou no primeiro projeto que gerar diagramas) a adoção, o tamanho dos artefatos e a necessidade de `archify-action` na CI.
