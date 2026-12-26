import fontkit from '@pdf-lib/fontkit';
import { PDFDocument, PDFName, PDFString, rgb, type PDFFont } from 'pdf-lib';
import { origin } from '@/lib/site';
import {
  assessment,
  extraReview,
  caution,
  decision,
  duration,
  fees,
  industries,
  jobs,
  number,
  sizes,
  type Estimate,
  type Plan,
} from './model';

async function asset(path: string) {
  const response = await fetch(path);
  if (!response.ok) throw Error('Proposal asset unavailable');
  return response.arrayBuffer();
}

// A single A4 decision sheet. The fonts contain only the report's character set.
export async function downloadProposal(plan: Plan, result: Estimate) {
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  const [regular, bold, logo] = await Promise.all([
    asset('/ai-check/regular.ttf').then((bytes) => pdf.embedFont(bytes)),
    asset('/ai-check/bold.ttf').then((bytes) => pdf.embedFont(bytes)),
    asset('/brand/logo-horizontal.png').then((bytes) => pdf.embedPng(bytes)),
  ]);
  const job = jobs[plan.job],
    v = plan.values;
  const title = 'AI導入案　' + job.title;
  pdf.setTitle(title);
  pdf.setAuthor('WaiWai AI 株式会社');
  pdf.setLanguage('ja-JP');
  const page = pdf.addPage([595.28, 841.89]);
  const blue = rgb(0.0, 0.36, 0.72),
    ink = rgb(0.08, 0.13, 0.2),
    gray = rgb(0.26, 0.32, 0.39),
    pale = rgb(0.93, 0.96, 1);
  const height = page.getHeight();
  function text(
    value: string,
    x: number,
    y: number,
    size: number,
    font: PDFFont = regular,
    color = ink,
    max = 554 - x,
  ) {
    const width = font.widthOfTextAtSize(value, size);
    const fitted = width > max ? (size * max) / width : size;
    page.drawText(value, { x, y: height - y, size: fitted, font, color });
  }
  function rule(y: number) {
    page.drawLine({
      start: { x: 41, y: height - y },
      end: { x: 554, y: height - y },
      thickness: 0.65,
      color: rgb(0.8, 0.85, 0.89),
    });
  }
  function paragraph(value: string, x: number, y: number, max: number, size = 10.6) {
    const width = regular.widthOfTextAtSize(value, size);
    if (width > max) max = Math.min(max, width * 0.58);
    let line = '';
    for (const c of value) {
      if (line && regular.widthOfTextAtSize(line + c, size) > max && !'、。）」'.includes(c)) {
        text(line, x, y, size, regular, gray);
        y += 17;
        line = '';
      }
      line += c;
    }
    text(line, x, y, size, regular, gray);
  }
  const date = new Intl.DateTimeFormat('ja-JP', {
    timeZone: 'Asia/Tokyo',
    dateStyle: 'long',
  }).format(new Date());
  page.drawImage(logo, {
    x: 41,
    y: height - 52,
    width: 102,
    height: (102 * logo.height) / logo.width,
  });
  text('AI導入診断    /    社内検討用', 241, 47, 10, bold, blue);
  text(date, 445, 47, 10, regular, gray);
  rule(66);
  text(title, 41, 107, 24, bold);
  text(
    industries[plan.industry].name + '     /     従業員 ' + sizes[plan.size].name,
    41,
    131,
    11,
    regular,
    gray,
  );
  page.drawRectangle({ x: 41, y: height - 236, width: 513, height: 85, color: pale });
  text('目標を達成した場合', 57, 175, 10, bold, blue);
  text(assessment(result), 57, 207, 19, bold, ink, 207);
  text(
    '人件費換算（' + (result.minutes < 0 ? '増える' : '短縮する') + '時間分）',
    286,
    175,
    10,
    bold,
    blue,
  );
  text('月 ' + number(Math.abs(result.monthly)) + '円分', 286, 200, 16, bold, ink, 245);
  text('年 ' + number(Math.abs(result.yearly)) + '円分', 286, 219, 10, regular, gray);
  text(
    '月' +
      number(+v.count) +
      '件    ×    1件あたり 現在' +
      number(+v.before) +
      '分 → 目標' +
      number(+v.after) +
      '分（確認・修正を含む）    /    時間単価 ' +
      number(+v.rate) +
      '円',
    41,
    260,
    10.8,
    bold,
  );
  text(
    '月の作業時間は ' +
      duration(result.current) +
      ' から ' +
      duration(result.target) +
      ' へ。月間の時間差に時間単価を掛け、年額は同じ条件で12か月分を計算。',
    41,
    280,
    9.7,
    regular,
    gray,
  );
  paragraph(caution, 41, 298, 505, 9.7);
  text(extraReview(plan, result), 41, 316, 9.7, bold, blue);
  rule(332);
  text('01    作業をどう変えるか', 41, 359, 14, bold, blue);
  function row(label: string, value: string, y: number) {
    text(label, 41, y, 10.6, bold, ink, 100);
    paragraph(value, 155, y, 392);
  }
  row('システム', job.system, 384);
  row('担当者', job.human, 427);
  rule(460);
  text('02    試作から導入まで', 41, 487, 14, bold, blue);
  row('試す内容', job.trial, 512);
  row('判断の目安', decision(plan, result), 554);
  row('社内での進め方', sizes[plan.size].rollout, 596);
  row('本開発の範囲', job.scale, 638);
  rule(676);
  text('03    見積もりの条件', 41, 702, 14, bold, blue);
  text(job.factors + '。', 41, 725, 11, bold);
  text(fees, 41, 745, 10.5, regular, gray);
  rule(767);
  text(
    '入力条件による試算です。効果の保証や正式な見積書ではありません。',
    41,
    790,
    9,
    regular,
    gray,
    317,
  );
  text('WaiWai AI 株式会社     www.waiwaiai.com/ai-check', 41, 808, 9, regular, gray);
  text('無料相談の日程を選ぶ  →', 413, 799, 11, bold, blue);
  const link = pdf.context.obj({
    Type: 'Annot',
    Subtype: 'Link',
    Rect: [407, 28, 556, 66],
    Border: [0, 0, 0],
    A: { Type: 'Action', S: 'URI', URI: PDFString.of(origin + '/booking?plan=ai-check') },
  });
  page.node.set(PDFName.of('Annots'), pdf.context.obj([pdf.context.register(link)]));
  const url = URL.createObjectURL(
    new Blob([new Uint8Array(await pdf.save())], { type: 'application/pdf' }),
  );
  const a = document.createElement('a');
  a.href = url;
  a.download = 'WaiWaiAI-' + title + '.pdf';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
