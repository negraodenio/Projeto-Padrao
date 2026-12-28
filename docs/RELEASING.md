# Versionamento e Releases

## SemVer (Semantic Versioning)

Versões no formato `MAJOR.MINOR.PATCH` (ex.: `1.4.2`):

| Incremento | Quando |
| --- | --- |
| `MAJOR` | Mudança incompatível na API pública ou no contrato do produto |
| `MINOR` | Funcionalidade nova compatível com versões anteriores |
| `PATCH` | Correção de bug compatível |

Pré-releases: `1.5.0-rc.1`, `1.5.0-beta.2`. Versões `0.y.z` indicam API instável; quebras podem ocorrer em `MINOR`.

## Changelog

Mantenha `docs/CHANGELOG.md` no formato [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/), com seções `Adicionado`, `Alterado`, `Depreciado`, `Removido`, `Corrigido`, `Segurança` e data da release. Entradas são escritas em linguagem voltada a quem consome o projeto.

## Checklist de release

- [ ] `main` verde na CI e sem changes OpenSpec pendentes relevantes.
- [ ] `openspec validate --all --strict` sem erros.
- [ ] Versão atualizada onde a stack armazena a versão do artefato.
- [ ] `docs/CHANGELOG.md` atualizado com todas as mudanças desde a release anterior.
- [ ] Notas de migração escritas para mudanças `MAJOR` / `BREAKING CHANGE`.
- [ ] Tag anotada criada: `git tag -a vX.Y.Z -m "Release vX.Y.Z"` e enviada (`git push origin vX.Y.Z`).
- [ ] Artefatos publicados e verificados; release anunciada no canal da equipe.
- [ ] Se a correção é de segurança, seguir o processo de divulgação coordenada em `SECURITY.md`.
