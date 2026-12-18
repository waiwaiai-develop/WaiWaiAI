'use client';

import { useState } from 'react';
import {
  ArrowRight,
  ArrowLeft,
  GitBranch,
  Layers3,
  CalendarRange,
  Check,
  ChevronRight,
} from 'lucide-react';
import type { CaseId } from '@/data/businessCases';
import { leadEvent } from '@/lib/leadEvents';
import s from './business.module.css';

const views = {
  renewal: {
    label: '保守契約　／　営業本部',
    icon: CalendarRange,
    action: '未提案の36件を確認',
    back: '契約一覧に戻る',
  },
  allocation: {
    label: '商品部　／　全50店舗',
    icon: GitBranch,
    action: '移動後の利益を確認',
    back: '移動案に戻る',
  },
  platform: {
    label: '契約管理　／　美容室向け',
    icon: Layers3,
    action: '店舗ごとの利用状況を見る',
    back: '契約数の推移に戻る',
  },
};

function Renewal() {
  return (
    <div className={s.pipeline}>
      <div className={s.ring}>
        <svg viewBox="0 0 160 160" aria-hidden="true">
          {[
            ['#56e3c2', 62, 0],
            ['#76acff', 20, 62],
            ['#ffd294', 18, 82],
          ].map(([color, val, offset]) => (
            <circle
              key={color}
              cx="80"
              cy="80"
              r="68"
              fill="none"
              stroke={String(color)}
              strokeWidth="13"
              pathLength="100"
              strokeDasharray={String(Number(val) - 1) + ' 100'}
              strokeDashoffset={-Number(offset)}
            />
          ))}
        </svg>
        <div>
          来月満了
          <strong>
            200<small> 件</small>
          </strong>
        </div>
      </div>
      <div className={s.legend}>
        {['更新確定', '提案済み', '未提案'].map((text, i) => (
          <div key={text}>
            <i />
            {text}
            <b>{[124, 40, 36][i]} 件</b>
          </div>
        ))}
      </div>
    </div>
  );
}

function Allocation() {
  return (
    <div className={s.map}>
      <p>リネンシャツ　青 ／ Mサイズ</p>
      <div className={s.transfer}>
        <div>
          <span>港北店</span>
          <strong>
            28<small> 着</small>
          </strong>
          販売予測 10着
        </div>
        <div>
          <b>12着</b>
          <svg viewBox="0 0 120 42" aria-hidden="true">
            <path
              d="M4 32Q60 -8 112 30"
              stroke="currentColor"
              fill="none"
              strokeWidth="2"
              strokeDasharray="5 4"
            />
            <path d="m101 31 13 1 -4 -13" stroke="currentColor" fill="none" strokeWidth="3" />
          </svg>
          移動案
        </div>
        <div>
          <span>みなと店</span>
          <strong>
            3<small> 着</small>
          </strong>
          販売予測 15着
        </div>
      </div>
    </div>
  );
}

function Platform() {
  return (
    <div className={s.trend}>
      <div>
        有料契約
        <strong>
          120<small> 店舗</small>
        </strong>
      </div>
      <div>
        月額売上
        <strong>
          180<small> 万円</small>
        </strong>
      </div>
      <svg
        viewBox="0 0 420 90"
        preserveAspectRatio="none"
        role="img"
        aria-label="1月から6月にかけて、有料契約が30店舗から120店舗に増えた架空の推移"
      >
        {[15, 45, 75].map((y) => (
          <path key={y} d={'M0 ' + y + 'H420'} stroke="#ffffff35" strokeDasharray="4 5" />
        ))}
        <path d="M8 73 L89 61 L170 55 L251 34 L332 29 L412 9 V90 H8Z" fill="#50e5c518" />
        <path
          d="M8 73 L89 61 L170 55 L251 34 L332 29 L412 9"
          fill="none"
          stroke="#54e5c8"
          strokeWidth="3"
        />
        <circle cx="412" cy="9" r="5" fill="#fff" stroke="#54e5c8" strokeWidth="3" />
      </svg>
      <div className={s.months}>
        {[1, 2, 3, 4, 5, 6].map((m) => (
          <span key={m}>{m}月</span>
        ))}
      </div>
    </div>
  );
}

const detailRows = {
  renewal: [
    ['特別料金の契約', '12件', '支店長に承認依頼'],
    ['新しい修理記録あり', '8件', '保守担当が原価確認'],
    ['標準料金の契約', '16件', '見積案を営業に送付'],
  ],
  allocation: [
    ['追加で売れる見込み', '8着', '28,000円'],
    ['移動にかかる費用', '12着', '−3,000円'],
    ['差し引き', '合計', '25,000円'],
  ],
  platform: [
    ['週に5回以上利用', '84店', '追加機能を案内'],
    ['週に1〜4回利用', '28店', '使い方を案内'],
    ['直近7日間の利用なし', '8店', '担当者が連絡'],
  ],
};
const footnotes = {
  renewal: [
    '未提案のうち12件は、通常と異なる料金で契約しています。',
    '承認前の見積書は、お客様には送信されません。',
  ],
  allocation: [
    '送り元には16着が残り、販売予測の10着を上回ります。',
    '純増は8着と仮定。粗利は1着3,500円、移動費は1着250円です。',
  ],
  platform: [
    '月額15,000円 × 120店。無料体験中の店舗は含みません。',
    '最近使われていない8店を優先して、担当者が理由を聞きます。',
  ],
};

export default function CaseBoard({ id }: { id: CaseId }) {
  const [detail, setDetail] = useState(false);
  const { label, icon: Icon, action, back } = views[id];
  return (
    <div className={s.board}>
      <div className={s.bar}>
        <Icon size={18} />
        <b>{label}</b>
        <span>架空データ</span>
      </div>
      <div aria-live="polite" aria-atomic="true" className={s.viewport}>
        <div key={String(detail)} className={s.page}>
          {detail ? (
            <div className={s.rows}>
              {detailRows[id].map(([name, count, step]) => (
                <div key={name}>
                  <span>{name}</span>
                  <b>{count}</b>
                  <ChevronRight size={15} />
                  <span>{step}</span>
                </div>
              ))}
            </div>
          ) : id === 'renewal' ? (
            <Renewal />
          ) : id === 'platform' ? (
            <Platform />
          ) : (
            <Allocation />
          )}
          <p className={s.notice}>
            <Check size={15} />
            {footnotes[id][detail ? 1 : 0]}
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={() => {
          if (!detail) leadEvent('idea_demo', 'workflow', id);
          setDetail(!detail);
        }}
      >
        {detail ? (
          <>
            <ArrowLeft size={17} />
            {back}
          </>
        ) : (
          <>
            {action}
            <ArrowRight size={17} />
          </>
        )}
      </button>
    </div>
  );
}
