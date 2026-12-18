const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext } = require('node:vm');
const ts = require('typescript');
function load(name) {
  const compiled = ts.transpileModule(
    readFileSync(join(__dirname, '../src/data', name + '.ts'), 'utf8'),
    { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } },
  ).outputText;
  const lib = {};
  runInNewContext(compiled, { exports: lib });
  return lib;
}
const { calculate, initialValues, normalize, inputs } = load('businessModel');
const { businessCases, caseFor } = load('businessCases');
test('business examples select the right workflows and cost models', () => {
  for (const example of businessCases) {
    assert.equal(caseFor(example.id), example);
    assert.equal(caseFor(example.theme), example);
    assert.equal(initialValues(example.id).length, inputs[example.id].length + 1);
    assert.equal(calculate(example.id, initialValues(example.id)).months, null);
  }
});
test('renewal lift is counted on expiring contracts and reduced by ongoing costs', () => {
  const r = calculate('renewal', ['2400', '80', '85', '80000', '200000', '500']);
  assert.equal(r.gross, 9600000);
  assert.equal(r.expense, 2400000);
  assert.equal(r.annual, 7200000);
  assert.equal(r.months, 9);
  assert.match(r.threshold, /30件/);
  const flat = calculate('renewal', ['2400', '80', '80', '80000', '200000', '500']);
  assert.equal(flat.annual, -2400000);
  assert.equal(flat.months, Infinity);
  const limited = calculate('renewal', ['50', '99', '100', '10000', '10000', '0']);
  assert.match(limited.threshold, /全件/);
});
test('inventory movement pays freight on all units but earns only incremental gross margin', () => {
  const r = calculate('allocation', ['1500', '20', '3500', '250', '150000', '500']);
  assert.equal(r.gross, 12600000);
  assert.equal(r.expense, 6300000);
  assert.equal(r.annual, 6300000);
  assert.equal(r.months, 10);
  assert.match(r.threshold, /150着/);
  const flat = calculate('allocation', ['1500', '0', '3500', '250', '150000', '400']);
  assert.equal(flat.annual, -6300000);
  assert.equal(flat.months, Infinity);
});
test('subscriptions separate sales, variable costs and fixed costs; break-even differs from profit', () => {
  const r = calculate('platform', ['120', '15000', '3000', '650000', '500']);
  assert.equal(r.gross, 21600000);
  assert.equal(r.annual, 9480000);
  assert.equal(r.months, 7);
  assert.match(r.threshold, /55店舗/);
  const flat = calculate('platform', ['10', '15000', '3000', '120000', '500']);
  assert.equal(flat.annual, 0);
  assert.match(flat.threshold, /11店舗/);
  assert.equal(flat.months, Infinity);
  const loss = calculate('platform', ['10', '2000', '3000', '120000', '0']);
  assert.match(loss.threshold, /黒字になりません/);
  assert.equal(loss.months, 0);
});
test('invalid values never produce a budget or a lead figure', () => {
  assert.equal(normalize('５００'), '500');
  for (const value of ['', '-1', '99.3', '1e2', '101', 'invalid', ' ']) {
    const fields = initialValues('renewal');
    fields[2] = value;
    assert.equal(calculate('renewal', fields), null);
  }
  for (const id of Object.keys(inputs)) {
    const fields = initialValues(id);
    fields[fields.length - 1] = '-1';
    assert.equal(calculate(id, fields), null);
    assert.equal(calculate(id, []), null);
  }
});
