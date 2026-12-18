import { useEffect, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Calculator,
  ChevronDown,
  FileCheck2,
  MessagesSquare,
  ReceiptText,
  Search,
  Mail,
  NotebookPen,
  BookOpen,
  Reply,
  CircleAlert,
  Minus,
  Plus,
} from 'lucide-react';
import { businessName, proposals, type Proposal } from '@/data/proposals';
import { previewFor, scenarios, type Preview } from '@/data/workflowExamples';
import s from './workflow.module.css';
import d from './example.module.css';

const examples = ['sales', 'operations', 'product'] as const;
const icons = { sales: ReceiptText, operations: Search, product: MessagesSquare };
const sourceIcons = { sales: Mail, operations: MessagesSquare, product: NotebookPen };
const salesIndex = proposals.findIndex((p) => p.id === 'sales');

export type RequestDraft = { topic: string; message: string; plan?: string };

function draft(index: number, note = ''): RequestDraft {
  const proposal = proposals[index];
  return { topic: businessName, plan: proposal.id, message: proposal.message + note };
}

export function Workflow({
  contact,
  estimate,
  onSelect,
  selected,
  compact = false,
}: {
  selected?: number;
  compact?: boolean;
  onSelect?: (index: number) => void;
  contact: (draft: RequestDraft) => void;
  estimate: (index: number) => void;
}) {
  const [local, setLocal] = useState(salesIndex);
  const index = selected ?? local;
  const id = proposals[index].id;
  function choose(next: number) {
    if (next === index) return;
    if (onSelect) return onSelect(next);
    setLocal(next);
    const url = new URL(window.location.href);
    url.searchParams.set('plan', proposals[next].id);
    url.hash = 'demo';
    window.history.replaceState(null, '', url);
  }
  useEffect(() => {
    if (selected !== undefined) return;
    const read = () => {
      const plan = new URLSearchParams(location.search).get('plan');
      const requested = proposals.findIndex((p) => p.id === plan);
      setLocal(requested < 0 ? salesIndex : requested);
    };
    read();
    window.addEventListener('popstate', read);
    return () => window.removeEventListener('popstate', read);
  }, [selected]);
  return (
    <div className={compact ? s.demo : d.demo}>
      <div className={compact ? undefined : d.nav}>
        {!compact && <small>架空のデータを使った操作デモです</small>}
        <div role="group" aria-label="業務を選ぶ" className={compact ? s.tabs : d.tabs}>
          {examples.map((key) => {
            const Icon = icons[key];
            return (
              <button
                key={key}
                aria-pressed={key === id}
                onClick={() => choose(proposals.findIndex((p) => p.id === key))}
              >
                <Icon size={18} strokeWidth={1.7} />
                {scenarios[key].label}
              </button>
            );
          })}
        </div>
      </div>
      {!compact && (
        <div className={d.intro}>
          <h2 id="demo-heading">{scenarios[id].headline}</h2>
          <p>{scenarios[id].lead}</p>
        </div>
      )}
      <DemoInputs key={id} id={id} compact={compact} />
      <div className={compact ? s.actions : d.actions}>
        <button onClick={() => contact(draft(index))} aria-haspopup="dialog">
          {id === 'product' ? '開発を相談' : id === 'sales' ? '見積作成を相談' : '返品対応を相談'}{' '}
          <ArrowUpRight size={16} />
        </button>
        <button onClick={() => estimate(index)} aria-haspopup="dialog">
          <Calculator size={16} />
          {id === 'product' ? '採算を試算' : '削減時間を試算'}
        </button>
      </div>
      {compact && <small>架空のデータを使った操作デモです。</small>}
    </div>
  );
}

function DemoInputs({ id, compact }: { id: Proposal['id']; compact: boolean }) {
  const job = scenarios[id];
  const [sample, setSample] = useState(0);
  const [value, setValue] = useState(String(job.initial));
  const item = previewFor(id, sample, value);
  const Source = sourceIcons[id];
  const Result = icons[id];
  const error = '1〜99,999の整数を入力してください。';
  const inputs = (
    <div className={compact ? s.inputs : d.inputs}>
      <label className={compact ? s.select : d.field}>
        {!compact && job.input}
        <select
          value={sample}
          onChange={(e) => setSample(Number(e.target.value))}
          aria-label={job.input}
        >
          {job.samples.map((name, i) => (
            <option key={name} value={i}>
              {name}
            </option>
          ))}
        </select>
        <ChevronDown size={16} aria-hidden />
      </label>
      {id === 'product' ? (
        <label className={compact ? s.select : d.field}>
          {!compact && job.field}
          <select value={value} onChange={(e) => setValue(e.target.value)} aria-label={job.field}>
            <option value="1">声かけ</option>
            <option value="2">メモ</option>
          </select>
          <ChevronDown size={16} aria-hidden />
        </label>
      ) : (
        <div className={compact ? s.number : d.field}>
          <span>{compact && id === 'operations' ? '購入' : job.field}</span>
          <div className={d.stepper}>
            {!compact && (
              <button
                aria-label={job.field + 'を減らす'}
                disabled={!/^\d+$/.test(value) || Number(value) <= 1}
                onClick={() => setValue(String(Number(value) - 1))}
              >
                <Minus size={16} />
              </button>
            )}
            <input
              aria-label={job.field}
              inputMode="numeric"
              value={value}
              maxLength={5}
              aria-invalid={!item}
              onFocus={(e) => e.currentTarget.select()}
              onChange={(e) =>
                setValue(e.target.value.replace(/[０-９]/g, (n) => n.normalize('NFKC')))
              }
            />
            {job.unit}
            {!compact && (
              <button
                aria-label={job.field + 'を増やす'}
                disabled={!/^\d*$/.test(value) || Number(value) >= 99999}
                onClick={() => setValue(String(Number(value) + 1))}
              >
                <Plus size={16} />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
  if (compact)
    return (
      <>
        {inputs}
        <div aria-live="polite" aria-atomic className={s.preview}>
          {item ? (
            <div key={id + sample} className={s.result}>
              <strong>{item.quote ? '見積額　' + item.title + '（税別）' : item.title}</strong>
              <p>{item.quote ? item.review : item.output}</p>
              <span>
                <FileCheck2 size={16} aria-hidden />
                {id === 'sales'
                  ? item.attention
                    ? '単価が決まるまで送信を保留'
                    : '送信前に営業担当が金額を確認'
                  : id === 'product'
                    ? '担当者が内容を確認して使います'
                    : '参照元　返品規程 第3条'}
              </span>
            </div>
          ) : (
            <p>{error}</p>
          )}
        </div>
      </>
    );
  return (
    <div className={d.scene}>
      <div className={d.inbox}>
        <div className={d.label}>
          <Source size={21} />
          {job.from}
        </div>
        <p className={d.message}>{item?.source ?? '入力内容を確認してください。'}</p>
        {inputs}
      </div>
      <div className={d.bridge} aria-hidden="true">
        <ArrowRight size={23} />
      </div>
      <div
        className={d.paper}
        data-attention={item?.attention || undefined}
        aria-live="polite"
        aria-atomic
      >
        <div className={d.label}>
          <Result size={21} />
          {job.to}
        </div>
        {item ? <ResultView item={item} id={id} /> : <p className={d.warning}>{error}</p>}
      </div>
    </div>
  );
}

function ResultView({ item, id }: { item: Preview; id: Proposal['id'] }) {
  const { quote, attention } = item;
  if (quote)
    return (
      <>
        <div className={d.amount}>
          <span>
            {quote.product}　{quote.price.toLocaleString('ja-JP')}円 ×{' '}
            {quote.quantity.toLocaleString('ja-JP')}個
          </span>
          <strong key={quote.total}>
            {item.title}
            <small>（税別）</small>
          </strong>
        </div>
        <div className={d.reply}>
          <b>
            <Reply size={16} />
            お客様への返信案
          </b>
          <p>{item.output}</p>
        </div>
      </>
    );
  return (
    <>
      <div className={d.answer}>
        <strong>
          {attention && <CircleAlert size={20} />}
          {item.title}
        </strong>
        <p>{item.output}</p>
      </div>
      <div className={d.note}>
        {id === 'sales' ? <b>調達部への確認文</b> : <BookOpen size={17} />}
        <span>{item.review}</span>
      </div>
    </>
  );
}

type EstimateProps = {
  index: number;
  contact: (prefill: RequestDraft) => void;
};

export function Estimate(props: EstimateProps) {
  return proposals[props.index].id === 'product' ? (
    <ProductEstimate {...props} />
  ) : (
    <TimeEstimate {...props} />
  );
}

const productFields = [
  ['月額販売価格', '円 / 店', 1, 99999999],
  ['契約店舗数', '店', 0, 1000000],
  ['月額変動費', '円 / 店', 0, 99999999],
  ['月額固定費', '円', 0, 99999999],
] as const;

function ProductEstimate({ index, contact }: EstimateProps) {
  const [values, setValues] = useState(['10000', '30', '2000', '120000']);
  const [price, count, unit, fixed] = values.map(Number);
  const valid = productFields.every(([, , min, max], i) => {
    const value = values[i];
    return /^\d+$/.test(value) && Number(value) >= min && Number(value) <= max;
  });
  const margin = price - unit;
  const balance = margin * count - fixed;
  const yen = (amount: number) => amount.toLocaleString('ja-JP') + '円';
  const breakeven =
    margin > 0
      ? fixed > 0
        ? `固定費をまかなうには ${Math.ceil(fixed / margin).toLocaleString('ja-JP')} 店舗の契約が必要です。`
        : '1店舗目から黒字です。'
      : margin === 0 && fixed === 0
        ? '契約が増えても収支はゼロです。'
        : 'この条件では黒字になりません。価格や費用を見直してください。';

  return (
    <div className={s.estimate}>
      <h2 id="panel-title">月額サービスの採算を試算</h2>
      <p>
        初期値は仮の数字です。変動費には店舗ごとのAI利用料など、固定費には人件費やサーバー代などを入れてください。
      </p>
      {productFields.map(([text, label, min, max], i) => (
        <label key={text}>
          {text}
          <input
            type="number"
            inputMode="numeric"
            min={min}
            max={max}
            step={1}
            value={values[i]}
            onChange={(e) => setValues(values.map((v, j) => (i === j ? e.target.value : v)))}
          />
          <span>{label}</span>
        </label>
      ))}
      <output aria-live="polite">
        {valid ? (
          <>
            <strong>
              月間収支　{balance > 0 ? '+' : ''}
              {yen(balance)}
            </strong>
            <small>
              売上{yen(price * count)} − 変動費{yen(unit * count)} − 固定費{yen(fixed)}
            </small>
            <small>{breakeven}</small>
          </>
        ) : (
          '販売価格は1円以上、費用は0円以上で各8桁まで、店舗数は0〜100万の整数で入力してください。'
        )}
      </output>
      <p>初期開発費や税金を除いた、ひと月分の試算です。</p>
      <button
        disabled={!valid}
        onClick={() =>
          contact(
            draft(
              index,
              `\n1店舗あたり月額${yen(price)}、変動費${yen(unit)}、契約${count}店舗、月間固定費${yen(fixed)}で、月間収支は${yen(balance)}と試算しています。`,
            ),
          )
        }
      >
        試算を添えて相談する <ArrowRight size={17} />
      </button>
    </div>
  );
}

function TimeEstimate({ index, contact }: EstimateProps) {
  const job = scenarios[proposals[index].id];
  const [values, setValues] = useState(
    [...job.example, proposals[index].id === 'operations' ? 20 : 0].map(String),
  );
  const [count, before, after, upkeep] = values.map(Number);
  const valid = values.every(
    (v, i) =>
      v.trim() !== '' &&
      Number.isInteger(Number(v)) &&
      Number(v) >= (i >= 2 ? 0 : 1) &&
      Number(v) <= (i === 0 ? 1000000 : i === 3 ? 100000 : 1440),
  );
  const delta = count * (before - after) - upkeep * 60;
  const display = (n: number) =>
    Math.floor(n / 60).toLocaleString('ja-JP') + '時間' + (n % 60 ? (n % 60) + '分' : '');
  const summary =
    delta > 0 ? display(delta) + '短縮' : delta < 0 ? display(-delta) + '増加' : '変化なし';
  return (
    <div className={s.estimate}>
      <h2 id="panel-title">{job.label}の時間を試算</h2>
      <p>
        初期値は一例です。導入後の平均には、人が確認・修正する時間や自動化できない案件も含めてください。
      </p>
      {['月の処理件数', '現在の作業時間', '導入後の平均時間', '月の運用・更新時間'].map(
        (text, i) => (
          <label key={text}>
            {text}
            <input
              type="number"
              inputMode="numeric"
              min={i >= 2 ? 0 : 1}
              max={i === 0 ? 1000000 : i === 3 ? 100000 : 1440}
              step={1}
              value={values[i]}
              onChange={(e) => setValues(values.map((v, j) => (i === j ? e.target.value : v)))}
            />
            <span>{i === 0 ? '件' : i === 3 ? '時間' : '分 / 件'}</span>
          </label>
        ),
      )}
      <output aria-live="polite">
        {valid ? (
          <>
            <strong>月に{summary}</strong>
            <small>
              （{before}分 − {after}分）× {count}件 − {upkeep * 60}分 ＝{' '}
              {delta.toLocaleString('ja-JP')}分
            </small>
          </>
        ) : (
          '件数は1〜100万件、時間は1〜1,440分の整数で入力してください。導入後は0分も可。運用は月0〜10万時間で入力してください。'
        )}
      </output>
      <p>短縮時間は人件費の削減額とは異なります。実際の効果は試作で検証します。</p>
      <button
        disabled={!valid}
        onClick={() =>
          contact(
            draft(
              index,
              `\n試算条件は月${count}件、1件${before}分から${after}分、運用に月${upkeep}時間を想定（月に${summary}）です。`,
            ),
          )
        }
      >
        試算を添えて相談する <ArrowRight size={17} />
      </button>
    </div>
  );
}
