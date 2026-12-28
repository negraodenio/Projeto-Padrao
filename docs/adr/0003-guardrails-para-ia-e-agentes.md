# ADR-0003: Guardrails para agentes e sistemas de IA como camada do padrão

- **Status**: Aceita
- **Data**: 2026-12-28
- **Decisores**: Denio Negrão (@negraodenio)
- **Relacionado a**: change OpenSpec `ai-guardrails`; `docs/GUARDRAILS.md`; `docs/TESTING.md`; `scripts/verify.mjs`; `openspec/changes/ai-guardrails/`

## Contexto

O padrão já tinha segurança por padrão, OpenSpec, Archify, kickoff e verificação antes do push, mas os guardrails para IA e agentes estavam restritos a quatro bullets no `SECURITY.md`. O usuário apontou que guardrails não apareciam na stack entregue.

Faltavam: política acionável para agentes que operam no repositório (prompt injection em conteúdo externo, confirmação antes de ações destrutivas ou com efeito externo, segredos/PII em ferramentas externas); roteiro de guardrails para features de IA (OWASP Top 10 for LLM Applications, LGPD/GDPR/EU AI Act, auditoria, human-in-the-loop); perguntas de kickoff e checklist de revisão sobre IA; e um mecanismo para declarar testes de guardrail no portão de verificação.

## Decisão

1. Adotar **`docs/GUARDRAILS.md`** como política canônica, cobrindo regras para agentes no repositório e guardrails para features de IA, com tabela de riscos (OWASP Top 10 for LLM Applications), fronteiras de confiança, privacidade/governança, testes e checklists. `SECURITY.md` continua sendo a política de segurança e reporte de vulnerabilidades e aponta para `docs/GUARDRAILS.md`.
2. Reforçar as regras de agente nos pontos de entrada: `AGENTS.md`, regra global `~/.config/opencode/AGENTS.md`, `CONTRIBUTING.md`, `SECURITY.md` e `.github/PULL_REQUEST_TEMPLATE.md` — conteúdo externo é dado não confiável; confirmação explícita para ações destrutivas, irreversíveis, privilegiadas ou com efeito externo; nunca enviar segredos/PII a ferramentas ou modelos externos; revisar código gerado por IA.
3. Levar IA/guardrails ao kickoff (`docs/PROJECT_KICKOFF.md`), ao checklist de revisão (`docs/REVIEW_CHECKLIST.md`), à arquitetura (`docs/ARCHITECTURE.md`), aos padrões (`docs/STANDARDS.md`) e ao `openspec/config.yaml`.
4. Estender `scripts/verify.mjs` com **`guardrailCommands`** opcional em `verify.config.json` (lista de comandos de shell não vazios), executado após os testes; falha do comando ou configuração inválida bloqueia `pre-push` e CI. Sem a chave, a etapa é registrada como ignorada.
5. Documentar os testes de guardrail em `docs/TESTING.md`, propagar `docs/GUARDRAILS.md` via `scripts/adopt-standard.ps1` sem sobrescrita, registrar a mudança no `CHANGELOG.md` e adicionar um painel de guardrails na página Archify `docs/diagrams/stack-padrao.html`.

## Alternativas consideradas

| Alternativa | Vantagens | Desvantagens / motivo da rejeição |
| --- | --- | --- |
| Expandir apenas `SECURITY.md` | Um documento a menos | Mistura política de segurança/reporte com engenharia de guardrails; fica longo e difícil de manter |
| Política em wiki ou documento externo | Editável sem deploy | Não versionada, não revisada em PR, não copiada pelo script de adoção |
| Só regras no prompt global | Nada a manter no repositório | Não versionado, fácil de esquecer, não chega a outros agentes/CI |
| Framework de guardrails de terceiros | Muitos recursos prontos | Específico de fornecedor; o projeto é agnóstico de stack e precisa de política + testes plugáveis |
| `docs/GUARDRAILS.md` + regras nos pontos de entrada + `guardrailCommands` (escolhida) | Fonte única, visível em todos os agentes, testável no mesmo portão local/CI, sem dependências | Exige manter documento e comandos de guardrail nos projetos com IA |

## Consequências

**Positivas**

- Guardrails deixam de ser bullets soltos: viram política versionada, perguntas de kickoff, gates de revisão e etapa opcional de verificação.
- Agentes recebem regras claras sobre conteúdo externo, ações sensíveis, segredos/PII e código gerado por IA.
- Projetos com IA podem declarar a suíte de guardrail (prompt injection, tool calling, PII, red team) no mesmo `verify.mjs` que roda no hook e na CI.
- A página Archify da stack mostra a camada de guardrails junto dos demais portões.

**Negativas / riscos e mitigações**

- Documento longo pode ser ignorado → resumo acionável nos pontos de entrada, checklists curtos e painel na página da stack.
- `guardrailCommands` mal configurado → validação estrita e testes unitários/CLI; mensagem de erro acionável.
- Falsa sensação de segurança → a política afirma que guardrails são defesa em profundidade e exigem revisão, testes e monitoramento contínuos.
- Projetos sem IA não precisam configurar `guardrailCommands` (etapa ignorada, sem falha).

## Plano de validação

- `npm test` com testes de `guardrailCommands` (configuração válida, inválida, comando aprovado, comando reprovado e ausência da chave) — verificado em 2026-12-28.
- `node scripts/verify.mjs` no template passa com `Guardrails` ignorado; em diretório temporário com `guardrailCommands` passa quando o comando retorna zero e falha quando retorna diferente de zero.
- `scripts/adopt-standard.ps1` copia `docs/GUARDRAILS.md` sem sobrescrever arquivo existente (testado em diretório temporário).
- `openspec validate --all --strict` e `pre-commit run --all-files` passam; `docs/diagrams/stack-padrao.html` é regenerado com Archify (`finalize explainer`) com `diagnostics: []`.
- Reavaliar quando o padrão adotar classificação de risco de IA por projeto (EU AI Act) ou ferramenta de avaliação/red team integrada à CI.
