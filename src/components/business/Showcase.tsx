'use client';

import { useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  RotateCcw,
  Check,
  AudioLines,
  FileText,
  MessagesSquare,
  Plus,
  Waves,
} from 'lucide-react';
import { showcases, type Showcase } from '@/data/showcase';
import { leadEvent } from '@/lib/leadEvents';
import s from './showcase.module.css';

type Screen = { step: number; choice: number; choose: (value: number) => void };
function Proposal({ step, choice: stores, choose: setStores }: Screen) {
  const done = step > 0;
  if (step === 2)
    return (
      <>
        <small>顧客台帳　／　商談の記録</small>
        <h4>次の連絡は金曜日</h4>
        <div className={s.response}>
          <b>承認済みの提案</b>
          {stores}店舗分の予約システム　月額{(8000 * stores).toLocaleString('ja-JP')}円
        </div>
        <p>
          {stores === 3
            ? 'まず3店舗で予約の重複を防げるかを確認。残り9店舗への導入時期は、試用後に相談。'
            : '全12店舗で一括導入する場合の金額を提示。3店舗での先行導入も可能と伝える。'}
        </p>
        <small>担当者の予定に「見積書の送付」を追加しました。</small>
      </>
    );
  return done ? (
    <>
      <small>予約システムの提案書・見積書（下書き）</small>
      <h4>12店舗の予約を一括管理</h4>
      <p>まず3店舗で予約の重複を防げるか確認し、残り9店舗へ順次導入します。</p>
      <div className={s.quote}>
        <span>利用店舗数</span>
        {[3, 12].map((n) => (
          <button key={n} type="button" aria-pressed={stores === n} onClick={() => setStores(n)}>
            {n}店舗
          </button>
        ))}
      </div>
      <div className={s.total}>
        <span>月額8,000円 × {stores}店</span>
        <strong>{(8000 * stores).toLocaleString('ja-JP')}円</strong>
      </div>
      <small>顧客台帳の次回予定　金曜までに見積もりを送付</small>
    </>
  ) : (
    <>
      <small>商談の録音　／　文字起こし</small>
      <h4>予約システムのご相談</h4>
      <div className={s.wave} aria-hidden="true">
        {Array.from({ length: 64 }, (_, i) => (
          <i
            key={i}
            style={{
              height: Math.round(12 + 84 * Math.abs(Math.sin(i * 0.72) * Math.sin(i * 0.23))) + '%',
              animationDelay: -(i * 64) + 'ms',
            }}
          />
        ))}
      </div>
      <p>
        「電話とネットで予約が重なってしまって。全12店舗で使いたいんですが、まずは3店舗で試せますか？
        金曜までに費用を知りたいです」
      </p>
      <small>参照する資料　商品カタログ・料金表・過去の提案書</small>
    </>
  );
}

function Orders({ step }: Screen) {
  const done = step > 0;
  const split = step === 2;
  if (step === 3)
    return (
      <>
        <small>販売管理に登録　／　注文番号 PO-0428</small>
        <h4>倉庫への出荷指示</h4>
        <table>
          <thead>
            <tr>
              <th>商品名</th>
              <th>今回出荷</th>
              <th>翌週出荷</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>コピー用紙 A4</td>
              <td>20箱</td>
              <td>—</td>
            </tr>
            <tr>
              <td>角形封筒 2号</td>
              <td>30箱</td>
              <td>
                <b>20箱</b>
              </td>
            </tr>
            <tr>
              <td>ラベルシール</td>
              <td>12箱</td>
              <td>—</td>
            </tr>
          </tbody>
        </table>
        <small>翌週分は受注残として管理し、入荷時に倉庫へ通知します。</small>
      </>
    );
  return (
    <>
      <small>{done ? '商品台帳・倉庫在庫との照合結果' : '受信した注文書　／　PDF'}</small>
      <h4>
        {done ? (split ? '分納の確認メール案' : '1品だけ在庫が足りません') : '注文番号　PO-0428'}
      </h4>
      {split ? (
        <p>
          「封筒はご注文の50箱のうち、30箱を先にお届けできます。残り20箱は翌週のお届けでもよろしいでしょうか？」
        </p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>商品名</th>
              <th>注文数</th>
              <th>{done ? '在庫' : '単価'}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>コピー用紙 A4</td>
              <td>20箱</td>
              <td>{done ? '86箱' : '2,400円'}</td>
            </tr>
            <tr>
              <td>角形封筒 2号</td>
              <td>50箱</td>
              <td>{done ? <b>30箱</b> : '1,800円'}</td>
            </tr>
            <tr>
              <td>ラベルシール</td>
              <td>12箱</td>
              <td>{done ? '42箱' : '1,200円'}</td>
            </tr>
          </tbody>
        </table>
      )}
      {done ? (
        <>
          <small>
            {split
              ? '取引先が分納に同意したら、担当者が承認します。'
              : '封筒が20箱不足しています。他の2品は出荷できます。'}
          </small>
        </>
      ) : (
        <small>納品先　横浜物流センター　／　希望日　翌営業日</small>
      )}
    </>
  );
}

function Coach({ step, choice, choose }: Screen) {
  const asked = choice === 1;
  if (step === 2)
    return (
      <>
        <small>講師用の画面　／　受講者別の練習記録</small>
        <h4>次回の研修で扱うテーマ</h4>
        <div className={s.response}>
          <b>価格交渉　全20人中{asked ? 7 : 8}人が値引きを即答</b>
          相手の予算や導入の目的を聞いてから、金額を提案する練習をしましょう。
        </div>
        <small>講師は契約企業ごとに練習の履歴と苦手な場面を確認できます。</small>
      </>
    );
  if (step === 1)
    return (
      <>
        <small>研修教材に沿ったアドバイス</small>
        <h4>{asked ? '相手の事情を聞き出せました' : '値下げの前に、理由を聞く'}</h4>
        <p>
          {asked
            ? '予算の上限と、価格に見合う効果が見えないことは別の問題です。次は費用対効果の説明に進めます。'
            : 'すぐに値引きを提案しています。予算に上限があるのか、費用に見合う効果が見えないのか、まず確かめましょう。'}
        </p>
        <div className={s.response}>
          {asked ? (
            <>
              <b>お客様役のAI</b>
              「実は、どのくらい経費が減るか説明できれば、社内の決裁は取れそうです」
            </>
          ) : (
            <>
              <b>次はこう聞いてみましょう</b>「どの点で高いと感じられましたか？」
            </>
          )}
        </div>
      </>
    );
  return (
    <>
      <small>営業研修　／　価格交渉の練習</small>
      <h4>どう返答しますか？</h4>
      <div className={s.speech}>
        <b>お客様役のAI</b>「月額10万円は少し高いですね。社内の決裁を取るのが難しそうです」
      </div>
      <div className={s.answers} role="group" aria-label="返答を選ぶ">
        {['月額8万円でいかがでしょうか？', 'どの点で高いと感じられましたか？'].map((line, i) => (
          <button key={line} type="button" aria-pressed={i === choice} onClick={() => choose(i)}>
            {line}
          </button>
        ))}
      </div>
    </>
  );
}
const demos = {
  orders: {
    icon: FileText,
    component: Orders,
    actions: ['注文書と在庫を照合する', '分納の確認メール案を見る', '分納を承認して出荷指示を作る'],
    reset: '注文書に戻る',
  },
  proposal: {
    icon: AudioLines,
    component: Proposal,
    actions: ['提案書と見積書を作る', '承認して顧客台帳に記録する'],
    reset: '商談の録音に戻る',
  },
  coach: {
    icon: MessagesSquare,
    component: Coach,
    actions: ['AIのアドバイスを見る', '講師の管理画面を見る'],
    reset: 'もう一度練習する',
  },
};

function Preview({ item }: { item: Showcase }) {
  const [step, setStep] = useState(0);
  const [choice, choose] = useState(item.id === 'proposal' ? 3 : 0);
  const { icon: Icon, component: Sample, actions, reset } = demos[item.id];
  const finished = step === actions.length;
  return (
    <div className={s.window}>
      <div className={s.bar}>
        <Icon size={20} />
        {item.scene}
        <span>
          デモ　{step + 1} / {actions.length + 1}
        </span>
      </div>
      <div aria-live="polite" aria-atomic="true" className={s.content}>
        <div key={step} className={s.stage}>
          <Sample step={step} choice={choice} choose={choose} />
        </div>
      </div>
      <button
        type="button"
        className={s.run}
        onClick={() => {
          if (!step) leadEvent('idea_demo', 'workflow', item.id);
          setStep(finished ? 0 : step + 1);
        }}
      >
        {finished ? (
          <>
            <RotateCcw size={16} />
            {reset}
          </>
        ) : (
          <>
            {actions[step]}
            <ArrowRight size={18} />
          </>
        )}
      </button>
      <p className={s.disclaimer}>架空のデータを使ったデモです。外部への送信はありません。</p>
    </div>
  );
}

function Impact({ item }: { item: Showcase }) {
  const data = item.estimate;
  const [count, setCount] = useState<number>(data.count);
  const income = 'monthlyFee' in data;
  const value = income ? (count * data.monthlyFee) / 10000 : (count * data.minutes) / 60;
  const result = value.toLocaleString('ja-JP', { maximumFractionDigits: 1 });
  return (
    <div className={s.impact}>
      <div>
        <b>試算例</b>
        <label htmlFor="volume">
          {data.label}　
          <strong>
            {count.toLocaleString('ja-JP')}
            {data.unit}
          </strong>
        </label>
        <input
          id="volume"
          type="range"
          min={data.step}
          max={data.max}
          step={data.step}
          value={count}
          aria-valuetext={count.toLocaleString('ja-JP') + data.unit}
          onChange={(event) => setCount(Number(event.target.value))}
        />
      </div>
      <div>
        <output htmlFor="volume">
          {income ? '月商' : '月に'} <strong>{result}</strong> {income ? '万円' : '時間の短縮'}
        </output>
        <small>{data.assumption}</small>
      </div>
    </div>
  );
}

export default function Examples({
  item,
  select,
  back,
  contact,
}: {
  item: Showcase;
  select: (example: Showcase) => void;
  back: () => void;
  contact: (example: Showcase) => void;
}) {
  const start = useRef<{ x: number; y: number } | null>(null);
  const index = showcases.indexOf(item);
  return (
    <section className={s.section} aria-label="システムの開発例">
      <div className={s.inner}>
        <div className={s.intro}>
          <h2>
            <Waves size={22} />
            開発例
          </h2>
          <button className={s.back} type="button" onClick={back}>
            開発例の一覧に戻る
          </button>
        </div>
        <div className={s.tabs} role="group" aria-label="開発例を選ぶ">
          {showcases.map((entry, i) => (
            <button
              key={entry.id}
              type="button"
              aria-pressed={entry.id === item.id}
              onClick={() => select(entry)}
            >
              <small>0{i + 1}</small>
              {entry.label}
            </button>
          ))}
        </div>
        <div
          className={s.layout}
          key={item.id}
          onTouchStart={(e) => {
            const finger = e.touches[0];
            start.current =
              e.touches.length === 1 ? { x: finger.clientX, y: finger.clientY } : null;
          }}
          onTouchEnd={(e) => {
            if (!start.current || e.touches.length) return;
            const dx = e.changedTouches[0].clientX - start.current.x;
            const dy = e.changedTouches[0].clientY - start.current.y;
            start.current = null;
            if (Math.abs(dx) > 62 && Math.abs(dx) > 2 * Math.abs(dy))
              select(showcases[(index + (dx < 0 ? 1 : -1) + showcases.length) % showcases.length]);
          }}
        >
          <div className={s.copy}>
            <h3>
              {item.headline[0]}
              <br />
              {item.headline[1]}
            </h3>
            <p>{item.problem}</p>
          </div>
          <Preview item={item} />
          <div className={s.bottom}>
            <p className={s.explanation}>{item.build}</p>
            <details>
              <summary>
                試作の内容と見積もりの条件 <Plus size={17} />
              </summary>
              <p>
                <Check size={17} />
                {item.measure}
              </p>
              <p>
                <Check size={17} />
                費用は{item.factors}によって変わります。試作と本開発は別々にお見積もりします。
              </p>
              <a
                className={s.reference}
                href={item.reference[1]}
                target="_blank"
                rel="noopener noreferrer"
              >
                他社の公開例　{item.reference[0]} <ArrowUpRight size={14} />
              </a>
            </details>
            <button
              type="button"
              className={s.consult}
              onClick={() => contact(item)}
              aria-haspopup="dialog"
            >
              {item.action}
              <ArrowRight size={17} />
            </button>
          </div>
        </div>
        <Impact key={'impact-' + item.id} item={item} />
      </div>
    </section>
  );
}
