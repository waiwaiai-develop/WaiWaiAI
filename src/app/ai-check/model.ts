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
  coaching: {
    pain: '講師が毎回、受講者一人ずつに助言する',
    title: '営業研修の個別指導',
    unit: '練習',
    sample: [320, 25, 6],
    system: '講師の教材に沿ってAIが商談相手を演じ、受講者の返答に改善案を添えます。',
    human: '採点基準と助言の内容を確認し、指導が必要な受講者を決めます。',
    trial: '研修一回分の教材で練習画面を作り、講師とAIの評価が食い違う点を確認します。',
    scale: '契約企業ごとに教材と練習履歴を分け、月額課金と受講者の管理を組み込みます。',
    factors: '教材の種類、音声の有無、契約企業ごとの権限、決済と請求の方法',
    demo: {
      source: '商談相手　予算を超えています。',
      draft: '受講者　それでは値引きします。',
      flag: '金額が課題かを確認していません。',
      action: '教材に沿った助言を表示',
      result: '値引きする前に、どの部分がご予算に合わないか聞いてみましょう。',
    },
  },
  profit: {
    pain: '各店の売上と人件費、在庫を別々に集計する',
    title: '店舗別の利益分析',
    unit: '店舗別の集計',
    sample: [150, 40, 10],
    system: '各店の売上、勤怠、在庫をまとめ、欠品と残業代が利益に与える影響を計算します。',
    human: '店舗ごとの必要数を確認し、在庫の移動やシフトの見直しを承認します。',
    trial: '近隣の二店舗で試し、レジの売上や在庫数が実際の帳簿と合うか確認します。',
    scale: '全店のレジ、勤怠と倉庫をつなぎ、店長が承認した移動案を出荷指示に反映します。',
    factors: '店舗数、レジや勤怠の種類、商品の点数、店長の承認手順',
    demo: {
      source: '定番シャツ　駅前店で24点不足',
      draft: '中央店に余裕あり。1点の粗利は2,500円。',
      flag: '店舗間の送料は1回1,800円です。',
      action: '全点が追加で売れた場合を試算',
      result: '粗利60,000円から送料を引くと、月に58,200円の利益増になります。',
    },
  },
} satisfies Record<string, Job>;

export type JobId = keyof typeof jobs;
export const industries: { name: string; tasks: JobId[] }[] = [
  { name: '製造・卸売', tasks: ['orders', 'quote', 'reports'] },
  { name: '不動産', tasks: ['homes', 'reply', 'sales'] },
  { name: '小売・多店舗', tasks: ['profit', 'stock', 'reply', 'orders'] },
  { name: '建設・設備', tasks: ['reports', 'quote', 'orders'] },
  { name: '法人サービス', tasks: ['sales', 'quote', 'reply'] },
  { name: 'その他', tasks: ['reply', 'reports', 'sales', 'orders', 'quote', 'stock', 'homes'] },
  { name: '新規事業', tasks: ['coaching', 'sales', 'reply'] },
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
export type Plan = {
  industry: number;
  size: number;
  job: JobId;
  values: Values;
  investment?: Investment;
};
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

// Budget scenarios and work-time equivalents are never added together.
export const sectors = [
  {
    id: 'factory',
    industry: 0,
    job: 'quote',
    title: '見積・生産管理',
    source: '追加で受注できる案件の月間粗利',
    metric: '見積回答までの日数、失注した件数、納期を守れた割合',
  },
  {
    id: 'property',
    industry: 1,
    job: 'homes',
    title: '反響・内見管理',
    source: '増えた成約から得られる月間粗利',
    metric: '初回返信の早さ、内見予約率、成約件数',
  },
  {
    id: 'stores',
    industry: 2,
    job: 'profit',
    title: '全店の利益管理',
    source: '在庫移動と残業削減による月間利益の増加',
    metric: '全店の営業利益、欠品した日数、残業代と配送費',
  },
  {
    id: 'academy',
    industry: 6,
    job: 'coaching',
    title: '法人向けAI研修',
    source: '月額売上から固定費とAI利用料を引いた額',
    metric: '有料契約の継続率、練習回数、利用料を引いた利益',
  },
] as const;
export type Investment = { initial: number; running: number; gain: number; basis?: number[] };
export function investmentValid(value?: Investment): value is Investment {
  return (
    !!value &&
    [value.initial, value.running, value.gain].every(
      (n) => Number.isSafeInteger(n) && Math.abs(n) <= 1000000000,
    ) &&
    Array.isArray(value.basis) &&
    value.basis.length === 4 &&
    value.basis.every((n) => Number.isSafeInteger(n) && n >= 0 && n < 10000000) &&
    value.initial > 0 &&
    value.running >= 0
  );
}
export function outcome({ initial, running, gain }: Investment) {
  const net = gain - running;
  const months = net > 0 ? Math.ceil(initial / net) : null;
  return {
    net,
    months,
    year: net * 12 - initial,
    label: months === null ? 'この条件では回収できません' : number(months) + 'か月で回収',
  };
}
export const scenarioKey = 'waiwai.scenario.v1';
export function forPlan(plan: Plan) {
  return sectors.find((s) => s.industry === plan.industry && s.job === plan.job);
}
export function otherJobs(plan: Plan) {
  return industries[plan.industry].tasks
    .filter((id) => id !== plan.job)
    .slice(0, 2)
    .map((id) => jobs[id]);
}
export function template(key: string | null) {
  const sector = sectors.find((s) => s.id === key);
  if (!sector) return;
  let investment: Investment | undefined;
  try {
    const stored = JSON.parse(sessionStorage.getItem(scenarioKey) || 'null');
    if (stored?.id === key && investmentValid(stored?.investment)) investment = stored.investment;
  } catch {
    /* A direct link and storage-free mode still provide industry defaults. */
  }
  return {
    industry: sector.industry,
    size: 1,
    job: sector.job,
    values: sampleFor(sector.job),
    investment,
  };
}

export function assumptions(id: string, investment: Investment) {
  const [n, a, b, c] = investment.basis || [0, 0, 0, 0];
  switch (id) {
    case 'factory':
      return !b
        ? '納期を守れないため、追加の受注は見込みません。'
        : '追加受注 月' + n + '件 × 1件の粗利' + number(b) + '円（' + a + '個を製造する場合）';
    case 'property':
      return !a
        ? '希望に合う空室なし。追加の成約は見込みません。'
        : '追加成約 月' + n + '件 × 1件の粗利' + number(a) + '円';
    case 'stores':
      return (
        '在庫移動' +
        a +
        '点 × 粗利2,500円 − 送料' +
        (a ? '1,800' : '0') +
        '円 ＋ 残業削減' +
        b +
        '時間 × 1,800円'
      );
    default:
      return (
        a + '社 × 月額' + number(b) + '円 − 固定費18万円 − ' + a + '社 × ' + c + '人 × 利用料750円'
      );
  }
}
