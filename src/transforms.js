// Pure text transforms behind the Toolbox commands: no vscode dependency, so `node --test` covers them.

// Keep the document's line ending and final newline out of the sorted content.
function splitLines(text) {
  const eol = text.includes('\r\n') ? '\r\n' : '\n';
  const lines = text.split(/\r?\n/);
  const trailingNewline = lines.length > 1 && lines[lines.length - 1] === '';
  if (trailingNewline) lines.pop();
  return { lines, eol, trailingNewline };
}

const joinLines = (lines, eol, trailingNewline) => lines.join(eol) + (trailingNewline ? eol : '');
const transformLines = (text, fn) => {
  const { lines, eol, trailingNewline } = splitLines(text);
  return joinLines(fn(lines), eol, trailingNewline);
};

const sortLines = (text) => transformLines(text, (l) => l.sort((a, b) => a.localeCompare(b)));
const sortLinesInsensitive = (text) => transformLines(text, (l) => l.sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase())));
const sortLinesNatural = (text) => transformLines(text, (l) => l.sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' })));
const sortLinesDescending = (text) => transformLines(text, (l) => l.sort((a, b) => b.localeCompare(a)));
const uniqueLines = (text) => transformLines(text, (l) => Array.from(new Set(l)));
const reverseLines = (text) => transformLines(text, (l) => l.reverse());

function shuffleLines(text, random = Math.random) {
  return transformLines(text, (arr) => {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  });
}

// Letters and digits of any script: "ação_do_usuário" must not lose its accents.
function words(str) {
  return str.replace(/(\p{Ll}|\p{Nd})(\p{Lu})/gu, '$1 $2')
            .replace(/(\p{Lu}+)(\p{Lu}\p{Ll})/gu, '$1 $2') // HTTPServer -> HTTP Server
            .replace(/[^\p{L}\p{N}]+/gu, ' ')
            .trim()
            .split(/\s+/)
            .filter(Boolean);
}

const capitalize = (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();

// Each line is its own name: joining across line breaks would fold a list, or a whole file, into one word.
// Indentation stays, and so does a line with nothing to convert (blank, "---").
const eachLine = (join) => (text) => text.split(/(\r?\n)/).map((line) => {
  const found = words(line);
  return found.length ? line.match(/^\s*/)[0] + join(found) + line.match(/\s*$/)[0] : line;
}).join('');

const toCamel = eachLine((w) => w.map((x, i) => (i === 0 ? x.toLowerCase() : capitalize(x))).join(''));
const toPascal = eachLine((w) => w.map(capitalize).join(''));
const toSnake = eachLine((w) => w.join('_').toLowerCase());
const toKebab = eachLine((w) => w.join('-').toLowerCase());
const toConstant = eachLine((w) => w.join('_').toUpperCase());
const toTitle = eachLine((w) => w.map(capitalize).join(' '));
const toDot = eachLine((w) => w.join('.').toLowerCase());

const HEX_COLOR = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;
const RGB_COLOR = /^rgb\(\s*(\d{1,3})(?:\s*,\s*|\s+)(\d{1,3})(?:\s*,\s*|\s+)(\d{1,3})\s*\)$/i;

// HEX -> rgb(r, g, b) and back, keeping the spaces around it; null when the text is not one of the two.
function convertColor(text) {
  const color = text.trim();
  const hex = HEX_COLOR.exec(color)?.[1];
  if (hex) {
    const pairs = hex.length === 3 ? [...hex].map((c) => c + c) : hex.match(/../g);
    return text.replace(color, `rgb(${pairs.map((pair) => parseInt(pair, 16)).join(', ')})`);
  }
  const channels = RGB_COLOR.exec(color)?.slice(1).map(Number);
  if (!channels || channels.some((n) => n > 255)) return null;
  return text.replace(color, `#${channels.map((n) => n.toString(16).padStart(2, '0')).join('')}`);
}

// Header and payload of a JWT as one JSON object: comments, or two objects in a row, are errors in a JSON document.
function decodeJwt(token) {
  const [header, payload] = token.split('.').slice(0, 2).map((part) => JSON.parse(Buffer.from(part, 'base64').toString('utf8')));
  return JSON.stringify({ header, payload }, null, 2);
}

module.exports = {
  sortLines, sortLinesInsensitive, sortLinesNatural, sortLinesDescending, uniqueLines, reverseLines, shuffleLines,
  words, toCamel, toPascal, toSnake, toKebab, toConstant, toTitle, toDot,
  convertColor, decodeJwt,
};
