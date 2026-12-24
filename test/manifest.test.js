const test = require('node:test');
const assert = require('node:assert/strict');
const { contributes } = require('../package.json');

// VS Code drops a menu entry it cannot resolve without any error, so the whole submenu can vanish unnoticed.
test('every menu entry points to a declared command or submenu', () => {
  const commands = new Set(contributes.commands.map((c) => c.command));
  const submenus = new Set((contributes.submenus ?? []).map((s) => s.id));
  for (const [menu, items] of Object.entries(contributes.menus)) {
    for (const item of items) {
      assert.ok(commands.has(item.command) || submenus.has(item.submenu), `${menu}: ${JSON.stringify(item)}`);
    }
  }
});
