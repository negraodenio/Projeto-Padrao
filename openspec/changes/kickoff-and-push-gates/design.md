# Design

## Context

Ver `proposal.md` para motivação. Estado atual relevante:

- O template já tem OpenSpec 2.4.2, Node.js LTS 26.15.1, Archify 3.5.0, Python 3.12 com `pre-commit` e CI com jobs `hygiene` e `openspec`.
- `.pre-commit-config.yaml` só roda hooks de higiene no `pre-commit`; não há `pre-push` nem `commit-msg`.
- `scripts/adopt-standard.ps1` copia arquivos do template sem sobrescrever e já é testado manualmente em diretório temporário.
- O projeto é agnóstico de stack: o portão de testes precisa descobrir runners comuns e aceitar configuração explícita.
- O usuário pediu explicitamente perguntas no início do projeto, testes antes do push, um documento Archify da stack e boas práticas adicionais.

## Goals / Non-Goals

**Goals:**

- Dar ao agente um roteiro objetivo de perguntas no início do projeto, com registro de premissas.
- Garantir que testes e verificações rodem antes do push, com o mesmo comando na CI.
- Validar Conventional Commits localmente.
- Documentar a stack em uma página Archify validada e versionar o fonte.
- Propagar tudo pelo script de adoção e testar o próprio template com `node:test`.

**Non-Goals:**

- Instalar/configurar husky, lefthook ou linters específicos de linguagem.
- Exigir cobertura mínima ou testes de aplicação no template genérico.
- Alterar branch protection via API do GitHub.
- Gerar diagramas para projetos existentes.

## Decisions

### 1. Kickoff em `docs/PROJECT_KICKOFF.md` + regra nos agentes

Criar o guia com oito blocos de perguntas (problema/objetivo, escopo, usuários/funções, dados/privacidade/segurança, stack/restrições, qualidade/testes, operação/entrega, riscos/decisões), modelo de brief e checklist de arranque. Referenciar em `AGENTS.md`, `CONTRIBUTING.md`, `README.md`, na regra global do OpenCode e nas regras de `proposal` do `openspec/config.yaml`.

- **Por quê:** perguntas só no prompt global se perdem; um guia versionado no template mantém o processo reproduzível e copiável via script de adoção.
- **Alternativas:** apenas instrução no prompt do agente (não versionada e fácil de esquecer); questionário em issue template (não cobre o fluxo do agente antes da proposta).
- **Trade-off:** mais um documento para manter; o checklist de arranque evita que vire burocracia.

### 2. Verificação unificada em Node ESM sem dependências (`scripts/verify.mjs`)

Um script Node 18+ sem dependências que:

1. roda `openspec validate --all --strict` quando existe `openspec/` (localizando a CLI no PATH, em `%LOCALAPPDATA%\Programs\openspec` ou em `~/.local/bin`);
2. executa testes: `verify.config.json` (`testCommands` como strings de shell, `allowNoTests`) tem precedência; senão detecta `package.json` (`scripts.test` útil), pytest, `go.mod`, `Cargo.toml` e projetos .NET;
3. falha se o Git rastreia `.env`/`.env.*` exceto `.env.example`;
4. falha com mensagem acionável se não houver teste definido e `allowNoTests` não estiver ativo.

- **Por quê:** Node LTS já é pré-requisito global do padrão (Archify); um único script roda no Windows, Linux e macOS, é testável com `node:test` e evita duplicar lógica entre hook e CI.
- **Alternativas:** script PowerShell (não roda na CI Linux sem `pwsh`); encadeamento de scripts por stack no YAML do pre-commit (duplicado na CI); husky/lefthook (exigem dependências por projeto).
- **Trade-off:** comandos explícitos em `verify.config.json` usam shell; são confiados ao repositório, como qualquer script de build.

### 3. Hooks locais: `pre-push` e `commit-msg`

Adicionar `default_install_hook_types: [pre-commit, pre-push, commit-msg]`, `stages: [pre-commit]` explícito nos hooks de higiene (evita o `default_stages` deprecado) e dois hooks `repo: local`:

- `verify-before-push` — `node scripts/verify.mjs`, `pass_filenames: false`, estágio `pre-push`;
- `commit-msg-conventional` — `node scripts/check-commit-msg.mjs`, estágio `commit-msg` (recebe o arquivo da mensagem).

Instalação documentada e executada neste clone:

```powershell
pre-commit install --hook-type pre-commit --hook-type pre-push --hook-type commit-msg
```

O validador de mensagem aceita os tipos de `CONTRIBUTING.md` (`feat`, `fix`, `docs`, `test`, `refactor`, `perf`, `style`, `build`, `ci`, `chore`, `revert`), escopo opcional, `!` para breaking change, ignora linhas `#` e permite `Merge ...`, `Revert "..."`, `fixup! ...` e `squash! ...`.

- **Por quê:** `pre-commit` já é a ferramenta padrão do template; instalar os três estágios fecha as lacunas sem nova dependência.
- **Alternativas:** hooks nativos em `.githooks/` (precisam configurar `core.hooksPath` e não têm os hooks de higiene prontos); validar commits só na CI (feedback tardio).
- **Trade-off:** `pre-commit install` sem `--hook-type` instala só `pre-commit`; a documentação e o script de arranque passam o comando completo. `--no-verify` continua possível como exceção justificada.

### 4. CI e testes dos próprios scripts

- Novo job `verify` no `ci.yml`: `actions/setup-node@v7` com `node-version: lts/*`, instalação da CLI OpenSpec e `node scripts/verify.mjs`.
- `package.json` privado no template com `"test": "node --test scripts/tests/verify.test.mjs scripts/tests/check-commit-msg.test.mjs"` e `"verify": "node scripts/verify.mjs"`.
- Testes unitários das funções puras (`detectTestCommands`, `validateCommitMessage`) e de integração do CLI `verify.mjs` em diretórios temporários (sucesso, falha de teste, ausência de testes, `--allow-no-tests`).
- `scripts/adopt-standard.ps1` copia `docs/PROJECT_KICKOFF.md`, `scripts/verify.mjs` e `scripts/check-commit-msg.mjs` (além dos arquivos já copiados); não copia `package.json` para não impor Node a projetos de outras stacks.

- **Por quê:** o portão precisa ser confiável e o próprio padrão deve se testar; `node:test` não exige dependências.
- **Trade-off:** o template ganha um `package.json` mínimo; projetos adotados de outras stacks usam `verify.config.json` para declarar seus testes.

### 5. Documento da stack com Archify Explainer

Produzir `docs/diagrams/stack-padrao.archify.md` (fonte) e `docs/diagrams/stack-padrao.html` via `node <skill>/bin/archify.mjs finalize explainer ... --repo-root <repo> --quality showcase --json`, com `@meta locale=pt-BR`. A página resume a stack, mostra a arquitetura e o fluxo de uma mudança com os portões e termina com checklist. Atualizar `docs/diagrams/README.md` para registrar a convenção de Explainer (`<nome>.archify.md` + `<nome>.html`) e referenciar a página no README e em `docs/diagrams/README.md`.

- **Por quê:** o pedido é um documento explicativo da stack, não só um diagrama; o Explainer gera uma página única, offline e validada, com diagrama nativo embutido.
- **Alternativas:** diagrama de arquitetura simples (menos explicativo); documento Markdown (não usa Archify e perde interatividade).
- **Trade-off:** o HTML gerado é maior que os demais diagramas; o fonte Markdown permite revisão e regeração.

### 6. ADR-0002

Registrar em `docs/adr/0002-verificacao-antes-do-push.md` a decisão de verificação unificada com `verify.mjs`, hooks `pre-push`/`commit-msg` e job de CI, com alternativas e rollback.

## Risks / Trade-offs

- **[Hook pre-push lento em projetos grandes]** → o projeto pode expor comandos rápidos em `verify.config.json`; o hook roda os mesmos checks da CI por desenho.
- **[Falso negativo de detecção de testes]** → falhar quando nada é detectado (com mensagem clara) evita push sem teste; `verify.config.json` resolve stacks não previstas.
- **[Node ausente em projeto adotado]** → Node já é pré-requisito global do Archify; o script e a CI documentam a exigência e o hook só roda se instalado.
- **[`pre-commit install` parcial]** → comando completo documentado em `CONTRIBUTING.md`, `README.md` e `docs/PROJECT_KICKOFF.md`; `package.json` e CI não dependem do hook local.
- **[HTML do Explainer grande]** → verificar `check-added-large-files`; se necessário ajustar limite/exceção documentada no `.pre-commit-config.yaml`.
- **[Segurança de `testCommands`]** → o arquivo é versionado e revisado como código; não deve conter segredos.

## Migration Plan

1. Criar mudança OpenSpec (este change).
2. Implementar guia de kickoff, regras e script de adoção.
3. Implementar `verify.mjs`, `check-commit-msg.mjs`, testes, hooks, CI e documentação.
4. Instalar os hooks no clone e validar `pre-commit run`, estágios `pre-push` e `commit-msg`, `npm test` e `node scripts/verify.mjs`.
5. Gerar e validar a página Archify da stack.
6. Validar `openspec validate --all --strict`, commitar, fazer push e confirmar CI/Segurança verdes; arquivar o change.

**Rollback:** `git revert` do commit da mudança; remover os hooks instalados em `.git/hooks` (ou reinstalar com `pre-commit install`); o guia e os scripts são aditivos e não alteram comportamento de aplicação.

## Open Questions

Nenhuma bloqueante. Fica para depois avaliar `archify-action` na CI e branch protection automatizada.
