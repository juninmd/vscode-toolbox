# urlpeek

Inspeciona URLs e query strings sem sair do terminal, com **mascaramento de segredos por padrão** (`token`, `api_key`, `password`, `secret`, `auth`, credenciais embutidas etc.).

## Por que existe

URLs copiadas de logs, DevTools ou tickets frequentemente carregam tokens e chaves na query string. O `urlpeek` decodifica os parâmetros, mostra chaves duplicadas, aponta riscos (`http://`, credenciais embutidas, parâmetros sensíveis) e esconde os valores sensíveis antes de você colar a saída num chat ou issue.

## Uso

Requer Node.js 20+ e nenhuma dependência:

```bash
cd tools/urlpeek

# relatório legível (valores sensíveis mascarados)
node src/cli.js 'https://api.example.com/v1/items?q=caf%C3%A9&tag=a&tag=b&token=fake-token-value'

# JSON estruturado
node src/cli.js --json 'https://api.example.com/v1/items?token=fake-token-value'

# URL vinda do stdin
pbpaste | node src/cli.js -

# mostrar valores sensíveis explicitamente (cuidado)
node src/cli.js --reveal 'https://example.com/?token=fake-token-value'
```

Saída de exemplo (mascarada):

```text
URL: https://api.example.com/v1/items?q=caf%C3%A9&tag=a&tag=b&token=%5BREDACTED%5D
Protocol: https
Host: api.example.com
Port: (default)
Path: /v1/items
Fragment: (none)
Credentials: no

Query (4 params, 1 sensitive):
  q     = café
  tag   = a
  tag   = b
  token = [REDACTED] [masked]

Warnings:
  - Sensitive query parameter(s) masked in output
  - Duplicate query parameter(s): tag
```

## API

```js
import { inspectUrl, formatReport, isSensitiveKey } from './src/urlpeek.js';

const result = inspectUrl('https://example.com/?token=fake-token-value');
console.log(formatReport(result));
```

- `inspectUrl(input, { reveal = false })`: retorna protocolo, host, porta, path, fragmento, credenciais mascaradas, parâmetros (com flags `sensitive`/`masked`), `duplicateKeys`, `warnings` e a URL sanitizada.
- `isSensitiveKey(key)`: decide se uma chave deve ser mascarada (reconhece `camelCase`, `snake_case` e `kebab-case`, sem confundir `author` ou `monkey`).
- `formatReport(result)`: relatório texto alinhado.

## Códigos de saída

| Código | Significado |
|---|---|
| `0` | sucesso (ou `--help`) |
| `2` | URL ausente, URL inválida ou opção desconhecida |

## Testes

```bash
cd tools/urlpeek
npm test
```
