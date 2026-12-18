import type { Proposal } from '@/data/proposals';
import { offers } from './offers';
import { type ReactNode, useEffect, useRef } from 'react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { followTide } from './tide';
import s from './dive.module.css';

export default function Dive({
  children,
  consult,
  plan,
}: {
  plan: Proposal['id'];
  children: ReactNode;
  consult: () => void;
}) {
  const offer = offers[plan];
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => followTide(root.current!, plan), [plan]);
  return (
    <div ref={root} className={s.track} data-dive="" id="top">
      <div className={s.pin} data-pin="">
        <div className={s.cover} data-cover="">
          {children}
        </div>
        <div className={s.lens} data-lens="" aria-hidden="true" />
        <div className={s.ocean} data-ocean="">
          <div aria-hidden="true" className={s.sea}>
            <div className={s.horizon} data-horizon="" />
            <div className={s.beams} data-beams="" />
            <div className={s.reef} data-coral="" />
            <div className={s.shade} />
            <canvas className={s.current} data-current="" />
            <div className={s.diver} data-diver="">
              <div className={s.backup} />
              <canvas data-mesh="" />
            </div>
            <div className={s.sheet} data-paper="">
              <canvas data-ink="" />
            </div>
          </div>
          <div className={s.note} data-note="">
            <p className={s.chapter}>{offer.audience}</p>
            <h2>
              {offer.benefit[0]}
              <br />
              <em>{offer.benefit[1]}</em>
            </h2>
            <div className={s.detail} data-detail="">
              <p>
                {offer.example[0]}
                <br />
                {offer.example[1]}
                <br />
                {offer.example[2]}
              </p>
              <button onClick={consult} aria-haspopup="dialog">
                {offer.cta} <ArrowUpRight size={18} />
              </button>
            </div>
          </div>
          <a href="#demo" className={s.skip}>
            デモを試す <ArrowDown size={16} />
          </a>
          <div aria-hidden="true" className={s.timeline}>
            <span data-meter="" />
          </div>
        </div>
      </div>
    </div>
  );
}
