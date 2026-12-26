import { useCallback, useRef, useEffect, useState, type ReactNode } from 'react';
import {
  ArrowRight,
  RotateCcw,
  ArrowUpRight,
  Building2,
  Store,
  Check,
  CalendarCheck2,
  Boxes,
  ChevronRight,
  ChevronDown,
  AudioLines,
  FileCheck2,
} from 'lucide-react';
import { systems } from '@/data/support';
import { leadEvent } from '@/lib/leadEvents';
import { requests, schedule, listings, matches, stores, balance, license } from './logic';
import { type Investment, outcome, sectors, scenarioKey } from '@/app/ai-check/model';
import s from './systems.module.css';

const num = (x: number) => x.toLocaleString('ja-JP');
const yen = (x: number) => num(Math.round(x)) + '円';
type Sector = (typeof systems)[number];
function Choice({
  label,
  value,
  items,
  change,
}: {
  label: string;
  value: number;
  items: string[];
  change: (v: number) => void;
}) {
  return (
    <label className={s.choice}>
      {label}
      <span>
        <select value={value} onChange={(e) => change(Number(e.target.value))}>
          {items.map((name, i) => (
            <option value={i} key={name}>
              {name}
            </option>
          ))}
        </select>
        <ChevronDown size={16} />
      </span>
    </label>
  );
}
function Dial({
  label,
  value,
  min = 0,
  max,
  unit,
  step = 1,
  change,
}: {
  label: string;
  value: number;
  min?: number;
  max: number;
  unit: string;
  step?: number;
  change: (v: number) => void;
}) {
  return (
    <label className={s.dial}>
      <span>
        {label}
        <b>
          {num(value)}
          {unit}
        </b>
      </span>
      <input
        type="range"
        aria-label={label}
        aria-valuetext={num(value) + unit}
        min={min}
        max={max}
        value={value}
        step={step}
        onChange={(e) => change(+e.target.value)}
        style={{ backgroundSize: (100 * (value - min)) / (max - min) + '% 100%' }}
      />
    </label>
  );
}
function Metrics({ data }: { data: [string, string][] }) {
  return (
    <div className={s.metrics} aria-live="polite">
      {data.map(([k, v]) => (
        <div key={k}>
          <span>{k}</span>
          <strong>{v}</strong>
        </div>
      ))}
    </div>
  );
}
function Action({
  children,
  click,
  disabled = false,
}: {
  children: ReactNode;
  click: () => void;
  disabled?: boolean;
}) {
  return (
    <button type="button" className={s.act} onClick={click} disabled={disabled}>
      {children}
      <ArrowRight size={16} />
    </button>
  );
}
function Status({ children, warn = false }: { children: ReactNode; warn?: boolean }) {
  return (
    <div role="status" className={s.status} data-warn={warn}>
      {warn ? <b>!</b> : <Check size={18} />}
      {children}
    </div>
  );
}

type RecordBudget = { record: (v: Investment) => void };
function Payback({
  record,
  index,
  gain,
  explain,
  primaryInput,
  secondaryInput = 0,
  thirdInput = 0,
}: {
  primaryInput: number;
  secondaryInput?: number;
  thirdInput?: number;
  index: number;
  gain: number;
  explain: string;
} & RecordBudget) {
  const [initial, setInitial] = useState(300),
    [run, setRun] = useState(3);
  const [qty, change] = useState(index === 1 ? 3 : 1);
  const amount = gain * qty;
  const value = { initial: initial * 10000, running: run * 10000, gain: amount };
  const a = outcome(value);
  useEffect(
    () =>
      record({
        initial: initial * 10000,
        running: run * 10000,
        gain: amount,
        basis: [qty, primaryInput, secondaryInput, thirdInput],
      }),
    [initial, run, amount, record, qty, primaryInput, secondaryInput, thirdInput],
  );
  return (
    <div className={s.pay}>
      <h4>投資した費用は、いつ回収できる？</h4>
      <p className={s.note}>仮の予算で試す計算例です。WaiWai AIの料金は個別見積もりです。</p>
      <div className={s.split}>
        <div>
          <Dial
            label="初期投資の仮予算"
            value={initial}
            min={50}
            max={1500}
            step={50}
            unit="万円"
            change={setInitial}
          />
          <Dial label="追加の運用費" value={run} max={30} unit="万円／月" change={setRun} />
          {index < 2 && (
            <Dial
              label={index === 0 ? '追加で受注する案件' : '新たに増える成約'}
              value={qty}
              max={index === 0 ? 4 : 15}
              unit="件／月"
              change={change}
            />
          )}
        </div>
        <div>
          <p>
            {sectors[index].source} <b>{yen(amount)}</b>
          </p>
          <strong aria-live="polite">{a.label}</strong>
          <p>月の利益増減（追加運用費を控除）　{yen(a.net)}</p>
          <p>初期投資を引いた初年度の収支　{yen(a.year)}</p>
          <p className={s.note}>{explain} 同じ利益が毎月続く想定です。</p>
        </div>
      </div>
    </div>
  );
}

function FactoryDesk({ record }: RecordBudget) {
  const [index, select] = useState(0),
    [qty, count] = useState(requests[0].qty),
    [margin, price] = useState(25);
  const [extra, extend] = useState(false),
    [stage, advance] = useState(0);
  const item = requests[index],
    a = schedule(index, qty, margin, extra);
  return (
    <>
      <Metrics
        data={[
          ['見積総額', yen(a.total)],
          ['見込粗利', yen(a.profit)],
          ['完成まで', a.lead + '営業日'],
        ]}
      />
      <div className={s.split}>
        <div>
          <Choice
            label="見積依頼"
            value={index}
            items={requests.map((v) => v.code + '　' + v.part)}
            change={(i) => {
              select(i);
              count(requests[i].qty);
              extend(false);
              advance(0);
            }}
          />
          <Dial
            label="注文数量"
            min={100}
            max={item.qty + 120}
            step={10}
            value={qty}
            unit="個"
            change={(n) => {
              count(n);
              advance(0);
            }}
          />
          <Dial
            label="目標粗利率"
            min={10}
            max={45}
            value={margin}
            unit="%"
            change={(n) => {
              price(n);
              advance(0);
            }}
          />
          <div className={s.ledger}>
            {a.rows.map(([n, x]) => (
              <p key={n}>
                {n}
                <b>{yen(x)}</b>
              </p>
            ))}
            <p>
              製造原価<b>{yen(a.cost)}</b>
            </p>
          </div>
        </div>
        <div>
          <div className={s.sub}>
            <Boxes size={18} />
            生産計画 <small>希望納期　{item.days}営業日</small>
          </div>
          <div className={s.schedule} aria-label="日別生産数">
            {a.days.slice(0, Math.max(5, a.lead)).map((units, j) => (
              <div key={j} data-late={j >= item.days}>
                <b>{units}個</b>
                <i style={{ height: (100 * units) / (item.capacity * 1.35) + 'px' }} />
                <span>{j + 1}日目</span>
              </div>
            ))}
          </div>
          <label className={s.check}>
            <input
              type="checkbox"
              checked={extra}
              onChange={(e) => {
                extend(e.target.checked);
                advance(0);
              }}
            />
            残業で生産枠を増やす
          </label>
          <Status warn={a.late}>
            {a.late
              ? '希望より' +
                (a.lead - item.days) +
                '営業日遅れます。' +
                (extra ? '数量か納期の調整が必要です。' : '増産すると間に合うか確認してください。')
              : stage === 2
                ? '受注台帳に登録し、加工ラインに' + num(qty) + '個の生産枠を確保しました。'
                : stage === 1
                  ? '見積書を作成しました。発注が届いた想定で受注を登録できます。'
                  : '希望納期に間に合います。提示単価は1個' + yen(a.unit) + 'です。'}
          </Status>
          {stage < 2 ? (
            <Action disabled={a.late} click={() => advance(stage + 1)}>
              {stage === 0 ? '見積書を作成' : '受注を登録して生産枠を確保'}
            </Action>
          ) : (
            <p className={s.done}>
              <FileCheck2 size={19} />
              製造指図書　MO-{item.code} 発行済み
            </p>
          )}
          {stage > 0 && (
            <div className={s.receipt}>
              <b>見積書　{item.code}</b>
              <p>
                {item.part}　{num(qty)}個 × {yen(a.unit)}
              </p>
              <strong>税別 {yen(a.total)}</strong>
            </div>
          )}
        </div>
      </div>
      <p className={s.note}>
        加工は1個{item.minutes}
        分、1分90円。通常枠を超えた分だけ1分35円を加算。売価は原価と目標粗利率から求め、単価を1円単位で切り上げます。
      </p>
      <Payback
        index={0}
        primaryInput={qty}
        secondaryInput={a.late ? 0 : a.profit}
        gain={a.late ? 0 : a.profit}
        explain={
          a.late
            ? '納期に間に合わないため、追加受注は見込みません。'
            : '今の条件で見積もった1件の粗利' +
              yen(a.profit) +
              'を使用。追加分を生産できる前提です。'
        }
        record={record}
      />
    </>
  );
}

function PropertyDesk({ record }: RecordBudget) {
  const [rent, setRent] = useState(12),
    [walk, setWalk] = useState(10),
    [picked, pick] = useState(listings[0]);
  const [stage, next] = useState(0),
    [slot, when] = useState(0),
    [follow, track] = useState(0);
  const options = matches(rent, walk);
  const home = options.includes(picked) ? picked : options[0];
  const slots = ['明日 10:00', '明日 15:00', '土曜 13:00'];
  return (
    <>
      <Metrics
        data={[
          ['受信', '21:18'],
          ['紹介できる空室', options.length + '件'],
          ['対応状況', ['条件照合', '内見調整', '内見予約済', '次回連絡を予約'][stage]],
        ]}
      />
      <div className={s.split}>
        <div>
          <div className={s.sub}>
            <Building2 size={17} />
            問い合わせ　#A-702
          </div>
          <p className={s.quote}>
            「二人で住める部屋を探しています。家賃は月{rent}万円まで、駅から歩いて{walk}
            分以内が希望です。」
          </p>
          <Dial
            label="家賃の上限"
            min={9}
            max={16}
            value={rent}
            unit="万円"
            change={(n) => {
              setRent(n);
              next(0);
            }}
          />
          <Dial
            label="駅からの徒歩"
            min={3}
            max={15}
            value={walk}
            unit="分以内"
            change={(n) => {
              setWalk(n);
              next(0);
            }}
          />
          <div className={s.picks}>
            {options.map((o) => (
              <button
                key={o.name}
                aria-pressed={o === home}
                onClick={() => {
                  pick(o);
                  next(0);
                }}
              >
                <span>
                  {o.name}
                  <small>
                    {o.plan}　{o.area}㎡　徒歩{o.walk}分
                  </small>
                </span>
                <b>{o.rent}万円</b>
                {o === home ? <Check size={17} /> : <ChevronRight size={17} />}
              </button>
            ))}
          </div>
          <p className={s.note}>申込済みの「公園西 403」は提案から除外しました。</p>
        </div>
        <div>
          {!home ? (
            <Status warn>
              空室がありません。家賃を10万円以上、徒歩を9分以上に広げてください。
            </Status>
          ) : (
            <>
              <div className={s.sub}>
                <CalendarCheck2 size={18} />
                {stage < 2 ? 'お客様への返信案' : '内見と次回連絡'}
              </div>
              <p className={s.letter}>
                お問い合わせありがとうございます。{home.feature}がある「{home.name}
                」はいかがですか？ 駅から徒歩{home.walk}分、家賃は月{home.rent}
                万円です。ご希望の内見日時をお選びください。
              </p>
              {!stage ? (
                <Action click={() => next(1)}>物件と予約候補を提案</Action>
              ) : stage === 1 ? (
                <>
                  <Choice label="お客様が選んだ内見日時" items={slots} value={slot} change={when} />
                  <Action click={() => next(2)}>内見を予約</Action>
                </>
              ) : (
                <>
                  <Status>
                    {slots[slot]}　{home.name}の内見を担当者の予定に入れました。
                  </Status>
                  <Choice
                    label="内見後の反応"
                    items={['検討中', '別の物件を希望']}
                    value={follow}
                    change={(n) => {
                      track(n);
                      next(2);
                    }}
                  />
                  <p className={s.letter}>
                    {follow
                      ? 'ご希望に近い別のお部屋をお探しします。優先したい条件を教えていただけますか？'
                      : '先日はご内見ありがとうございました。' +
                        home.name +
                        'の初期費用の内訳もお送りしましょうか？'}
                  </p>
                  {stage === 2 ? (
                    <Action click={() => next(3)}>内見の翌日に連絡を予約</Action>
                  ) : (
                    <Status>内見翌日の10時に連絡します。返信があれば自動送信を止めます。</Status>
                  )}
                </>
              )}
            </>
          )}
        </div>
      </div>
      <Payback
        index={1}
        primaryInput={home ? 80000 : 0}
        gain={home ? 80000 : 0}
        explain={
          home
            ? '成約1件の粗利を8万円と仮定。'
            : '条件に合う空室がないため、追加成約は見込みません。'
        }
        record={record}
      />
    </>
  );
}

function Chain({ record }: RecordBudget) {
  const [to, dest] = useState(0),
    [from, source] = useState(1),
    [units, move] = useState(24),
    [hours, reduce] = useState(16),
    [sent, apply] = useState(false);
  const a = balance(to, from, units, hours);
  const choices = [1, 3, 4];
  return (
    <>
      <Metrics
        data={[
          ['全店月商', num(a.total) + '万円'],
          ['人件費率', ((a.payroll / a.total) * 100).toFixed(1) + '%'],
          ['営業利益の改善案', '+' + yen(a.gain)],
        ]}
      />
      <div className={s.split}>
        <div>
          <div className={s.sub}>
            <Store size={18} />
            店舗別の状況 <small>月間・万円</small>
          </div>
          <table className={s.table}>
            <thead>
              <tr>
                {['店舗', '売上', '人件費', '在庫', '必要数'].map((t) => (
                  <th key={t}>{t}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {stores.map((r, i) => (
                <tr key={r.name} data-chosen={i === to || i === from}>
                  <td>{r.name}</td>
                  <td>{num(r.sales)}</td>
                  <td>{r.staff}</td>
                  <td>{r.stock + (sent ? (i === to ? a.moved : i === from ? -a.moved : 0) : 0)}</td>
                  <td>{r.needed}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className={s.sub}>店舗別の人件費率</div>
          <div className={s.bars}>
            {stores.map((r) => (
              <div key={r.name}>
                <span>{r.name}</span>
                <i>
                  <b
                    style={{
                      width: (250 * r.staff) / r.sales + '%',
                      background: r.staff / r.sales > 0.28 ? '#be5917' : undefined,
                    }}
                  />
                </i>
                {((100 * r.staff) / r.sales).toFixed(1)}%
              </div>
            ))}
          </div>
        </div>
        <div>
          <div className={s.twins}>
            <Choice
              label="余剰のある店舗"
              items={choices.map((k) => stores[k].name)}
              value={choices.indexOf(from)}
              change={(i) => {
                source(choices[i]);
                apply(false);
              }}
            />
            <Choice
              label="不足する店舗"
              items={['駅前店', '港店']}
              value={to / 2}
              change={(i) => {
                dest(i * 2);
                apply(false);
              }}
            />
          </div>
          <Dial
            label="在庫移動　定番シャツ"
            value={a.moved}
            max={a.limit}
            unit="点"
            change={(n) => {
              move(n);
              apply(false);
            }}
          />
          <Dial
            label={stores[to].name + 'の残業を削減'}
            value={hours}
            max={60}
            unit="時間"
            change={(n) => {
              reduce(n);
              apply(false);
            }}
          />
          <div className={s.ledger}>
            <p>
              販売粗利 − 配送費<b>{yen(a.transfer)}</b>
            </p>
            <p>
              残業代の削減<b>{yen(a.labor)}</b>
            </p>
            <p>
              全店の月間営業利益（予測）<b>{yen(a.profit + a.gain)}</b>
            </p>
          </div>
          {sent ? (
            <Status>在庫数を更新し、{stores[to].name}の店長に残業削減の計画を共有しました。</Status>
          ) : (
            <Action disabled={!a.gain} click={() => apply(true)}>
              在庫とシフトの計画に反映
            </Action>
          )}
        </div>
      </div>
      <p className={s.note}>
        在庫と必要数はシャツの点数です。移した分がすべて追加で売れた場合、1点の粗利2,500円、配送料は1回1,800円。残業は1時間1,800円。変更前の営業利益は月商の54%から人件費と諸経費764万円を引いた額です。
      </p>
      <Payback
        index={2}
        primaryInput={a.moved}
        secondaryInput={hours}
        gain={a.gain}
        explain="上の全店の改善案を使用。残業代は実際に支払いが減った分だけを含めます。"
        record={record}
      />
    </>
  );
}

const scripts = [
  {
    lesson: '価格交渉',
    line: '月額10万円は、うちには少し高いですね。',
    answers: ['ご予算と比べて、どの部分が気になりますか？', 'すぐに2割お値引きします。'],
    coach: [
      '値引きの前に理由を聞けています。次は、今の運用にいくらかかるか聞いてみましょう。',
      '値引きする前に、金額と費用対効果のどちらが不安なのか聞きましょう。',
    ],
  },
  {
    lesson: '決裁者への提案',
    line: '興味はありますが、社長の判断が必要です。',
    answers: [
      'では、お返事をお待ちします。',
      '社長が判断するとき、一番重視するのはどの数字でしょうか？',
    ],
    coach: [
      '次の行動が決まりません。社長が何を知りたいか、一つだけ尋ねましょう。',
      '判断材料を確認できました。次は社長への説明に使える資料を一緒に選びましょう。',
    ],
  },
];
function Academy({ record }: RecordBudget) {
  const [lesson, choose] = useState(0),
    [reply, answer] = useState(-1),
    [accounts, sell] = useState(24),
    [rate, charge] = useState(50000),
    [active, setSeats] = useState(20);
  const a = license(rate, accounts, active),
    book = scripts[lesson];
  const [trial, subscribe] = useState(false);
  return (
    <>
      <Metrics
        data={[
          ['月額売上', yen(a.sales)],
          ['月間の運営利益', yen(a.profit)],
          ['損益分岐点', a.threshold ? a.threshold + '社' : '単価の見直し'],
        ]}
      />
      <div className={s.split}>
        <div>
          <div className={s.sub}>
            <AudioLines size={18} />
            受講者の画面
          </div>
          <Choice
            label="自社教材から練習を選択"
            items={scripts.map((i) => i.lesson)}
            value={lesson}
            change={(i) => {
              choose(i);
              answer(-1);
            }}
          />
          <p className={s.quote}>
            <b>お客様役のAI</b>
            <br />「{book.line}」
          </p>
          <div className={s.picks}>
            {book.answers.map((text, i) => (
              <button key={i} aria-pressed={reply === i} onClick={() => answer(i)}>
                {text}
                <ChevronRight size={17} />
              </button>
            ))}
          </div>
          {reply >= 0 ? (
            <Status>講師の教材に沿った助言　{book.coach[reply]}</Status>
          ) : (
            <p className={s.note}>返答を選ぶと、その場で改善点が届きます。</p>
          )}
        </div>
        <div>
          <div className={s.sub}>運営会社の画面</div>
          <Dial
            label="1社あたりの月額"
            min={20000}
            max={120000}
            step={5000}
            value={rate}
            unit="円"
            change={charge}
          />
          <Dial
            label="契約企業"
            value={accounts}
            min={1}
            max={100}
            unit="社"
            change={(n) => {
              sell(n);
              subscribe(false);
            }}
          />
          <Dial
            label="各社の月間利用者"
            min={5}
            max={60}
            value={active}
            step={5}
            unit="人"
            change={setSeats}
          />
          <div className={s.ledger}>
            <p>
              固定費＋AI利用料<b>{yen(a.costs)}</b>
            </p>
            <p>
              年間売上見込み<b>{yen(a.sales * 12)}</b>
            </p>
          </div>
          {trial ? (
            <Status>体験中の1社が有料契約に移行。契約社数と売上予測を更新しました。</Status>
          ) : (
            <Action
              disabled={accounts >= 100}
              click={() => {
                sell(accounts + 1);
                subscribe(true);
              }}
            >
              体験中の1社を有料化
            </Action>
          )}
        </div>
      </div>
      <p className={s.note}>
        固定費は月18万円、AI利用料は1人月750円の想定。初期開発費、営業費、税金は含みません。年間売上は同じ契約が12か月続いた場合です。決済や請求は発生しません。
      </p>
      <Payback
        index={3}
        primaryInput={accounts}
        secondaryInput={rate}
        thirdInput={active}
        gain={a.profit}
        explain="上の契約企業数と単価、利用者数で計算。追加の運用費には固定費とAI利用料を含めません。"
        record={record}
      />
    </>
  );
}

const workspaces = [FactoryDesk, PropertyDesk, Chain, Academy];
const instructions = [
  '注文数量を変えて、粗利と納期を比べてみてください。',
  '家賃の上限を変えて、物件の提案から内見後の連絡まで試せます。',
  '在庫の移動数と残業時間を変えると、全店の利益が変わります。',
  '商談練習を試したあと、契約企業数と月額料金から利益を試算できます。',
];
export default function Systems({ contact }: { contact: (item: Sector) => void }) {
  const [selected, select] = useState(0),
    [key, reset] = useState(0);
  const estimate = useRef<Investment | null>(null);
  const record = useCallback((data: Investment) => {
    estimate.current = data;
  }, []);
  const item = systems[selected],
    Workspace = workspaces[selected];
  useEffect(() => {
    function restore() {
      const choice = new URLSearchParams(location.search).get('case');
      select(
        Math.max(
          0,
          systems.findIndex((s) => s.id === choice),
        ),
      );
    }
    restore();
    window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, []);
  return (
    <section data-systems="" className={s.main} aria-label="業種別の開発例">
      <div className={s.overview}>
        <h2>業種別の開発例</h2>
        <a href="/ai-check">
          自社の導入効果を試算する <ArrowUpRight size={17} strokeWidth={1.6} />
        </a>
      </div>
      <div className={s.tabs} data-sector="" role="group" aria-label="業種">
        {systems.map((it, i) => {
          return (
            <button
              key={it.id}
              aria-pressed={i === selected}
              onClick={() => {
                select(i);
                const url = new URL(location.href);
                url.searchParams.set('case', it.id);
                url.hash = 'demo';
                history.replaceState(null, '', url);
                leadEvent('project_selected', 'workflow', it.id);
              }}
            >
              <span aria-hidden="true">0{i + 1}</span>
              {it.label}
            </button>
          );
        })}
      </div>
      <div key={item.id} className={s.pitch}>
        <div className={s.scene} data-case={item.id} aria-hidden="true" />
        <div className={s.caption}>
          <h3>
            {item.headline.split('、')[0]}、<br />
            {item.headline.split('、')[1]}
          </h3>
          <p>{item.prompt}</p>
        </div>
      </div>
      <div className={s.guide}>
        <p>{instructions[selected]}</p>
        <small>架空の会社のデータを使った操作デモです。</small>
      </div>
      <div className={s.board}>
        <div className={s.head}>
          <span>{item.name}</span>

          <button onClick={() => reset((n) => n + 1)}>
            <RotateCcw size={15} />
            やり直す
          </button>
        </div>
        <Workspace key={key} record={record} />
      </div>
      <div className={s.value}>
        <div>
          <b>導入前後で比べる数字</b>
          <p>{item.measure}</p>
        </div>
        <div>
          <b>個別見積もりで確認する範囲</b>
          <p>{item.scope}</p>
        </div>
      </div>
      <div className={s.cta}>
        <a
          href={'/ai-check?case=' + item.id}
          onClick={() => {
            try {
              sessionStorage.setItem(
                scenarioKey,
                JSON.stringify({ id: item.id, investment: estimate.current }),
              );
            } catch {
              /* Storage is optional. */
            }
          }}
        >
          自社の条件で試算して、提案書を作る <ArrowRight size={17} />
        </a>
        <button type="button" onClick={() => contact(item)} aria-haspopup="dialog">
          {item.name}を相談する <ArrowRight size={16} />
        </button>
      </div>
    </section>
  );
}
