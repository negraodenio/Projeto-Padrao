# Padrões de Código

Diretrizes agnósticas de stack, aplicáveis a qualquer linguagem ou framework usado neste projeto. Quando a stack definir regras próprias (linter/formatter), elas complementam — não substituem — este documento.

## Princípios gerais

- **Clareza antes de esperteza**: código é lido muito mais vezes do que escrito.
- **Simplicidade e coesão**: prefira a solução mais simples que atende ao requisito; não adicione abstrações especulativas.
- **YAGNI** (*You Aren't Gonna Need It*): implemente o que está especificado, não o que "talvez seja útil depois".
- **DRY com critério**: duplicar uma linha é melhor que criar uma abstração errada; extraia padrões repetidos e estáveis.
- **Falhar cedo e explicitamente**: valide entradas e premissas no limite do módulo.
- **Código é propriedade coletiva**: ninguém é dono exclusivo de um arquivo; padrões são aplicados a todos.

## Formatação e estilo

- UTF-8 sem BOM, quebras de linha `LF` (ver `.editorconfig` e `.gitattributes`).
- Indentação consistente (2 espaços por padrão, 4 onde o ecossistema exigir), sem tabs misturadas.
- Sem espaços em branco no fim das linhas; newline final obrigatório.
- Linhas com até ~100 caracteres quando a linguagem permitir, sem sacrificar legibilidade.
- Nomes descritivos em inglês no código; comentários e documentação em português do Brasil.

## Nomenclatura

| Elemento | Convenção |
| --- | --- |
| Funções/métodos | Verbos no imperativo, `camelCase` ou `snake_case` conforme a stack (`getCustomer`, `calculate_total`) |
| Classes/tipos | Substantivos, `PascalCase` |
| Constantes | `UPPER_SNAKE_CASE` |
| Arquivos/diretórios | `kebab-case` ou convenção da stack, de forma consistente |
| Variáveis booleanas | Prefixo `is`, `has`, `can`, `should` |

Evite abreviações obscuras (`usr`, `calcTmp`) e nomes genéricos (`data`, `info`, `handler`) quando um nome específico for possível.

## Estrutura e funções

- Funções pequenas, com uma responsabilidade clara e poucos parâmetros (idealmente ≤ 3; agrupe em objeto/struct se precisar de mais).
- Prefira imutabilidade e dados explícitos a estado global oculto.
- Retorne resultados/erros de forma previsível; não use exceções para fluxo normal de controle.
- Separe lógica de negócio de efeitos colaterais (I/O, rede, banco, tempo, aleatoriedade) para facilitar testes.
- Comentários explicam **por quê**, não **o quê**; código autoexplicativo dispensa comentário óbvio.
- Remova código morto, imports não usados e logs de depuração antes de submeter.

## Tratamento de erros

- Nunca engula erros silenciosamente; propague com contexto ou registre com nível adequado.
- Mensagens de erro devem ser acionáveis e não vazar dados sensíveis (senhas, tokens, PII, stack trace interna ao usuário final).
- Defina uma estratégia única de tratamento de erros por camada; documente-a na arquitetura.
- Use códigos/erros tipados para condições que o chamador precisa tratar.

## Segurança

- **Nunca** confie em entrada externa: valide tipo, tamanho, formato e limites; use allowlist quando possível.
- Consultas a banco sempre parametrizadas; nunca concatene entrada do usuário em SQL, comandos de shell, caminhos de arquivo ou HTML.
- Autenticação e autorização verificadas no servidor em cada operação sensível (não apenas na UI).
- Segredos apenas via variáveis de ambiente ou secret manager; nunca em código, logs ou mensagens de erro.
- Criptografia: use bibliotecas padrão e bem mantidas, nunca algoritmos próprios.
- Minimize dados coletados e registrados; respeite LGPD/GDPR quando aplicável.
- Em features de IA (LLM, RAG, agentes): trate entrada de usuário, conteúdo recuperado, saída de ferramentas e saída do modelo como **não confiáveis**; valide schema, faça escape e nunca execute HTML, SQL, shell ou comandos diretamente a partir da saída do modelo.
- Autorização e limites ficam no código, não no system prompt: use menor privilégio por ferramenta, allowlist e confirmação humana para ações de alto impacto.
- Nunca coloque segredos, tokens ou PII em prompts, logs, fixtures ou chamadas a modelos/ferramentas externas sem proteção; prefira dados sintéticos ou mascarados.
- Veja `SECURITY.md` para reporte e política e `docs/GUARDRAILS.md` para a política completa de guardrails.

## Documentação

- Todo módulo/API pública tem documentação de contrato (entradas, saídas, erros, efeitos colaterais).
- README e docs acompanham mudanças de comportamento na mesma PR.
- Decisões arquiteturais com impacto duradouro são registradas em `docs/adr/`.
- Especificações de comportamento vivem em `openspec/specs/` e são atualizadas via `openspec-archive-change`.
- Diagramas de arquitetura, fluxos e modelos são produzidos com **Archify** (skill `archify`) e versionados em `docs/diagrams/` como JSON fonte + HTML validado (`meta.locale: "pt-BR"`), referenciados na documentação afetada; Mermaid escrito à mão não é o padrão. Veja `docs/diagrams/README.md` e o ADR-0001.

## Qualidade, commits e entrega

- Todo projeto deve declarar seus comandos de teste (detectados automaticamente ou em `verify.config.json`) e executar `node scripts/verify.mjs` antes do push; o hook `pre-push` repete a verificação.
- Features de IA/agentes com testes de guardrail declaram `guardrailCommands` em `verify.config.json`; a falha de um guardrail bloqueia o push e a CI.
- Commits seguem Conventional Commits e são validados pelo hook `commit-msg`; não use `--no-verify` sem justificativa explícita.
- Antes de iniciar um projeto ou frente nova, faça as perguntas de `docs/PROJECT_KICKOFF.md` e registre premissas e perguntas em aberto.

## Versionamento e dependências

- SemVer para APIs e pacotes (`docs/RELEASING.md`).
- Pinne versões de dependências com lockfile; revise atualizações antes de aceitar.
- Evite dependências para tarefas triviais; avalie manutenção, licença e popularity antes de adicionar.
