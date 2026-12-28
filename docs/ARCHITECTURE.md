# Arquitetura e Decisões

## Princípios

1. **Separação de responsabilidades**: agrupe código que muda pelo mesmo motivo; isole regras de negócio de infraestrutura.
2. **Dependências unidirecionais**: dependências apontam para dentro (camadas estáveis), nunca em ciclos.
3. **Contratos explícitos**: interfaces entre módulos/serviços são documentadas e versionadas.
4. **Falhas isoladas**: um componente degradado não derruba o sistema inteiro; times out, retries e circuit breakers onde faz sentido.
5. **Observabilidade**: logs estruturados, métricas e tracing suffices para diagnosticar incidentes sem expor dados sensíveis.
6. **Portabilidade**: evite acoplamento desnecessário a um fornecedor específico; mantenha pontos de integração isolados.
7. **Segurança por design**: menor privilégio, defesa em profundidade e validação de confiança nas fronteiras.

## Documento de decisão (ADR)

Decisões arquiteturais com impacto duradouro (escolha de stack, persistência, autenticação, mensageria, limits de confiança) devem ser registradas em `docs/adr/` usando `0000-template.md`, com número sequencial e status:

- `Proposta` — em discussão
- `Aceita` — aprovada e em vigor
- `Rejeitada` — descartada, com motivo
- `Supersedida por ADR-XXXX` — substituída posteriormente

ADRs são imutáveis após aceitos: para mudar uma decisão, crie um novo ADR que a supere.

## Relação com o OpenSpec

- `openspec/changes/<nome>/design.md` descreve o **design da mudança** (escopo limitado, antes da implementação).
- `openspec/specs/` descreve o **comportamento atual** do sistema, atualizado no arquivamento.
- `docs/adr/` guarda **decisões estruturais de longo prazo** e suas alternativas consideradas.

Quando uma mudança gerar uma decisão duradoura, crie o ADR na mesma change e referencie-o no design.

## Documentação visual com Archify

- Diagramas de arquitetura, workflow, sequência, data flow, ciclo de vida, ERD, classes, árvore, timeline e waterfall são produzidos com a skill **Archify** (`archify`), conforme o ADR-0001.
- Os artefatos ficam em `docs/diagrams/` como **JSON fonte + HTML autocontido** (`<nome>.<tipo>.json` + `<nome>.html`), com `meta.locale: "pt-BR"`, e são referenciados na documentação afetada. Páginas explicativas (Explainer) usam `<nome>.archify.md` + `<nome>.html`.
- Mermaid escrito à mão não é usado para diagramas de documentação.
- Para diagnóstico de acoplamento, ciclos e hotspots, use o **Code Analysis** da skill `archify`.
- `.archify/` (sessões e ledgers locais, que podem conter trechos de código) nunca é versionado.
- Consulte `docs/diagrams/README.md` para a convenção e os comandos. A visão geral da stack está em `docs/diagrams/stack-padrao.html`.

## Verificação antes do push

- `scripts/verify.mjs` é o ponto único de verificação local e de CI: valida OpenSpec, executa os testes configurados/detectados e bloqueia `.env` rastreado pelo Git (ADR-0002).
- `.pre-commit-config.yaml` define os hooks `pre-commit` (higiene), `pre-push` (`verify.mjs`) e `commit-msg` (`scripts/check-commit-msg.mjs`), instalados com `pre-commit install --hook-type pre-commit --hook-type pre-push --hook-type commit-msg`.
- A CI executa o mesmo `node scripts/verify.mjs` no job `verify`, garantindo que o portão local e o remoto sejam idênticos.
- `docs/PROJECT_KICKOFF.md` define as perguntas e o checklist de início de projeto; `scripts/adopt-standard.ps1` propaga guia, scripts, hooks e CI para projetos existentes sem sobrescrever arquivos.
