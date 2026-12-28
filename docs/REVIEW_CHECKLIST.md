# Checklist de Revisão e Definition of Done

## Definition of Done

Uma mudança só é considerada concluída quando:

- [ ] O comportamento está especificado em `openspec/changes/<nome>/` e a change foi revisada antes da implementação.
- [ ] O código segue `docs/STANDARDS.md` e `.editorconfig`.
- [ ] Testes cobrem os critérios de aceitação e passam localmente e na CI.
- [ ] `openspec validate --all --strict` passa.
- [ ] Documentação afetada (README, docs, `.env.example`) foi atualizada.
- [ ] Diagramas afetados foram gerados ou atualizados com Archify em `docs/diagrams/` (JSON fonte + HTML) e referenciados na documentação.
- [ ] ADR foi criado quando houve decisão arquitetural relevante.
- [ ] Não há segredos, tokens, dados pessoais ou arquivos temporários no diff.
- [ ] Commits seguem Conventional Commits e o histórico está legível.
- [ ] PR revisado por pelo menos uma pessoa (quando aplicável) e CI verde.
- [ ] Change arquivada com `openspec-archive-change`, atualizando `openspec/specs/`.

## Revisão de código — o que checar

**Correção e requisitos**
- [ ] A implementação satisfaz a proposta, specs delta e critérios de aceitação.
- [ ] Casos de borda e caminhos de erro foram tratados.
- [ ] Não há mudanças de comportamento fora do escopo declarado.

**Design e manutenibilidade**
- [ ] Responsabilidades bem separadas; sem abstrações desnecessárias.
- [ ] Nomes claros e consistentes com o restante do projeto.
- [ ] Sem código morto, duplicação evitável ou dependências injustificadas.
- [ ] Diagramas de documentação seguem a convenção de `docs/diagrams/` e refletem o comportamento atual do código.

**Segurança**
- [ ] Entradas externas validadas; saídas escapadas; consultas parametrizadas.
- [ ] Autenticação/autorização verificadas onde necessário.
- [ ] Nenhum segredo em código, logs, mensagens de erro ou fixtures.
- [ ] Nenhum arquivo de `.archify/` (sessões/ledgers locais) no diff; diagramas versionados apenas em `docs/diagrams/`.
- [ ] Permissões de CI e de acesso são mínimas.
- [ ] Para sistemas de IA: prompt injection, tool calling, PII, trilha de auditoria e avaliação foram verificados (ver `SECURITY.md`).

**Testes e operação**
- [ ] Testes determinísticos, legíveis e focados em comportamento.
- [ ] Logs e erros úteis para diagnóstico, sem ruído excessivo.
- [ ] Configuração e migrações (se houver) são reproduzíveis e reversíveis.

> Comentários de revisão devem ser específicos, acionáveis e respeitosos; diferencie bloqueantes de sugestões (`nit:`).
