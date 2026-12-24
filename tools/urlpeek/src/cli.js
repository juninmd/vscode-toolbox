#!/usr/bin/env node
import fs from 'node:fs';
import { inspectUrl, formatReport } from './urlpeek.js';

const USAGE = `Usage: urlpeek [options] <url | ->
Inspect a URL, its query parameters and security warnings.

Options:
  --json     print the structured result as JSON
  --reveal   show sensitive values instead of [REDACTED]
  -h, --help show this help

Pass - as the URL to read it from stdin.
Sensitive query keys (token, key, secret, password, auth, ...) are masked by default.
`;

function parseArgs(argv) {
  let json = false;
  let reveal = false;
  let help = false;
  let url = null;
  for (const arg of argv) {
    if (arg === '--json') json = true;
    else if (arg === '--reveal') reveal = true;
    else if (arg === '-h' || arg === '--help') help = true;
    else if (arg.startsWith('-') && arg !== '-') throw new Error(`Unknown option: ${arg}`);
    else if (url === null) url = arg;
    else throw new Error(`Unexpected argument: ${arg}`);
  }
  return { json, reveal, help, url };
}

function main() {
  let options;
  try {
    options = parseArgs(process.argv.slice(2));
  } catch (error) {
    process.stderr.write(`urlpeek: ${error.message}\n${USAGE}`);
    return 2;
  }
  if (options.help) {
    process.stdout.write(USAGE);
    return 0;
  }
  if (options.url === null) {
    process.stderr.write(`urlpeek: missing URL\n${USAGE}`);
    return 2;
  }
  const raw = options.url === '-' ? fs.readFileSync(0, 'utf8') : options.url;
  try {
    const result = inspectUrl(raw, { reveal: options.reveal });
    process.stdout.write(options.json ? `${JSON.stringify(result, null, 2)}\n` : formatReport(result));
    return 0;
  } catch (error) {
    process.stderr.write(`urlpeek: ${error.message}\n`);
    return 2;
  }
}

process.exitCode = main();
