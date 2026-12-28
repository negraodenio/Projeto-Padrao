# Projeto Padrão

Modelo inicial de projeto com **OpenSpec** (desenvolvimento orientado a especificações) e um conjunto agnóstico de boas práticas de engenharia de software.

> Este é um template. Ajuste nome, licença, stack e comandos de build/test assim que o projeto real for definido.
>
> Mantido por [Denio Negrão (@negraodenio)](https://github.com/negraodenio).

## O que já está instalado

- **OpenSpec CLI 2.4.2** (`openspec --version`) — instalado em `%LOCALAPPDATA%\Programs\openspec` e adicionado ao PATH do usuário.
- **Integrações com todas as ferramentas de IA suportadas** (`openspec init --tools all --scope project`): 7 skills em `.agents/skills/` e links/cópias nas pastas de cada ferramenta (`.claude/`, `.codex/`, `.cursor/`, `.github/`, `opencode` etc.).
- **Estrutura OpenSpec**: `openspec/config.yaml`, `openspec/specs/` (comportamento atual) e `openspec/changes/` (mudanças planejadas).
- **Base de boas práticas**: documentação, padrões de código, segurança, testes, CI e hooks.

## Começando

1. Abra um novo terminal para garantir que `openspec` está no PATH.
2. Reinicie sua IDE/agente de IA para carregar as skills do projeto.
3. O repositório já vem inicializado na branch `main` com `origin` configurado; se for usar como base de outro projeto, remova `.git/` e rode `git init -b main` no novo diretório.
4. Inicie sua primeira mudança com um agente de IA:

   ```text
   /openspec-propose "descreva o que você quer construir"
   ```

   Em Codex CLI: `$openspec-propose "..."`. Em Kimi Code: `/skill:openspec-propose "..."`. Também é possível pedir em linguagem natural: "use o OpenSpec para propor esta mudança".

## Fluxo de trabalho com OpenSpec

```text
explore (opcional) → propose → apply → verify (opcional) → archive
```

| Etapa | Skill | O que faz |
| --- | --- | --- |
| Explorar | `openspec-explore` | Entender o problema e esclarecer requisitos antes de planejar |
| Propor | `openspec-propose` | Gera proposta, especificações delta, design e tarefas para revisão |
| Implementar | `openspec-apply-change` | Executa as tarefas da mudança conforme o plano aprovado |
| Verificar | `openspec-verify-change` | Confere a implementação contra a mudança antes de arquivar |
| Arquivar | `openspec-archive-change` | Atualiza `openspec/specs/` e move a mudança para `changes/archive/` |

Comandos úteis:

```bash
openspec list              # mudanças em andamento
openspec list --specs      # especificações vigentes
openspec view              # painel de specs e mudanças
openspec show <nome>       # detalhes de uma mudança ou spec
openspec validate --all --strict
openspec update            # atualiza CLI e skills (execute fora e dentro do projeto)
```

Regras de redação dos artefatos ficam em `openspec/config.yaml`; consulte `.agents/skills/openspec/references/project-config.md` antes de alterá-las.

## Estrutura do projeto

```text
.
├── AGENTS.md                 # ponto de entrada para agentes de IA
├── README.md                 # visão geral e primeiros passos
├── CONTRIBUTING.md           # fluxo de contribuição e commits
├── CODE_OF_CONDUCT.md        # código de conduta
├── SECURITY.md               # política de segurança e divulgação de vulnerabilidades
├── LICENSE                   # MIT (ajuste conforme a necessidade do projeto)
├── .editorconfig             # estilo de formatação universal
├── .gitignore / .gitattributes
├── .env.example              # modelo de variáveis de ambiente (nunca commite .env)
├── .pre-commit-config.yaml   # hooks locais de higiene e segurança
├── .github/                  # CI, templates de issue/PR, CODEOWNERS, Dependabot
├── docs/                     # padrões, testes, arquitetura, revisão, releases, ADRs
├── openspec/                 # specs, mudanças e configuração do OpenSpec
└── .agents/skills/           # skills do OpenSpec (também linkadas às ferramentas)
```

## Boas práticas adotadas

- **Especificar antes de codar**: toda mudança não trivial passa por `openspec/`.
- **Commits convencionais** e histórico legível (`CONTRIBUTING.md`).
- **Padrões de código documentados** e editor configurado (`.editorconfig`, `docs/STANDARDS.md`).
- **Testes automatizados** em pirâmide e critérios de aceitação verificáveis (`docs/TESTING.md`).
- **Segurança por padrão**: nunca commitar segredos, validar entradas, revisar dependências (`SECURITY.md`, `.pre-commit-config.yaml`, `.github/workflows/security.yml`).
- **Decisões registradas** em ADRs (`docs/adr/`).
- **CI obrigatória** em PRs antes de merge (`.github/workflows/ci.yml`).

Consulte `docs/STANDARDS.md` para o guia completo e `CONTRIBUTING.md` para o fluxo de contribuição.
