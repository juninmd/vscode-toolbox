import test from 'node:test';
import assert from 'node:assert/strict';
import { inspectUrl, formatReport, isSensitiveKey, REDACTED } from '../src/urlpeek.js';

test('isSensitiveKey detects known secret names without matching innocent words', () => {
  for (const key of ['token', 'accessToken', 'x-api-key', 'client_secret', 'PASSWORD', 'session_id']) {
    assert.equal(isSensitiveKey(key), true, key);
  }
  for (const key of ['author', 'monkey', 'tokenizer', 'page', 'q', 'sort']) {
    assert.equal(isSensitiveKey(key), false, key);
  }
});

test('inspectUrl decodes values, preserves duplicates and masks secrets by default', () => {
  const input = 'https://api.example.com:8443/v1/items?q=caf%C3%A9&tag=a&tag=b&token=fake-token-value#top';
  const result = inspectUrl(input);
  assert.equal(result.protocol, 'https');
  assert.equal(result.host, 'api.example.com');
  assert.equal(result.port, 8443);
  assert.equal(result.pathname, '/v1/items');
  assert.equal(result.fragment, 'top');
  assert.deepEqual(result.duplicateKeys, ['tag']);
  assert.equal(result.params.length, 4);
  assert.deepEqual(result.params[0], { key: 'q', value: 'café', sensitive: false, masked: false });
  assert.deepEqual(result.params[3], { key: 'token', value: REDACTED, sensitive: true, masked: true });
  assert.equal(result.masked, true);
  assert.equal(result.url.includes('fake-token-value'), false);
  assert.match(result.url, /token=%5BREDACTED%5D/);
  assert.deepEqual(result.warnings, [
    'Sensitive query parameter(s) masked in output',
    'Duplicate query parameter(s): tag'
  ]);
});

test('inspectUrl reveal exposes values while keeping warnings', () => {
  const result = inspectUrl('https://example.com/?token=fake-token-value', { reveal: true });
  assert.equal(result.params[0].value, 'fake-token-value');
  assert.equal(result.params[0].masked, false);
  assert.equal(result.masked, false);
  assert.equal(result.url.includes('fake-token-value'), true);
  assert.deepEqual(result.warnings, ['Sensitive query parameter(s) present']);
});

test('inspectUrl masks embedded credentials and warns about http', () => {
  const result = inspectUrl('http://user:fake-pass@example.com/path?author=ana');
  assert.equal(result.protocol, 'http');
  assert.equal(result.hasCredentials, true);
  assert.equal(result.username, REDACTED);
  assert.equal(result.password, REDACTED);
  assert.equal(result.params[0].key, 'author');
  assert.equal(result.params[0].masked, false);
  assert.equal(result.url.includes('fake-pass'), false);
  assert.equal(result.url.includes('user:'), false);
  assert.deepEqual(result.warnings, [
    'Unencrypted http:// URL',
    'Credentials embedded in URL'
  ]);
});

test('inspectUrl handles URLs without query, port or fragment', () => {
  const result = inspectUrl('https://example.com/docs');
  assert.equal(result.port, null);
  assert.equal(result.fragment, null);
  assert.equal(result.pathname, '/docs');
  assert.deepEqual(result.params, []);
  assert.deepEqual(result.warnings, []);
});

test('inspectUrl rejects empty and malformed input', () => {
  assert.throws(() => inspectUrl(''), /A URL is required/);
  assert.throws(() => inspectUrl('   '), /A URL is required/);
  assert.throws(() => inspectUrl('not a url'), /Invalid URL/);
});

test('formatReport aligns params and lists warnings', () => {
  const report = formatReport(inspectUrl('https://example.com/?q=hello&token=fake-token-value'));
  assert.match(report, /^URL: /);
  assert.match(report, /Query \(2 params, 1 sensitive\):/);
  assert.match(report, /q\s+= hello/);
  assert.match(report, /token = \[REDACTED\] \[masked\]/);
  assert.match(report, /Warnings:\n  - Sensitive query parameter\(s\) masked in output/);
  assert.equal(report.includes('fake-token-value'), false);
  assert.match(formatReport(inspectUrl('https://example.com/')), /Query: \(none\)\n\nWarnings: none\n$/);
});
