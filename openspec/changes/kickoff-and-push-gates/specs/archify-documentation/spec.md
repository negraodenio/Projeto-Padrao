# Spec Delta

## MODIFIED Requirements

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

## ADDED Requirements

### Requirement: Documento de visão geral da stack em Archify

O template SHALL manter uma página explicativa Archify da stack padrão em `docs/diagrams/stack-padrao.html`, com o rascunho fonte em `docs/diagrams/stack-padrao.archify.md`, referenciada na documentação de entrada, e atualizada quando a stack mudar.

#### Scenario: Stack documentada

- **WHEN** um leitor consulta o README ou a documentação de diagramas
- **THEN** ele SHALL encontrar referência à página HTML `docs/diagrams/stack-padrao.html` e ao seu fonte.

#### Scenario: Página da stack desatualizada

- **WHEN** um componente da stack padrão muda (ferramenta, fluxo ou portão de qualidade)
- **THEN** a página `stack-padrao` SHALL ser atualizada com Archify na mesma mudança.
