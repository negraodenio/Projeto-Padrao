## Resumo

<!-- O que muda e por quê? Relacione a issue ou change OpenSpec, se houver. -->

- Issue: #
- OpenSpec change: `openspec/changes/<nome>/`

## Tipo de mudança

- [ ] `feat` — nova funcionalidade
- [ ] `fix` — correção
- [ ] `refactor` / `perf` — sem mudança de comportamento
- [ ] `docs` / `ci` / `build` / `chore`
- [ ] Mudança incompatível (`BREAKING CHANGE`)

## Como foi testado

<!-- Liste comandos executados e resultados. -->

- [ ] Testes automatizados passaram
- [ ] Lint/format passaram
- [ ] `node scripts/verify.mjs` (OpenSpec, testes, guardrails e `.env`)
- [ ] Verificação manual (descreva)

## Checklist

- [ ] Plano OpenSpec revisado antes da implementação (quando aplicável)
- [ ] Testes adicionados/atualizados para o comportamento
- [ ] Documentação e `.env.example` atualizados, se necessário
- [ ] ADR criado, se houve decisão arquitetural
- [ ] Sem segredos, tokens ou dados pessoais no diff
- [ ] Mudanças com IA/agentes: guardrails de `docs/GUARDRAILS.md` aplicados (prompt injection, tool calling, PII, auditoria) e `guardrailCommands` passando
- [ ] Commits seguem Conventional Commits
- [ ] `docs/REVIEW_CHECKLIST.md` revisado
