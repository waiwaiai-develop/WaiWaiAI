import type { CaseId } from './businessCases';

type Field = readonly [label: string, unit: string, example: number, max: number];
export const inputs: Record<CaseId, Field[]> = {
  renewal: [
    ['年間の更新対象', '件', 2400, 1000000],
    ['現在の更新率', '%', 80, 100],
    ['目標の更新率', '%', 85, 100],
    ['1契約の年間粗利', '円', 80000, 100000000],
    ['追加の運用費／月', '円', 200000, 100000000],
  ],
  allocation: [
    ['毎月の移動数', '着', 1500, 1000000],
    ['移動で販売が純増する割合', '%', 20, 100],
    ['1着あたりの粗利', '円', 3500, 1000000],
    ['1着の移動費', '円', 250, 1000000],
    ['追加の運用費／月', '円', 150000, 100000000],
  ],
  platform: [
    ['有料契約数', '店', 120, 1000000],
    ['1店舗の月額料金', '円', 15000, 10000000],
    ['1店舗の月間変動費', '円', 3000, 10000000],
    ['全体の月間固定費', '円', 650000, 100000000],
  ],
};
export const conditions = {
  renewal: '更新率の変化がすべて施策によると仮定。粗利は保守作業の原価を引いた金額です。',
  allocation:
    '送り元の販売減や、移動しなくても売れた分を除いた純増分で計算。移動費は売れ残った分にもかかります。',
  platform:
    '年間を通して同じ契約数が続くと仮定。決済・AI利用料は変動費に、広告費や運営人件費は固定費に含めます。',
};
export const initialValues = (id: CaseId) => [...inputs[id].map((f) => String(f[2])), ''];
export const format = (value: number) =>
  value.toLocaleString('ja-JP', { maximumFractionDigits: 2 });
export const yen = (amount: number) => format(amount) + '円';
export const amountLabel = (amount: number) =>
  amount % 10000 === 0 && amount !== 0 ? format(amount / 10000) + '万円' : yen(amount);
export const normalize = (value: string) => value.replace(/[０-９]/g, (n) => n.normalize('NFKC'));
export function calculate(id: CaseId, values: string[]) {
  const fields = inputs[id];
  const outlay = values[fields.length];
  if (
    values.length !== fields.length + 1 ||
    fields.some(([, , , max], i) => !/^\d+$/.test(values[i]) || Number(values[i]) > max) ||
    (outlay !== '' && (!/^\d+$/.test(outlay) || Number(outlay) > 1000000))
  )
    return null;
  const [n, a, b, c, d] = values.map(Number);
  const initial = outlay === '' ? null : Number(outlay) * 10000;
  let gross: number, expense: number, basis: string, costs: string, threshold: string;
  if (id === 'renewal') {
    const gained = (n * (b - a)) / 100;
    gross = Math.round((n * (b - a) * c) / 100);
    expense = d * 12;
    basis = '年間の更新件数の増減　' + format(gained) + '件 × ' + yen(c);
    costs = '月の追加運用費 ' + yen(d) + ' × 12か月';
    const need = c > 0 ? Math.ceil(expense / c) : Infinity;
    threshold =
      expense === 0
        ? '追加の運用費はありません。'
        : need * 100 <= n * (100 - a)
          ? '運用費をまかなうには、今より年に' + format(need) + '件多く更新する必要があります。'
          : '全件が更新されても追加の運用費をまかなえません。';
  } else if (id === 'allocation') {
    const sold = (n * a) / 100;
    gross = Math.round((n * a * b * 12) / 100);
    expense = (n * c + d) * 12;
    basis = '月の販売純増 ' + format(sold) + '着 × ' + yen(b) + ' × 12か月';
    costs = '（' + format(n) + '着 × ' + yen(c) + ' ＋ 運用費 ' + yen(d) + '）× 12か月';
    const need = b > 0 ? Math.ceil((n * c + d) / b) : Infinity;
    threshold =
      expense === 0
        ? '移動費と追加運用費はありません。'
        : need <= n
          ? '移動費と運用費をまかなうには、月に' + format(need) + '着の販売純増が必要です。'
          : '移動した商品がすべて追加で売れても、費用をまかなえません。';
  } else {
    gross = n * a * 12;
    expense = (n * b + c) * 12;
    basis = format(n) + '店 × 月額' + yen(a) + ' × 12か月';
    costs = '（' + format(n) + '店 × ' + yen(b) + ' ＋ 固定費 ' + yen(c) + '）× 12か月';
    threshold =
      a > b
        ? '月間収支が黒字になるのは' + format(Math.floor(c / (a - b)) + 1) + '店舗目からです。'
        : '月額料金が変動費以下のため、契約が増えても黒字になりません。';
  }
  const annual = gross - expense;
  const months =
    initial === null
      ? null
      : initial === 0
        ? 0
        : annual > 0
          ? Math.ceil((initial * 12) / annual)
          : Infinity;
  return { annual, gross, expense, basis, costs, threshold, initial, months };
}
