import fontkit from '@pdf-lib/fontkit';
import { PDFDocument, PDFName, PDFString, rgb, type PDFFont } from 'pdf-lib';
import { origin } from '@/lib/site';
import {
  assumptions,
  forPlan,
  otherJobs,
  outcome,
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

// Two A4 sheets for approval. The fonts contain only the report's character set.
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
  let page = pdf.addPage([595.28, 841.89]);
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
  text('AI導入診断    /    社内検討用     1 / 2', 241, 47, 10, bold, blue);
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
  page = pdf.addPage([595.28, 841.89]);
  page.drawImage(logo, {
    x: 41,
    y: height - 52,
    width: 102,
    height: (102 * logo.height) / logo.width,
  });
  text('AI導入診断    /    試作の稟議案     2 / 2', 235, 47, 10, bold, blue);
  text(date, 445, 47, 10, regular, gray);
  rule(66);
  const system = forPlan(plan);
  text('承認をお願いしたいこと', 41, 104, 21, bold);
  paragraph(
    job.title +
      'について、現場で試す範囲を決め、開発費と運用費の見積もりを取ります。費用が発生する試作と本開発は別途承認を求めます。',
    41,
    129,
    506,
    11,
  );
  text('01    開発画面のイメージ', 41, 186, 14, bold, blue);
  text('架空データでの表示例', 427, 186, 9, regular, gray);
  page.drawRectangle({ x: 41, y: height - 346, width: 513, height: 142, color: pale });
  const screen = (label: string, value: string, y: number) => {
    text(label, 57, y, 10, bold, blue, 87);
    text(value, 154, y, 10.5, regular, ink, 377);
  };
  screen('受付内容', job.demo.source, 230);
  screen('判定', job.demo.draft, 253);
  screen('確認すること', job.demo.flag, 276);
  screen('操作', job.demo.action, 299);
  screen('結果', job.demo.result, 322);
  const inv = plan.investment;
  if (system && inv) {
    const a = outcome(inv);
    text('02    投資の回収期間　／　開発例の仮予算', 41, 382, 14, bold, blue);
    text(
      '初期投資 ' + number(inv.initial) + '円　　追加運用費 月' + number(inv.running) + '円',
      41,
      408,
      11,
      bold,
    );
    text(system.source + '　月' + number(inv.gain) + '円', 41, 429, 10.5, regular, gray);
    text(assumptions(system.id, inv), 41, 448, 10, regular, gray);
    text(a.label, 41, 476, 17, bold, ink, 233);
    text('初年度収支　' + number(a.year) + '円', 288, 476, 12, bold, ink);
    paragraph(
      '利益から追加運用費を引いた額が毎月続く想定。回収月数は切り上げ。上の画面例とは別の仮定で、人件費換算額は加算していません。',
      41,
      498,
      510,
      10,
    );
  } else {
    text('02    予算を確定する前の確認事項', 41, 382, 14, bold, blue);
    row(
      '初期費用',
      '設計・開発費に加えて、既存データの移行、社内テスト、担当者の研修費を確認します。',
      412,
    );
    row(
      '毎月の費用',
      '利用者数と処理件数に応じたAI利用料のほか、保守と改修の費用を確認します。',
      451,
    );
    row(
      '費用対効果',
      '短縮した時間の使い道を決め、実際に減らせる残業代や追加で見込める粗利を調べます。',
      490,
    );
  }
  rule(529);
  text('03    導入の判断材料', 41, 559, 14, bold, blue);
  row(
    '現場で測る数字',
    system?.metric ?? '作業時間、誤りの件数、担当者が修正した回数、実際に利用した人数',
    586,
  );
  row(
    'ほかの候補',
    otherJobs(plan)
      .map((o) => o.title)
      .join('、'),
    621,
  );
  row(
    '確認方法',
    '現場の責任者が導入前と試作後の数字を比べ、目標と予算を確認してから本開発の可否を決めます。',
    658,
  );
  rule(700);
  text('担当部署', 41, 732, 10.5, bold);
  text('確認者', 244, 732, 10.5, bold);
  text('確認日', 416, 732, 10.5, bold);
  rule(757);
  const uri = system ? origin + '/?case=' + system.id + '#demo' : origin + '/ai-check';
  text(system ? '開発例をブラウザで試す  →' : 'AI導入診断を開く  →', 41, 792, 11, bold, blue);
  text(uri, 41, 809, 9, regular, gray);
  text('無料相談の日程を選ぶ  →', 413, 799, 11, bold, blue);
  const demoLink = pdf.context.obj({
    Type: 'Annot',
    Subtype: 'Link',
    Rect: [40, 26, 344, 70],
    Border: [0, 0, 0],
    A: { Type: 'Action', S: 'URI', URI: PDFString.of(uri) },
  });
  page.node.set(
    PDFName.of('Annots'),
    pdf.context.obj([
      pdf.context.register(demoLink),
      pdf.context.register(
        pdf.context.obj({
          Type: 'Annot',
          Subtype: 'Link',
          Rect: [407, 28, 556, 66],
          Border: [0, 0, 0],
          A: { Type: 'Action', S: 'URI', URI: PDFString.of(origin + '/booking?plan=ai-check') },
        }),
      ),
    ]),
  );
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
