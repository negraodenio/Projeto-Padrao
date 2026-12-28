# Diagramas e Documentos Visuais (Archify)

Diagramas deste projeto — arquitetura, workflow, sequência, data flow, ciclo de vida, ERD, classes, árvore, timeline e waterfall — e páginas explicativas (Explainer) são produzidos com a skill **[Archify](https://github.com/tt-a1i/archify)** (`archify`), nunca com Mermaid escrito à mão.

O Archify gera um **HTML autocontido, interativo e validado** e mantém o fonte versionado: **JSON tipado** para diagramas nativos ou **Markdown (`.archify.md`)** para páginas explicativas. Ele é instalado globalmente em `~/.agents/skills/archify` (cópia em `~/.claude/skills/archify`) e exige Node.js 18+.

## Convenção de arquivos

Todo artefato versionado vive em `docs/diagrams/` com dois arquivos de mesmo nome base:

```text
docs/diagrams/
├── README.md
├── arquitetura-sistema.architecture.json   # diagrama: fonte tipada (revisável e revalidável)
├── arquitetura-sistema.html                # artefato entregue (abre offline no navegador)
├── stack-padrao.archify.md                 # explicativo: rascunho fonte da página
└── stack-padrao.html                       # página explicativa entregue
```

- `<nome>` em `kebab-case`, descritivo do sistema, fluxo ou documento.
- **Diagramas nativos:** fonte `<nome>.<tipo>.json` + `<nome>.html`; `<tipo>` é `architecture`, `workflow`, `sequence`, `dataflow`, `lifecycle`, `erd`, `class`, `tree`, `timeline` ou `waterfall`.
- **Páginas explicativas (Explainer):** fonte `<nome>.archify.md` + `<nome>.html`; a página leva conclusão no topo, painéis com diagramas/tabelas/passos e `@meta locale=pt-BR`.
- Use `meta.locale: "pt-BR"` e `meta.quality_profile: "showcase"` no JSON (ou `@meta locale=pt-BR` no Explainer), salvo indicação contrária.
- Referencie o HTML na documentação afetada (por exemplo, `docs/ARCHITECTURE.md` → `[Diagrama de arquitetura](diagrams/arquitetura-sistema.html)` e `README.md` → `[Visão geral da stack](docs/diagrams/stack-padrao.html)`).

A página explicativa da stack padrão deste template é [`stack-padrao.html`](stack-padrao.html), com fonte em [`stack-padrao.archify.md`](stack-padrao.archify.md).

## Como gerar

Peça ao agente na linguagem natural, usando a skill `archify`:

```text
Use a skill archify para gerar o diagrama de arquitetura do sistema e salvar em docs/diagrams/arquitetura-sistema.html com o fonte JSON em docs/diagrams/arquitetura-sistema.architecture.json.
```

O agente cuida do `draft`/autoria, `validate`/`finalize` e entrega do HTML. Comandos úteis para conferência manual (após `node bin/archify.mjs doctor`):

```powershell
node "$env:USERPROFILE\.agents\skills\archify\bin\archify.mjs" doctor
node "$env:USERPROFILE\.agents\skills\archify\bin\archify.mjs" validate architecture "docs\diagrams\arquitetura-sistema.architecture.json" --quality showcase --json
node "$env:USERPROFILE\.agents\skills\archify\bin\archify.mjs" deliver architecture "docs\diagrams\arquitetura-sistema.architecture.json" "docs\diagrams\arquitetura-sistema.html" --quality showcase --json
```

### Página explicativa (Explainer)

Use o Explainer quando o objetivo for **explicar** a stack, um fluxo, uma decisão ou um plano em uma página única com diagramas, tabelas e passos — não apenas desenhar um diagrama. O pedido direto já gera a página:

```text
Use a skill archify no modo Explainer para atualizar docs/diagrams/stack-padrao.archify.md e gerar docs/diagrams/stack-padrao.html.
```

Validação e entrega (o `finalize` valida, entrega o HTML atomicamente e confere o artefato; inclua `--repo-root` quando o rascunho usar `@code`/fontes do repositório):

```powershell
node "$env:USERPROFILE\.agents\skills\archify\bin\archify.mjs" finalize explainer "docs\diagrams\stack-padrao.archify.md" "docs\diagrams\stack-padrao.html" --repo-root . --quality showcase --json
```

- O rascunho `.archify.md` segue a linguagem de Explainer do Archify (conclusão no topo, até quatro razões, painéis `##`, `@meta locale=pt-BR`, `@workflow`/`@sequence`/`@steps`/`@facts`/`@callout` etc.).
- Versione sempre o par `<nome>.archify.md` + `<nome>.html`; não versione `.archify/` nem recibos locais de entrega/finalização.
- Se um diagrama nativo dentro do Explainer precisar de evolução própria, ele pode ser extraído para `<nome>.<tipo>.json` + `<nome>.html` e referenciado no documento.

Para diagnóstico de saúde do código (acoplamento, ciclos, hotspots), use a skill `archify` com **Code Analysis**:

```text
Use archify Code Analysis on this repository: show module coupling, dependency cycles and hotspots.
```

## Privacidade e revisão

- **Nunca commite `.archify/`**: a pasta guarda sessões e ledgers locais que podem conter trechos de código. Ela está no `.gitignore`, junto com os recibos locais (`*.delivery.json`, `*.finalize*.json`).
- **Não edite o HTML gerado à mão**: regere a partir do fonte. O `.pre-commit-config.yaml` exclui `docs/diagrams/*.html` dos hooks de higiene (são artefatos validados e podem passar de 1 MB).
- Diagramas e páginas com evidência de fonte citam caminhos e linhas do repositório; revise JSON, `.archify.md` e HTML antes do commit para confirmar que não expõem dados sensíveis.
- Rode `pre-commit run --all-files` e `node scripts/verify.mjs` antes de commitar/push; revisões de documentação devem conferir se o diagrama ou a página continua coerente com o código e a stack.
