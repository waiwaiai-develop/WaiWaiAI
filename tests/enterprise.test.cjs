const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync, existsSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext } = require('node:vm');
const ts = require('typescript');
const root = join(__dirname, '..');
function load(name) {
  const out = {};
  const code = ts.transpileModule(readFileSync(join(root, 'src', name + '.ts'), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  runInNewContext(code, { exports: out });
  return out;
}
const { schedule, requests, matches, balance, license } = load('components/enterprise/logic');
const { template, sectors, otherJobs, outcome, investmentValid, calculate, jobs, forPlan } =
  load('app/ai-check/model');
test('every work order is allocated exactly once and reaches the required gross margin', () => {
  requests.forEach((item, i) => {
    for (let qty = 100; qty <= item.qty + 120; qty += 10)
      for (const extra of [false, true])
        for (const goal of [10, 31, 45]) {
          const a = schedule(i, qty, goal, extra);
          assert.equal(a.left, 0);
          assert.equal(
            a.days.reduce((n, x) => n + x, 0),
            qty,
          );
          assert.equal(
            a.cost,
            a.rows.reduce((n, row) => n + row[1], 0),
          );
          assert.ok((a.profit * 100) / a.total >= goal - 1e-8);
          assert.equal(a.late, a.lead > item.days);
        }
  });
  const before = schedule(0, 420, 25, false),
    after = schedule(0, 420, 25, true);
  assert.equal(before.late, true);
  assert.equal(after.late, false);
  assert.ok(after.total > before.total);
});
test('unavailable homes and homes outside either criterion cannot be proposed', () => {
  assert.equal(matches(12, 10).length, 2);
  assert.equal(matches(9, 10).length, 0);
  assert.equal(matches(11, 5).length, 0);
  assert.equal(matches(13, 3).length, 1);
});
test('transfers cannot consume reserved inventory or exceed need; no shipment means no fee', () => {
  const a = balance(0, 1, 24, 16);
  assert.equal(a.gain, 87000);
  assert.equal(balance(0, 3, 100, 0).moved, 22);
  assert.equal(balance(2, 1, 100, 0).moved, 18);
  assert.equal(balance(0, 1, 0, 0).gain, 0);
});
test('subscription projections include both fixed and usage costs and detect unprofitable plans', () => {
  const a = license(50000, 24, 20);
  assert.equal(a.sales, 1200000);
  assert.equal(a.profit, 660000);
  assert.equal(a.threshold, 6);
  assert.equal(license(20000, 60, 60).threshold, null);
});
test('all four direct links open a usable proposal with relevant choices even without storage', () => {
  for (const sector of sectors) {
    const plan = template(sector.id);
    assert.equal(forPlan(plan).id, sector.id);
    assert.ok(jobs[plan.job]);
    assert.ok(calculate(plan.values));
    assert.equal(otherJobs(plan).length, 2);
  }
  assert.equal(template('other'), undefined);
});
test('payback uses incremental cash and excludes hourly savings, never reports payback at a loss', () => {
  const scenario = { initial: 3000000, running: 30000, gain: 240000 };
  assert.equal(outcome(scenario).months, 15);
  assert.equal(outcome(scenario).year, -480000);
  assert.equal(outcome({ ...scenario, gain: 30000 }).months, null);
  assert.equal(outcome({ ...scenario, gain: -1 }).months, null);
  assert.equal(investmentValid({ ...scenario, initial: 0 }), false);
  assert.equal(investmentValid({ ...scenario, gain: '3000' }), false);
});
test('silent portrait and landscape movies have progressive playback metadata', () => {
  for (const name of ['wide', 'portrait']) {
    const file = readFileSync(join(root, 'public/film', name + '.mp4'));
    assert.ok(file.indexOf('moov') > 0 && file.indexOf('moov') < file.indexOf('mdat'));
    assert.equal(file.includes('soun'), false);
  }
});

const entry = join(root, '.next/server/app/index.html');
test(
  'the brand statement and demo link precede an optional movie with no eager video download',
  { skip: !existsSync(entry) && 'Run the production build first' },
  () => {
    const page = readFileSync(entry, 'utf8');
    const hero = page.match(/<section id="top".*?<\/section>/s)?.[0] ?? '';
    assert.match(hero, /<h1[^>]*>.*AIを味方に、.*未来を豊かに。.*<\/h1>/s);
    assert.match(hero, /href="#demo".*href="#film".*<dialog id="film"/s);
    assert.match(hero, /<video [^>]*preload="none"/);
    assert.doesNotMatch(hero, /<video[^>]*(?:src=|autoPlay|autoplay)/);
    for (const name of ['honu', 'honu-portrait', 'sectors']) {
      assert.ok(existsSync(join(root,'public/film',name + '.webp')));
    }
  },
);

test('the film ends in the underwater city and the voyage ends at the company section',
  { skip: !existsSync(entry) && 'Run the production build first' },
  () => {
    const home = readFileSync(entry, 'utf8');
    const voyage = readFileSync(join(root, '.next/server/app/voyage.html'), 'utf8');
    for (const page of [home, voyage]) {
      assert.doesNotMatch(page, /href="#fire"|id="fire"|ファイヤーダンス|火の舞|Fire dance/i);
    }
    assert.match(home, /海底都市/);
    assert.match(home, /ホヌと海を旅する（16秒）/);
    assert.match(voyage, /href="#company"/);
    for (const name of ['wide', 'portrait']) {
      const bytes = readFileSync(join(root, 'public/film', name + '.mp4'));
      const header = bytes.indexOf('mvhd');
      assert.ok(header > 0);
      const offset = header + (bytes[header + 4] === 1 ? 24 : 16);
      const units = bytes.readUInt32BE(offset);
      const ticks = bytes[header + 4] === 1
        ? Number(bytes.readBigUInt64BE(offset + 4))
        : bytes.readUInt32BE(offset + 4);
      assert.equal(ticks / units, 16);
    }
  },
);
