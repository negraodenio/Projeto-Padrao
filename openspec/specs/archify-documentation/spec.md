# archify-documentation Specification

## Purpose

Define como o padrão de desenvolvimento exige e verifica o uso do Archify para documentação visual e diagramas em todos os projetos.

## Requirements

### Requirement: Skills do Archify disponíveis globalmente

O ambiente de desenvolvimento SHALL disponibilizar as skills `archify` e `archify-pr` globalmente para os agentes suportados (OpenCode, Claude Code, Codex, Cursor e GitHub Copilot), com o runtime Node.js 18 ou superior e verificação `doctor` bem-sucedida.

#### Scenario: Verificação de disponibilidade

- **WHEN** o desenvolvedor executa a verificação `doctor` da skill instalada
- **THEN** o resultado SHALL indicar prontidão para geração de diagramas e diagnósticos de arquitetura.

#### Scenario: Pré-requisito ausente

- **WHEN** o Node.js 18 ou superior não está disponível no PATH
- **THEN** o uso do Archify MUST falhar com orientação para instalar o runtime, sem produzir artefatos corrompidos.

### Requirement: Diagramas de documentação produzidos com Archify

A documentação do projeto que exigir diagrama (arquitetura, workflow, sequência, data flow, ciclo de vida, ERD, classes, árvore, timeline ou waterfall) SHALL ser produzida com a skill Archify, e não com diagramas Mermaid escritos manualmente.

#### Scenario: Documentar arquitetura do sistema

- **WHEN** um agente ou pessoa for documentar a arquitetura ou um fluxo do projeto
- **THEN** o diagrama SHALL ser gerado com Archify em HTML interativo e validado antes de ser referenciado na documentação.

### Requirement: Artefatos versionados em docs/diagrams

Os diagramas de documentação SHALL ser armazenados em `docs/diagrams/`, mantendo o JSON fonte e o HTML gerado versionados no repositório. Páginas explicativas (modo Explainer do Archify) SHALL manter o rascunho fonte `<nome>.archify.md` e o HTML `<nome>.html` versionados no mesmo diretório. Sessões e ledgers locais do Archify (`.archify/`) MUST NOT ser versionados.

#### Scenario: Novo diagrama versionado

- **WHEN** um diagrama Archify é concluído para documentação
- **THEN** o par JSON fonte e HTML SHALL existir em `docs/diagrams/` e ser referenciado na documentação afetada.

#### Scenario: Nova página explicativa versionada

- **WHEN** uma página explicativa Archify é concluída para documentação
- **THEN** o par `<nome>.archify.md` e `<nome>.html` SHALL existir em `docs/diagrams/` e ser referenciado na documentação afetada.

#### Scenario: Sessão privada ignorada

- **WHEN** o Archify cria arquivos locais em `.archify/`
- **THEN** o Git MUST ignorá-los e eles não podem aparecer no diff.

### Requirement: Padrão propagado a todos os projetos

O padrão global e o template `Projeto-Padrao` SHALL registrar a obrigatoriedade do Archify na documentação, e o script de adoção SHALL copiar a convenção de `docs/diagrams/` para projetos existentes sem sobrescrever arquivos.

#### Scenario: Adoção em projeto existente

- **WHEN** `scripts/adopt-standard.ps1` é executado em um projeto sem a convenção de diagramas
- **THEN** o guia de `docs/diagrams/` SHALL ser criado e arquivos existentes MUST permanecer inalterados.

#### Scenario: Regra global carregada

- **WHEN** um agente inicia uma sessão em qualquer projeto desta máquina
- **THEN** a regra global SHALL instruí-lo a usar Archify para documentação visual.

### Requirement: Documento de visão geral da stack em Archify

O template SHALL manter uma página explicativa Archify da stack padrão em `docs/diagrams/stack-padrao.html`, com o rascunho fonte em `docs/diagrams/stack-padrao.archify.md`, referenciada na documentação de entrada, e atualizada quando a stack mudar.

#### Scenario: Stack documentada

- **WHEN** um leitor consulta o README ou a documentação de diagramas
- **THEN** ele SHALL encontrar referência à página HTML `docs/diagrams/stack-padrao.html` e ao seu fonte.

#### Scenario: Página da stack desatualizada

- **WHEN** um componente da stack padrão muda (ferramenta, fluxo ou portão de qualidade)
- **THEN** a página `stack-padrao` SHALL ser atualizada com Archify na mesma mudança.
