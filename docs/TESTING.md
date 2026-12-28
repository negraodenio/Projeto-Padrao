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

## Verificação antes do push (`scripts/verify.mjs`)

`node scripts/verify.mjs` é o ponto único de verificação local e de CI. Ele executa, nesta ordem:

1. **OpenSpec** — `openspec validate --all --strict` quando existe `openspec/` (localiza a CLI no PATH, em `%LOCALAPPDATA%\Programs\openspec` ou em `~/.local/bin`; pode ser sobrescrita com `OPENSPEC_BIN`).
2. **Testes** — comandos de `verify.config.json` (`testCommands`), se definidos; senão detecta automaticamente:
   - Node: `package.json` com `scripts.test` útil (ignora o placeholder do `npm init`) → `npm test`;
   - Python: configuração de pytest (`pytest.ini`, `pyproject.toml`, `setup.cfg`, `tox.ini`) ou arquivos `test_*.py`/`*_test.py` em `tests/` → `python -m pytest -q`;
   - Go: `go.mod` → `go test ./...`;
   - Rust: `Cargo.toml` → `cargo test`;
   - .NET: `*.sln` ou `*.csproj` na raiz → `dotnet test --nologo`.
3. **`.env` versionado** — falha se o Git rastreia `.env` ou `.env.*` diferente de `.env.example`.

Se nenhum teste for detectado ou configurado, o script **falha** com orientação — testes são obrigatórios no portão. Para declarar comandos próprios ou uma stack não detectada, crie `verify.config.json` na raiz:

```json
{
  "testCommands": [
    "pytest -q",
    "npm run test:integration"
  ],
  "allowNoTests": false
}
```

- `testCommands` (opcional): lista de comandos de shell executados na raiz, em ordem; tem precedência sobre a detecção automática.
- `allowNoTests` (opcional, padrão `false`): quando `true`, a ausência de testes gera apenas um aviso (use somente em projetos que ainda não têm suíte).
- `--root <diretório>` roda a verificação em outro diretório; `--allow-no-tests` equivale a `allowNoTests: true`; `VERIFY_ALLOW_NO_TESTS=1` tem o mesmo efeito.

### Hooks locais

```bash
pre-commit install --hook-type pre-commit --hook-type pre-push --hook-type commit-msg
```

| Estágio | Hook | Comando |
| --- | --- | --- |
| `pre-commit` | Higiene e segurança | hooks padrão do `.pre-commit-config.yaml` |
| `pre-push` | Verificação antes do push | `node scripts/verify.mjs` |
| `commit-msg` | Conventional Commits | `node scripts/check-commit-msg.mjs <arquivo-da-mensagem>` |

Para testar os estágios sem fazer push: `pre-commit run --hook-stage pre-push --all-files`. Os testes automatizados dos próprios scripts ficam em `scripts/tests/` e rodam com `npm test` (usando `node:test`, sem dependências).
