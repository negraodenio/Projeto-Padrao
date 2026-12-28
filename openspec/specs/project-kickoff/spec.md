# project-kickoff Specification

## Purpose

Define como o padrão garante que projetos comecem com contexto suficiente, perguntas pertinentes e premissas explícitas antes da primeira proposta de mudança.

## Requirements

### Requirement: Perguntas pertinentes no início do projeto

Antes de propor a primeira mudança de um projeto novo — ou de uma frente sem contexto registrado —, o agente SHALL fazer perguntas pertinentes sobre problema e objetivo, usuários, escopo, dados/privacidade/segurança, stack e restrições, qualidade/testes e operação/entrega. O agente MUST NOT inventar requisitos sem resposta; respostas, premissas explícitas e perguntas em aberto SHALL ser registradas na proposta ou no design da mudança.

#### Scenario: Início de projeto novo

- **WHEN** um projeto é criado a partir do template e o usuário pede a primeira mudança
- **THEN** o agente SHALL consultar `docs/PROJECT_KICKOFF.md`, fazer as perguntas relevantes e registrar as respostas antes de propor a implementação.

#### Scenario: Pergunta sem resposta

- **WHEN** algum ponto necessário não for respondido pelo usuário
- **THEN** o agente MUST registrar a premissa adotada ou a pergunta em aberto na proposta/design, sem apresentá-la como requisito confirmado.

#### Scenario: Projeto com contexto já registrado

- **WHEN** o projeto já possui respostas de kickoff ou decisões documentadas
- **THEN** o agente SHALL reutilizar esse contexto e perguntar apenas o que estiver faltando ou tiver mudado.

### Requirement: Guia de kickoff versionado e propagado

O template SHALL manter `docs/PROJECT_KICKOFF.md` com o questionário, um modelo de registro de respostas e um checklist de arranque. `AGENTS.md`, `CONTRIBUTING.md`, `README.md` e a regra global `~/.config/opencode/AGENTS.md` SHALL orientar o uso do guia, e `scripts/adopt-standard.ps1` SHALL copiá-lo para projetos existentes sem sobrescrever arquivos já existentes.

#### Scenario: Projeto novo recebe o guia

- **WHEN** um repositório é criado a partir do template
- **THEN** `docs/PROJECT_KICKOFF.md` SHALL estar presente e referenciado na documentação de entrada e no guia de contribuição.

#### Scenario: Adoção em projeto existente

- **WHEN** `scripts/adopt-standard.ps1` é executado em um projeto que ainda não tem o guia
- **THEN** o guia SHALL ser copiado para `docs/PROJECT_KICKOFF.md` e arquivos existentes MUST permanecer inalterados.

#### Scenario: Regra global carregada

- **WHEN** um agente inicia uma sessão em qualquer projeto desta máquina
- **THEN** a regra global SHALL instruí-lo a fazer perguntas pertinentes no início do projeto e a não inventar requisitos.

### Requirement: Regras de proposta registram premissas

`openspec/config.yaml` SHALL incluir, nas regras de `proposal`, a exigência de declarar premissas, decisões em aberto e perguntas não respondidas.

#### Scenario: Proposta em elaboração

- **WHEN** uma proposta é criada ou revisada no template
- **THEN** ela SHALL explicitar premissas e perguntas em aberto que ainda condicionem o escopo ou o design.
