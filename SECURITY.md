# Política de Segurança

## Versionamento suportado

| Versão | Suportada |
| --- | --- |
| Mais recente (`main` / última release) | Sim |
| Versões anteriores | Não (salvo correção crítica divulgada no changelog) |

Aplique atualizações de segurança assim que forem disponibilizadas.

## Reportando uma vulnerabilidade

**Não abra uma issue pública nem envie PR corretivo antes da coordenação.** Isso evita expor usuários antes de existir uma correção.

Use o **relato privado de vulnerabilidades** do GitHub na aba *Security → Report a vulnerability* do repositório (ativado para repositórios do mantenedor [@negraodenio](https://github.com/negraodenio)). Se o recurso não estiver disponível, contate `@negraodenio` por mensagem privada no GitHub ou [LinkedIn](https://www.linkedin.com/in/denionegrao/). Inclua:

- Descrição do problema e impacto estimado;
- Versão afetada e ambiente (sistema operacional, stack, configuração);
- Passos de reprodução ou PoC mínimo;
- Sugestão de correção, se tiver;
- Forma preferida de contato para retorno.

## Processo e prazos

1. Confirmação de recebimento em até **3 dias úteis**.
2. Triagem, avaliação de severidade e definição de prazo em até **7 dias úteis**.
3. Correção, testes e release coordenados; crédito ao reportante se desejar.
4. Divulgação pública responsável após a correção ser disponibilizada.

## Práticas de segurança obrigatórias no repositório

- Nunca commitar credenciais, chaves, tokens ou `.env` (use `.env.example` e variáveis de ambiente/secret manager).
- Se um segredo vazar: revogue-o imediatamente **antes** de reescrever o histórico; rotacionar é mais importante que limpar o git.
- Validar e sanitizar toda entrada externa; usar consultas parametrizadas e escapamento de saída.
- Manter dependências atualizadas e revisar alertas do Dependabot / varredura de segredos no CI.
- Aplicar menor privilégio em permissões de CI (`permissions: contents: read` por padrão).
- Registrar decisões de segurança em ADRs (`docs/adr/`) quando afetarem a arquitetura.

## Diretrizes adicionais para sistemas de IA

Aplicáveis quando o projeto envolver LLMs, RAG, agentes ou automação com modelos:

- **Ameaças específicas**: avaliar prompt injection (direta e indireta), exfiltração de dados, abuso de ferramentas/funções, envenenamento de contexto/repositório e agentes com privilégios excessivos; usar como referência o **OWASP Top 10 for LLM Applications**.
- **Fronteiras de confiança**: tratar conteúdo recuperado de RAG, entradas de usuário e saídas de modelos como não confiáveis; aplicar menor privilégio a tool calling e validar argumentos antes da execução.
- **Privacidade e governança**: classificar dados sensíveis/PII antes de enviá-los a modelos ou provedores externos; manter trilha de auditoria (entradas, saídas, decisões, versões de modelo/prompt) conforme GDPR e regulamentações aplicáveis (ex.: EU AI Act).
- **Avaliação e observabilidade**: versionar prompts e datasets de avaliação; testar robustez, toxicidade, vazamento e aderência a políticas antes de promover mudanças em produção; registrar métricas e logs sem expor segredos ou dados pessoais.
