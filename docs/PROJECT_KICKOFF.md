# Kickoff do Projeto

Guia para começar um projeto novo (ou uma frente nova em um projeto existente) com contexto suficiente para planejar, especificar e construir com qualidade.

## Quando usar

- Ao criar um projeto a partir do template `Projeto-Padrao`.
- Ao iniciar a primeira change em um projeto que ainda não tem contexto registrado.
- Ao adotar o padrão em um projeto existente.
- Ao iniciar uma frente que muda escopo, stack, dados, segurança ou operação.

## Regra para agentes de IA

Antes de criar a primeira proposta OpenSpec de um projeto novo — ou de uma frente sem contexto registrado —, o agente **deve** fazer as perguntas pertinentes abaixo e **nunca** inventar respostas. O que não for respondido deve ser registrado como premissa explícita ou pergunta em aberto na proposta (`proposal.md`) ou no design (`design.md`). Se o projeto já tiver respostas de kickoff, decisões em ADR ou specs, reutilize esse contexto e pergunte apenas o que estiver faltando ou tiver mudado.

## Perguntas pertinentes

### 1. Problema e objetivo

- Qual problema real o projeto resolve e por que agora?
- Quem é o público-alvo e quais são suas principais dores?
- Como saberemos que o projeto deu certo (métrica ou resultado observável)?
- Há prazo, orçamento ou restrição externa relevante?

### 2. Escopo

- O que precisa existir no primeiro incremento (MVP)?
- O que está explicitamente fora do escopo?
- Quais requisitos são inegociáveis e quais são desejáveis?

### 3. Usuários e fluxos

- Quais são os perfis de usuário e permissões?
- Quais fluxos precisam funcionar ponta a ponta primeiro?
- Qual o volume, frequência de uso e condições de rede esperadas?
- Existem integrações com sistemas externos? Quais contratos e limites?

### 4. Dados, privacidade e segurança

- Quais dados serão coletados, armazenados e exibidos?
- Há dados pessoais, sensíveis ou sujeitos a LGPD/GDPR? Como serão tratados?
- Como será feita autenticação e autorização? Quem pode acessar o quê?
- Qual a política de retenção, backup, exportação e exclusão?
- Quais ameaças ou abusos são relevantes para o domínio?

### 5. Stack e restrições técnicas

- Linguagem, frameworks, banco de dados e ferramentas preferidos ou obrigatórios?
- Existe stack legada ou padronização da organização a respeitar?
- Onde será hospedado e como será o deploy (cloud, on-premise, desktop)?
- Há restrições de licença, desempenho, acessibilidade, idioma ou custo?

### 6. Qualidade e testes

- Quais tipos de teste são necessários (unitário, integração, E2E, segurança)?
- Há cobertura mínima, linters, formatadores ou typechecker exigidos?
- Como os testes serão executados localmente e na CI?
- Será usado `verify.config.json` ou o runner detectado automaticamente? (ver `docs/TESTING.md`)

### 7. Operação e entrega

- Quais ambientes existem (desenvolvimento, staging, produção)?
- Como será feita observabilidade (logs, métricas, tracing, alertas)?
- Há SLA, requisitos de disponibilidade ou recuperação?
- Qual a estratégia de release e rollback? Quem aprova a release?

### 8. Riscos, premissas e decisões

- Quais são os maiores riscos técnicos ou de negócio?
- Quais decisões já foram tomadas e por quê?
- Existem dependências externas, prazos ou aprovações pendentes?
- Que perguntas ainda estão em aberto?

### 9. IA, agentes e guardrails

Obrigatória quando o projeto usar LLM, RAG, agentes, tool calling ou automação com modelos; caso contrário, registre explicitamente "não se aplica".

- Onde e como o projeto usa LLM, RAG, agentes ou automação com modelos? Qual provedor e quais ferramentas?
- Quais dados (incluindo PII) são enviados a modelos ou ferramentas externas? Como são classificados, minimizados, retidos e descartados (LGPD, GDPR, EU AI Act)?
- Quais ações o modelo/agente pode executar? Quais são de alto impacto e exigem revisão humana ou confirmação?
- Como são tratados conteúdo externo (web, documentos, RAG, saída de ferramentas) e prompt injection direta e indireta?
- Quais guardrails de `docs/GUARDRAILS.md` se aplicam? Quais testes de guardrail (injection, tool calling, saída de modelo, PII/segredos, recusa/fallback, limites, red team) serão executados via `guardrailCommands`?
- Quem revisa prompts, modelos, mudanças de guardrail e decisões sensíveis? Qual é a trilha de auditoria, a política de retenção e o canal de contestação?
- Quais limites de uso/custo, timeout, fallback e monitoramento serão definidos?

## Modelo de respostas

Copie o modelo para `docs/` (por exemplo, `docs/PROJECT_BRIEF.md`) ou registre as respostas diretamente na primeira proposal OpenSpec:

```md
# Brief do projeto: <nome>

## Problema e objetivo
<problema, público e métrica de sucesso>

## Estoque de escopo
- No escopo (MVP): ...
- Fora do escopo: ...

## Usuários e fluxos críticos
...

## Dados, privacidade e segurança
...

## Stack e restrições
...

## Qualidade e testes
- Comandos de teste: ...
- Ferramentas de lint/typecheck: ...

## Operação e entrega
...

## IA, agentes e guardrails
- Uso de LLM/RAG/agentes (ou "não se aplica"): ...
- Dados/PII e privacidade: ...
- Guardrails e testes de guardrail (`guardrailCommands`): ...
- Revisão humana, auditoria e limites: ...

## Premissas
- ...

## Perguntas em aberto
- ...
```

## Checklist de arranque (projeto novo)

- [ ] Renomear o projeto (README, `package.json`, metadados) e ajustar licença e autoria.
- [ ] Responder às perguntas pertinentes e registrar o brief em `docs/` ou na primeira proposal.
- [ ] Definir a stack e os comandos de teste; criar `verify.config.json` se a detecção automática não cobrir o projeto.
- [ ] Se o projeto usar IA/agentes: responder às perguntas de IA/guardrails, seguir `docs/GUARDRAILS.md` e configurar `guardrailCommands` em `verify.config.json`.
- [ ] Instalar as ferramentas globais: OpenSpec, Node.js LTS, Archify e Python + `pre-commit`.
- [ ] Instalar os hooks locais: `pre-commit install --hook-type pre-commit --hook-type pre-push --hook-type commit-msg`.
- [ ] Rodar `node scripts/verify.mjs` antes do primeiro push.
- [ ] Configurar proteção da branch `main` no GitHub (PR obrigatório, CI verde, revisão, histórico linear).
- [ ] Gerar o documento/diagrama da arquitetura com Archify em `docs/diagrams/` (ver `docs/diagrams/README.md`).
- [ ] Criar a primeira change OpenSpec com `/openspec-propose` a partir do contexto registrado.

## Projeto existente sem o padrão

1. Rode `scripts/adopt-standard.ps1` (ver `README.md`) para copiar os arquivos ausentes sem sobrescrever os existentes.
2. Instale os hooks locais com o comando completo acima e rode `node scripts/verify.mjs`.
3. Responda às perguntas que ainda não estiverem documentadas e registre premissas e perguntas em aberto.
4. Ajuste `verify.config.json` se os testes não forem detectados automaticamente.
