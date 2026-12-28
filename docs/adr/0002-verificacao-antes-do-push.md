# ADR-0002: Verificação unificada antes do push e validação local de commits

- **Status**: Aceita
- **Data**: 2026-12-28
- **Decisores**: Denio Negrão (@negraodenio)
- **Relacionado a**: change OpenSpec `kickoff-and-push-gates`; `scripts/verify.mjs`; `scripts/check-commit-msg.mjs`; `.pre-commit-config.yaml`; `.github/workflows/ci.yml`

## Contexto

O template já tinha hooks `pre-commit` de higiene, validação OpenSpec na CI e a regra de Conventional Commits documentada, mas nada garantia que os testes tivessem rodado antes de um `git push`. Falhas de teste só apareciam na CI, depois do envio, e mensagens de commit fora do padrão não eram barradas localmente. O projeto é agnóstico de stack: precisa de um portão de qualidade que funcione em Node, Python, Go, Rust, .NET ou stacks próprias, sem duplicar lógica entre máquina e CI.

O Node.js LTS já é pré-requisito global do padrão desde a adoção do Archify (ADR-0001), e o `pre-commit` já é a ferramenta de hooks do template.

## Decisão

Adotar `scripts/verify.mjs` (Node ESM, sem dependências) como ponto único de verificação local e de CI:

- valida `openspec validate --all --strict` quando `openspec/` existe;
- executa os testes definidos em `verify.config.json` (`testCommands`) ou detectados automaticamente em `package.json` (`scripts.test` útil), pytest, Go, Rust e .NET;
- falha quando nenhum teste está definido, salvo `allowNoTests: true` explícito;
- falha se o Git rastreia `.env` ou `.env.*` diferente de `.env.example`.

`.pre-commit-config.yaml` passa a definir `default_install_hook_types: [pre-commit, pre-push, commit-msg]`, `stages: [pre-commit]` explícito nos hooks de higiene e dois hooks locais:

- `verify-before-push` no estágio `pre-push`, executando `node scripts/verify.mjs`;
- `commit-msg-conventional` no estágio `commit-msg`, executando `scripts/check-commit-msg.mjs` para validar Conventional Commits (tipos de `CONTRIBUTING.md`, escopo opcional, `!` para breaking change e exceções `Merge`, `Revert`, `fixup!`, `squash!`).

A instalação passa a ser documentada com `pre-commit install --hook-type pre-commit --hook-type pre-push --hook-type commit-msg`. A CI ganha o job `verify` com Node.js LTS e OpenSpec CLI, executando o mesmo `node scripts/verify.mjs`. Os scripts são testados com `node:test` em `scripts/tests/` via `npm test`. O script `scripts/adopt-standard.ps1` propaga `scripts/verify.mjs` e `scripts/check-commit-msg.mjs` (além do guia de kickoff) sem sobrescrever arquivos existentes; `package.json` não é copiado para não impor Node a projetos de outras stacks.

## Alternativas consideradas

| Alternativa | Vantagens | Desvantagens / motivo da rejeição |
| --- | --- | --- |
| Só CI (gate remoto) | Nenhum hook local | Feedback tardio; push com teste quebrado chega ao remoto |
| Scripts específicos por stack | Comandos nativos | Duplicação entre hook e CI; difícil manter no template agnóstico |
| Husky ou lefthook | Populares em projetos JS/Go | Exigem dependência/instalação por projeto; não se encaixam em stacks que não usam Node no runtime |
| `.githooks/` nativo com `core.hooksPath` | Sem pre-commit | Perde os hooks de higiene/segurança já configurados e exige configuração manual do Git |
| `verify.mjs` + hooks do `pre-commit` + CI (escolhida) | Um comando local e remoto; testável; sem dependências | Exige Node 18+ (já global) e instalador dos três estágios |

## Consequências

**Positivas**

- Push com teste, OpenSpec ou `.env` irregular é bloqueado antes de sair da máquina.
- O mesmo comando (`node scripts/verify.mjs`) é usado localmente, no hook e na CI.
- Commits fora de Conventional Commits são rejeitados com exemplos acionáveis.
- Projetos de stacks diferentes usam detecção automática ou `verify.config.json` sem alterar o script.

**Negativas / riscos e mitigações**

- Detection pode não cobrir uma stack exótica → o script falha com orientação para `verify.config.json`; nunca passa silenciosamente sem testes.
- Push pode ficar mais lento em suítes grandes → comandos podem ser ajustados em `verify.config.json`; a CI usa o mesmo portão por desenho.
- `pre-commit install` sem os três `--hook-type` deixa estágios desligados → `default_install_hook_types` faz o `pre-commit install` simples já instalar os três, e o comando completo está documentado em `CONTRIBUTING.md`, `README.md` e `docs/PROJECT_KICKOFF.md`.
- `--no-verify` é possível → documentado como exceção justificada, nunca o padrão.
- Mais um `package.json` no template → privado, sem dependências, usado apenas para `npm test` dos próprios scripts.

## Plano de validação

- `npm test` deve passar com os testes de `scripts/verify.mjs` e `scripts/check-commit-msg.mjs` (verificado em 2026-12-28).
- `node scripts/verify.mjs` deve retornar zero no template e falhar em cenários de teste falhando, ausência de testes e `.env` rastreado (coberto por testes de integração).
- `pre-commit run --hook-stage pre-push --all-files` e `pre-commit run --hook-stage commit-msg --commit-msg-filename <arquivo>` devem validar os estágios locais.
- O job `verify` da CI deve concluir com sucesso em `main`.
- Reavaliar se algum projeto adotado precisar de runner não coberto ou se o tempo do hook `pre-push` se tornar um problema.
