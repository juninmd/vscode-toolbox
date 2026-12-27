const test = require('node:test');
const assert = require('node:assert/strict');
const Module = require('node:module');

// Minimal stand-in for the VS Code API: just what a command that edits the selections touches.
function runCommand(command, text, ranges) {
  const commands = {};
  const messages = [];
  let content = text;
  const selections = ranges.map(([start, end]) => ({ start, end, isEmpty: start === end }));
  const editor = {
    selections,
    selection: selections[0],
    document: { getText: (sel) => (sel ? content.slice(sel.start, sel.end) : content), positionAt: (offset) => offset },
    edit(build) {
      const edits = [];
      build({ replace: (sel, value) => edits.push([sel, value]) });
      for (const [sel, value] of edits.sort((a, b) => b[0].start - a[0].start)) {
        content = content.slice(0, sel.start) + value + content.slice(sel.end);
      }
    },
  };
  const vscode = {
    window: { activeTextEditor: editor, showInformationMessage: (m) => messages.push(m) },
    commands: { registerCommand: (name, fn) => { commands[name] = fn; return { dispose() {} }; } },
    Range: class { constructor(start, end) { Object.assign(this, { start, end }); } },
  };
  const load = Module._load;
  Module._load = function (request, ...rest) { return request === 'vscode' ? vscode : load.call(this, request, ...rest); };
  const file = require.resolve('../src/extension.js');
  try {
    delete require.cache[file];
    require(file).activate({ subscriptions: [], extensionPath: '' });
  } finally {
    Module._load = load;
    delete require.cache[file];
  }
  commands[command]();
  return { content, messages };
}

const at = (text, ...parts) => parts.map((part) => [text.indexOf(part), text.indexOf(part) + part.length]);

test('the color command turns rgb() back into HEX', () => {
  const css = 'color: rgb(59, 130, 246);';
  assert.equal(runCommand('toolbox.color.convert', css, at(css, 'rgb(59, 130, 246)')).content, 'color: #3b82f6;');
});

test('each selected color becomes its own value, and text that is not a color stays', () => {
  const css = 'a:#ff0000 b:#00ff00 c:azul';
  const { content } = runCommand('toolbox.color.convert', css, at(css, '#ff0000', '#00ff00', 'azul'));
  assert.equal(content, 'a:rgb(255, 0, 0) b:rgb(0, 255, 0) c:azul');
});

test('nothing changes when no selection is a color', () => {
  const { content, messages } = runCommand('toolbox.color.convert', 'azul', [[0, 4]]);
  assert.equal(content, 'azul');
  assert.equal(messages.length, 1);
  assert.equal(runCommand('toolbox.color.convert', 'azul', [[0, 0]]).content, 'azul');
});
