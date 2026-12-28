# Design

## Context

Ver `proposal.md` para motivação. Estado atual relevante:

- O template tem `SECURITY.md` com uma seção curta de diretrizes para sistemas de IA e `docs/REVIEW_CHECKLIST.md` com uma linha sobre IA; não há política dedicada, perguntas de kickoff sobre IA, itens no template de PR nem verificação dedicada.
- `scripts/verify.mjs` já roda OpenSpec, testes detectados/`verify.config.json` e checagem de `.env`; `verify.config.json` aceita `testCommands` e `allowNoTests`.
- `scripts/adopt-standard.ps1` copia uma lista explícita de arquivos do template sem sobrescrever.
- A página Archify `docs/diagrams/stack-padrao.archify.md` descreve a stack e é entregue como HTML validado.
- O padrão global `~/.config/opencode/AGENTS.md` exige segurança por padrão para IA, mas sem detalhamento operacional.

## Goals / Non-Goals

**Goals:**

- Uma política única, acionável e versionada (`docs/GUARDRAILS.md`) para agentes e para features de IA.
- Regras de agente visíveis em todos os pontos de entrada (AGENTS, regra global, SECURITY, CONTRIBUTING, PR template).
- IA/guardrails no kickoff, no checklist de revisão, nos testes e na verificação antes do push/CI via `guardrailCommands`.
- Decisão registrada em ADR-0003, propagada pelo script de adoção e visível na página Archify da stack.

**Non-Goals:**

- Instalar solução de guardrails de terceiros ou proxy de LLM.
- Implementar scanner de prompt injection ou red team automático no `verify.mjs`.
- Alterar permissões do OpenCode/browse.
- Definir política jurídica completa de LGPD/EU AI Act; o documento orienta e referencia as normas.

## Decisions

### 1. `docs/GUARDRAILS.md` como fonte canônica

O documento cobre duas frentes: (a) agentes que atuam no repositório; (b) features de IA do produto. A frente de features segue o **OWASP Top 10 for LLM Applications** como estrutura de riscos (prompt injection, vazamento de informação sensível, supply chain, data/model poisoning, output handling, excessive agency, system prompt leakage, vector/embedding weaknesses, misinformation, unbounded consumption), com guardrails, evidências e checklists. Inclui privacidade/governança (LGPD, GDPR, EU AI Act), auditoria, human-in-the-loop, limites e fallback.

- **Por quê:** o `SECURITY.md` continua sendo a política de segurança e reporte de vulnerabilidades; um documento dedicado evita misturar processo de divulgação com engenharia de guardrails e facilita leitura e atualização.
- **Alternativas:** só expandir `SECURITY.md` (fica longo e mistura responsabilidades); wiki externa (não versionada nem copiada pelo script de adoção).
- **Trade-off:** mais um documento para manter; `SECURITY.md` e `AGENTS.md` apontam para ele para evitar divergência.

### 2. Regras de agentes nos pontos de entrada

`AGENTS.md` e `~/.config/opencode/AGENTS.md` recebem regras curtas e obrigatórias: conteúdo externo é dado não confiável; confirmação antes de ações destrutivas/irreversíveis/privilegiadas/com efeito externo; nunca enviar segredos/PII a ferramentas ou modelos externos; revisar código gerado por IA. `CONTRIBUTING.md`, `SECURITY.md` e `.github/PULL_REQUEST_TEMPLATE.md` reforçam o checklist.

- **Por quê:** regras só no documento longo são esquecidas; cada ponto de entrada tem uma frase acionável que aponta para a política.
- **Alternativa:** apenas link para `docs/GUARDRAILS.md` (agentes que não abrem o link perdem a regra).

### 3. `guardrailCommands` opcional no `verify.config.json`

Adicionar `guardrailCommands` (lista de strings não vazias) ao `verify.config.json`. `verify.mjs` valida a configuração em `loadVerifyConfig`, executa os comandos após os testes de aplicação com `shell: true` na raiz e adiciona resultado `Guardrails — config: <comando>`; falha do comando ou configuração inválida retorna código 1/2 conforme o fluxo atual. Sem a chave, registra etapa ignorada.

- **Por quê:** dá um ponto único, local e de CI, para suítes de prompt injection/red team/PII sem acoplar o template a um framework de avaliação; o projeto declara o comando da sua stack.
- **Alternativas:** detectar automaticamente suítes de guardrail (frágil e inventa convenções); criar script `verify-guardrails.mjs` separado (duplica o portão e o hook `pre-push`).
- **Trade-off:** os comandos são confiados ao repositório (como `testCommands`); revisão de PR e CODEOWNERS continuam necessários. Projetos sem IA não precisam configurar nada.

### 4. Testes de guardrail documentados em `docs/TESTING.md`

Descrever os tipos de teste exigidos para IA/agentes (injection direta/indireta, tool calling e permissões, output handling, PII/segredos, recusa/fallback, limites, evaluation/red team versionada, dados sintéticos/determinísticos) e como plugar `guardrailCommands`.

- **Por quê:** a política só vira garantia quando existe evidência testável; o `verify.mjs` já roda os comandos configurados.

### 5. Integração no kickoff, revisão, ADR e Archify

- `docs/PROJECT_KICKOFF.md`: perguntas sobre uso de IA, dados/PII, alto impacto, guardrails e testes; item no checklist.
- `docs/REVIEW_CHECKLIST.md` e PR template: itens de guardrail; `docs/ARCHITECTURE.md` e `docs/STANDARDS.md` registram princípios de fronteira de confiança e output não confiável.
- **ADR-0003** em `docs/adr/0003-guardrails-para-ia-e-agentes.md` + índice.
- `scripts/adopt-standard.ps1`: incluir `docs/GUARDRAILS.md` na lista de arquivos copiados sem sobrescrita.
- Página `docs/diagrams/stack-padrao.archify.md`: novo painel `## Quais guardrails protegem agentes e sistemas de IA?` com tabela de riscos/guardrails/verificação, `@facts` com política/ADR/configuração e chamada de regra de ouro; atualizar conclusão, passos, portões e checklist; regenerar HTML via `finalize explainer`.

- **Por quê:** guardrails precisam ser visíveis onde as pessoas decidem e revisam; a página da stack é o mapa único do padrão.
- **Trade-off:** mais um painel na página; o HTML do Archify continua abaixo do limite de hooks por ser excluído de higiene.

## Risks / Trade-offs

- **[Documento longo e ignorado]** → resumo acionável em `AGENTS.md`/`SECURITY.md`, checklists curtos e link direto na página da stack; `docs/REVIEW_CHECKLIST.md` transforma itens em gates de PR.
- **[`guardrailCommands` mal configurado]** → validação estrita em `loadVerifyConfig` e testes unitários/CLI; falha com mensagem acionável.
- **[Falsa sensação de segurança]** → `docs/GUARDRAILS.md` deixa explícito que guardrails são defesa em profundidade e exigem revisão, testes e monitoramento contínuos; `guardrailCommands` é opcional e sinaliza quando não configurado.
- **[Divergência entre `SECURITY.md` e `GUARDRAILS.md`]** → `SECURITY.md` aponta a política canônica; revisão de PR inclui atualizar a página da stack quando guardrails mudarem.
- **[Dados reais em testes de guardrail]** → `docs/TESTING.md` exige dados sintéticos/mascarados e proíbe segredos/PII em fixtures.

## Migration Plan

1. Criar esta change (`openspec/changes/ai-guardrails/`).
2. Criar `docs/GUARDRAILS.md` e ADR-0003; atualizar índice de ADRs e referências em `SECURITY.md`, `AGENTS.md` e regra global.
3. Atualizar `docs/PROJECT_KICKOFF.md`, `docs/REVIEW_CHECKLIST.md`, `docs/TESTING.md`, `docs/ARCHITECTURE.md`, `docs/STANDARDS.md`, `CONTRIBUTING.md`, `README.md`, `docs/CHANGELOG.md`, PR template e `openspec/config.yaml`.
4. Implementar `guardrailCommands` em `scripts/verify.mjs` com testes em `scripts/tests/verify.test.mjs`; rodar `npm test` e `node scripts/verify.mjs`.
5. Atualizar `scripts/adopt-standard.ps1` e testar em diretório temporário (cópia de `docs/GUARDRAILS.md`, preservação de existentes).
6. Atualizar `docs/diagrams/stack-padrao.archify.md`, regenerar `docs/diagrams/stack-padrao.html` com `finalize explainer --repo-root . --quality showcase --json`, remover recibos locais e conferir `diagnostics`.
7. Rodar `npm test`, `node scripts/verify.mjs`, `pre-commit run --all-files`, `pre-commit run --hook-stage pre-push --all-files` e `openspec validate --all --strict`; commitar, fazer push, confirmar CI/Segurança verdes e arquivar a change.

**Rollback:** `git revert` do commit da mudança; os arquivos são aditivos e `guardrailCommands` é opcional, então projetos existentes não quebram. Remover os hooks não é necessário.

## Open Questions

Nenhuma bloqueante. Fica para depois avaliar `archify-action` na CI, integração com ferramenta de avaliação de LLM e classificação de risco de IA por projeto (EU AI Act).
