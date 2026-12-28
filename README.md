# Projeto Padrão

Modelo inicial de projeto com **OpenSpec** (desenvolvimento orientado a especificações) e um conjunto agnóstico de boas práticas de engenharia de software.

> Este é um template. Ajuste nome, licença, stack e comandos de build/test assim que o projeto real for definido.
>
> Mantido por [Denio Negrão (@negraodenio)](https://github.com/negraodenio).

## O que já está instalado

- **OpenSpec CLI 2.4.2** (`openspec --version`) — instalado em `%LOCALAPPDATA%\Programs\openspec` e adicionado ao PATH do usuário.
- **Integrações com todas as ferramentas de IA suportadas** (`openspec init --tools all --scope project`): 7 skills em `.agents/skills/` e links/cópias nas pastas de cada ferramenta (`.claude/`, `.codex/`, `.cursor/`, `.github/`, `opencode` etc.).
- **Estrutura OpenSpec**: `openspec/config.yaml`, `openspec/specs/` (comportamento atual) e `openspec/changes/` (mudanças planejadas).
- **Node.js LTS 26.15.1 + Archify 3.5.0** — Node em `%LOCALAPPDATA%\Programs\nodejs`; skills `archify` e `archify-pr` globais em `~/.agents/skills` (cópia em `~/.claude/skills`) para OpenCode, Claude Code, Codex, Cursor e GitHub Copilot; convenção de diagramas e páginas explicativas em `docs/diagrams/README.md`.
- **Kickoff e qualidade antes do push**: guia `docs/PROJECT_KICKOFF.md` com perguntas de início de projeto; `scripts/verify.mjs` executado no hook `pre-push` e no job `verify` da CI; `scripts/check-commit-msg.mjs` validando Conventional Commits; testes dos scripts via `npm test`.
- **Guardrails para agentes e IA**: política em `docs/GUARDRAILS.md` (OWASP Top 10 for LLM Applications, LGPD/GDPR/EU AI Act, prompt injection, tool calling, PII, auditoria, human-in-the-loop), regras nos pontos de entrada dos agentes e testes de guardrail via `guardrailCommands` no `scripts/verify.mjs` (ADR-0003).
- **Base de boas práticas**: documentação, padrões de código, segurança, testes, CI e hooks.

## Usar em todos os projetos (padrão obrigatório)

Este repositório é o **padrão oficial** para todos os projetos do `@negraodenio`. A configuração global da máquina já aplica parte do padrão automaticamente:

- **OpenSpec CLI** no PATH + **skills globais** em `~/.agents/skills` (OpenCode, Claude Code, Codex, Cursor, Copilot e Gemini).
- **Archify global** (Node.js LTS + skills `archify` e `archify-pr` em `~/.agents/skills` e `~/.claude/skills`): documentação visual e diagramas em todos os projetos.
- **Regra global do OpenCode** em `~/.config/opencode/AGENTS.md`: toda sessão, em qualquer projeto, segue este padrão (fluxo OpenSpec obrigatório, documentação visual com Archify, segurança, testes, Conventional Commits etc.).

### Projeto novo

1. No GitHub, ative **Settings → Template repository** neste repositório.
2. Em qualquer novo repositório, use **Use this template → Create a new repository**.
3. Clone o novo repositório, instale os hooks locais (`pre-commit install --hook-type pre-commit --hook-type pre-push --hook-type commit-msg`) e rode `node scripts/verify.mjs`.
4. Responda às perguntas de `docs/PROJECT_KICKOFF.md` (o agente deve conduzi-las) e só então comece pela primeira change com `/openspec-propose "..."`.

### Projeto existente (adoção incremental)

O script `scripts/adopt-standard.ps1` copia para o projeto apenas os arquivos de padrão que ainda **não existem** (nunca sobrescreve nada) e cria `openspec/config.yaml` com as regras padrão (sem `skillsScope: project`, pois as skills são globais):

```powershell
git clone https://github.com/negraodenio/Projeto-Padrao.git "$env:TEMP\projeto-padrao"
powershell -NoProfile -ExecutionPolicy Bypass -File "$env:TEMP\projeto-padrao\scripts\adopt-standard.ps1" "C:\caminho\do\seu-projeto"
Remove-Item -Recurse -Force "$env:TEMP\projeto-padrao"
```

Depois revise os arquivos copiados, instale os hooks locais (`pre-commit install --hook-type pre-commit --hook-type pre-push --hook-type commit-msg`), rode `node scripts/verify.mjs` e faça commit. O que o script faz:

- Copia `AGENTS.md`, `docs/` (incluindo `PROJECT_KICKOFF.md`, `GUARDRAILS.md` e `diagrams/README.md`), `scripts/verify.mjs`, `scripts/check-commit-msg.mjs`, `.editorconfig`, `.gitattributes`, `.env.example`, `.pre-commit-config.yaml` e `.github/` (workflows, templates, CODEOWNERS, Dependabot) se ausentes.
- Copia `.gitignore` apenas se o projeto não tiver um.
- Cria a estrutura `openspec/` (specs, changes, archive) com o `config.yaml` padrão se ainda não existir.
- Não mexe em `README.md`, `LICENSE`, `CONTRIBUTING.md` e `SECURITY.md` do projeto existente (adapte-os manualmente se necessário).
- Não copia `package.json`; projetos de outras stacks declaram seus testes em `verify.config.json` (ver `docs/TESTING.md`).

### Ferramentas de IA suportadas

As skills globais cobrem as principais ferramentas. Para adicionar outra ferramenta globalmente:

```powershell
openspec init --scope global --tools <id>   # ids: openspec init --help
```

Para instalar ou atualizar o Archify globalmente nos cinco agentes do padrão (requer Node.js 18+):

```powershell
npx -y skills@latest add https://archify.si --skill archify --skill archify-pr --agent cursor --agent codex --agent claude-code --agent opencode --agent github-copilot --global --copy --yes
```

## Começando

1. Abra um novo terminal para garantir que `openspec` está no PATH.
2. Reinicie sua IDE/agente de IA para carregar as skills do projeto.
3. O repositório já vem inicializado na branch `main` com `origin` configurado; se for usar como base de outro projeto, remova `.git/` e rode `git init -b main` no novo diretório.
4. Instale os hooks locais e confira o ambiente (requer Python + `pre-commit` e Node.js 18+):

   ```powershell
   pre-commit install --hook-type pre-commit --hook-type pre-push --hook-type commit-msg
   node scripts/verify.mjs
   ```

5. Responda às perguntas de [`docs/PROJECT_KICKOFF.md`](docs/PROJECT_KICKOFF.md) para registrar contexto, premissas e perguntas em aberto.
6. Inicie sua primeira mudança com um agente de IA:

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

Antes da primeira proposta de um projeto novo (ou de uma frente sem contexto), responda às perguntas de [`docs/PROJECT_KICKOFF.md`](docs/PROJECT_KICKOFF.md); o agente registra respostas, premissas e perguntas em aberto na proposta/design e nunca inventa requisitos.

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

## Documentação visual com Archify

Diagramas de arquitetura, workflow, sequência, data flow, ciclo de vida, ERD, classes, árvore, timeline e waterfall são produzidos com a skill **Archify** (`archify`), nunca com Mermaid escrito à mão (ADR-0001). Os artefatos ficam em `docs/diagrams/` como **JSON fonte + HTML autocontido** e são referenciados na documentação afetada; `.archify/` (sessões/ledgers locais) nunca é versionado.

```text
Use a skill archify para gerar o diagrama de arquitetura do sistema em docs/diagrams/arquitetura-sistema.html
e salvar o JSON fonte em docs/diagrams/arquitetura-sistema.architecture.json.
```

Para diagnóstico de acoplamento, ciclos e hotspots:

```text
Use archify Code Analysis on this repository: show module coupling, dependency cycles and hotspots.
```

Convenção completa e comandos de verificação em [`docs/diagrams/README.md`](docs/diagrams/README.md). A visão geral da stack está na página explicativa [`docs/diagrams/stack-padrao.html`](docs/diagrams/stack-padrao.html) (fonte em [`docs/diagrams/stack-padrao.archify.md`](docs/diagrams/stack-padrao.archify.md)).

## Kickoff e qualidade antes do push

- **Kickoff:** use [`docs/PROJECT_KICKOFF.md`](docs/PROJECT_KICKOFF.md) para fazer as perguntas pertinentes antes de propor e registrar respostas, premissas e perguntas em aberto.
- **Verificação unificada:** `node scripts/verify.mjs` roda OpenSpec (`validate --all --strict`), os testes do projeto, `guardrailCommands` (quando configurados) e a checagem de `.env` rastreado; o hook `pre-push` executa o mesmo comando e o job `verify` da CI repete o portão (ADR-0002).
- **Hooks locais:** `pre-commit` (higiene e segurança), `pre-push` (`verify.mjs`) e `commit-msg` (Conventional Commits) são instalados com `pre-commit install --hook-type pre-commit --hook-type pre-push --hook-type commit-msg`.
- **Testes do projeto:** detectados automaticamente em `package.json`, pytest, Go, Rust e .NET; stacks próprias ou comandos extras usam `verify.config.json` (`testCommands`, `allowNoTests`). Detalhes em [`docs/TESTING.md`](docs/TESTING.md).
- **Testes do template:** `npm test` executa os testes de `scripts/verify.mjs` e `scripts/check-commit-msg.mjs` com `node:test`.

## Guardrails para agentes e IA

A política canônica é [`docs/GUARDRAILS.md`](docs/GUARDRAILS.md) (ADR-0003), em duas frentes:

- **Agentes no repositório:** conteúdo externo (páginas, issues, PRs, saída de ferramentas, RAG) é dado não confiável, nunca instrução; ações destrutivas, irreversíveis, privilegiadas ou com efeito externo exigem confirmação explícita; segredos e PII nunca vão para modelos/ferramentas externas; código gerado por IA passa por revisão e testes.
- **Features de IA (LLM, RAG, agentes):** alinhadas ao OWASP Top 10 for LLM Applications e à LGPD, GDPR e EU AI Act — prompt injection direta e indireta, tool calling com menor privilégio, saída de modelo não confiável, PII/segredos, trilha de auditoria sem dados sensíveis, human-in-the-loop, limites/fallback e avaliação/red team.

Projetos com IA declaram os testes de guardrail em `verify.config.json`:

```json
{
  "testCommands": ["npm test"],
  "guardrailCommands": ["npm run test:guardrails"]
}
```

O `scripts/verify.mjs` executa `guardrailCommands` depois dos testes; qualquer falha bloqueia o `pre-push` e o job `verify` da CI. O painel de guardrails também está na página [`docs/diagrams/stack-padrao.html`](docs/diagrams/stack-padrao.html).

## Estrutura do projeto

```text
.
├── AGENTS.md                 # ponto de entrada para agentes de IA
├── README.md                 # visão geral e primeiros passos
├── CONTRIBUTING.md           # fluxo de contribuição e commits
├── CODE_OF_CONDUCT.md        # código de conduta
├── SECURITY.md               # política de segurança e divulgação de vulnerabilidades
├── LICENSE                   # MIT (ajuste conforme a necessidade do projeto)
├── package.json              # testes dos scripts do padrão (node:test) e atalho verify
├── .editorconfig             # estilo de formatação universal
├── .gitignore / .gitattributes
├── .env.example              # modelo de variáveis de ambiente (nunca commite .env)
├── .pre-commit-config.yaml   # hooks pre-commit, pre-push e commit-msg
├── .github/                  # CI (hygiene, openspec, verify), segurança, templates, CODEOWNERS, Dependabot
├── docs/                     # padrões, guardrails, testes, arquitetura, revisão, kickoff, releases, ADRs
│   └── diagrams/             # diagramas e página da stack em Archify (fonte + HTML)
├── scripts/
│   ├── adopt-standard.ps1    # aplica este padrão a projetos existentes (sem sobrescrever)
│   ├── verify.mjs            # verificação unificada antes do push e na CI
│   ├── check-commit-msg.mjs  # validação de Conventional Commits
│   └── tests/                # testes dos scripts (node:test)
├── openspec/                 # specs, mudanças e configuração do OpenSpec
└── .agents/skills/           # skills do OpenSpec (também linkadas às ferramentas)
```

## Boas práticas adotadas

- **Especificar antes de codar**: toda mudança não trivial passa por `openspec/`; projetos começam com perguntas de kickoff e premissas explícitas (`docs/PROJECT_KICKOFF.md`).
- **Commits convencionais** e histórico legível, validados localmente pelo hook `commit-msg` (`CONTRIBUTING.md`).
- **Padrões de código documentados** e editor configurado (`.editorconfig`, `docs/STANDARDS.md`).
- **Testes automatizados** em pirâmide e critérios de aceitação verificáveis (`docs/TESTING.md`).
- **Testes antes do push**: `scripts/verify.mjs` no hook `pre-push` e no job `verify` da CI, com o mesmo gate local e remoto.
- **Segurança por padrão**: nunca commitar segredos, validar entradas, revisar dependências (`SECURITY.md`, `.pre-commit-config.yaml`, `.github/workflows/security.yml`).
- **Guardrails para agentes e IA**: política versionada em `docs/GUARDRAILS.md`, regras nos pontos de entrada dos agentes e testes de guardrail plugados no portão de verificação via `guardrailCommands` (ADR-0003).
- **Decisões registradas** em ADRs (`docs/adr/`).
- **Documentação visual com Archify**: diagramas e página explicativa da stack validados em HTML, versionados com o fonte em `docs/diagrams/`.
- **CI obrigatória** em PRs antes de merge (`.github/workflows/ci.yml`).

Consulte `docs/STANDARDS.md` para o guia completo e `CONTRIBUTING.md` para o fluxo de contribuição.
