import { ArrowRight, ArrowUpRight, Download, Waves } from 'lucide-react';
import { businessName, type Proposal, productStages, stageTitles } from '@/data/proposals';
import type { RequestDraft } from './Workflow';
import s from './voyage.module.css';

export default function SupportDetail({
  proposal,
  request,
}: {
  proposal: Proposal;
  request: (draft: RequestDraft) => void;
}) {
  const consult = () =>
    request({ topic: businessName, message: proposal.message, plan: proposal.id });
  return (
    <div className={s.support}>
      <p className={s.label}>
        <Waves size={23} /> 法人向けの提案例
      </p>
      <h2 id="panel-title">{proposal.title}</h2>
      <p>{proposal.example}</p>
      <a href={'/booking?plan=' + proposal.id} className={s.book}>
        このテーマで無料相談を予約 <ArrowUpRight size={16} />
      </a>
      <a
        className={s.compare}
        href={'/briefs/' + proposal.id + '.pdf'}
        target="_blank"
        rel="noopener"
      >
        <Download size={16} /> 社内共有用の提案書を見る（PDF）
      </a>
      {proposal.steps.map((step, i) => (
        <div key={step}>
          <h3>
            0{i + 1}　{(proposal.id === 'product' ? productStages : stageTitles)[i]}
          </h3>
          <p>{step}</p>
          <p className={s.deliverable}>納品例　{proposal.outputs[i]}</p>
        </div>
      ))}
      <div className={s.planPrice}>
        <strong>{proposal.id === 'product' ? '販売後に確認する数字' : '導入前後で比べる数字'}</strong>
        <p>{proposal.measure}</p>
        <strong>開発を続けるかどうかの判断材料</strong>
        <p>{proposal.gate}</p>
      </div>
      <h3>費用は個別見積もり</h3>
      <p>
        {proposal.factors}
        で変わります。試作の評価結果と本番の見積もりを見て、次の発注を判断できます。
      </p>
      <button className={s.action} onClick={consult}>
        この内容で相談する <ArrowRight size={17} />
      </button>
    </div>
  );
}
