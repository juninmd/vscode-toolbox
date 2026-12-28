const test = require('node:test');
const assert = require('node:assert/strict');
const t = require('../src/transforms');

test('casing keeps accented letters instead of splitting on them', () => {
  assert.equal(t.toSnake('açãoDoUsuário'), 'ação_do_usuário');
  assert.equal(t.toCamel('ação do usuário'), 'açãoDoUsuário');
  assert.equal(t.toPascal('coração-valente'), 'CoraçãoValente');
  assert.equal(t.toConstant('über uns'), 'ÜBER_UNS');
});

test('casing treats any non-alphanumeric run as a separator', () => {
  for (const input of ['hello_world', 'hello-world', 'hello world', 'helloWorld']) {
    assert.equal(t.toKebab(input), 'hello-world');
  }
  assert.equal(t.toDot('User Profile'), 'user.profile');
  assert.equal(t.toTitle('user_profile'), 'User Profile');
});

test('sorting variants', () => {
  assert.equal(t.sortLines('b\na\nc'), 'a\nb\nc');
  assert.equal(t.sortLinesDescending('b\na\nc'), 'c\nb\na');
  assert.equal(t.sortLinesNatural('file10\nfile2'), 'file2\nfile10');
  assert.equal(t.sortLinesInsensitive('b\nA\nc'), 'A\nb\nc');
});

test('line utilities handle CRLF, duplicates and order', () => {
  assert.equal(t.uniqueLines('a\r\nb\r\na'), 'a\r\nb');
  assert.equal(t.reverseLines('1\n2\n3'), '3\n2\n1');
});

test('line utilities keep the final newline and EOL out of the sorted content', () => {
  assert.equal(t.sortLines('b\na\n'), 'a\nb\n');
  assert.equal(t.reverseLines('a\nb\n'), 'b\na\n');
  assert.equal(t.sortLines('b\r\na\r\n'), 'a\r\nb\r\n');
  assert.equal(t.uniqueLines('a\nb\na\n'), 'a\nb\n');
  assert.equal(t.shuffleLines('a\nb\n', () => 0), 'b\na\n');
});

test('shuffle keeps every line exactly once', () => {
  const out = t.shuffleLines('a\nb\nc\nd', () => 0.3).split('\n').sort();
  assert.deepEqual(out, ['a', 'b', 'c', 'd']);
});

test('casing converts each line on its own and keeps the layout', () => {
  assert.equal(t.toCamel('user_name\nuser_email\n'), 'userName\nuserEmail\n');
  assert.equal(t.toSnake('  userName\r\n\r\n\tuserEmail '), '  user_name\r\n\r\n\tuser_email ');
});

test('casing never erases text that has no words', () => {
  for (const input of ['---', '   ', '', '=>']) assert.equal(t.toSnake(input), input);
});

test('casing keeps acronyms and numbers as words of their own', () => {
  assert.equal(t.toSnake('XMLHttpRequest'), 'xml_http_request');
  assert.equal(t.toKebab('parseJSONData'), 'parse-json-data');
  assert.equal(t.toConstant('item2Name'), 'ITEM2_NAME');
  assert.equal(t.toSnake('userID'), 'user_id');
});

test('colors convert both ways and round-trip', () => {
  assert.equal(t.convertColor('#3b82f6'), 'rgb(59, 130, 246)');
  assert.equal(t.convertColor('rgb(59, 130, 246)'), '#3b82f6');
  assert.equal(t.convertColor('RGB(59 130 246)'), '#3b82f6');
  assert.equal(t.convertColor('#0AF'), 'rgb(0, 170, 255)');
  assert.equal(t.convertColor('rgb(0, 0, 0)'), '#000000');
  assert.equal(t.convertColor('  #fff '), '  rgb(255, 255, 255) ');
});

test('color conversion refuses what is not a color', () => {
  for (const input of ['', 'azul', '#12', '#12345', 'rgb(256, 0, 0)', 'rgb(1, 2)', 'rgba(1, 2, 3, 0.5)']) {
    assert.equal(t.convertColor(input), null, input);
  }
});

test('a decoded JWT is one valid JSON document, accents and base64url included', () => {
  const part = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
  const header = { alg: 'HS256', typ: 'JWT' };
  const payload = { sub: '42', name: 'João Ñandú ÿÿ>>??', exp: 1767225600 };
  const text = t.decodeJwt(`${part(header)}.${part(payload)}.assinatura`);
  assert.deepEqual(JSON.parse(text), { header, payload });
  assert.throws(() => t.decodeJwt('abc.def'), SyntaxError);
});
