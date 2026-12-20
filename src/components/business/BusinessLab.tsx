'use client';

import { useState } from 'react';
import {
  ArrowDown,
  ArrowUpRight,
  ArrowRight,
  RotateCcw,
  Printer,
  Waves,
  Plus,
  CalendarDays,
} from 'lucide-react';
import { businessCases, type BusinessCase, type CaseId } from '@/data/businessCases';
import {
  calculate,
  amountLabel,
  conditions,
  format,
  initialValues,
  inputs,
  normalize,
} from '@/data/businessModel';
import { businessName } from '@/data/proposals';
import { leadEvent } from '@/lib/leadEvents';
import type { RequestDraft } from '@/components/voyage/Workflow';
import CaseBoard from './CaseBoard';
import s from './business.module.css';

export function Scope({ item }: { item: BusinessCase }) {
  return (
    <div className={s.scope}>
      <ol>
        {item.scope.map(([heading, description], i) => (
          <li key={heading}>
            <small>0{i + 1}</small>
            <strong>{heading}</strong>
            <p>{description}</p>
          </li>
        ))}
      </ol>
      <p>
        <strong>導入を決める前に</strong>
        {item.trial}
      </p>
      <p>
        <strong>費用を左右する条件</strong>
        {item.factors}。試作と本開発は分けて、個別にお見積もりします。
      </p>
    </div>
  );
}

type Props = {
  item: BusinessCase;
  select: (id: CaseId) => void;
  contact: (draft: RequestDraft) => void;
};

export default function BusinessLab({ item, select, contact }: Props) {
  const { id } = item;
  const [drafts, setDrafts] = useState<Partial<Record<CaseId, string[]>>>({});
  const values = drafts[id] ?? initialValues(id);
  const fields = inputs[id];
  const result = calculate(id, values);
  const change = (data: string[]) => setDrafts((old) => ({ ...old, [id]: data }));
  const lines = fields.map(([title, unit], i) => title + ' ' + format(Number(values[i])) + unit);
  const note = result
    ? [
        '試算の前提（仮の数字を含みます）',
        lines.join('、'),
        result.initial !== null ? '想定する初期投資 ' + amountLabel(result.initial) : '',
        '初期投資を除く年間収支 ' +
          amountLabel(result.annual) +
          (Number.isFinite(result.months) && result.months
            ? '、回収の目安 ' + format(result.months) + 'か月'
            : ''),
      ]
        .filter(Boolean)
        .join('\n')
    : '';
  const request = (withFigures = false) =>
    contact({
      topic: businessName,
      plan: id,
      message: item.message + (withFigures ? '\n\n' + note : ''),
    });
  const title = id === 'platform' ? '月額サービスの年間収支' : '年間利益の増減';
  const recovery =
    result && result.initial !== null
      ? result.months === 0
        ? '初期投資は0円です。'
        : Number.isFinite(result.months)
          ? '初期投資の回収まで約' + format(result.months ?? 0) + 'か月。'
          : 'この条件では初期投資を回収できません。'
      : '';
  const tabs = (target: 'demo' | 'works') => (
    <div
      role="group"
      aria-label={target === 'demo' ? '開発例を選ぶ' : '試算する事業を選ぶ'}
      className={s.tabs}
    >
      {businessCases.map((c, i) => (
        <button
          key={c.id}
          type="button"
          aria-pressed={c.id === id}
          onClick={() => {
            if (c.id === id) return;
            const url = new URL(location.href);
            url.searchParams.delete('idea');
            url.searchParams.set('plan', c.id);
            url.hash = target === 'demo' ? 'investment' : target;
            history.replaceState(null, '', url);
            select(c.id);
            leadEvent('project_selected', 'workflow', c.id);
          }}
        >
          <span>0{i + 1}</span>
          {c.label}
        </button>
      ))}
    </div>
  );
  return (
    <div className={s.lab}>
      <section id="investment" className={s.show} aria-label="事業別の開発例">
        <div className={s.inner}>
          <div className={s.top}>
            <p>
              <Waves size={22} />
              開発例<span className={s.fiction}>架空の企業を想定</span>
            </p>
            <a href="/cases">
              3つの開発例を比較 <ArrowUpRight size={16} />
            </a>
          </div>
          {tabs('demo')}
          <div className={s.scene} key={id}>
            <div className={s.text}>
              <span className={s.sector}>{item.sector}</span>
              <h2>
                {item.headline[0]}
                <br />
                {item.headline[1]}
              </h2>
              <p>{item.problem}</p>
              <p>{item.solution}</p>
            </div>
            <CaseBoard id={id} />
            <div className={s.actions}>
              <button
                type="button"
                className={s.cta}
                aria-haspopup="dialog"
                onClick={() => request()}
              >
                {item.cta}
                <ArrowRight size={18} />
              </button>
              <a href="#works">
                回収期間を試算する <ArrowDown size={15} />
              </a>
            </div>
          </div>
          <details key={'scope-' + id} className={s.more}>
            <summary>
              {item.title}の開発範囲・費用 <Plus size={18} />
            </summary>
            <Scope item={item} />
            <a className={s.booking} href={'/booking?plan=' + id}>
              <CalendarDays size={16} /> 代表と開発の進め方を相談する（初回無料）
              <ArrowUpRight size={15} />
            </a>
          </details>
        </div>
      </section>
      <section className={s.model} id="works" aria-labelledby="model-title">
        <div className={s.inner}>
          <div className={s.top}>
            <p>
              <Waves size={22} />
              費用対効果
            </p>
            {tabs('works')}
          </div>
          <h2 id="model-title">開発費は、何か月で回収できる？</h2>
          <p className={s.hint}>
            御社の数字と想定する初期投資を入力してください。最初の数字は試算用の例です。
          </p>
          <div className={s.calc}>
            <div className={s.form}>
              {[...fields, ['想定する初期投資（任意）', '万円', 0, 1000000] as const].map(
                ([text, unit, , limit], i) => {
                  const input = values[i],
                    optional = i === fields.length;
                  const invalid =
                    !(input === '' && optional) && (!/^\d+$/.test(input) || Number(input) > limit);
                  return (
                    <label key={id + i}>
                      {text}
                      <span>
                        <input
                          inputMode="numeric"
                          type="text"
                          value={input}
                          aria-label={text + '（' + unit + '）'}
                          aria-invalid={invalid}
                          placeholder={optional ? '未定' : ''}
                          onFocus={(e) => e.currentTarget.select()}
                          onChange={(e) =>
                            change(values.map((v, j) => (i === j ? normalize(e.target.value) : v)))
                          }
                        />
                        {unit}
                      </span>
                      {invalid && <small>0〜{format(limit)}の整数を入力してください。</small>}
                    </label>
                  );
                },
              )}
              <button type="button" className={s.reset} onClick={() => change(initialValues(id))}>
                <RotateCcw size={14} />
                例の数字に戻す
              </button>
            </div>
            <div className={s.output}>
              <div aria-live="polite" aria-atomic="true">
                {result ? (
                  <>
                    <span>{title}</span>
                    <strong data-negative={result.annual < 0}>{amountLabel(result.annual)}</strong>
                    <div className={s.line}>
                      <span>{id === 'platform' ? '年間売上' : '年間の粗利増減'}</span>
                      <b>{amountLabel(result.gross)}</b>
                    </div>
                    <div className={s.line}>
                      <span>{id === 'allocation' ? '移動費と運用費' : '年間の運用費'}</span>
                      <b>{amountLabel(result.expense)}</b>
                    </div>
                    <p className={s.breakEven}>{result.threshold}</p>
                    <p className={s.payback}>
                      {recovery ||
                        (result.annual > 0
                          ? '1年で回収できる初期投資は' + amountLabel(result.annual) + 'までです。'
                          : 'この条件では初期投資を回収できません。')}
                    </p>
                  </>
                ) : (
                  <p>入力内容を確認してください。正しい数値を入れると試算が表示されます。</p>
                )}
              </div>
              {result && (
                <details className={s.formula}>
                  <summary>計算の内訳を見る</summary>
                  <p>
                    {result.basis} ＝ {amountLabel(result.gross)}
                  </p>
                  <p>
                    {result.costs} ＝ {amountLabel(result.expense)}
                  </p>
                </details>
              )}
            </div>
          </div>
          <p className={s.caution}>
            {conditions[id]}{' '}
            初期投資と税金を除いた年換算の試算です。回収期間は毎月同じ収支が続くものとして、月単位で切り上げます。開発料金や成果を示すものではありません。
          </p>
          <div className={s.final}>
            <button
              type="button"
              className={s.cta}
              disabled={!result}
              aria-haspopup="dialog"
              onClick={() => request(true)}
            >
              試算を添えて相談する <ArrowRight size={17} />
            </button>
            <button
              type="button"
              disabled={!result}
              onClick={() => {
                leadEvent('brief_open', 'estimate', id);
                window.print();
              }}
            >
              <Printer size={16} />
              社内検討用に印刷・PDF保存
            </button>
          </div>
          <p className={s.privacy}>数字はブラウザ内で計算します。相談文は送信前に編集できます。</p>
        </div>
      </section>
      {result && (
        <div className={s.print}>
          <div className={s.paperHead}>
            <b>WaiWai AI 株式会社</b>
            <span>社内検討用　／　試算例</span>
          </div>
          <h2>{item.title}</h2>
          <p>{item.solution}</p>
          <Scope item={item} />
          <h3>
            {title}　<strong>{amountLabel(result.annual)}</strong>
          </h3>
          <p>{lines.join('、')}</p>
          <p>
            {result.basis} ＝ {amountLabel(result.gross)}
            <br />
            {result.costs} ＝ {amountLabel(result.expense)}
          </p>
          <p>
            {result.threshold}
            {result.initial !== null &&
              ' 想定する初期投資 ' + amountLabel(result.initial) + '。' + recovery}
          </p>
          <small>
            {conditions[id]}{' '}
            仮の条件を含む試算で、税金・初期投資を除きます。回収期間は均等な月間収支を仮定。開発料金や効果の保証を示すものではありません。
          </small>
          <p className={s.paperEnd}>
            開発のご相談　
            <a href={'https://www.waiwaiai.com/contact?plan=' + id}>
              https://www.waiwaiai.com/contact?plan={id}
            </a>
          </p>
        </div>
      )}
    </div>
  );
}
