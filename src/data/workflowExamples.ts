import type { Proposal } from './proposals';

const priceList = [
  { name: 'A-10（標準品）', price: 800 },
  { name: 'B-20（耐水仕様）', price: 1250 },
  { name: '特注品', price: null },
];

const notes = [
  {
    label: '色持ちを良くしたい',
    memo: '前回はカラーがすぐに落ちたそう。今回は色持ちを重視したいとのこと。',
    question: '前回は、何日くらいで色落ちが気になりましたか？',
    advice:
      '色落ちが気になった時期を聞いてから、色持ちのよいカラーや自宅でのお手入れ方法を提案する。',
    reason: '色落ちの時期を聞き、カラーの種類や自宅でのお手入れ方法を提案します。',
  },
  {
    label: '今の明るさが好き',
    memo: '今の明るさは気に入っている。次回は少し雰囲気を変えてみたい。',
    question: '今の明るさのまま、色味だけ変えてみませんか？',
    advice: '前回と同じ明るさで、暖色と寒色の仕上がりを見比べてもらう。',
    reason: '気に入っている明るさを残しながら、違う雰囲気の髪色を提案できます。',
  },
  {
    label: '前回の記録なし',
    memo: 'このお客様には、まだ施術の記録がありません。',
    question: '今日はどんな仕上がりをご希望ですか？',
    advice: '希望の髪色を聞き、参考にしたい写真があるか確認する。',
    reason: '初めてのお客様には、希望を聞くところから始めます。',
  },
];

export type Preview = {
  source: string;
  title: string;
  output: string;
  review: string;
  attention?: boolean;
  quote?: { product: string; price: number; quantity: number; total: number };
};

export const scenarios = {
  sales: {
    label: '見積作成',
    headline: 'メールから見積書を自動作成',
    lead: '品番と数量を読み取り、御社の価格表で計算します。送信前に営業担当が確認します。',
    from: 'お客様からのメール',
    to: '見積書の下書き',
    input: '商品',
    samples: priceList.map((p) => p.name),
    field: '数量',
    unit: '個',
    initial: 25,
    example: [400, 25, 8],
    preview(sample: number, count: number): Preview {
      const { name: product, price } = priceList[sample];
      const quantity = count.toLocaleString('ja-JP');
      const source = product + 'を' + quantity + '個購入したいです。見積書をいただけますか？';
      if (price === null)
        return {
          source,
          title: '単価を調達部に確認',
          output: '価格表にないため、単価が決まるまで金額の入力とお客様への返信を保留します。',
          review: '特注品' + quantity + '個の単価を教えてください。',
          attention: true,
        };
      const total = price * count;
      const title = total.toLocaleString('ja-JP') + '円';
      return {
        source,
        title,
        output:
          product + ' ' + quantity + '個で' + title + '（税別）です。お見積書を添付いたします。',
        review: '価格表の単価 ' + price.toLocaleString('ja-JP') + '円 × ' + quantity + '個',
        quote: { product, price, quantity: count, total },
      };
    },
  },
  operations: {
    label: '返品対応',
    headline: '返品できるか、レジで確認',
    lead: '購入日と商品の状態から、該当する返品規程を表示します。例外のときだけ本部に確認します。',
    from: 'お客様からの質問',
    to: '社内マニュアルの検索結果',
    input: '商品の状態',
    samples: ['未開封・レシートあり', '開封済み', 'レシートなし'],
    field: '購入日を含めて',
    unit: '日目',
    initial: 5,
    example: [3000, 8, 4],
    preview(sample: number, days: number): Preview {
      const exceptions = [];
      if (sample === 1) exceptions.push('開封済み');
      if (sample === 2) exceptions.push('レシートなし');
      if (days > 7) exceptions.push('返品期限の7日を超過');
      const detail = [
        '未開封で、レシートもあります。',
        'すでに開封しました。',
        'レシートをなくしました。',
      ][sample];
      const attention = exceptions.length > 0;
      return {
        source:
          (days === 1 ? '今日' : (days - 1).toLocaleString('ja-JP') + '日前に') +
          '買った商品は返品できますか？ ' +
          detail,
        title: attention ? '本部に確認が必要です' : '店舗で返品を受け付けられます',
        output: attention
          ? exceptions.join('・') + 'のため、店舗では判断できません。購入状況を本部に引き継ぎます。'
          : '未開封でレシートがあり、返品期限内です。本部への電話は不要です。',
        review: '返品規程 第3条　購入日を含む7日以内・未開封・レシートあり',
        attention,
      };
    },
  },
  product: {
    label: '美容室の接客',
    headline: '接客メモから次の質問を提案',
    lead: '前回のメモから、お客様に伺いたいことを表示します。美容室向けに月額制で販売できるアプリです。',
    from: '前回の接客メモ',
    to: '次の来店時の提案',
    input: '接客記録',
    samples: notes.map((note) => note.label),
    field: '提案の形式',
    unit: '',
    initial: 1,
    example: [500, 10, 4],
    preview(sample: number, mode: number): Preview {
      const note = notes[sample];
      return {
        source: note.memo,
        title: mode === 1 ? 'お客様への声かけ' : '担当者へのメモ',
        output: mode === 1 ? '「' + note.question + '」' : note.advice,
        review: note.reason,
      };
    },
  },
} satisfies Record<Proposal['id'], unknown>;

export function previewFor(id: Proposal['id'], sample: number, value: string) {
  const scenario = scenarios[id];
  if (!scenario.samples[sample] || !/^\d{1,5}$/.test(value) || Number(value) < 1) return null;
  if (id === 'product' && value !== '1' && value !== '2') return null;
  return scenario.preview(sample, Number(value));
}
