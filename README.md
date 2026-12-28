<div align="center">

# Developer Toolbox

**Kit de micro-ferramentas para VS Code, sem sair do editor.**<br/>
Ordenar linhas, converter casing, decodificar JWT, calcular hash, converter cor e jogar campo minado pelo menu de contexto ou pela paleta.

[![CI](https://img.shields.io/github/actions/workflow/status/juninmd/vscode-toolbox/ci.yml?branch=master&style=for-the-badge&label=CI)](https://github.com/juninmd/vscode-toolbox/actions/workflows/ci.yml)
[![Validate](https://img.shields.io/github/actions/workflow/status/juninmd/vscode-toolbox/validate.yml?branch=master&style=for-the-badge&label=Validate)](https://github.com/juninmd/vscode-toolbox/actions/workflows/validate.yml)
[![VS Code](https://img.shields.io/badge/VS%20Code-%5E1.80-007ACC?style=for-the-badge&logo=visualstudiocode&logoColor=white)](#instalação)

<img src=".github/assets/screenshots/home.png" alt="Menu de contexto do VS Code com o submenu Developer Toolbox aberto sobre uma lista de nomes" width="860" />

</div>

O repositório reúne 15 ferramentas. A extensão unificada (`package.json` + `src/extension.js`) integra **6 delas como 18 comandos**; as outras 9 vivem em `tools/` como CLI, biblioteca, extensão ou serviço, com README e testes próprios.

## Como é

| | |
|---|---|
| <img src=".github/assets/screenshots/palette.png" alt="Paleta de comandos do VS Code filtrada por Toolbox:" /><br/>**Paleta.** Os 18 comandos aparecem ao digitar `Toolbox:`. | <img src=".github/assets/screenshots/camel.png" alt="Quatro nomes de campo convertidos de snake_case para camelCase" /><br/>**Casing.** Uma lista em `snake_case` vira `camelCase`, linha a linha. |
| <img src=".github/assets/screenshots/jwt.png" alt="Documento novo com o header e o payload de um JWT de exemplo" /><br/>**JWT.** Header e payload do token selecionado, em um documento novo. | <img src=".github/assets/screenshots/hash.png" alt="Lista com SHA-256, MD5 e SHA-1 do texto selecionado" /><br/>**Hash.** Escolha um dos três e ele vai para a área de transferência. |

<details>
<summary>Mais telas: campo minado e as ferramentas de terminal</summary>

<img src=".github/assets/screenshots/mines.png" alt="Campo minado aberto em uma aba do VS Code" width="720" />

`envdiff`, `csvpeek` e `urlpeek` no terminal, com arquivos de exemplo:

<img src=".github/assets/screenshots/cli.png" alt="Saída do envdiff com valores mascarados, do csvpeek com os tipos das colunas e do urlpeek com o token escondido" width="720" />

</details>

<sub>Telas da extensão instalada pelo VSIX, com dados fictícios.</sub>

## Instalação

Pré-requisito: VS Code **1.80** ou superior (`engines.vscode` no `package.json`).

O projeto não tem pipeline de publicação; o caminho documentado aqui é gerar o VSIX e instalar localmente. Requer Node.js com `npx`:

```bash
git clone https://github.com/juninmd/vscode-toolbox.git
cd vscode-toolbox
npx @vscode/vsce package
code --install-extension vscode-toolbox-1.0.0.vsix
```

Depois de instalar, os comandos aparecem na paleta com o prefixo `Toolbox:`. Para desenvolvimento, abra a pasta no VS Code e pressione **F5** para iniciar o Extension Development Host.

Não há atalhos de teclado padrão: o `package.json` não declara `keybindings`. Para criar os seus, use **Ctrl+K Ctrl+S** (Keyboard Shortcuts), busque pelo nome do comando e atribua a combinação.

## Comandos

Os comandos de ordenação agem na seleção; **sem seleção, eles reordenam o arquivo inteiro**. Os de casing convertem cada linha selecionada por si; sem seleção, convertem a palavra sob o cursor. JWT, hash e cor exigem texto selecionado; o campo minado não usa a seleção.

### Linhas (`sortlines`)

| Comando | Título na paleta | O que faz |
|---|---|---|
| `toolbox.sortlines.sort` | Toolbox: Sort Lines (A→Z) | Ordena com `localeCompare` |
| `toolbox.sortlines.sortInsensitive` | Toolbox: Sort Lines (Case-Insensitive) | Ordena ignorando maiúsculas/minúsculas |
| `toolbox.sortlines.sortNatural` | Toolbox: Sort Lines (Natural Numbering) | Ordena números por valor: `file2` antes de `file10` |
| `toolbox.sortlines.sortDescending` | Toolbox: Sort Lines (Z→A) | Ordem decrescente |
| `toolbox.sortlines.unique` | Toolbox: Remove Duplicate Lines | Remove duplicatas exatas, mantendo a primeira ocorrência |
| `toolbox.sortlines.reverse` | Toolbox: Reverse Lines | Inverte a ordem das linhas |
| `toolbox.sortlines.shuffle` | Toolbox: Shuffle Lines | Embaralha (Fisher-Yates) |

### Casing (`casewrench`)

| Comando | Título na paleta | Exemplo de saída |
|---|---|---|
| `toolbox.case.camel` | Toolbox: Convert to camelCase | `userProfile` |
| `toolbox.case.pascal` | Toolbox: Convert to PascalCase | `UserProfile` |
| `toolbox.case.snake` | Toolbox: Convert to snake_case | `user_profile` |
| `toolbox.case.kebab` | Toolbox: Convert to kebab-case | `user-profile` |
| `toolbox.case.constant` | Toolbox: Convert to CONSTANT_CASE | `USER_PROFILE` |
| `toolbox.case.title` | Toolbox: Convert to Title Case | `User Profile` |
| `toolbox.case.dot` | Toolbox: Convert to dot.case | `user.profile` |

A conversão separa palavras em qualquer caractere que não seja letra ou número (de qualquer idioma: `açãoDoUsuário` vira `ação_do_usuário`) na transição de minúscula para maiúscula e no fim de uma sigla (`XMLHttpRequest` vira `xml_http_request`). `hello_world`, `hello-world` e `hello world` chegam ao mesmo resultado.

### Inspeção e utilidades

| Comando | Título na paleta | O que faz |
|---|---|---|
| `toolbox.jwt.decode` | Toolbox: Decode Selected JWT Token | Lê header e payload do JWT selecionado e abre um documento JSON com as chaves `header` e `payload` |
| `toolbox.hash.check` | Toolbox: Calculate Hash (MD5 / SHA256) of Selection | Calcula MD5, SHA-1 e SHA-256 do texto selecionado; o quick pick copia o escolhido |
| `toolbox.color.convert` | Toolbox: Convert Color (HEX <-> RGB) | Converte HEX (`#rgb` ou `#rrggbb`) para `rgb(r, g, b)` e `rgb(r, g, b)` de volta para HEX. Com várias seleções, cada cor é convertida por si |
| `toolbox.minesweep.play` | Toolbox: Play Minesweeper | Abre `tools/minesweep/index.html` num painel Webview |

O menu de contexto do editor (**botão direito → 🛠️ Developer Toolbox**) expõe 9 desses 18 comandos, agrupados em ordenação, casing, inspeção, cor e diversão. Os demais ficam só na paleta.

## Uso

Ordenação natural em uma lista de arquivos:

```text
file10.log
file2.log
file1.log
```

Execute **Toolbox: Sort Lines (Natural Numbering)** com as três linhas selecionadas:

```text
file1.log
file2.log
file10.log
```

Converter um identificador. Com `user profile` selecionado, **Toolbox: Convert to camelCase** produz `userProfile`. Com uma lista de nomes selecionada, cada linha vira um nome e a indentação fica como estava.

Decodificar um JWT: selecione o token (o comando usa apenas o texto da seleção) e rode **Toolbox: Decode Selected JWT Token**. A extensão abre um documento novo no formato:

```json
{
  "header": { "alg": "HS256", "typ": "JWT" },
  "payload": { "sub": "42" }
}
```

Hash: selecione o texto, rode o comando e escolha entre **SHA-256**, **MD5** e **SHA-1** no quick pick. O valor vai para a área de transferência; a extensão avisa se não houver seleção.

## As 15 ferramentas

| Ferramenta | O que é | Estado neste repositório |
|---|---|---|
| [sortlines](tools/sortlines/README.md) | Ordenação e limpeza de linhas | Integrada: 7 comandos |
| [casewrench](tools/casewrench/README.md) | Conversão de casing | Integrada: 7 comandos |
| [jwtpeek](tools/jwtpeek/README.md) | Decodificação de JWT | Integrada como decodificador; o CLI em `tools/jwtpeek` também verifica assinatura e expiração |
| [hashcheck](tools/hashcheck/README.md) | Hashes de texto e arquivo | Integrada para texto; o CLI em `tools/hashcheck` tem SHA-512, arquivos e verificação |
| [colormate](tools/colormate/README.md) | Conversão de cores | Integrada para HEX↔RGB; a versão original cobre `rgb()`/`hsl()` e swatches |
| [minesweep](tools/minesweep/README.md) | Campo minado | Integrada como painel Webview |
| [csvpeek](tools/csvpeek/README.md) | Inspeção de CSV (tipos, stats, colunas) | CLI Python em `tools/csvpeek` |
| [envdiff](tools/envdiff/README.md) | Diff de arquivos `.env` com máscara de segredos | CLI Bun em `tools/envdiff` |
| [envlens](tools/envlens/README.md) | Avisa `process.env.X` sem definição em `.env` | Extensão VS Code separada |
| [jsonpeek](tools/jsonpeek/README.md) | Visualizador de JSON em árvore | Extensão Chrome MV3 |
| [kv](tools/kv/README.md) | Armazenamento chave-valor JSON via HTTP | Serviço Bun em `tools/kv` |
| [snapsort](tools/snapsort/README.md) | Organiza fotos em `YYYY/MM` por data | CLI Python em `tools/snapsort` |
| [todo-lens](tools/todo-lens/README.md) | Lista `TODO`/`FIXME` do arquivo atual | Extensão VS Code separada |
| [urlpeek](tools/urlpeek/README.md) | Inspeção de URL e query string, com segredos mascarados | CLI Node em `tools/urlpeek`, sem dependências |
| [whenkit](tools/whenkit/README.md) | Durações e tempo relativo | Biblioteca TypeScript em `tools/whenkit` |

As nove ferramentas fora da extensão não são carregadas pelo `src/extension.js`; para usá-las, siga o README da pasta correspondente (cada uma tem pré-requisitos próprios — `uv`, `bun`, Chrome ou VS Code).

## Como funciona

```text
vscode-toolbox/
├── package.json          # publisher, comandos, menus e metadados
├── src/
│   ├── extension.js      # ativação e os 18 comandos
│   ├── transforms.js     # transformações puras de linhas e casing (testáveis)
│   └── webview.js        # HTML do campo minado para o Webview
├── test/                 # testes da raiz (node --test)
├── tools/
│   ├── minesweep/        # HTML/JS do jogo carregado no Webview
│   ├── sortlines/        # uma pasta por ferramenta, com README e testes
│   ├── casewrench/
│   ├── ...
│   └── whenkit/
├── .github/assets/       # telas deste README
└── .github/workflows/    # ci.yml, validate.yml, security-scan.yml, sast.yml e comments-scan.yml
```

```mermaid
flowchart TD
  Input["Seleção ou arquivo ativo"] --> Ext["src/extension.js"]
  Palette["Command Palette / menu de contexto"] --> Ext
  Ext -->|"linhas e casing"| Transforms["src/transforms.js"]
  Ext -->|"JWT, hash, cor"| API["VS Code API: documento, quick pick, clipboard"]
  Ext -->|"campo minado"| Webview["WebviewPanel + tools/minesweep/index.html"]
```

A extensão é JavaScript puro, ativada em `onStartupFinished`. Os comandos de linha e de casing leem a seleção do editor ativo e substituem o texto por `editor.edit`, percorrendo cada seleção (o que atende múltiplos cursores); as transformações puras ficam em `src/transforms.js` e são cobertas por `node --test`. O hash usa a seleção apenas como entrada e copia o digest; a cor troca HEX por `rgb()` e vice-versa em cada seleção; o JWT abre um documento novo com o resultado; o campo minado cria um `WebviewPanel` e carrega o HTML de `tools/minesweep`.

O `package.json` da raiz é o único manifesto que o VS Code lê. Os `package.json` dentro de `tools/` pertencem às versões originais e não são instalados pela extensão unificada.

## Limitações

- **JWT sem validação.** O comando decodifica e formata header/payload; não verifica assinatura nem checa `exp`/`nbf`. Para isso existe o CLI `tools/jwtpeek`.
- **Hash só de texto selecionado.** Não há hash de arquivo na extensão; o `tools/hashcheck` faz streaming de arquivos e verifica digests.
- **Cor só entre HEX e `rgb()`.** `rgba()`, `hsl()` e HEX com transparência (`#rrggbbaa`) recebem apenas uma mensagem; para esses, use a extensão em `tools/colormate`.
- **Sem atalhos padrão.** Nenhum `keybindings` é declarado; atribua os seus em Keyboard Shortcuts.
- **Testes por ferramenta.** `npm test` na raiz cobre as transformações de texto da extensão unificada (`src/transforms.js`, com `node --test`); as suítes das demais ferramentas estão em `tools/*/tests` e rodam com `bun test` ou `pytest`, conforme a ferramenta.
- **Campo minado depende do arquivo local.** O painel lê `tools/minesweep/index.html` do diretório da extensão e mostra um fallback se o arquivo não existir.
- **Sem publicação automatizada.** O CI (`.github/workflows/ci.yml`) só roda a checagem de sintaxe e `npm test` da raiz; o VSIX é gerado manualmente.

## Desenvolvimento

Para empacotar novamente após uma alteração:

```bash
npx @vscode/vsce package
code --install-extension vscode-toolbox-1.0.0.vsix --force
```

Testes e builds de todas as ferramentas (cada pasta tem o seu runner):

```bash
npm test                                                        # raiz: node --test "test/*.test.js"
(cd tools/casewrench && bun test)                               # extensão casewrench
(cd tools/colormate && bun test)                                # extensão colormate
(cd tools/envdiff && bun install && bun test && bun run build)  # CLI envdiff
(cd tools/envlens && node --test)                               # extensão envlens
(cd tools/hashcheck && bun install && bun test && bun run build) # CLI hashcheck
(cd tools/jsonpeek && bun test)                                 # extensão Chrome jsonpeek
(cd tools/jwtpeek && bun install && bun test && bun run build)  # CLI jwtpeek
(cd tools/kv && bun install && bun test)                        # serviço kv
(cd tools/minesweep && bun test)                                # jogo minesweep
(cd tools/sortlines && bun test)                                # extensão sortlines
(cd tools/todo-lens && bun test)                                # extensão todo-lens
(cd tools/urlpeek && npm test)                                  # CLI urlpeek
(cd tools/whenkit && bun install && bun test && bun run build)  # biblioteca whenkit
(cd tools/csvpeek && uv sync --group dev && uv run ruff check . && uv run pytest -q)  # CLI Python csvpeek
(cd tools/snapsort && uv sync --group dev && uv run ruff check . && uv run pytest -q) # CLI Python snapsort
```

Consulte o README de cada ferramenta para detalhes — por exemplo, `jwtpeek`, `hashcheck`, `envdiff` e `whenkit` usam `bun run build` com `tsdown`, e `csvpeek`/`snapsort` usam `uv`.

## Licença

[MIT](LICENSE).
