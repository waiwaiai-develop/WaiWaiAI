'use client';

import { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, Download } from 'lucide-react';
import {
  projects as allProjects,
  stageTitles,
  productStages,
  projectTerms,
} from '@/data/proposals';
import s from './services.module.css';

const projects = ['sales', 'efficiency', 'operations', 'product'].map(
  (id) => allProjects.find((item) => item.id === id)!,
);
const labels = {
  sales: '見積もり・受注',
  efficiency: '売上集計',
  operations: '社内検索',
  product: '新サービス',
};
export default function Projects() {
  const [current, setCurrent] = useState(0);
  const proposal = projects[current];
  const product = proposal.id === 'product';
  const demo =
    proposal.id === 'efficiency'
      ? '/?plan=efficiency&idea=report#works'
      : '/?plan=' + proposal.id + '#samples';
  useEffect(() => {
    const read = () => {
      const id = new URLSearchParams(window.location.search).get('plan');
      setCurrent(
        Math.max(
          0,
          projects.findIndex((item) => item.id === id),
        ),
      );
    };
    read();
    window.addEventListener('popstate', read);
    return () => window.removeEventListener('popstate', read);
  }, []);
  function choose(index: number) {
    setCurrent(index);
    const url = new URL(window.location.href);
    url.searchParams.set('plan', projects[index].id);
    url.hash = 'projects';
    window.history.replaceState(null, '', url);
  }
  return (
    <section id="projects" className={s.enterprise} aria-labelledby="enterprise-heading">
      <div className={s.inner}>
        <p className={s.label}>{product ? '02　/　会員制Webサービスの開発' : '01　/　業務システムの受託開発'}</p>
        <h2 id="enterprise-heading">開発の流れと費用</h2>
        <div role="group" aria-label="開発テーマを選ぶ" className={s.switcher}>
          {projects.map(({ id }, i) => (
            <button key={id} type="button" aria-pressed={current === i} onClick={() => choose(i)}>
              <span>
                {labels[id]}
                <ArrowRight size={17} />
              </span>
            </button>
          ))}
        </div>
        <div key={proposal.id} className={s.project} aria-live="polite" aria-atomic="true">
          <div className={s.summary}>
            <p className={s.label}>開発例　／　{proposal.audience}</p>
            <h3>{proposal.headline.replace('、', '、\n')}</h3>
            <p>{proposal.example}</p>
            <h4>最初に試すこと</h4>
            <p>{proposal.trial}</p>
            <a href={demo} className={s.pdf}>
              {product ? '試作品を操作する' : 'デモを試す'} <ArrowUpRight size={16} />
            </a>
            <h4>{product ? '販売後に見る数字' : '導入前後で比べる数字'}</h4>
            <p>{proposal.measure}</p>
            <h4>開発を続けるかどうかの判断材料</h4>
            <p>{proposal.gate}</p>
            <a
              href={'/briefs/' + proposal.id + '.pdf'}
              target="_blank"
              rel="noopener"
              className={s.pdf}
            >
              <Download size={17} /> 社内共有用の提案書を見る（PDF）
            </a>
          </div>
          <div className={s.timeline}>
            {proposal.steps.map((step, i) => (
              <div key={step}>
                <h3>
                  <span>0{i + 1}</span>
                  {(product ? productStages : stageTitles)[i]}
                </h3>
                <p>{step}</p>
                <strong>納品例　{proposal.outputs[i]}</strong>
              </div>
            ))}
          </div>
        </div>
        <div className={s.scope}>
          <div>
            <h3>費用を左右する条件</h3>
            <p>{proposal.factors}</p>
            <p>{projectTerms}</p>
          </div>
          <div>
            <h3>代表の久保田が初回相談を担当します</h3>
            <p>{proposal.ask}を、分かる範囲でお聞かせください。</p>
            <div className={s.actions}>
              <a href={'/booking?plan=' + proposal.id}>
                無料相談を予約 <ArrowUpRight size={16} />
              </a>
              <a href={'/contact?plan=' + proposal.id + '#contact-form'}>
                メールで相談 <ArrowRight size={16} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
