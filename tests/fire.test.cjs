const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { test } = require('node:test');
const { runInNewContext } = require('node:vm');
const ts = require('typescript');

const choreography = {};
const { outputText } = ts.transpileModule(
  readFileSync(join(__dirname, '../src/components/fire/choreography.ts'), 'utf8'),
  { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } },
);
runInNewContext(outputText, { exports: choreography });
const { pose, beatLength } = choreography;
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
const center = ([a, b]) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, z: (a.z + b.z) / 2 });

test('The 120 cm staff remains in the holding hand between tosses', () => {
  for (let frame = 0; frame < beatLength * 16 * 60; frame++) {
    const { left, right, ends, flight } = pose(frame / 60);
    assert.ok(Math.abs(distance(...ends) - 120) < 1e-6);
    const grips = [left, right].filter(arm => arm.grip);
    assert.equal(grips.length, flight > 0 ? 0 : 1);
    if (grips.length) assert.ok(distance(grips[0].hand, center(ends)) < 1e-6);
  }
});

test('Both tosses are continuous and the staff follows gravity in flight', () => {
  for (const start of [0, 8 * beatLength]) {
    const before = pose(start - beatLength);
    const after = pose(start + beatLength);
    assert.notEqual(before.left.grip, after.left.grip);
    const height = t => center(pose(start + t).ends).y;
    const dt = 0.05;
    const acceleration = (height(-dt) + height(dt) - 2 * height(0)) / dt ** 2;
    assert.ok(Math.abs(acceleration + 981) < 1e-6);
    let prev = pose(start - beatLength);
    for (let i = -599; i <= 600; i++) {
      const next = pose(start + i / 1000);
      next.ends.forEach((p, j) => assert.ok(distance(p, prev.ends[j]) < 1.2));
      prev = next;
    }
  }
});
