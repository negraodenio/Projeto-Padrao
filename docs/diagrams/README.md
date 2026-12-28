# Diagramas de Documentação (Archify)

Diagramas deste projeto — arquitetura, workflow, sequência, data flow, ciclo de vida, ERD, classes, árvore, timeline e waterfall — são produzidos com a skill **[Archify](https://github.com/tt-a1i/archify)** (`archify`), nunca com Mermaid escrito à mão.

O Archify gera um **HTML autocontido, interativo e validado**, e mantém o **JSON fonte** tipado para revisão e edição. Ele é instalado globalmente em `~/.agents/skills/archify` (cópia em `~/.claude/skills/archify`) e exige Node.js 18+.

## Convenção de arquivos

Todo diagrama versionado vive em `docs/diagrams/` com dois arquivos de mesmo nome base:

```text
docs/diagrams/
├── README.md
├── arquitetura-sistema.architecture.json   # fonte tipada (revisável e revalidável)
└── arquitetura-sistema.html                # artefato entregue (abre offline no navegador)
```

- `<nome>` em `kebab-case`, descritivo do sistema ou fluxo.
- `<tipo>` é o tipo nativo do Archify (`architecture`, `workflow`, `sequence`, `dataflow`, `lifecycle`, `erd`, `class`, `tree`, `timeline` ou `waterfall`).
- Use `meta.locale: "pt-BR"` e `meta.quality_profile: "showcase"` no JSON, salvo indicação contrária.
- Referencie o HTML na documentação afetada (por exemplo, `docs/ARCHITECTURE.md` → `[Diagrama de arquitetura](diagrams/arquitetura-sistema.html)`).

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

Para diagnóstico de saúde do código (acoplamento, ciclos, hotspots), use a skill `archify` com **Code Analysis**:

```text
Use archify Code Analysis on this repository: show module coupling, dependency cycles and hotspots.
```

## Privacidade e revisão

- **Nunca commite `.archify/`**: a pasta guarda sessões e ledgers locais que podem conter trechos de código. Ela está no `.gitignore`.
- Diagramas com evidência de fonte citam caminhos e linhas do repositório; revise JSON e HTML antes do commit para confirmar que não expõem dados sensíveis.
- Rode `pre-commit run --all-files` antes de commitar; revisões de documentação devem conferir se o diagrama continua coerente com o código.
