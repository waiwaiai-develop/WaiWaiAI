import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, Pause, Play } from 'lucide-react';
import { officeCases, officeDesign, officeSupport } from '@/data/office';
import { leadEvent } from '@/lib/leadEvents';
import s from './office.module.css';

type Contact = (topic: { id: string; message: string }) => void;

const rooms = [
  {
    name: '11人のオフィス',
    file: 'lanai',
    description: 'ワイキキの海が見えるオフィスで、11人のAI社員が仕事をする様子',
  },
  {
    name: '6人のオフィス',
    file: 'aloha',
    description: 'アロハシャツを着た6人のAI社員とサーフボードのある小さなオフィス',
  },
];

function OfficeFilm() {
  const player = useRef<HTMLVideoElement>(null);
  const [place, setPlace] = useState(0);
  const [paused, setPaused] = useState(true);
  const [unavailable, setUnavailable] = useState(false);
  const [override, setOverride] = useState<boolean>();
  const { file, description } = rooms[place];
  useEffect(() => {
    const video = player.current!;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    const sync = () => {
      if (!visible || document.hidden || !(override ?? !motion.matches)) {
        video.pause();
        return;
      }
      video.play().catch(() => {
        if (video === player.current && video.paused) setPaused(true);
      });
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(video);
    motion.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      observer.disconnect();
      motion.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
      video.pause();
    };
  }, [place, override]);
  return (
    <figure>
      <div className={s.film}>
        <video
          key={file}
          ref={player}
          src={'/office/' + file + '.mp4'}
          poster={'/office/' + file + '.webp'}
          playsInline
          loop
          muted
          preload="none"
          aria-label={description}
          onPlay={() => setPaused(false)}
          onPause={() => setPaused(true)}
          onError={() => setUnavailable(true)}
        />
        {!unavailable && (
          <button
            type="button"
            className={s.pause}
            onClick={() => {
              const video = player.current!;
              if (video.paused) {
                setOverride(true);
                video.play().catch(() => setPaused(true));
              } else {
                setOverride(false);
                video.pause();
              }
            }}
            aria-label={paused ? 'オフィスの動画を再生' : 'オフィスの動画を一時停止'}
          >
            {paused ? (
              <Play size={17} fill="currentColor" />
            ) : (
              <Pause size={17} fill="currentColor" />
            )}
          </button>
        )}
      </div>
      <figcaption>
        <div className={s.roomChoices} role="group" aria-label="オフィスの表示を切り替える">
          {rooms.map(({ name }, i) => (
            <button
              type="button"
              key={name}
              aria-pressed={i === place}
              onClick={() => {
                if (place !== i) {
                  setPlace(i);
                  setUnavailable(false);
                  setPaused(true);
                }
              }}
            >
              {name}
            </button>
          ))}
        </div>
        <small>自社開発のAIオフィス（デモ表示）</small>
      </figcaption>
    </figure>
  );
}

function FilterDemo() {
  const [pending, setPending] = useState(true);
  return (
    <div className={s.preview}>
      <label>
        <input type="checkbox" checked={pending} onChange={(e) => setPending(e.target.checked)} />
        未出荷のみ
      </label>
      <div aria-live="polite">
        {['未出荷', '出荷済み', '未出荷'].map((state, i) =>
          pending && i === 1 ? null : (
            <div key={i}>
              <span>注文 No. {2026 + i}</span>
              <span>{state}</span>
            </div>
          ),
        )}
      </div>
    </div>
  );
}

function ChatExample({ contact }: { contact: Contact }) {
  const [index, setIndex] = useState(0);
  const item = officeCases[index];
  return (
    <div className={s.chat}>
      <div className={s.channels} role="group" aria-label="チャット連携の開発例">
        {officeCases.map((c, i) => (
          <button
            type="button"
            key={c.id}
            aria-pressed={i === index}
            onClick={() => {
              setIndex(i);
              leadEvent('idea_demo', 'office', c.id);
            }}
          >
            {c.channel}
          </button>
        ))}
      </div>
      <div className={s.conversation} key={item.id} aria-live="polite">
        <div className={s.request}>{item.request}</div>
        <div className={s.reply}>
          <Image
            src={'/office/face-' + item.portrait + '.webp'}
            alt=""
            width={47}
            height={47}
            unoptimized
          />
          <div>
            <b>AI社員　{item.role}</b>
            <p>{item.reply}</p>
            <details>
              <summary>
                {item.detail} <ChevronDown size={16} />
              </summary>
              {'note' in item ? <div className={s.output}>{item.note}</div> : <FilterDemo />}
            </details>
          </div>
        </div>
        <p className={s.boundary}>{item.boundary}</p>
      </div>
      <div className={s.end}>
        <small>架空のデータを使った開発例です。</small>
        <button type="button" aria-haspopup="dialog" onClick={() => contact(item)}>
          {item.cta} <ArrowRight size={17} />
        </button>
      </div>
    </div>
  );
}

export default function Office({ contact }: { contact: Contact }) {
  return (
    <section id="ai-office" className={s.section} aria-labelledby="office-title">
      <div className={s.content}>
        <div className={s.heading}>
          <h2 id="office-title">
            いつものチャットで、
            <wbr />
            AI社員に頼む。
          </h2>
          <p>
            LINE公式アカウント、LINE WORKS、Slackと、
            <wbr />
            御社の業務システムをつなぎます。
          </p>
        </div>
        <div className={s.showcase}>
          <OfficeFilm />
          <ChatExample contact={contact} />
        </div>
        <div className={s.support}>
          <div>
            <h3>
              御社らしいオフィスを、
              <wbr />
              画面の中に。
            </h3>
            <p>
              WaiWai AIでは、11人のAI社員が働く様子を、海の見えるオフィスに映しています。御社の店舗や制服を再現して、担当ごとに作業中の仕事や確認待ちの書類を表示できます。
            </p>
            <button type="button" aria-haspopup="dialog" onClick={() => contact(officeDesign)}>
              オフィスの制作を相談する <ArrowRight size={17} />
            </button>
          </div>
          <div>
            <h3>
              AIを入れたのに、
              <wbr />
              なぜ使われない？
            </h3>
            <p>
              日報のために別のアプリを開くのが面倒なら、帰り道に送ったメモをそのまま日報に。導入後も現場の声を聞き、利用頻度や書き直しの多い項目を確かめながら、使い方と仕組みを改善します。
            </p>
            <button type="button" aria-haspopup="dialog" onClick={() => contact(officeSupport)}>
              導入後の使い方を相談する <ArrowRight size={17} />
            </button>
          </div>
        </div>
        <div className={s.automation}>
          <div>
            <h3>
              改修の依頼からテストまで、
              <wbr />
              開発を自動化。
            </h3>
            <p>
              Slackに「未出荷の注文だけ見たい」と書くと、AIが修正案を作ってテストし、確認用のURLを返信。担当者が画面を試し、承認してから公開できる開発環境を作ります。
            </p>
          </div>
          <a href="/services#development-flow">
            開発の流れと費用を見る <ArrowRight size={17} />
          </a>
        </div>
      </div>
    </section>
  );
}
