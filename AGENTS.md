# AGENTS.md

Monorepo com 15 ferramentas pequenas. Seis entram na extensão unificada do VS Code (`package.json` + `src/`, 18 comandos). As outras nove vivem em `tools/` como CLI, biblioteca, serviço ou extensão própria.

Antes de mexer em `tools/<nome>/`, leia o `AGENTS.md` dela: a regra da ferramenta fica lá.

## Comandos

```bash
npm test                          # raiz: node --test "test/*.test.js" (o mesmo do CI)
node --check src/extension.js     # sintaxe da extensão (o mesmo do CI)
npx @vscode/vsce package          # gera o VSIX para testar no VS Code
```

A raiz não tem dependências: não há `npm install`. Cada ferramenta usa o próprio stack (Bun, Node ou Python com `uv`); o comando de teste de cada uma está em "Desenvolvimento", no `README.md`.

## Onde fica cada coisa

- `src/extension.js`: comandos e contato com a API do VS Code.
- `src/transforms.js`, `src/webview.js`: funções puras, sem `require('vscode')`. É o que `test/` cobre.
- `package.json` da raiz: comandos, menu e submenu da extensão. Os `package.json` de `tools/` não são lidos por ela.
- `tools/<nome>/`: uma ferramenta por pasta, com `README.md`, `AGENTS.md` e testes. A lista está no `README.md`.
- `.github/assets/screenshots/`: telas do README, tiradas da extensão instalada pelo VSIX.

## Regras

- Lógica de texto nova entra em `src/transforms.js` com teste. `src/extension.js` não tem teste automático: confira no VS Code (F5 ou VSIX).
- Comando novo exige três lugares: `contributes.commands`, o registro em `src/extension.js` e a tabela do README. Um comando sem registro aparece na paleta e falha.
- O Webview tem CSP sem script inline. Script do jogo fica em arquivo próprio.
- Não normalize os arquivos de `tools/envdiff/tests/fixtures/`: UTF-16 e BOM são o teste.
- Nas ferramentas que mascaram segredo (`envdiff`, `urlpeek`), a máscara é o padrão. Mostrar valor só com opção explícita.
- O CI roda só os testes da raiz. Mudou algo em `tools/`? Rode os testes daquela pasta.
- Documentação em pt-BR, como o `README.md`.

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
