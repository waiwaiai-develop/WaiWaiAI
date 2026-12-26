const { test } = require('node:test');
const assert = require('node:assert/strict');
const { join } = require('node:path');
const { readFileSync, statSync, existsSync } = require('node:fs');
const { runInNewContext } = require('node:vm');
const ts = require('typescript');

const root = join(__dirname, '..');
const office = {};
function data(name, output, dependencies) {
  const { outputText } = ts.transpileModule(
    readFileSync(join(root, 'src/data', name + '.ts'), 'utf8'),
    {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    },
  );
  runInNewContext(outputText, { exports: output, require: (id) => dependencies[id] });
}
data('office', office, {});
const support = {};
data('support', support, { './office': office, './proposals': {} });
const { officeCases, officeDesign, officeSupport } = office;

test('every office entry reopens the same consultation draft on the booking page', () => {
  const entries = [...officeCases, officeDesign, officeSupport];
  assert.equal(new Set(entries.map((e) => e.id)).size, 5);
  for (const item of entries) {
    const selected = support.findOption(item.id);
    assert.equal(selected.path, 'business');
    assert.equal(selected.message, item.message);
  }
  for (const item of officeCases) {
    assert.ok(item.message.includes(item.channel));
    assert.ok(existsSync(join(root, 'public/office/face-' + item.portrait + '.webp')));
  }
});
test('both room recordings include reduced motion posters and web-ready video', () => {
  for (const file of ['aloha', 'lanai']) {
    const base = join(root, 'public/office', file);
    const mp4 = readFileSync(base + '.mp4');
    assert.ok(mp4.indexOf('moov') > 0 && mp4.indexOf('moov') < mp4.indexOf('mdat'));
    assert.equal(mp4.includes('soun'), false);
    assert.ok(statSync(base + '.webp').size > 0);
  }
});
const app = join(root, '.next/server/app');
test(
  'office links, company message and a separate development offer are present in rendered HTML',
  { skip: !existsSync(join(app, 'index.html')) && 'Run the production build first' },
  () => {
    const home = readFileSync(join(app, 'index.html'), 'utf8');
    const services = readFileSync(join(app, 'services.html'), 'utf8');
    assert.match(home, /あなたの会社に、.*AI社員を。/);
    assert.match(home, /AIを味方に、.*未来を豊かに。/);
    assert.match(home, /href="#ai-office"/);
    assert.match(home, /id="ai-office"/);
    assert.match(home, /href="\/services#development-flow"/);
    assert.match(home, /架空のデータを使った開発例/);
    assert.match(services, /id="development-flow"/);
    assert.match(services, /office-dev#contact-form/);
  },
);
