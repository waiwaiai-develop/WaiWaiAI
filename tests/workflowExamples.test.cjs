const assert = require('node:assert/strict');
const { test } = require('node:test');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext } = require('node:vm');
const ts = require('typescript');

const compiled = ts.transpileModule(
  readFileSync(join(__dirname, '../src/data/workflowExamples.ts'), 'utf8'),
  { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } },
).outputText;
const lib = {};
runInNewContext(compiled, { exports: lib });
const { previewFor } = lib;

test('quote, email and reply use the same product, price and quantity', () => {
  for (const [sample, qty, price, name, amount] of [
    [0, 25, 800, 'A-10', '20,000円'],
    [0, 10, 800, 'A-10', '8,000円'],
    [1, 10, 1250, 'B-20', '12,500円'],
  ]) {
    const item = previewFor('sales', sample, String(qty));
    assert.equal(item.quote.total, qty * price);
    assert.equal(item.title, amount);
    for (const text of [item.source, item.output]) {
      assert.ok(text.includes(name));
      assert.ok(text.includes(qty + '個'));
    }
    assert.ok(item.output.includes(amount + '（税別）'));
  }
});

test('unpriced order stays on hold with a question for purchasing', () => {
  const special = previewFor('sales', 2, '10');
  assert.equal(special.attention, true);
  assert.equal(special.quote, undefined);
  assert.match(special.title, /調達部/);
  assert.match(special.review, /特注品10個/);
  assert.doesNotMatch(special.output, /円/);
});

test('purchase date counts as day one, and day seven is eligible', () => {
  for (const day of [1, 7, 8]) {
    const result = previewFor('operations', 0, String(day));
    assert.equal(result.attention, day > 7);
    assert.ok(result.source.startsWith(day === 1 ? '今日' : day - 1 + '日前'));
    assert.match(result.review, /7日以内/);
  }
  assert.match(previewFor('operations', 1, '3').output, /開封済み/);
  assert.match(previewFor('operations', 2, '8').output, /レシートなし.*7日/);
});

test('salon suggestions distinguish a previous colour, a first visit and a staff note', () => {
  assert.match(previewFor('product', 0, '1').output, /色落ち/);
  assert.match(previewFor('product', 1, '2').output, /明るさ/);
  assert.doesNotMatch(previewFor('product', 2, '1').output, /前回/);
  assert.equal(previewFor('product', 2, '3'), null);
});
test('invalid entries never produce a plausible quote or return decision', () => {
  for (const id of ['sales', 'operations']) {
    for (const value of ['', '0', '000', 'abc', '-3', '1.2', '100000', '1e3'])
      assert.equal(previewFor(id, 0, value), null);
    assert.equal(previewFor(id, 3, '1'), null);
  }
});
