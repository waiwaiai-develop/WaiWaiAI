import { Resend } from 'resend';
import { NextResponse } from 'next/server';

type Inquiry = Record<'company' | 'name' | 'email' | 'phone' | 'category' | 'message', string>;

function parseInquiry(input: unknown): Inquiry | null {
  if (!input || typeof input !== 'object') return null;
  const data = input as Record<string, unknown>;
  const field = (key: keyof Inquiry) => {
    const value = data[key];
    return typeof value === 'string' ? value.trim() : '';
  };
  const company = field('company');
  const name = field('name');
  const email = field('email');
  const category = field('category');
  const message = field('message');
  const phone = field('phone');
  if (!company || !name || !message || !category || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return null;
  if ([company, name, category, phone].some((v) => /[\r\n]/.test(v))) return null;
  return { company, name, email, phone, category, message };
}

async function deliver(url: string, payload: object, flag: 'ok' | 'success') {
  const result = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(9000),
  });
  return result.ok && (await result.json())?.[flag] === true;
}

export async function POST(req: Request) {
  const inquiry = parseInquiry(await req.json().catch(() => null));
  if (!inquiry) {
    return NextResponse.json({ error: '入力内容をご確認ください。' }, { status: 400 });
  }
  const { company, name, email, phone, category, message } = inquiry;
  const {
    RESEND_API_KEY: key,
    EMAIL_FROM: from,
    EMAIL_TO: to,
    GAS_WEBHOOK_URL: sheet,
    TELEGRAM_BOT_TOKEN: token,
    TELEGRAM_CHAT_ID: chatId,
  } = process.env;
  const mail = key?.startsWith('re_') && from && to ? new Resend(key) : null;
  const summary = [
    '会社名　' + company,
    'お名前　' + name,
    'メール　' + email,
    '電話　' + (phone || '未入力'),
    '相談内容　' + category,
    '',
    message,
  ].join('\n');
  const receipts: Promise<boolean>[] = [];
  if (sheet) {
    const row = Object.fromEntries(
      Object.entries(inquiry).map(([k, v]) => [k, v.startsWith('=') ? "'" + v : v]),
    );
    receipts.push(deliver(sheet, row, 'success'));
  }
  if (token && chatId) {
    receipts.push(
      deliver(
        'https://api.telegram.org/bot' + token + '/sendMessage',
        {
          chat_id: chatId,
          text: '新しいお問い合わせ\n\n' + summary,
        },
        'ok',
      ),
    );
  }
  if (mail && from && to) {
    receipts.push(
      mail.emails
        .send({
          from,
          to,
          replyTo: email,
          subject: '【お問い合わせ】' + company + ' ' + name + '様',
          text: summary,
        })
        .then(({ data, error }) => !error && Boolean(data?.id)),
    );
  }
  // The sender's acknowledgement must never count as delivery to the business.
  const results = await Promise.allSettled(receipts);
  const delivered = results.filter((r) => r.status === 'fulfilled' && r.value).length;
  if (!delivered) {
    console.error('No contact destination confirmed receipt');
    return NextResponse.json({ error: '受付を確認できませんでした。' }, { status: 503 });
  }
  if (delivered < results.length) console.warn('Some contact destinations did not confirm receipt');
  if (mail && from) {
    try {
      const reply = await mail.emails.send({
        from,
        to: email,
        subject: '【WaiWai AI】お問い合わせを受け付けました',
        text: 'お問い合わせありがとうございます。\n内容を確認のうえ、ご入力のメールアドレスにご連絡します。\n\nWaiWai AI 株式会社',
      });
      if (reply.error) console.warn('Contact acknowledgement rejected');
    } catch {
      console.warn('Contact acknowledgement unavailable');
    }
  }
  return NextResponse.json({ success: true });
}
