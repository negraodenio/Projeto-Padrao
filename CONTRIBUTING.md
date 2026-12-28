# Guia de Contribuição

Obrigado por contribuir! Este documento define o fluxo de trabalho, os padrões de commit e os critérios de aceitação de mudanças.

## 1. Preparação do ambiente

```bash
# Após instalar o Git
git init -b main

# Hooks locais de higiene e segurança (requer Python e pre-commit)
pip install pre-commit
pre-commit install
```

Instale o OpenSpec CLI conforme https://openspec.dev/docs/installation e reinicie o editor para carregar as skills em `.agents/skills/`.

## 2. Fluxo de uma mudança

1. **Entenda o requisito** — use `openspec-explore` quando houver ambiguidade.
2. **Proponha antes de codar** — use `openspec-propose "descrição"` (ou `openspec new change <nome>` seguido de `openspec-continue-change`).
3. **Revise o plano** — proposal, specs delta, design e tasks devem estar completos e coerentes:
   ```bash
   openspec show <nome>
   openspec validate <nome> --strict
   ```
4. **Implemente** — use `openspec-apply-change` ou conclua as tarefas manualmente, mantendo commits pequenos e atômicos.
5. **Verifique** — execute os testes/linters da stack e `openspec-verify-change`.
6. **Arquive** — use `openspec-archive-change` (ou `openspec archive <nome>`), que atualiza `openspec/specs/` e move a change para `changes/archive/`.

Nunca edite `openspec/specs/` manualmente: ele reflete o comportamento já entregue.

## 3. Commits (Conventional Commits)

Formato: `<tipo>(<escopo opcional>): <descrição no imperativo>`

| Tipo | Uso |
| --- | --- |
| `feat` | Nova funcionalidade |
| `fix` | Correção de bug |
| `docs` | Documentação apenas |
| `test` | Criação/ajuste de testes |
| `refactor` | Refatoração sem mudança de comportamento |
| `perf` | Melhoria de performance |
| `style` | Formatação/estilo sem mudança de comportamento |
| `build` | Build, dependências ou ferramentas |
| `ci` | Pipelines e automação |
| `chore` | Manutenção diversos |
| `revert` | Reversão de commit |

Exemplos:

```text
feat(auth): suportar login com chave de API
fix(parser): tratar arquivos vazios sem lançar exceção
docs: registrar ADR para escolha do barramento de eventos
```

- Um propósito por commit; evite misturar refatoração com mudança de comportamento.
- Descreva **o que** e **por quê** no corpo, quando não for óbvio.
- Quebras de compatibilidade: adicione `!` após o tipo/escopo e `BREAKING CHANGE:` no rodapé.

## 4. Pull Requests

- Abra PR a partir de branch descritiva (`feat/...`, `fix/...`, `docs/...`) contra `main`.
- Preencha o template de PR: motivo, mudanças, testes executados e link da change OpenSpec, quando aplicável.
- Garanta que a CI passou e que a Definition of Done (`docs/REVIEW_CHECKLIST.md`) foi atendida.
- Mantenha o PR pequeno o suficiente para revisão eficaz; divida mudanças grandes.
- Responda aos comentários de revisão com alterações ou justificativa técnica clara.
- Use squash merge para manter `main` linear e legível.

## 5. Reportando problemas

Use os templates em `.github/ISSUE_TEMPLATE/`. Para vulnerabilidades de segurança, **não abra issue pública**: siga `SECURITY.md`.

## 6. Código de conduta

Toda participação segue `CODE_OF_CONDUCT.md`.
