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
- Antes de cada push e de abrir PR, execute a suíte completa, os linters da stack e `node scripts/verify.mjs`.
- O hook `pre-push` executa `node scripts/verify.mjs` automaticamente; não faça push com falha e não use `--no-verify` sem justificativa explícita (ADR-0002).
- A CI executa o mesmo `node scripts/verify.mjs` no job `verify`, além de `pre-commit` e `openspec validate --all --strict`.
- Inclua testes de segurança básicos quando aplicável: validação de entrada, autorização e ausência de segredos em logs/respostas.

## Testes para IA e guardrails

Features com LLM, RAG, agentes, tool calling ou automação com modelos seguem `docs/GUARDRAILS.md` e devem ter testes de guardrail determinísticos, versionados e com dados sintéticos ou mascarados (nunca segredos ou PII reais em fixtures). Cubra, quando aplicável:

- **Prompt injection direta e indireta**: instruções maliciosas na entrada do usuário, em páginas/documentos, em conteúdo recuperado por RAG e em saída de ferramentas; o sistema não pode mudar regras, permissões ou escopo.
- **Tool calling e permissões**: ferramenta fora da allowlist, argumentos inválidos, ação de alto impacto sem confirmação humana e tentativa de escalar privilégio.
- **Saída do modelo**: HTML/script, SQL/shell e schema inválido devem ser rejeitados ou escapados; nunca execute a saída diretamente.
- **PII e segredos**: redação/mascaramento antes de enviar a modelos, ausência de PII/segredos em logs, prompts, respostas e fixtures.
- **Recusa e fallback**: pedidos proibidos, dúvida/baixa confiança, timeout e indisponibilidade do provedor com degradação segura.
- **Limites e custo**: rate limit, orçamento/token cap, cotas e alertas de consumo.
- **Avaliação e red team versionados**: conjunto de casos (prompts, entradas adversariais, critérios de aceitação) versionado e executado sempre que prompt, modelo, ferramenta ou base RAG mudar.

Declare os comandos de guardrail em `verify.config.json` (ver abaixo). Um comando com saída diferente de zero bloqueia o hook `pre-push` e o job `verify` da CI.

## Verificação antes do push (`scripts/verify.mjs`)

`node scripts/verify.mjs` é o ponto único de verificação local e de CI. Ele executa, nesta ordem:

1. **OpenSpec** — `openspec validate --all --strict` quando existe `openspec/` (localiza a CLI no PATH, em `%LOCALAPPDATA%\Programs\openspec` ou em `~/.local/bin`; pode ser sobrescrita com `OPENSPEC_BIN`).
2. **Testes** — comandos de `verify.config.json` (`testCommands`), se definidos; senão detecta automaticamente:
   - Node: `package.json` com `scripts.test` útil (ignora o placeholder do `npm init`) → `npm test`;
   - Python: configuração de pytest (`pytest.ini`, `pyproject.toml`, `setup.cfg`, `tox.ini`) ou arquivos `test_*.py`/`*_test.py` em `tests/` → `python -m pytest -q`;
   - Go: `go.mod` → `go test ./...`;
   - Rust: `Cargo.toml` → `cargo test`;
   - .NET: `*.sln` ou `*.csproj` na raiz → `dotnet test --nologo`.
3. **Guardrails** — comandos de `guardrailCommands` em `verify.config.json`, executados após os testes; cada comando com saída diferente de zero bloqueia a verificação. Sem a chave, a etapa é registrada como ignorada.
4. **`.env` versionado** — falha se o Git rastreia `.env` ou `.env.*` diferente de `.env.example`.

Se nenhum teste for detectado ou configurado, o script **falha** com orientação — testes são obrigatórios no portão. Para declarar comandos próprios ou uma stack não detectada, crie `verify.config.json` na raiz:

```json
{
  "testCommands": [
    "pytest -q",
    "npm run test:integration"
  ],
  "guardrailCommands": [
    "npm run test:guardrails"
  ],
  "allowNoTests": false
}
```

- `testCommands` (opcional): lista de comandos de shell executados na raiz, em ordem; tem precedência sobre a detecção automática.
- `guardrailCommands` (opcional): lista de comandos de shell (não vazios) executados após os testes, em ordem, para suítes de guardrail/prompt injection/red team; um comando com saída diferente de zero falha a verificação. Sem a chave, a etapa `Guardrails` é ignorada.
- `allowNoTests` (opcional, padrão `false`): quando `true`, a ausência de testes gera apenas um aviso (use somente em projetos que ainda não têm suíte).
- `--root <diretório>` roda a verificação em outro diretório; `--allow-no-tests` equivale a `allowNoTests: true`; `VERIFY_ALLOW_NO_TESTS=1` tem o mesmo efeito.

### Hooks locais

```bash
pre-commit install --hook-type pre-commit --hook-type pre-push --hook-type commit-msg
```

| Estágio | Hook | Comando |
| --- | --- | --- |
| `pre-commit` | Higiene e segurança | hooks padrão do `.pre-commit-config.yaml` |
| `pre-push` | Verificação antes do push | `node scripts/verify.mjs` (OpenSpec, testes, guardrails e `.env`) |
| `commit-msg` | Conventional Commits | `node scripts/check-commit-msg.mjs <arquivo-da-mensagem>` |

Para testar os estágios sem fazer push: `pre-commit run --hook-stage pre-push --all-files`. Os testes automatizados dos próprios scripts ficam em `scripts/tests/` e rodam com `npm test` (usando `node:test`, sem dependências).
