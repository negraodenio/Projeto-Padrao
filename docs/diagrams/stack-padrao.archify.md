# Como funciona a stack padrão do Projeto-Padrao {#stack-padrao}

A stack padrão junta **OpenSpec, Archify e portões de qualidade**. Cada mudança nasce de requisitos claros, é especificada antes do código e só chega ao remoto com testes e verificações aprovados.

- O OpenSpec registra requisitos, decisões e tarefas antes de qualquer código.
- O Archify transforma arquitetura, fluxos e decisões em páginas HTML validadas e versionadas.
- O `pre-commit` instala três portões locais: higiene no commit, mensagem padronizada e verificação antes do push.
- O mesmo `scripts/verify.mjs` roda no hook `pre-push` e no job `verify` da CI, sem divergência entre local e remoto.[](source:precommit)

@answer scope="Projeto-Padrao · template oficial · pt-BR"
@meta locale=pt-BR
@source openspec title="OpenSpec — documentação oficial" url=https://openspec.dev
@source archify title="Archify — repositório oficial" url=https://github.com/tt-a1i/archify
@source precommit title="pre-commit — framework de hooks" url=https://pre-commit.com

## Quais peças formam a stack? {#pecas}

O template reúne documentos, scripts e configuração; OpenSpec, Archify e pre-commit rodam na máquina; GitHub Actions repete a verificação no remoto.

@architecture id=pecas-stack title="Peças da stack padrão"
| repo | Template Projeto-Padrao | backend |
| openspec-cli | OpenSpec CLI | backend |
| archify | Archify + Node.js | backend |
| hooks | Hooks do pre-commit | backend |
| gh | GitHub Actions | cloud |
| repo > openspec-cli | valida e arquiva changes | |
| repo > archify | gera diagramas e páginas | |
| repo > hooks | portões locais | |
| repo > gh | CI e segurança | |
| hooks > openspec-cli | validate --all --strict | dashed |
| hooks > archify | fonte em docs/diagrams | dashed |

@facts id=pecas-fatos
| Versão do OpenSpec CLI | 2.4.2 |
| Versão do Archify | 3.5.0 |
| Node.js | LTS 18+ (template em 26.15.1) |
| Onde ficam os artefatos visuais | `docs/diagrams/` |
| Onde ficam as regras | `openspec/`, `docs/`, `AGENTS.md` |

## Qual é o fluxo de uma mudança? {#fluxo}

Cada mudança percorre três fases: descobrir o problema, especificar e implementar, e entregar com verificação. Falha em qualquer portão devolve a mudança para a etapa anterior.

@workflow id=fluxo-mudanca title="Ciclo de uma mudança no padrão"
| lane descobrir | Descobrir |
| lane construir | Especificar e implementar |
| lane entregar | Entregar |
| kickoff | Perguntas de kickoff | external | descobrir |
| propose | Proposta OpenSpec | backend | construir |
| plan | Plano aprovado? | backend | construir |
| apply | Implementar tarefas | backend | construir |
| verify | verify.mjs | backend | entregar |
| push | Push e CI | cloud | entregar |
| archive | Arquivar change | database | entregar |
| kickoff > propose | |
| propose > plan | |
| plan > apply | sim |
| plan > propose | não |
| apply > verify | |
| verify > push | ok |
| verify > apply | falha | emphasis |
| push > archive | CI verde |
| archive > propose | próxima change | dashed |

## O que cada portão bloqueia? {#portoes}

Os portões rodam em momentos diferentes. O `pre-push` e o job `verify` da CI executam exatamente o mesmo script, então um push aprovado localmente também passa no remoto.

| Portão | Quando roda | O que bloqueia |
| --- | --- | --- |
| `pre-commit` | Antes de cada commit | Espaço no fim da linha, arquivo sem quebra final, YAML/JSON/TOML inválido, conflito de merge, segredo privado, arquivo acima de 1 MB |
| `commit-msg` | Ao gravar a mensagem | Mensagem fora de Conventional Commits, exceto `Merge`, `Revert`, `fixup!` e `squash!` |
| `pre-push` | Antes de enviar commits | OpenSpec inválido, teste falhando, ausência de testes ou `.env` rastreado (exceto `.env.example`) |
| Job `verify` | Em push para `main` e pull request | Os mesmos checks do `pre-push`, com OpenSpec CLI e Node.js LTS |

O `scripts/verify.mjs` detecta testes em Node (`package.json`), pytest, Go, Rust e .NET. Stacks próprias declaram `testCommands` em `verify.config.json`, como descrito em `docs/TESTING.md`.

@callout level=note title="Exceção consciente"
Use `--no-verify` só com justificativa registrada na PR. O job `verify` da CI continua barrando o que o hook local deixou passar.(source:precommit)

## Como um projeto novo arranca? {#arranque}

O arranque segue os mesmos nós do fluxo, começando pelas perguntas de kickoff. O guia está em `docs/PROJECT_KICKOFF.md`.

@steps id=passos-arranque
| start | Perguntas de kickoff | Responda problema, escopo, usuários, dados, stack, testes e operação; registre premissas e perguntas em aberto. | fluxo-mudanca | kickoff |
| plan | Proposta OpenSpec | Crie a change com proposta, specs delta, design e tarefas e revise antes de codar. | fluxo-mudanca | propose |
| build | Implementar tarefas | Siga as tarefas aprovadas em commits pequenos e Conventional Commits. | fluxo-mudanca | apply |
| check | verify.mjs | Rode `node scripts/verify.mjs`; o hook `pre-push` repete o mesmo comando. | fluxo-mudanca | verify |
| ship | Push e CI | Envie para `origin/main` e aguarde os jobs `hygiene`, `openspec`, `verify` e Segurança. | fluxo-mudanca | push |
| close | Arquivar change | Rode `openspec archive` para atualizar `openspec/specs/` e mover a change. | fluxo-mudanca | archive |

## O que conferir antes de abrir um PR? {#checklist}

- [ ] As perguntas de `docs/PROJECT_KICKOFF.md` foram respondidas e as premissas estão na proposal ou no design.
- [ ] A change OpenSpec está completa e passou em `openspec validate --all --strict`.
- [ ] `node scripts/verify.mjs` passou localmente e o hook `pre-push` está instalado.
- [ ] `npm test` passa e os testes novos cobrem o comportamento alterado.
- [ ] A documentação afetada foi atualizada, incluindo diagramas ou páginas Archify em `docs/diagrams/`.
- [ ] Nenhum `.env`, segredo ou artefato `.archify/` aparece no diff.
- [ ] O PR referencia a change e a CI está verde.

@callout level=open-question title="Próximos passos em avaliação"
Automatizar branch protection via API do GitHub e avaliar uma ação de CI para validar os HTMLs do Archify em cada pull request.
