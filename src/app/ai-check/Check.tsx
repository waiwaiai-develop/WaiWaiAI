'use client';

import Image from 'next/image';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check as Tick,
  ChevronDown,
  FileDown,
  CalendarDays,
  Mail,
  FileText,
  Package,
  ClipboardCheck,
  MessagesSquare,
  House,
  Calculator,
  NotebookPen,
  ChartColumn,
  GraduationCap,
  RotateCcw,
} from 'lucide-react';
import { leadEvent } from '@/lib/leadEvents';
import { setCheckDraft } from '@/lib/checkDraft';
import {
  scenarioKey,
  template,
  assumptions,
  forPlan,
  investmentValid,
  otherJobs,
  outcome,
  assessment,
  extraReview,
  calculate,
  caution,
  consultation,
  decision,
  duration,
  fees,
  fields,
  industries,
  jobs,
  keys,
  number,
  sampleFor,
  sizes,
  valid,
  type JobId,
  type Plan,
  type Estimate,
  type Values,
} from './model';
import s from './check.module.css';

const icons = {
  orders: FileText,
  quote: Calculator,
  homes: House,
  stock: Package,
  reply: MessagesSquare,
  reports: ClipboardCheck,
  sales: NotebookPen,
  coaching: GraduationCap,
  profit: ChartColumn,
};
const initial: Plan = { industry: 0, size: 1, job: 'orders', values: sampleFor('orders') };
const storage = 'waiwai.check.plan.v1';

function save(plan?: Plan) {
  try {
    if (plan) sessionStorage.setItem(storage, JSON.stringify(plan));
    else sessionStorage.removeItem(storage);
  } catch {
    /* The calculator and PDF also work without storage. */
  }
}

function restore(): Plan | undefined {
  try {
    const p = JSON.parse(sessionStorage.getItem(storage) || 'null');
    if (
      p &&
      Number.isInteger(p.industry) &&
      Number.isInteger(p.size) &&
      sizes[p.size] &&
      industries[p.industry] &&
      typeof p.job === 'string' &&
      Object.hasOwn(jobs, p.job) &&
      (!p.investment || investmentValid(p.investment)) &&
      keys.every((k) => typeof p.values[k] === 'string' && valid(k, p.values[k]))
    )
      return p;
  } catch {
    /* Invalid or blocked storage. */
  }
}

function Totals({ result }: { result: Estimate }) {
  const max = Math.max(result.current, result.target);
  return (
    <div className={s.totals} aria-live="polite" aria-atomic="true">
      <p>目標どおりに進んだ場合</p>
      <strong>{assessment(result)}</strong>
      {[result.current, result.target].map((time, i) => (
        <div key={i}>
          <div className={s.line}>
            <span>{i === 0 ? '現在' : '導入後の目標'}</span>
            <b>{duration(time)} / 月</b>
          </div>
          <div className={s.track}>
            <i style={{ width: (time / max) * 100 + '%' }} />
          </div>
        </div>
      ))}
      <p className={s.cost}>{result.minutes < 0 ? '増える' : '短縮する'}時間を人件費に換算すると</p>
      <b>月 {number(Math.abs(result.monthly))}円分</b>
      <p>年 {number(Math.abs(result.yearly))}円分</p>
      <small>{caution}</small>
    </div>
  );
}

function Demo({ job }: { job: JobId }) {
  const [done, toggle] = useState(false);
  const item = jobs[job].demo;
  return (
    <div className={s.demo}>
      <div className={s.line}>
        <b>開発例を試す</b>
        <small>架空のデータ</small>
      </div>
      <p>{item.source}</p>
      <strong>{item.draft}</strong>
      <div aria-live="polite">{done ? item.result : item.flag}</div>
      <button type="button" onClick={() => toggle(!done)}>
        {done ? (
          <>
            <RotateCcw size={16} />
            例を元に戻す
          </>
        ) : (
          <>
            {item.action}
            <ArrowRight size={17} />
          </>
        )}
      </button>
    </div>
  );
}

function Report({
  plan,
  result,
  edit,
  reset,
}: {
  plan: Plan;
  result: Estimate;
  edit: () => void;
  reset: () => void;
}) {
  const item = jobs[plan.job],
    v = plan.values;
  const [status, setStatus] = useState<'ready' | 'saving' | 'error'>('ready');
  const [include, setInclude] = useState(true);
  const message = consultation(plan);
  const system = forPlan(plan);
  const inv = plan.investment;
  async function download() {
    setStatus('saving');
    try {
      const { downloadProposal } = await import('./proposal');
      await downloadProposal(plan, result);
      leadEvent('brief_open', 'ai-check', 'ai-check');
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  }
  function handoff() {
    setCheckDraft(include ? message : undefined);
    leadEvent('consultation_open', 'ai-check', 'ai-check');
  }
  return (
    <article className={s.report}>
      <header>
        <div className={s.tag}>
          AI導入診断　/　{industries[plan.industry].name}・{sizes[plan.size].name}
        </div>
        <h1 tabIndex={-1} className="ww-title">
          {item.title}
          <span>を見直す</span>
        </h1>
        <p className={s.explain}>
          社内稟議に使える2ページの提案書です。試算条件・画面例・導入計画をまとめました。
        </p>
        <div className={s.tools}>
          <button
            type="button"
            className="ww-action"
            disabled={status === 'saving'}
            onClick={download}
          >
            <FileDown size={19} />
            {status === 'saving' ? 'PDFを作成中…' : '社内提案書を保存（PDF）'}
          </button>
          <a className={s.textLink} href="#consult">
            この内容で相談する <ArrowRight size={16} />
          </a>
        </div>
        {status === 'error' && (
          <p role="alert">
            PDFを作成できませんでした。通信を確認して再度お試しください。
            <button className={s.textLink} onClick={() => window.print()}>
              印刷画面を開く
            </button>
          </p>
        )}
      </header>
      <div className={s.outcome}>
        <div>
          <h2>システムに任せる作業</h2>
          <p>{item.system}</p>
          <h2>担当者が決めること</h2>
          <p>{item.human}</p>
          <Demo job={plan.job} />
          {system && (
            <a className={s.textLink} href={'/?case=' + system.id + '#demo'}>
              {system.title}の画面を操作する <ArrowRight size={16} />
            </a>
          )}
        </div>
        <div className={s.summary}>
          <Totals result={result} />
          <p className={s.review}>{extraReview(plan, result)}</p>
          <details>
            <summary>試算の条件と計算方法</summary>
            <p>
              月{number(+v.count)}件 ×（現在{number(+v.before)}分 − 目標{number(+v.after)}分）÷ 60 ×
              時間単価{number(+v.rate)}
              円。年額は同じ業務量が12か月続く場合です。円未満は計算の最後に四捨五入します。
            </p>
          </details>
          <button className={s.textLink} onClick={edit}>
            <ArrowLeft size={16} />
            件数・時間を変える
          </button>
        </div>
      </div>
      {system && inv && (
        <section className={s.invest}>
          <h2>開発例で試した投資の回収期間</h2>
          <p>
            {system.source}が月{number(inv.gain)}円の場合
          </p>
          <p>{assumptions(system.id, inv)}</p>
          <strong>{outcome(inv).label}</strong>
          <p>
            初期投資 {number(inv.initial)}円　追加の運用費 月{number(inv.running)}円
          </p>
          <small>架空の会社の仮予算です。診断で計算した人件費換算額は加算していません。</small>
          <button className={s.textLink} onClick={edit}>
            提案書に含めるか変更する <ArrowRight size={16} />
          </button>
        </section>
      )}
      <section className={s.related}>
        <h2>一緒に見直せる業務</h2>
        {otherJobs(plan).map((task) => (
          <div key={task.title}>
            <h3>{task.title}</h3>
            <p>{task.system}</p>
          </div>
        ))}
      </section>
      <div className={s.steps}>
        <h2>本開発を決める前に</h2>
        <p>{decision(plan, result)}</p>
        <ol>
          <li>
            <h3>過去の資料で試す</h3>
            <p>{item.trial}</p>
          </li>
          <li>
            <h3>現場で使って確かめる</h3>
            <p>{sizes[plan.size].rollout}</p>
          </li>
          <li>
            <h3>導入する場合の開発範囲</h3>
            <p>{item.scale}</p>
          </li>
        </ol>
        <h3>費用を左右する条件</h3>
        <p>
          {item.factors}。{fees}
        </p>
      </div>
      <section className={s.consult} id="consult">
        <div>
          <Image src="/brand/kei-kubota.jpg" width={92} height={116} alt="久保田 慧" />
          <div>
            <h2>開発担当の久保田に相談</h2>
            <p>業務システムの受託開発・AI導入支援</p>
          </div>
        </div>
        <p>
          今のソフトを使って試せるか、どこから開発が必要かをお話しします。初回のオンライン相談は60分無料です。
        </p>
        <label>
          <input type="checkbox" checked={include} onChange={(e) => setInclude(e.target.checked)} />
          次の画面の相談欄に診断内容を入れる
        </label>
        {include && <p className={s.draft}>{message}</p>}
        <small>人件費や試算金額は含みません。送信前に編集できます。</small>
        <div className={s.tools}>
          <a className="ww-action" href="/booking?plan=ai-check" onClick={handoff}>
            <CalendarDays size={18} />
            無料相談の日程を選ぶ
          </a>
          <a className={s.textLink} href="/contact?plan=ai-check#contact-form" onClick={handoff}>
            <Mail size={17} />
            メールで相談する
            <ArrowUpRight size={15} />
          </a>
        </div>
      </section>
      <button className={s.textLink} onClick={reset}>
        <RotateCcw size={16} />
        入力を消して最初に戻る
      </button>
    </article>
  );
}

export default function Check() {
  const [plan, setPlan] = useState(initial);
  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState(false);
  const [skipBudget, setSkipBudget] = useState(false);
  const [ready, setReady] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const main = useRef<HTMLDivElement>(null);
  const moving = useRef(false);
  const { industry, size, job, values } = plan;
  const result = calculate(values);
  const item = jobs[job];
  const first = industries[industry].tasks;
  const other = (Object.keys(jobs) as JobId[]).filter((id) => !first.includes(id));
  const all = expanded || other.includes(job);
  const choices = all ? [...first, ...other] : first;
  useEffect(() => {
    function recover() {
      const stored = restore();
      if (stored && ['#result', '#consult', '#workload'].includes(location.hash)) {
        setPlan(stored);
        setSkipBudget(false);
        setStep(location.hash === '#workload' ? 2 : 3);
        if (location.hash === '#consult')
          requestAnimationFrame(() => document.getElementById('consult')?.scrollIntoView());
      } else setStep(1);
    }
    const start = template(new URLSearchParams(location.search).get('case'));
    if (start) setPlan(start);
    recover();
    setReady(true);
    window.addEventListener('popstate', recover);
    return () => window.removeEventListener('popstate', recover);
  }, []);
  // Move focus during the commit, before a visitor can focus the next field.
  useLayoutEffect(() => {
    if (!moving.current) return;
    moving.current = false;
    window.scrollTo({ top: 0, behavior: 'instant' });
    main.current?.querySelector('h1')?.focus({ preventScroll: true });
  }, [step]);
  function go(n: number) {
    moving.current = true;
    setErrors(false);
    setStep(n);
    const to =
      location.pathname + location.search + (n === 3 ? '#result' : n === 2 ? '#workload' : '');
    if (n > step) history.pushState(null, '', to);
    else history.replaceState(null, '', to);
  }
  function selectJob(next: JobId, index = industry) {
    setPlan({
      ...plan,
      industry: index,
      investment: job === next && industry === index ? plan.investment : undefined,
      job: next,
      values: job === next ? values : { ...sampleFor(next), rate: values.rate },
    });
  }
  function next() {
    if (step === 1) {
      save(plan);
      leadEvent('check_start', 'ai-check', 'ai-check');
      go(2);
      return;
    }
    if (!result) {
      setErrors(true);
      const key = keys.find((k) => !valid(k, values[k]));
      document.getElementById('check-' + key)?.focus();
      return;
    }
    const finalPlan = skipBudget ? { ...plan, investment: undefined } : plan;

    save(finalPlan);
    setCheckDraft();
    leadEvent('check_result', 'ai-check', 'ai-check');
    go(3);
  }
  return (
    <div className={s.page} ref={main}>
      {step === 3 && result ? (
        <Report
          plan={skipBudget ? { ...plan, investment: undefined } : plan}
          result={result}
          edit={() => go(2)}
          reset={() => {
            save();
            setCheckDraft();
            setExpanded(false);
            setPlan(initial);
            setSkipBudget(false);
            try {
              sessionStorage.removeItem(scenarioKey);
            } catch {
              /* Storage is optional. */
            }
            history.replaceState(null, '', location.pathname);
            go(1);
          }}
        />
      ) : (
        <form
          className={s.spread}
          key={step}
          onSubmit={(e) => {
            e.preventDefault();
            next();
          }}
        >
          <div className={s.intro}>
            <div className={s.tag}>AI導入診断（無料）</div>
            {step === 1 ? (
              <>
                <h1 tabIndex={-1} className="ww-title">
                  この仕事、
                  <br />
                  月に何時間
                  <br className={s.narrow} />
                  減らせる？
                </h1>
                <p>
                  作業の件数と時間から、導入効果を試算。
                  <br className={s.desktop} />
                  開発する画面や導入手順をまとめた
                  <br className={s.desktop} />
                  社内提案書を作れます。
                </p>
                <div className={s.art}>
                  <Image
                    unoptimized
                    priority
                    src="/voyage/office-honu.webp"
                    alt=""
                    width={1402}
                    height={1122}
                  />
                </div>
              </>
            ) : (
              <>
                <h1 tabIndex={-1} className="ww-title">
                  {item.title}
                </h1>
                <p>{item.system}</p>
                <p className={s.note}>担当者の役割　{item.human}</p>
              </>
            )}
          </div>
          <div className={s.questions}>
            <div className={s.progress}>
              <b>{step} / 2</b>
              <i />
              <i data-active={step === 2} />
            </div>
            {step === 1 ? (
              <>
                <h2>どの作業を減らしたいですか？</h2>
                <div className={s.selects}>
                  <label>
                    業種
                    <select
                      disabled={!ready}
                      value={industry}
                      onChange={(e) => {
                        const i = +e.target.value;
                        setExpanded(false);
                        selectJob(industries[i].tasks[0], i);
                      }}
                    >
                      {industries.map(({ name }, i) => (
                        <option value={i} key={name}>
                          {name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown size={16} />
                  </label>
                  <label>
                    従業員数
                    <select
                      disabled={!ready}
                      value={size}
                      onChange={(e) => setPlan({ ...plan, size: +e.target.value })}
                    >
                      {sizes.map(({ name }, i) => (
                        <option value={i} key={name}>
                          {name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown size={16} />
                  </label>
                </div>
                <fieldset className={s.options} disabled={!ready}>
                  <legend className="sr-only">今、手間がかかる作業</legend>
                  {choices.map((id) => {
                    const Icon = icons[id];
                    return (
                      <label key={id}>
                        <input
                          type="radio"
                          name="job"
                          checked={id === job}
                          onChange={() => selectJob(id)}
                        />
                        <Icon size={21} />
                        <span>{jobs[id].pain}</span>
                        <i>{id === job && <Tick size={14} />}</i>
                      </label>
                    );
                  })}
                  {!all && other.length > 0 && (
                    <button type="button" className={s.textLink} onClick={() => setExpanded(true)}>
                      ほかの作業も見る <ChevronDown size={16} />
                    </button>
                  )}
                </fieldset>
              </>
            ) : (
              <>
                <h2>今の時間と目標を比べます</h2>
                <p>
                  数字は入力例です。{item.unit}1件にかかる時間には、確認と修正も含めてください。
                </p>
                <div className={s.inputs}>
                  {keys.map((k) => {
                    const f = fields[k],
                      bad = errors && !valid(k, values[k]);
                    return (
                      <label key={k}>
                        {f.label}
                        <span>
                          {k === 'count'
                            ? '担当者全員の合計'
                            : k === 'rate'
                              ? '会社負担分を含む'
                              : '1件あたり'}
                        </span>
                        <div>
                          <input
                            id={'check-' + k}
                            type="text"
                            inputMode="numeric"
                            autoComplete="off"
                            maxLength={12}
                            value={values[k]}
                            aria-invalid={bad}
                            onChange={(e) =>
                              setPlan({
                                ...plan,
                                values: {
                                  ...values,
                                  [k]: e.target.value.normalize('NFKC').replace(/[,\s]/g, ''),
                                },
                              })
                            }
                          />
                          {f.unit}
                        </div>
                        {bad && (
                          <small role="alert">
                            {f.min}〜{number(f.max)}の整数で入力
                          </small>
                        )}
                      </label>
                    );
                  })}
                </div>
                {plan.investment && forPlan(plan) && (
                  <div className={s.carry}>
                    <label>
                      <input
                        type="checkbox"
                        checked={!skipBudget}
                        onChange={(e) => setSkipBudget(!e.target.checked)}
                      />
                      開発例で試した仮予算を提案書に含める
                    </label>
                    <small>
                      初期投資 {number(plan.investment.initial)}円・追加運用費 月
                      {number(plan.investment.running)}円。架空の試算として別に記載します。
                    </small>
                  </div>
                )}
                {result ? (
                  <div className={s.live} aria-live="polite">
                    <small>目標を達成すると</small>
                    <b>{assessment(result)}</b>
                  </div>
                ) : (
                  <p>すべての欄に整数を入力してください。</p>
                )}
              </>
            )}
            <button className="ww-action" type="submit" disabled={!ready}>
              {step === 1 ? '件数と時間を入力する' : '診断結果と導入案を見る'}
              <ArrowRight size={18} />
            </button>
            {step === 1 ? (
              <small>
                登録不要・PDFも無料。
                <wbr />
                診断は端末内で完結します。
              </small>
            ) : (
              <button className={s.textLink} type="button" onClick={() => go(1)}>
                <ArrowLeft size={15} />
                業務を選び直す
              </button>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
