const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext } = require('node:vm');
const ts = require('typescript');
const model = {};
runInNewContext(
  ts.transpileModule(readFileSync(join(__dirname, '../src/app/ai-check/model.ts'), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText,
  { exports: model },
);
const { jobs, industries, sampleFor, calculate, assessment, decision, duration, consultation } =
  model;
const sample = sampleFor('orders');
test('all workflow examples are selectable and have a valid editable workload', () => {
  const ids = new Set(industries.flatMap((i) => Array.from(i.tasks)));
  assert.deepEqual(ids, new Set(Object.keys(jobs)));
  for (const id of ids) {
    assert.ok(calculate(sampleFor(id)).minutes > 0);
    assert.ok(jobs[id].demo.action && jobs[id].demo.result && jobs[id].factors);
  }
});
test('monthly counts already include all employees and target time includes review', () => {
  const result = calculate(sample);
  assert.equal(result.current, 4800);
  assert.equal(result.target, 1800);
  assert.equal(result.minutes, 3000);
  assert.equal(result.monthly, 150000);
  assert.equal(result.yearly, 1800000);
  assert.equal(assessment(result), '月に50時間短縮');
});
test('fractional hours are kept until each final yen amount is rounded', () => {
  const r = calculate({ count: '1', before: '62', after: '1', rate: '1000' });
  assert.equal(duration(r.minutes), '1時間1分');
  assert.equal(r.monthly, 1017);
  assert.equal(r.yearly, 12200);
});
test('no savings, longer workflows and zero review time require distinct decisions', () => {
  const same = calculate({ ...sample, after: sample.before });
  const worse = calculate({ ...sample, after: '9' });
  assert.equal(same.monthly, 0);
  assert.match(assessment(same), /変わりません/);
  assert.match(assessment(worse), /増加/);
  assert.match(decision({ values: sample }, worse), /短縮できません/);
  const none = { ...sample, after: '0' };
  assert.match(decision({ values: none }, calculate(none)), /例外/);
});
test('invalid workload values never generate a report', () => {
  for (const value of ['-2', '', ' ', 'abc', '1e4', '0.5', '1000001', 'NaN']) {
    assert.equal(calculate({ ...sample, count: value }), null);
  }
  for (const key of ['count', 'before', 'rate'])
    assert.equal(calculate({ ...sample, [key]: '0' }), null);
  assert.equal(calculate({ ...sample, after: '1441' }), null);
});
test('the consultation draft excludes the hourly rate and financial estimates', () => {
  const message = consultation({
    industry: 0,
    size: 1,
    job: 'orders',
    values: { ...sample, rate: '5732' },
  });
  assert.match(message, /製造・卸売/);
  assert.match(message, /注文書の入力/);
  assert.match(message, /月600件/);
  assert.doesNotMatch(message, /5,?732|人件費|円/);
});
test('a further minute per item changes the decision for small gains', () => {
  for (const [after, pattern] of [
    ['3', /40時間/],
    ['7', /同じ/],
    ['8', /10時間増え/],
  ]) {
    const values = { ...sample, after };
    assert.match(model.extraReview({ values }, calculate(values)), pattern);
  }
});

test('both embedded font subsets cover all Japanese text used by the proposal', () => {
  // Source: https://github.com/google/fonts/tree/main/ofl/notosansjp (OFL).
  // When the report copy changes, subset the 400/700 instances over these strings.
  const fontkit = require('@pdf-lib/fontkit');
  const text = ['model.ts', 'proposal.ts']
    .map((file) => readFileSync(join(__dirname, '../src/app/ai-check', file), 'utf8'))
    .join(' ') + '年月日0123456789,.';
  for (const weight of ['regular', 'bold']) {
    const font = fontkit.create(readFileSync(join(__dirname, '../public/ai-check', weight + '.ttf')));
    const missing = [...new Set(text)].filter(
      (c) => !/\s/.test(c) && !font.hasGlyphForCodePoint(c.codePointAt(0)),
    );
    assert.deepEqual(missing, []);
  }
});
