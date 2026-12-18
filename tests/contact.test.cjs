const assert = require('node:assert/strict');
const { test } = require('node:test');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext } = require('node:vm');
const ts = require('typescript');

// Load the request handler without any workstation credentials or live network access.
const compiled = ts.transpileModule(
  readFileSync(join(__dirname, '../src/app/api/contact/route.ts'), 'utf8'),
  { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } },
).outputText;
const valid = {
  company: 'Test',
  name: 'Test',
  email: 'test@example.test',
  category: 'AI',
  message: 'Test request',
};

async function run({ sheet, telegram, admin, reply, input = valid } = {}) {
  const env = {};
  if (admin)
    Object.assign(env, {
      RESEND_API_KEY: 're_test',
      EMAIL_FROM: 'from@example.test',
      EMAIL_TO: 'team@example.test',
    });
  if (sheet) env.GAS_WEBHOOK_URL = 'https://sheet.test/';
  if (telegram) Object.assign(env, { TELEGRAM_BOT_TOKEN: 'test', TELEGRAM_CHAT_ID: 'test' });
  const sent = [];
  class Resend {
    emails = {
      async send(mail) {
        sent.push(mail.to);
        const outcome = mail.to === env.EMAIL_TO ? admin : reply;
        if (outcome === 'throw') throw new Error('offline');
        return outcome === 'fail' ? { error: { message: 'rejected' } } : { data: { id: 'ok' } };
      },
    };
  }
  const context = {
    exports: {},
    process: { env },
    require: (id) => {
      if (id === 'next/server') return { NextResponse: Response };
      if (id === 'resend') return { Resend };
      throw new Error(id);
    },
    fetch: async (url) => {
      const outcome = url === env.GAS_WEBHOOK_URL ? sheet : telegram;
      if (outcome === 'throw') throw new Error('unavailable');
      if (outcome === 'html') return new Response('<html>Sign in</html>');
      if (outcome === 'http') return Response.json({ success: true, ok: true }, { status: 503 });
      return Response.json(
        url === env.GAS_WEBHOOK_URL ? { success: outcome === 'ok' } : { ok: outcome === 'ok' },
      );
    },
    AbortSignal,
    setTimeout,
    clearTimeout,
    Response,
    console: { error() {}, warn() {} },
  };
  runInNewContext(compiled, context);
  const res = await context.exports.POST(
    new Request('https://example.test/api/contact', {
      method: 'POST',
      body: JSON.stringify(input),
    }),
  );
  return { status: res.status, body: await res.json(), sent };
}

for (const params of [
  {},
  { admin: 'fail', sheet: 'fail', telegram: 'fail' },
  { admin: 'throw', sheet: 'html', telegram: 'http' },
  { sheet: 'throw', telegram: 'throw' },
]) {
  test('fails closed when there is no company receipt ' + JSON.stringify(params), async () => {
    const result = await run(params);
    assert.ok(result.status >= 500);
    assert.ok(!result.body.success);
    assert.ok(!result.sent.includes(valid.email));
  });
}
for (const params of [
  { sheet: 'ok' },
  { telegram: 'ok' },
  { admin: 'ok', reply: 'throw' },
  { admin: 'ok', reply: 'fail', sheet: 'html', telegram: 'http' },
  { admin: 'throw', telegram: 'ok' },
  { admin: 'fail', sheet: 'ok', telegram: 'throw' },
]) {
  test('preserves a confirmed receipt ' + JSON.stringify(params), async () => {
    const result = await run(params);
    assert.equal(result.status, 200);
    assert.equal(result.body.success, true);
    if (params.admin) assert.deepEqual(result.sent, ['team@example.test', valid.email]);
  });
}
for (const patch of [
  { message: '  ' },
  { company: '\t' },
  { email: 'missing-domain' },
  { name: ['not a string'] },
  { phone: '0123\n4567' },
  { category: '' },
]) {
  test('rejects invalid field ' + Object.keys(patch)[0], async () => {
    const result = await run({ admin: 'ok', input: { ...valid, ...patch } });
    assert.equal(result.status, 400);
    assert.equal(result.sent.length, 0);
  });
}
