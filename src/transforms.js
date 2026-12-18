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
  return str.replace(/(\p{Ll})(\p{Lu})/gu, '$1 $2')
            .replace(/[^\p{L}\p{N}]+/gu, ' ')
            .trim()
            .split(/\s+/)
            .filter(Boolean);
}

const capitalize = (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();

const toCamel = (t) => words(t).map((w, i) => (i === 0 ? w.toLowerCase() : capitalize(w))).join('');
const toPascal = (t) => words(t).map(capitalize).join('');
const toSnake = (t) => words(t).map((w) => w.toLowerCase()).join('_');
const toKebab = (t) => words(t).map((w) => w.toLowerCase()).join('-');
const toConstant = (t) => words(t).map((w) => w.toUpperCase()).join('_');
const toTitle = (t) => words(t).map(capitalize).join(' ');
const toDot = (t) => words(t).map((w) => w.toLowerCase()).join('.');

module.exports = {
  sortLines, sortLinesInsensitive, sortLinesNatural, sortLinesDescending, uniqueLines, reverseLines, shuffleLines,
  words, toCamel, toPascal, toSnake, toKebab, toConstant, toTitle, toDot,
};
