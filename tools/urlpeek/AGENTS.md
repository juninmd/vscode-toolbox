# AGENTS.md

## O que é

`urlpeek` — CLI e biblioteca Node.js zero-dependência para inspecionar URLs, query params e avisos de segurança, mascarando valores sensíveis por padrão.

## Stack e comandos

- Runtime: Node.js 20+ (ESM, sem dependências).
- Testes: `npm test` (roda `node --test "tests/*.test.js"`).
- Execução local: `node src/cli.js 'https://example.com/?token=x'`.

## Layout

| Caminho | Responsabilidade |
|---|---|
| `src/urlpeek.js` | Lógica pura (`inspectUrl`, `formatReport`, `isSensitiveKey`). |
| `src/cli.js` | Parsing de argumentos, stdin, códigos de saída. |
| `tests/` | Testes unitários da biblioteca e de integração da CLI. |

## Convenções

- Valores sensíveis são mascarados por padrão (`[REDACTED]`); só `--reveal` mostra o valor.
- Nunca logar segredos ou incluir valores reais em fixtures/testes.
- Códigos de saída estáveis: `0` ok/help, `2` erro de uso ou URL inválida.
- Sem dependências de runtime; mudanças de comportamento exigem teste primeiro.

<!-- base-actions-main-policy -->
## GitHub Actions — padrão obrigatório (@main)

- Referencie as actions internas sempre pelo branch, nunca por SHA:
  - `uses: juninmd/base-actions/<action>@main`
  - `uses: juninmd/base-actions/.github/workflows/<arquivo>.yml@main`
- Não fixe `@<sha>` em `juninmd/base-actions`: a atualização é centralizada no
  `main` e passa a valer no próximo run.
- PRs cujos checks não iniciam por billing/spending limit são mesclados pelo bot central
  `juninmd/base-actions/.github/workflows/auto-merge-billing-blocked.yml`.
  Para impedir o merge automático de um PR, aplique a label `do-not-merge`.
