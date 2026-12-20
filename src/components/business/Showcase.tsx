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

function Proposal({ done }: { done: boolean }) {
  const [stores, setStores] = useState(3);
  return done ? (
    <>
      <small>提案書・見積書の下書き</small>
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
        <span>月額 8,000円 × {stores}店</span>
        <strong>{(8000 * stores).toLocaleString('ja-JP')}円</strong>
      </div>
      <small>顧客台帳に記録する予定　金曜までに見積もりを送付</small>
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

function Orders({ done }: { done: boolean }) {
  const [split, setSplit] = useState(false);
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
          <small>他の2品は出荷可能です。メールは自動送信されません。</small>
          <button className={s.reply} type="button" onClick={() => setSplit(!split)}>
            {split ? '在庫の確認に戻る' : '不足分を後日送る提案を見る'} <ArrowRight size={15} />
          </button>
        </>
      ) : (
        <small>納品先　横浜物流センター　／　希望日　翌営業日</small>
      )}
    </>
  );
}

function Coach({ done }: { done: boolean }) {
  return done ? (
    <>
      <small>研修教材に沿ったフィードバック</small>
      <h4>値下げの前に、理由を聞く</h4>
      <p>
        価格に反応して、すぐに値引きを提案しています。お客様が気にしているのは、予算の上限でしょうか。費用に見合う効果でしょうか。
      </p>
      <div className={s.response}>
        <b>次はこう聞いてみましょう</b>「どの点で高いと感じられましたか？」
      </div>
    </>
  ) : (
    <>
      <small>営業研修　／　価格交渉の練習</small>
      <h4>「予算を超えています」</h4>
      <div className={s.speech}>
        <b>お客様役のAI</b>「月額10万円は少し高いですね。社内の決裁を取るのが難しそうです」
      </div>
      <div className={s.response}>
        <b>受講者</b>「では、月額8万円でいかがでしょうか？」
      </div>
    </>
  );
}

const demos = {
  proposal: {
    icon: AudioLines,
    component: Proposal,
    run: '提案書と見積書を作る',
    reset: '商談の録音に戻る',
  },
  orders: {
    icon: FileText,
    component: Orders,
    run: '注文書と在庫を照合する',
    reset: '注文書に戻る',
  },
  coach: {
    icon: MessagesSquare,
    component: Coach,
    run: 'AIのアドバイスを見る',
    reset: '商談の練習に戻る',
  },
};

function Preview({ item }: { item: Showcase }) {
  const [done, setDone] = useState(false);
  const { icon: Icon, component: Sample, run, reset } = demos[item.id];
  return (
    <div className={s.window}>
      <div className={s.bar}>
        <Icon size={20} />
        {item.scene}
        <span>架空データのデモ</span>
      </div>
      <div aria-live="polite" aria-atomic="true" className={s.content}>
        <div key={String(done)} className={s.stage}>
          <Sample done={done} />
        </div>
      </div>
      <button
        className={s.run}
        type="button"
        onClick={() => {
          if (!done) leadEvent('idea_demo', 'workflow', item.id);
          setDone(!done);
        }}
      >
        {done ? (
          <>
            <RotateCcw size={16} />
            {reset}
          </>
        ) : (
          <>
            {run}
            <ArrowRight size={18} />
          </>
        )}
      </button>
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
  contact,
}: {
  item: Showcase;
  select: (example: Showcase) => void;
  contact: (example: Showcase) => void;
}) {
  const start = useRef<{ x: number; y: number } | null>(null);
  const index = showcases.indexOf(item);
  return (
    <section id="demo" className={s.section} aria-label="システムの開発例">
      <div className={s.inner}>
        <div className={s.intro}>
          <h2>
            <Waves size={22} />
            開発例
          </h2>
          <a href="/cases">
            ほかの開発例を見る <ArrowUpRight size={16} />
          </a>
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
            <p>{item.build}</p>
          </div>
          <Preview item={item} />
          <div className={s.bottom}>
            <details>
              <summary>
                試作で確かめること・費用の決まり方 <Plus size={17} />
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
