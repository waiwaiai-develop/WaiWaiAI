import { useEffect, useRef } from 'react';
import { ArrowUpRight, Rotate3D, Waves } from 'lucide-react';
import { followTide } from './tide';
import s from './dive.module.css';

const services = [
  {
    title: '業務の自動化',
    copy: '注文書の転記や見積書の作成を、今お使いの販売管理システムと連携して自動化します。',
    href: '/services?plan=sales#projects',
  },
  {
    title: '新サービスの開発',
    copy: 'アイデアを試作し、見込み客の声を聞きながら改良します。会員登録や決済の仕組みを整え、販売開始まで支援します。',
    href: '/services?plan=product#projects',
  },
  {
    title: 'AI導入コンサルティング',
    copy: '現場で時間のかかる作業を調べます。導入費と減らせる作業時間を比べ、どこから始めるかをご提案します。',
    href: '/services#consulting',
  },
];

export default function Dive({ explore }: { explore: () => void }) {
  const root = useRef<HTMLElement>(null);
  useEffect(() => followTide(root.current!), []);
  return (
    <section
      id="services"
      aria-labelledby="service-heading"
      ref={root}
      data-dive=""
      className={s.ocean}
    >
      <div className={s.sea} aria-hidden="true">
        <div className={s.horizon} data-horizon="" />
        <div className={s.beams} />
        <div className={s.reef} data-coral="" />
        <canvas className={s.current} data-current="" />
        <div className={s.shade} />
      </div>
      <div className={s.inner}>
        <div className={s.title}>
          <p>
            <Waves size={21} />
            Services
          </p>
          <h2 id="service-heading">ご依頼いただけること</h2>
        </div>
        <div className={s.diver} data-diver="">
          <canvas aria-hidden="true" data-mesh="" />
          <button type="button" aria-haspopup="dialog" onClick={explore}>
            <Rotate3D size={18} />
            ホヌを回してみる
          </button>
        </div>
        <div className={s.list}>
          {services.map(({ title, copy, href }, i) => (
            <a key={title} href={href}>
              <span>0{i + 1}</span>
              <div>
                <h3>{title}</h3>
                <p>{copy}</p>
              </div>
              <ArrowUpRight size={21} />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
