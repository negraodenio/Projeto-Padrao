# AGENTS.md

Instruções para agentes de IA que trabalham neste repositório. Este arquivo é o ponto de entrada: leia-o antes de qualquer alteração.

## Fluxo obrigatório de mudanças

Este projeto usa **OpenSpec** (`openspec/config.yaml`). Para qualquer mudança de comportamento, funcionalidade ou arquitetura:

1. No início do projeto ou de uma frente sem contexto registrado, use `docs/PROJECT_KICKOFF.md` para fazer perguntas pertinentes e registre respostas, premissas e perguntas em aberto; **nunca invente requisitos**. Use a skill `openspec-explore` se o requisito continuar ambíguo.
2. Use `openspec-propose` para criar `openspec/changes/<nome>/` com proposal, specs delta, design e tasks.
3. Aguarde a revisão/aprovação do plano antes de escrever código.
4. Use `openspec-apply-change` para implementar as tarefas.
5. Use `openspec-verify-change` e, por fim, `openspec-archive-change` para atualizar `openspec/specs/`.

Alterações triviais (typos, formatação, correção óbvia sem mudança de comportamento) não precisam de change, mas devem ser descritas no commit.

## Regras de execução

- Antes de editar `openspec/config.yaml`, leia a skill `openspec` e `.agents/skills/openspec/references/project-config.md`.
- Escreva artefatos OpenSpec e documentação em **português do Brasil**, com termos técnicos mantidos em inglês quando for o padrão do ecossistema.
- **Nunca** inventar requisitos: se algo não estiver especificado, pergunte ou registre a decisão na proposta/design.
- **Nunca** executar comandos privilegiados ou editar arquivos de perfil do shell sem confirmação explícita do usuário.
- **Nunca** commitar segredos, tokens, chaves ou arquivos `.env`.
- Não alterar `openspec/specs/` diretamente: o fluxo de arquivamento é a fonte de verdade.
- **Testes antes do push:** execute `node scripts/verify.mjs` (ou garanta que o hook `pre-push` passou) antes de qualquer `git push`; nunca faça push com falha e não use `--no-verify` sem justificativa explícita.
- Commits devem passar pelo hook `commit-msg` (Conventional Commits) e pelo hook `pre-commit`.
- Ao concluir, relatar exatamente o que foi criado/modificado, os comandos de verificação executados e o resultado real.

## Padrões de código e qualidade

- Siga `docs/STANDARDS.md` e `.editorconfig` (UTF-8, LF, sem espaços no fim da linha, newline final).
- Toda mudança de comportamento deve incluir ou atualizar testes (`docs/TESTING.md`).
- Decisões arquiteturais relevantes devem virar ADR em `docs/adr/`.
- Diagramas de documentação (arquitetura, fluxos, sequência, ERD etc.) são produzidos com a skill `archify` e versionados em `docs/diagrams/` (JSON fonte + HTML, `meta.locale: "pt-BR"`), nunca com Mermaid escrito à mão; siga `docs/diagrams/README.md`.
- Antes de finalizar, execute as verificações disponíveis no projeto e `openspec validate --all --strict`.

## Segurança

- Validar e sanitizar entradas externas; não confiar em dados de usuário, rede ou arquivos.
- Usar princípio do menor privilégio e não expor detalhes internos em mensagens de erro.
- Reportar vulnerabilidades conforme `SECURITY.md`.

## Referências

| Arquivo | Conteúdo |
| --- | --- |
| `CONTRIBUTING.md` | Fluxo de contribuição, commits e PRs |
| `docs/PROJECT_KICKOFF.md` | Perguntas e checklist de início de projeto |
| `docs/STANDARDS.md` | Padrões de código e nomenclatura |
| `docs/TESTING.md` | Estratégia de testes e verificação antes do push |
| `docs/REVIEW_CHECKLIST.md` | Checklist de revisão e Definition of Done |
| `docs/ARCHITECTURE.md` | Princípios arquiteturais e ADRs |
| `docs/diagrams/README.md` | Convenção de diagramas com Archify |
| `docs/adr/0001-archify-para-documentacao.md` | ADR de adoção do Archify |
| `docs/adr/0002-verificacao-antes-do-push.md` | ADR da verificação unificada antes do push |
| `scripts/verify.mjs` | Verificação local/CI (OpenSpec, testes e `.env`) |
| `docs/RELEASING.md` | Versionamento SemVer e release |
| `SECURITY.md` | Política de segurança |
