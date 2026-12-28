# Estratégia de Testes

## Pirâmide de testes

```text
        /\
       /  \     E2E / aceitação (poucos, lentos, cobrem fluxos críticos)
      /----\
     /integração\  módulos juntos, I/O controlado
    /----------\
   /   unitários \  rápidos, determinísticos, maioria da base
  /______________\
```

- **Unitários**: uma unidade, isolados de I/O/rede/tempo; rápidos e determinísticos.
- **Integração**: validam contratos entre módulos e com dependências reais ou fakes fiéis.
- **E2E / aceitação**: validam os critérios de aceitação das specs do OpenSpec em fluxos ponta a ponta.

## Regras

- Todo requisito em `openspec/changes/<nome>/specs/` deve ter critério de aceitação testável.
- Escreva testes que verifiquem **comportamento**, não detalhes de implementação.
- Teste casos de sucesso, limites e falhas (entrada inválida, ausência de recurso, erro de dependência).
- Nenhum teste depende de ordem de execução, horário do sistema, rede externa ou dados mutáveis compartilhados.
- Use dados mínimos e explícitos (fixtures/factories) em vez de massa gigante e opaca.
- Corrija falhas de teste investigando a causa; **nunca** desabilite ou enfraqueça um teste para fazer o CI passar sem justificativa documentada.
- Faça testes de regressão para cada bug corrigido.

## Nomenclatura e organização

- Espelhe a estrutura do código-fonte (`src/foo.py` → `tests/test_foo.py`, `src/foo.ts` → `src/foo.test.ts`).
- Nomeie testes como afirmações de comportamento: `deve_rejeitar_token_expirado`, `returnsEmptyListWhenNoMatches`.

## Cobertura e verificação local

- Cobertura é sinal de diagnóstico, não meta por si só: priorize caminhos críticos e de risco.
- Antes de abrir PR, execute a suíte completa e os linters da stack.
- A CI deve executar os mesmos comandos de verificação usados localmente.
- Inclua testes de segurança básicos quando aplicável: validação de entrada, autorização e ausência de segredos em logs/respostas.
