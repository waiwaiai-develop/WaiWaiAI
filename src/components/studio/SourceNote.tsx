import { ArrowUpRight } from 'lucide-react';
import type { Idea } from '@/data/ideas';
import s from './ideas.module.css';

export default function SourceNote({ idea }: { idea: Idea }) {
  return (
    <aside className={s.reference} aria-label="他社の公開事例">
      <div>
        <b>他社の公開事例</b>
        <a
          href={idea.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={idea.label + 'の出典を開く（' + idea.source + '）'}
        >
          出典　{idea.source}
          <ArrowUpRight size={14} />
        </a>
      </div>
      <p>{idea.proof}</p>
    </aside>
  );
}
