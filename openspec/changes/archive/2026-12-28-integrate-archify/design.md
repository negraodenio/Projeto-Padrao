# Design

## Context

Ver `proposal.md` para motivação. Estado atual relevante:

- `Projeto-Padrao` é o repositório-template com OpenSpec, documentação, CI e `scripts/adopt-standard.ps1`.
- A máquina tem OpenSpec 2.4.2, Git 2.56.1, Python 3.12.10 com `pre-commit` 4.7.0 e skills globais do OpenSpec em `~/.agents/skills`; **Node.js não está instalado**.
- Archify 3.5.0 (`tt-a1i/archify`, Apache-2.0) é uma Skill para agentes com CLI `node <skill>/bin/archify.mjs`, distribuída via `npx -y skills@latest add https://archify.si --skill archify --skill archify-pr --agent <agente> --global --copy --yes`. Requer Node.js 18+.
- Agentes-alvo do padrão: OpenCode, Claude Code, Codex, Cursor e GitHub Copilot. O instalador também suporta `devin` (na instalação nativa Windows sem `--global`), que não faz parte do padrão atual.

## Goals / Non-Goals

**Goals:**

- Tornar o Archify utilizável em qualquer projeto da máquina, com runtime e skills verificados.
- Fixar uma convenção única, versionável e revisável para diagramas de documentação.
- Propagar a convenção para projetos existentes pelo script de adoção, sem sobrescrever arquivos.
- Registrar a decisão em ADR e alinhar template, regra global e `openspec/config.yaml`.

**Non-Goals:**

- Configurar `archify-action` (drift guard de PR/CI) nesta mudança.
- Instalar para Devin, Gemini CLI ou outros agentes fora do padrão.
- Gerar diagramas para projetos existentes ou converter Mermaid legado automaticamente.
- Embutir o código do Archify no repositório ou criar um fork.

## Decisions

### 1. Node.js LTS como pré-requisito global

Instalar a versão LTS atual via `winget install -e --id OpenJS.NodeJS.LTS` (preferindo escopo de usuário; se o instalador exigir elevação, usar o ZIP portátil em `%LOCALAPPDATA%\Programs\nodejs` adicionado ao PATH do usuário, mesmo padrão do OpenSpec).

- **Por quê:** o Archify e o `npx skills` exigem Node 18+; Node também habilita ferramentas de JS no padrão.
- **Alternativas:** não instalar Node (inviável, bloqueia Archify); instalar versão Current (LTS é mais estável e suportada).
- **Trade-off:** mais um runtime global para manter atualizado; verificado por `node --version` e pelo `doctor` do Archify.

### 2. Instalação oficial das skills `archify` e `archify-pr` para os cinco agentes do padrão

Seguir o contrato do `llms.txt`: primeiro listar (`npx -y skills@latest add https://archify.si --list --full-depth`) e confirmar exatamente as skills `archify` e `archify-pr`; inspecionar os diretórios de destino em busca de conflitos não gerenciados; instalar com `--global --copy --yes` para `cursor`, `codex`, `claude-code`, `opencode` e `github-copilot`; validar com `node <diretório-instalado-do-archify>/bin/archify.mjs doctor`.

- **Por quê:** `--copy` evita problemas de symlink no Windows; `--global` atende o requisito de padrão em todos os projetos; o par `archify` + `archify-pr` é a distribuição oficial (o `archify-pr` é opcional para PRs e pode ser silenciado por regra).
- **Alternativas:** instalar por projeto (contraria o padrão global); clonar o repositório e copiar à mão (perde o gerenciamento do instalador e a descoberta de atualizações).
- **Trade-off:** atualizações são manuais (repetir o comando de instalação); `archify-pr` pode oferecer diagramas em PRs materiais — controlável por regra `[archify pr: on-demand]` se necessário.

### 3. Convenção de documentação visual

- Diagramas de documentação (arquitetura, workflow, sequência, data flow, ciclo de vida, ERD, classes, árvore, timeline, waterfall) são produzidos com Archify; Mermaid escrito à mão deixa de ser o padrão para esses casos.
- Artefatos versionados em `docs/diagrams/`: um JSON fonte e o HTML autocontido com o mesmo nome base (`<nome>.<tipo>.json` + `<nome>.html`), referenciados na documentação afetada (ex.: `docs/ARCHITECTURE.md`).
- `meta.locale: "pt-BR"` nos diagramas do padrão, salvo diagramas em outro idioma.
- `.archify/` (sessões/ledgers locais, que podem conter trechos de código) entra no `.gitignore` do template e é copiado/protegido nos projetos adotados apenas se o `.gitignore` ainda não existir (regra atual do script).
- Um guia `docs/diagrams/README.md` explica a convenção, comandos e privacidade; é copiado por `scripts/adopt-standard.ps1`.

- **Alternativas:** guardar apenas HTML (perde a fonte editável/validável); guardar apenas JSON (perde o diagrama pronto para abrir offline); saída em diretório separado por diagrama (mais navegação sem ganho real no template).
- **Trade-off:** HTMLs são arquivos maiores no Git; o JSON mantém a revisão textual e o `validate`/`deliver` do Archify.

### 4. Pontos de registro da regra

- `~/.config/opencode/AGENTS.md` (global, fora do repo): incluir Archify na lista de stack padrão e a regra de documentação visual.
- Template: `AGENTS.md`, `docs/STANDARDS.md` (seção Documentação), `docs/ARCHITECTURE.md` (seção própria), `docs/REVIEW_CHECKLIST.md` (DoD e revisão), `README.md` (instalado/uso/estrutura), `docs/diagrams/README.md`, `docs/adr/0001-archify-para-documentacao.md`, `docs/CHANGELOG.md`, `openspec/config.yaml` (`context`), `.gitignore` (`.archify/`).
- `scripts/adopt-standard.ps1`: adicionar `docs/diagrams/README.md` à lista copiada.

- **Por quê:** a regra precisa aparecer no ponto de entrada dos agentes, nos padrões e no checklist de revisão; o ADR registra a decisão arquitetural durável exigida pelo próprio padrão.

### 5. Verificação

- `node --version` (≥ 18) e `doctor` da skill instalada em cada agente.
- `openspec validate --all --strict` no template.
- `pre-commit run --all-files` no template.
- Execução do `scripts/adopt-standard.ps1` em diretório temporário, confirmando cópia de `docs/diagrams/README.md`, preservação de arquivos existentes e ausência de `skillsScope: project` no config adotado.
- `git check-ignore .archify/` (ou equivalente) confirmando a proteção.

## Risks / Trade-offs

- **[Conflito com skills já existentes em destino]** → listar e inspecionar diretórios antes de instalar; se houver arquivo não gerenciado em `archify`/`archify-pr`, parar e relatar sem `--force`.
- **[Node.js indisponível ou versão < 18]** → instalar LTS e validar `node --version`; o `doctor` do Archify confirma o runtime e a instalação.
- **[HTML de diagrama crescer no Git]** → manter JSON fonte pequeno e HTML autocontido; diagramas são artefatos de documentação versionados por natureza.
- **[Conteúdo sensível em saída do Archify]** → não commitar `.archify/`; revisar o diff de HTML/JSON antes do commit, pois diagramas de repositório podem citar caminhos e trechos de linha.
- **[Hooks de pre-commit em HTML/JSON gerados]** → rodar `pre-commit run --all-files`; corrigir eventuais formatações antes do commit.
- **[Regra global fora de controle de versão]** → README e template documentam os comandos para reproduzir a instalação; o template segue como fonte de verdade.
- **[`devin`/`gemini` não cobertos]** → documentar como adicionar depois; não ampliar o escopo agora.

## Migration Plan

1. Instalar Node.js LTS e confirmar `node --version` ≥ 18.
2. Descobrir, inspecionar destinos e instalar `archify` + `archify-pr` globalmente para os cinco agentes; rodar `doctor` em cada diretório instalado reportado.
3. Atualizar a regra global e os arquivos do template, incluindo ADR, guia de `docs/diagrams/` e script de adoção.
4. Validar (`openspec validate --all --strict`, `pre-commit run --all-files`, teste do script de adoção) e commitar/push.

**Rollback:** remover as skills instaladas com o próprio instalador (`npx -y skills@latest remove ...`, se suportado) ou excluir os diretórios `archify`/`archify-pr` nos agentes; desinstalar o Node.js se não for mais desejado; `git revert` do commit da mudança. `.archify/` permanece ignorado e local.

## Open Questions

Nenhuma bloqueante. Fica para uma mudança futura avaliar `archify-action` na CI para detectar drift entre diagramas e código.
