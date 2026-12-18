'use client';
import { useState, useEffect } from 'react';
import {
  ChartNoAxesCombined,
  BriefcaseBusiness,
  Package,
  Megaphone,
  MessagesSquare,
  ReceiptText,
  ArrowRight,
  ArrowUpRight,
  Waves,
} from 'lucide-react';
import { ideas, findIdea, type Idea } from '@/data/ideas';
import { leadEvent } from '@/lib/leadEvents';
import IdeaScreen from './IdeaScreen';
import SourceNote from './SourceNote';
import s from './ideas.module.css';

const icons = {
  report: ChartNoAxesCombined,
  pitch: BriefcaseBusiness,
  stock: Package,
  invoice: ReceiptText,
  care: MessagesSquare,
  campaign: Megaphone,
};

export default function IdeaGallery({ onRequest }: { onRequest: (idea: Idea) => void }) {
  const [item, setItem] = useState<Idea>(ideas[0]);
  useEffect(() => {
    const read = () =>
      setItem(findIdea(new URLSearchParams(location.search).get('idea')) ?? ideas[0]);
    read();
    window.addEventListener('popstate', read);
    return () => window.removeEventListener('popstate', read);
  }, []);
  function select(next: Idea) {
    if (next.id === item.id) return;
    setItem(next);
    const url = new URL(location.href);
    url.searchParams.set('idea', next.id);
    url.hash = 'works';
    window.history.replaceState(null, '', url);
    leadEvent('idea_selected', 'ideas', next.id);
  }
  return (
    <div className={s.gallery}>
      <div className={s.inner}>
        <div className={s.eyebrow}>
          <Waves size={22} />
          AI活用例
        </div>
        <div className={s.intro}>
          <h2>仕事別に試せる6つの開発例</h2>
          <a href="/cases">
            6つの例を一覧で見る <ArrowUpRight size={17} />
          </a>
        </div>
        <div className={s.choices} role="group" aria-label="AIを使いたい仕事を選ぶ">
          {ideas.map((idea) => {
            const Icon = icons[idea.id];
            return (
              <button
                type="button"
                key={idea.id}
                aria-pressed={item.id === idea.id}
                aria-controls="idea-detail"
                onClick={() => select(idea)}
              >
                <Icon size={20} strokeWidth={1.7} />
                {idea.label}
              </button>
            );
          })}
        </div>
        <div id="idea-detail" className={s.stage} key={item.id}>
          <div className={s.description}>
            <h3 aria-live="polite" aria-atomic="true">
              {item.headline[0]}
              <br />
              {item.headline[1]}
            </h3>
            <p>{item.offer}</p>
          </div>
          <IdeaScreen idea={item} />
          <div className={s.next}>
            <SourceNote idea={item} />
            <button type="button" aria-haspopup="dialog" onClick={() => onRequest(item)}>
              {item.cta}
              <ArrowRight size={19} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
