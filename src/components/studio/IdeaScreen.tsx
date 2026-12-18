'use client';

import { useId, useState } from 'react';
import {
  ArrowRight,
  ArrowLeft,
  CloudRain,
  CircleAlert,
  FileCheck2,
  Headphones,
  Mail,
  MessageCircle,
  Sun,
  Truck,
} from 'lucide-react';
import type { Idea } from '@/data/ideas';
import { leadEvent } from '@/lib/leadEvents';
import s from './ideas.module.css';

const screenTitles = {
  report: '月次レポート',
  pitch: '商談ノート',
  stock: '明日の仕込み量',
  invoice: '請求書チェック',
  care: 'オンラインストア',
  campaign: '新商品のお知らせ',
};
const actions = {
  report: ['粗利が減った理由を見る', '売上と粗利のグラフに戻る'],
  pitch: ['提案書の初稿を見る', '商談メモに戻る'],
  stock: ['雨の予報に変える', '晴れの予報に戻す'],
  invoice: ['取引先への確認メールを見る', '照合結果に戻る'],
  care: ['破損の問い合わせを試す', '配送の質問に戻る'],
  campaign: ['SNSの投稿文を見る', 'メルマガに戻る'],
};

function Report({ detail }: { detail: boolean }) {
  const uid = useId();
  // Both series use a shared scale, in units of 10,000 yen.
  const points = (series: number[]) =>
    series.map((n, i) => (i ? 'L' : 'M') + (10 + i * 81) + ' ' + (111 - n * 0.09)).join(' ');
  const revenue = points([670, 840, 720, 970, 1000, 1120]);
  const profit = points([180, 275, 215, 310, 350, 280]);
  return (
    <>
      <div className={s.meta}>
        <span>6月の業績</span>
        <span>前月比</span>
      </div>
      <div className={s.numbers}>
        <div>
          <span>売上高</span>
          <strong>
            1,120<small>万円</small>
          </strong>
          <em>＋12%</em>
        </div>
        <div>
          <span>粗利益</span>
          <strong>
            280<small>万円</small>
          </strong>
          <em>−20%</em>
        </div>
      </div>
      {detail ? (
        <div className={s.breakdown}>
          <p>
            <span>売上の増加</span>
            <b>＋120万円</b>
          </p>
          <p>
            <span>仕入れの増加分</span>
            <b>−160万円</b>
          </p>
          <p>
            <span>送料の増加分</span>
            <b>−30万円</b>
          </p>
          <p>
            <span>粗利への影響</span>
            <b>−70万円</b>
          </p>
        </div>
      ) : (
        <div className={s.chart}>
          <svg
            viewBox="0 0 425 119"
            role="img"
            aria-label="1月から6月までの推移。前月から売上は増え、粗利は減少"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id={uid} x1="0" x2="0" y1="0" y2="1">
                <stop stopColor="#21c5b0" stopOpacity=".36" />
                <stop offset="1" stopColor="#21c5b0" stopOpacity=".02" />
              </linearGradient>
            </defs>
            {[12, 43, 74, 105].map((v) => (
              <path key={v} d={'M10 ' + v + 'h405'} stroke="#d9e5ed" strokeDasharray="3 4" />
            ))}
            <path d={revenue + ' V114 H10Z'} fill={'url(#' + uid + ')'} />
            <path d={revenue} className={s.trace} stroke="#00877c" fill="none" pathLength="1" />
            <path d={profit} className={s.trace} stroke="#e26439" fill="none" pathLength="1" />
            <circle cx="415" cy="10.2" r="6" fill="#00877c" stroke="white" strokeWidth="2" />
            <circle cx="415" cy="85.8" r="6" fill="#e26439" stroke="white" strokeWidth="2" />
          </svg>
          <div>
            {[1, 2, 3, 4, 5, 6].map((m) => (
              <span key={m}>{m}月</span>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

function Stock({ rain }: { rain: boolean }) {
  const amounts = rain ? [12, 16, 26, 20, 10] : [18, 24, 34, 28, 16];
  const count = amounts.reduce((a, b) => a + b, 0);
  return (
    <>
      <div className={s.meta}>
        <span>日替わり弁当</span>
        <span>
          {rain ? <CloudRain size={18} /> : <Sun size={18} />} {rain ? '雨' : '晴れ'}の予報
        </span>
      </div>
      <div className={s.total}>
        <strong>
          {count}
          <small> 食</small>
        </strong>
        <span>仕込みの目安</span>
      </div>
      <div className={s.bars}>
        {amounts.map((value, i) => (
          <div key={i}>
            <b>{value}</b>
            <i style={{ height: value * 2.3 + 'px' }} />
            <span>{i + 10}時</span>
          </div>
        ))}
      </div>
      <p className={s.caption}>
        {rain
          ? '雨の日の販売傾向から、晴れの日より36食少なめに。'
          : '昼のピークに備え、12時台は34食を用意。'}
      </p>
    </>
  );
}

function Pitch({ proposal }: { proposal: boolean }) {
  return (
    <>
      <div className={s.meta}>
        <span>小売チェーン向け</span>
        <span>{proposal ? '提案書の初稿' : '商談メモ'}</span>
      </div>
      {proposal ? (
        <>
          <h4>5店舗で発注の手順を統一</h4>
          <div className={s.memo}>
            <p>
              <b>01</b>まず1店舗で販売数と廃棄数を集計
            </p>
            <p>
              <b>02</b>発注案を自動で作り、店長が調整
            </p>
            <p>
              <b>03</b>廃棄額と作業時間が減れば他店にも導入
            </p>
          </div>
          <p className={s.flag}>
            <CircleAlert size={16} />
            次回の確認事項　予算と決裁者
          </p>
        </>
      ) : (
        <>
          <h4>店長の経験に頼る発注を見直したい</h4>
          <blockquote>
            「5店舗で発注のやり方がバラバラ。新人店長も迷わず発注できるようにしたい。売れ残りも気になります」
          </blockquote>
          <p className={s.caption}>参照資料　店舗向けサービス案内・料金表</p>
        </>
      )}
    </>
  );
}

function Invoice({ mail }: { mail: boolean }) {
  return (
    <>
      <div className={s.meta}>
        <span>取引番号　PO-0618</span>
        <span>承認保留</span>
      </div>
      {mail ? (
        <>
          <h4>
            <Mail size={20} />
            ご請求額についての確認
          </h4>
          <blockquote>
            発注額88,000円に対し、ご請求額は96,800円となっております。差額8,800円の内訳をご教示いただけますでしょうか。
          </blockquote>
          <p className={s.flag}>
            <CircleAlert size={16} />
            下書き保存　送信前に担当者が確認
          </p>
        </>
      ) : (
        <>
          <div className={s.total}>
            <strong>
              8,800<small> 円</small>
            </strong>
            <span>請求額が超過</span>
          </div>
          <div className={s.breakdown}>
            <p>
              <span>発注書（税込）</span>
              <b>88,000円</b>
            </p>
            <p>
              <span>請求書（税込）</span>
              <b>96,800円</b>
            </p>
          </div>
          <p className={s.flag}>
            <CircleAlert size={16} />
            金額が一致しないため、経理担当へ
          </p>
        </>
      )}
    </>
  );
}

function Care({ escalate }: { escalate: boolean }) {
  return (
    <>
      <div className={s.meta}>
        <span>注文番号　#4052</span>
        <span>
          <FileCheck2 size={16} />
          本人確認済み
        </span>
      </div>
      <div className={s.thread}>
        <p>
          {escalate ? '届いたマグカップが割れています。' : '昨日注文した商品はいつ届きますか？'}
        </p>
        <div>
          <MessageCircle size={19} />
          <p>
            {escalate
              ? 'ご迷惑をおかけして申し訳ありません。交換について担当者からご連絡します。'
              : '本日発送済みです。明日の14時〜16時にお届け予定です。'}
          </p>
        </div>
      </div>
      <p className={s.flag}>
        {escalate ? (
          <>
            <Headphones size={17} />
            注文情報と破損の相談を担当者へ
          </>
        ) : (
          <>
            <Truck size={17} />
            配送データと照合　発送済み
          </>
        )}
      </p>
    </>
  );
}

function Campaign({ post }: { post: boolean }) {
  return (
    <>
      <div className={s.meta}>
        <span>季節限定ブレンド</span>
        <span>{post ? 'SNS投稿案' : 'メルマガ案'}</span>
      </div>
      <div className={s.coffee}>
        <svg viewBox="0 0 120 164" aria-label="コーヒー豆のパッケージ見本" role="img">
          <path fill="#094e59" d="M17 11h86l8 143H9Z" />
          <path fill="#0e686a" d="M17 11h86l-4 137H16Z" />
          <path stroke="#92cdb7" d="M20 19h79M22 23h76" />
          <circle cx="59" cy="63" r="23" fill="#ffbf5e" />
          <path d="M13 88L41 57 66 78 83 62 104 80V94H13Z" fill="#073a4c" />
          <path fill="#f5e9ca" d="M14 87Q37 74 55 84T102 75V131H14Z" />
          <text
            x="58"
            y="106"
            fontFamily="Georgia, serif"
            fontSize="12"
            fill="#073a4c"
            textAnchor="middle"
          >
            ISLAND
          </text>
          <text x="58" y="117" fontSize="6" fill="#073a4c" textAnchor="middle" letterSpacing="2">
            BLEND
          </text>
        </svg>
        <div>
          {post ? (
            <>
              <h4>朝の一杯に、夏の香り。</h4>
              <p>柑橘の香りが広がる夏限定の豆。アイスで味わうのもおすすめです。</p>
              <b>#夏のコーヒー　#季節限定</b>
            </>
          ) : (
            <>
              <h4>
                夏限定のコーヒーが
                <br />
                届きました。
              </h4>
              <p>柑橘を思わせる爽やかな香りと、すっきりとした後味をお楽しみください。</p>
              <b>200g　1,800円（税込）</b>
            </>
          )}
        </div>
      </div>
    </>
  );
}

export default function IdeaScreen({ idea }: { idea: Idea }) {
  const [alternate, setAlternate] = useState(false);
  const id = idea.id;
  return (
    <div className={s.screen}>
      <div className={s.topline}>
        <strong>{screenTitles[id]}</strong>
        <span>画面例・架空データ</span>
      </div>
      <div className={s.content} aria-live="polite" aria-atomic="true">
        {id === 'report' && <Report detail={alternate} />}
        {id === 'pitch' && <Pitch proposal={alternate} />}
        {id === 'stock' && <Stock rain={alternate} />}
        {id === 'invoice' && <Invoice mail={alternate} />}
        {id === 'care' && <Care escalate={alternate} />}
        {id === 'campaign' && <Campaign post={alternate} />}
      </div>
      <button
        type="button"
        onClick={() => {
          setAlternate(!alternate);
          if (!alternate) leadEvent('idea_demo', 'ideas', id);
        }}
      >
        {alternate && <ArrowLeft size={17} />}
        {actions[id][alternate ? 1 : 0]}
        {!alternate && <ArrowRight size={17} />}
      </button>
    </div>
  );
}
