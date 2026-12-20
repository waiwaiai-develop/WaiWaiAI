import type { Proposal } from '@/data/proposals';
// The final artwork and the particle destinations share one typeset source.
export function typeset(canvas: HTMLCanvasElement, plan: Proposal['id']) {
  const width = 436,
    height = 406;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return;
  canvas.width = width * 2;
  canvas.height = height * 2;
  ctx.scale(2, 2);
  const navy = '#09324a',
    accent = '#007d77',
    grey = '#4b6772';
  function text(
    value: string,
    x: number,
    y: number,
    size: number,
    weight = 500,
    color = navy,
    right = false,
  ) {
    ctx!.font = weight + ' ' + size + 'px "Hiragino Sans","Yu Gothic","Noto Sans JP",sans-serif';
    ctx!.fillStyle = color;
    ctx!.textAlign = right ? 'right' : 'left';
    ctx!.fillText(value, x, y);
  }
  function rule(y: number) {
    ctx!.fillStyle = '#8ca7aa';
    ctx!.fillRect(34, y, 368, 0.75);
  }
  function paint() {
    const [title, label, sub, first, second, result, tag, foot] =
      plan === 'operations'
        ? [
            '注文書の照合',
            '受注管理',
            '注文番号　PO-0428',
            '角形封筒 2号　50箱',
            '在庫　30箱',
            '20箱の在庫不足',
            '分納の確認が必要',
            '他の2品は出荷可能',
          ]
        : plan === 'product'
          ? [
              '営業トレーニング',
              '研修',
              '価格交渉の練習',
              'お客様の予算を確認',
              '未確認',
              '値下げの前に理由を聞く',
              'AIからのアドバイス',
              '会話を振り返る',
            ]
          : [
              '提案書・見積書',
              '下書き',
              '12店舗の予約を一括管理',
              '先行導入　3店舗',
              '月額 8,000円 ／ 店',
              '月額 24,000円',
              '期限　金曜日',
              '営業担当の確認待ち',
            ];
    text(title, 34, 61, 25, 700);
    text(label, 389, 56, 13, 700, accent, true);
    text('架空データ', 34, 107, 13, 600, grey);
    text(sub, 34, 141, 19, 600);
    rule(168);
    text(first, 34, 216, 17, 600);
    text(second, 402, 216, 17, 600, navy, true);
    rule(250);
    text(result, 34, 307, 29, 700, accent);
    text(tag, 52, 372, 13, 600, grey);
    text(foot, 402, 372, 13, 600, grey, true);
  }
  paint();
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  const dots: number[] = [];
  for (let i = 3; i < pixels.length; i += 4) {
    if (pixels[i] > 95) dots.push((i - 3) / 4);
  }
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#e2f5ee';
  ctx.beginPath();
  ctx.roundRect(322, 32, 80, 36, 18);
  ctx.fill();
  ctx.fillStyle = '#eaf3f4';
  ctx.fillRect(0, 334, width, 72);
  ctx.fillStyle = '#de953a';
  ctx.beginPath();
  ctx.arc(38, 367, 4.5, 0, Math.PI * 2);
  ctx.fill();
  paint();
  return (count: number) => {
    const points = new Float32Array(count * 2);
    for (let i = 0; i < count; i++) {
      const pos = dots[(i * 7919) % dots.length];
      let x = pos % canvas.width,
        y = Math.floor(pos / canvas.width);
      if (i % 6 === 0) {
        const f = (i * 0.61803398875) % 1;
        x = i % 12 === 0 ? canvas.width * f : i % 24 < 12 ? 0 : canvas.width;
        y = i % 12 === 0 ? (i % 24 === 0 ? 0 : canvas.height) : canvas.height * f;
      }
      points[i * 2] = (2 * x) / canvas.width - 1;
      points[i * 2 + 1] = (canvas.height - 2 * y) / canvas.width;
    }
    return points;
  };
}
