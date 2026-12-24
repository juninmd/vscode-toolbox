import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const cli = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'cli.js');
const run = (args, input) => spawnSync(process.execPath, [cli, ...args], {
  encoding: 'utf8',
  input
});

const SAMPLE = 'https://api.example.com/v1/items?q=caf%C3%A9&tag=a&tag=b&token=fake-token-value';

test('cli prints a readable report with secrets masked', () => {
  const result = run([SAMPLE]);
  assert.equal(result.status, 0);
  assert.match(result.stdout, /Host: api\.example\.com/);
  assert.match(result.stdout, /token\s+= \[REDACTED\] \[masked\]/);
  assert.match(result.stdout, /Duplicate query parameter\(s\): tag/);
  assert.equal(result.stdout.includes('fake-token-value'), false);
});

test('cli --json emits parseable masked JSON', () => {
  const result = run(['--json', SAMPLE]);
  assert.equal(result.status, 0);
  const parsed = JSON.parse(result.stdout);
  assert.equal(parsed.host, 'api.example.com');
  assert.equal(parsed.params.at(-1).key, 'token');
  assert.equal(parsed.params.at(-1).value, '[REDACTED]');
  assert.deepEqual(parsed.duplicateKeys, ['tag']);
});

test('cli --reveal shows the sensitive value', () => {
  const result = run(['--reveal', '--json', 'https://example.com/?token=fake-token-value']);
  assert.equal(result.status, 0);
  assert.equal(JSON.parse(result.stdout).params[0].value, 'fake-token-value');
});

test('cli reads the URL from stdin when given -', () => {
  const result = run(['--json', '-'], `${SAMPLE}\n`);
  assert.equal(result.status, 0);
  assert.equal(JSON.parse(result.stdout).pathname, '/v1/items');
});

test('cli exits 2 on invalid usage', () => {
  const invalid = run(['not a url']);
  assert.equal(invalid.status, 2);
  assert.match(invalid.stderr, /Invalid URL/);

  const missing = run([]);
  assert.equal(missing.status, 2);
  assert.match(missing.stderr, /missing URL/);

  const unknown = run(['--nope', SAMPLE]);
  assert.equal(unknown.status, 2);
  assert.match(unknown.stderr, /Unknown option/);

  const extra = run([SAMPLE, SAMPLE]);
  assert.equal(extra.status, 2);
  assert.match(extra.stderr, /Unexpected argument/);
});

test('cli --help exits 0 and prints usage', () => {
  const result = run(['--help']);
  assert.equal(result.status, 0);
  assert.match(result.stdout, /Usage: urlpeek/);
});
