// Example workloads are editable hypotheses, never measured outcomes.
type Job = {
  pain: string;
  title: string;
  unit: string;
  sample: [number, number, number];
  system: string;
  human: string;
  trial: string;
  scale: string;
  factors: string;
  demo: { source: string; draft: string; flag: string; action: string; result: string };
};
export const jobs = {
  orders: {
    pain: '注文書の内容を手で打ち直す',
    title: '注文書の入力',
    unit: '注文書',
    sample: [600, 8, 3],
    system: 'メールやFAXの注文書から品番・数量・納期を読み取り、受注一覧に下書きを作ります。',
    human: '価格表と違う単価や在庫不足を確認し、注文を確定します。',
    trial:
      '取引先を一社に絞り、過去の注文書と受注台帳を照合。数量や単価の誤りを見逃した件数を数えます。',
    scale: '販売管理と倉庫をつなぎ、受注の確定後に在庫を取り置き、出荷指示を出します。',
    factors: '注文書の書式数、商品コードの変換、在庫・販売管理との連携',
    demo: {
      source: '注文書  0342　ボルト M8 × 80箱',
      draft: '出荷可能 60箱　不足 20箱',
      flag: '一括出荷には20箱足りません。',
      action: '分納案を作る',
      result: '本日60箱、次回入荷後に20箱。納期の確認待ちです。',
    },
  },
  quote: {
    pain: '見積もりのたびに原価や単価を探す',
    title: '見積書の作成',
    unit: '見積依頼',
    sample: [120, 45, 15],
    system:
      '依頼書から品目を拾い、仕入れ値と過去の見積もりを並べて、粗利が分かる見積案を作ります。',
    human: '値引きで粗利が基準を下回る案件を確認し、提示する価格を決めます。',
    trial: '一つの商品群で以前の見積書を再現。単価の取り違えや、必要な費目の抜けを数えます。',
    scale: '承認した見積もりを受注台帳に登録し、必要な部材と納期を生産担当へ引き継ぎます。',
    factors: '原価計算の複雑さ、価格表の種類、見積承認と生産管理の連携',
    demo: {
      source: '見積依頼  0156　加工部品 100個',
      draft: '原価 8万円　売価案 10万円',
      flag: '粗利率20%。社内基準の25%を下回ります。',
      action: '売価を11万円に変更',
      result: '粗利3万円、粗利率27.3%。上長の承認待ちです。',
    },
  },
  homes: {
    pain: '空室を調べて物件を紹介する',
    title: '物件の提案',
    unit: '入居の問い合わせ',
    sample: [240, 25, 10],
    system:
      '問い合わせから家賃や駅までの希望を読み取り、空室一覧と照合。条件に合う物件を並べた返信案を作ります。',
    human: '募集状況と内見可能日を確認し、紹介する物件を選んで返信します。',
    trial: '一店舗で過去の問い合わせを使い、家賃の上限や入居時期に合わない提案の件数を調べます。',
    scale: '物件管理と来店予約をつなぎ、内見後にまだ返事がないお客様を担当者に知らせます。',
    factors: '物件情報の更新頻度、問い合わせ窓口の数、予約・顧客管理との連携',
    demo: {
      source: '希望　月12万円以内・駅徒歩10分以内',
      draft: '候補 3件　うち1件は申込済み',
      flag: '空室一覧が更新されました。',
      action: '空室だけで返信案を作る',
      result: '「駅徒歩6分で月11万円、徒歩9分で月10万円の2件をご紹介します。」',
    },
  },
  stock: {
    pain: '店ごとの在庫の過不足を調べる',
    title: '店舗間の在庫調整',
    unit: '調整する品目',
    sample: [300, 12, 5],
    system:
      '店舗別の販売数と在庫を照合。欠品しそうな店と在庫に余裕のある店を組み合わせて移動案を作ります。',
    human: '取り置き分と送料を確認し、店舗間で移す数を決めます。',
    trial: '二店舗の同じ商品で移動案を作り、実際の売れ方と比較。欠品した日数と配送費を調べます。',
    scale: 'レジと倉庫の在庫を同期し、承認した移動分を出荷指示と入荷予定に反映します。',
    factors: '商品・店舗の数、レジとの連携、配送費や取り置きのルール',
    demo: {
      source: '白シャツ M　東店で8枚不足',
      draft: '西店に10枚の余裕　うち4枚は予約済み',
      flag: '移動できるのは6枚までです。',
      action: '6枚の移動案を作る',
      result: '西店から東店へ6枚。残り2枚は倉庫からの補充候補です。',
    },
  },
  reply: {
    pain: '返信のたびに規約や履歴を調べる',
    title: '問い合わせへの返信',
    unit: '問い合わせ',
    sample: [400, 15, 6],
    system: '問い合わせ内容に合う規約と対応履歴を探し、根拠の箇所を添えて返信を下書きします。',
    human: '規約が当てはまるかを確かめ、例外にあたる場合は責任者に相談します。',
    trial:
      '質問の種類を一つに絞り、過去の回答と比較。根拠が見つからない場合に回答を保留できるかを確かめます。',
    scale: '顧客管理とつなぎ、返信後の履歴を保存。未回答の問い合わせを担当者別にまとめます。',
    factors: '規約の量と更新頻度、閲覧権限、問い合わせ窓口との連携',
    demo: {
      source: 'お問い合わせ　契約更新の締め切りは？',
      draft: '標準契約は満了日の30日前',
      flag: '個別契約の特約が未確認です。',
      action: '契約担当への確認文を作る',
      result: '「契約の更新期限について、標準と異なる特約がないかご確認ください。」',
    },
  },
  reports: {
    pain: '写真やメモを日報に書き直す',
    title: '作業報告書の作成',
    unit: '報告書',
    sample: [180, 30, 10],
    system: '現場別に写真と音声メモをまとめ、作業内容や未完了の項目を日報に書き起こします。',
    human: '写真の取り違えや記入漏れを確認し、責任者が報告書を承認します。',
    trial: '一つの現場で、提出済みの日報と下書きを比較。写真の取り違えと作業記録の漏れを数えます。',
    scale: '案件台帳に報告書を保存し、残った作業を次回の予定表へ引き継ぎます。',
    factors: '日報の書式、写真の保存先、現場ごとの承認手順',
    demo: {
      source: '作業メモ　2階の配線完了、3階は明日',
      draft: '作業写真 5枚　場所を確認できた写真 4枚',
      flag: '最後の写真に階数がありません。',
      action: '最後の写真を2階に指定',
      result: '2階の完了写真を5枚添付。3階の配線は翌日の作業に残しました。',
    },
  },
  sales: {
    pain: '商談後に議事録と提案書を別々に作る',
    title: '商談後の提案書作成',
    unit: '商談',
    sample: [80, 60, 20],
    system: '商談メモから予算と要望を抜き出し、議事録と提案書の下書きを同時に作ります。',
    human: 'まだ合意していない条件を見分け、相手に確認する内容と提案に入れる内容を決めます。',
    trial:
      '一つの商材で商談メモと提案書を照合。要望の漏れや、未確定の条件を断定した箇所を数えます。',
    scale: '営業管理に商談の記録を残し、提案書の承認と次回の連絡までを担当者ごとに管理します。',
    factors: '商材の数、提案書の書式、営業管理や見積もりとの連携',
    demo: {
      source: '商談メモ　来春に全店導入したい。予算は相談',
      draft: '希望時期 来春　対象 全店舗',
      flag: '予算と導入店舗数が未確認です。',
      action: '次回の確認事項に加える',
      result: '「初年度の予算と、導入予定の店舗数を教えていただけますか？」',
    },
  },
} satisfies Record<string, Job>;

export type JobId = keyof typeof jobs;
export const industries: { name: string; tasks: JobId[] }[] = [
  { name: '製造・卸売', tasks: ['orders', 'quote', 'reports'] },
  { name: '不動産', tasks: ['homes', 'reply', 'sales'] },
  { name: '小売・多店舗', tasks: ['stock', 'reply', 'orders'] },
  { name: '建設・設備', tasks: ['reports', 'quote', 'orders'] },
  { name: '法人サービス', tasks: ['sales', 'quote', 'reply'] },
  { name: 'その他', tasks: ['reply', 'reports', 'sales', 'orders', 'quote', 'stock', 'homes'] },
];
export const sizes = [
  {
    name: '1〜9人',
    rollout: '担当者と経営者で試し、担当者が休みの日にも同じ手順で処理できるか確認します。',
  },
  {
    name: '10〜49人',
    rollout: '一つのチームで試し、担当者と承認者の役割を決めてから、同じ作業をする人に広げます。',
  },
  {
    name: '50〜299人',
    rollout: '一部門で試し、他部門と異なる書式や承認ルールを洗い出してから利用範囲を広げます。',
  },
  {
    name: '300人以上',
    rollout:
      '一部門で試し、情報システム部門と閲覧権限や操作記録の扱いを決めてから各拠点に広げます。',
  },
];
export const fields = {
  count: { label: '月の処理件数', unit: '件', max: 1000000, min: 1 },
  before: { label: '今の作業時間', unit: '分', max: 1440, min: 1 },
  after: { label: '導入後の目標', unit: '分', max: 1440, min: 0 },
  rate: { label: '1時間あたりの人件費', unit: '円', max: 100000, min: 1 },
};
export type Values = Record<keyof typeof fields, string>;
export const keys = Object.keys(fields) as (keyof Values)[];
export function sampleFor(id: JobId): Values {
  const [count, before, after] = jobs[id].sample;
  return { count: String(count), before: String(before), after: String(after), rate: '3000' };
}
export function valid(key: keyof Values, raw: string) {
  return /^\d{1,7}$/.test(raw) && +raw >= fields[key].min && +raw <= fields[key].max;
}
export function calculate(values: Values) {
  if (!keys.every((key) => valid(key, values[key]))) return null;
  const { count, before, after, rate } = values;
  const current = +count * +before;
  const target = +count * +after;
  const minutes = current - target;
  const amount = (minutes * +rate) / 60;
  return { current, target, minutes, monthly: Math.round(amount), yearly: Math.round(amount * 12) };
}
export type Estimate = NonNullable<ReturnType<typeof calculate>>;
export type Plan = { industry: number; size: number; job: JobId; values: Values };
export const number = (n: number) => n.toLocaleString('ja-JP');
export function duration(minutes: number) {
  const n = Math.abs(minutes);
  const hours = Math.floor(n / 60);
  return (hours ? number(hours) + '時間' : '') + (n % 60 || !hours ? (n % 60) + '分' : '');
}
export function assessment(r: Estimate) {
  return r.minutes > 0
    ? '月に' + duration(r.minutes) + '短縮'
    : r.minutes === 0
      ? '作業時間は変わりません'
      : '月に' + duration(r.minutes) + '増加';
}
export function extraReview(p: Plan, result: Estimate) {
  const minutes = result.minutes - Number(p.values.count);
  const impact =
    minutes > 0
      ? '月の短縮は' + duration(minutes) + 'です'
      : minutes === 0
        ? '作業時間は今と同じです'
        : '今より月に' + duration(minutes) + '増えます';
  return '確認に想定より1件1分多くかかると、' + impact + '。';
}
export function decision(p: Plan, r: Estimate) {
  if (+p.values.after === 0)
    return '確認や修正が一切いらない想定です。例外の対応にかかる時間も測って、もう一度試算しましょう。';
  return r.minutes <= 0
    ? 'この条件では時間を短縮できません。まず、二重入力や不要な確認をなくせるか調べましょう。'
    : '1件' +
        number(+p.values.after) +
        '分以内で処理できるか、確認漏れが増えないかを試作で確かめます。';
}
export const caution = '人件費換算額と実際の支出の変化は異なります。開発費・運用費は含みません。';
export const fees =
  '初回のオンライン相談は60分無料です。調査・試作・開発は有料で、個別にお見積もりします。';
export function consultation(p: Plan) {
  const v = p.values;
  return [
    '業種　' +
      industries[p.industry].name +
      '　従業員 ' +
      sizes[p.size].name +
      '\n' +
      jobs[p.job].title +
      'について相談したいです。',
    '月' +
      number(+v.count) +
      '件、現在は1件' +
      number(+v.before) +
      '分で、導入後の目標は' +
      number(+v.after) +
      '分です。',
    '試作の進め方と、開発・運用にかかる費用を教えてください。',
  ].join('\n');
}
