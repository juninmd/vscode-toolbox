const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { buildMinesweepHtml } = require('../src/webview');

test('minesweep webview rewrites the relative module to a webview URI', () => {
  const raw = fs.readFileSync(path.join(__dirname, '..', 'tools', 'minesweep', 'index.html'), 'utf8');
  const html = buildMinesweepHtml(raw, 'https://example.test/game.js', 'vscode-webview:');
  assert.match(html, /src="https:\/\/example\.test\/game\.js"/);
  assert.doesNotMatch(html, /src="\.\/game\.js"/);
  assert.match(html, /Content-Security-Policy/);
  assert.match(html, /script-src vscode-webview:/);
  assert.match(html, /<div id="grid"><\/div>/);
});

test('minesweep webview escapes attribute values', () => {
  const html = buildMinesweepHtml('<head></head><script src="./game.js"></script>', 'https://x/"onload="y', 'csp"');
  assert.match(html, /src="https:\/\/x\/&quot;onload=&quot;y"/);
  assert.match(html, /script-src csp&quot;/);
});
