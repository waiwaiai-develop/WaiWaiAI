import localFont from 'next/font/local';
import { useEffect, useRef, useState } from 'react';
import { ArrowDown, Pause, Play, RotateCcw, X } from 'lucide-react';
import BrandMessage from '../BrandMessage';
import { lightWater } from './lightWater';
import s from './cinema.module.css';

const titleFace = localFont({
  src: '../voyage/noto-serif-jp.woff2',
  weight: '500',
  display: 'swap',
  adjustFontFallback: false,
});

const filmSeconds = 16;
const chapters = [
  [0, 'ワイキキ'],
  [2.65, 'ホヌ'],
  [6.8, '海の中'],
  [12, '海底都市'],
] as const;

export default function Cinema() {
  const player = useRef<HTMLVideoElement>(null);
  const film = useRef<HTMLDialogElement>(null);
  const light = useRef<HTMLCanvasElement>(null);
  const [playing, play] = useState(false);
  const [time, stamp] = useState(0);
  const [error, fail] = useState(false);
  const [still, setStill] = useState(false);

  useEffect(() => {
    const water = light.current!;
    const screen = film.current!;
    const vid = player.current!;
    const portrait = matchMedia('(orientation: portrait)');
    const dispose = lightWater(water, screen);
    const source = () => (portrait.matches ? '/film/portrait.mp4?v=2' : '/film/wide.mp4?v=2');
    const rotate = () => {
      if (!screen.open) return;
      const point = vid.currentTime;
      const resume = !vid.paused;
      vid.src = source();
      vid.currentTime = point;
      if (resume) void vid.play().catch(() => {});
    };
    const sync = () => {
      if (location.hash !== '#film') {
        if (screen.open) screen.close();
        return;
      }
      if (screen.open) return;
      screen.showModal();
      vid.src = source();
      fail(false);
      void vid.play().catch(() => {});
    };
    const hide = () => {
      if (document.hidden) vid.pause();
    };
    sync();
    portrait.addEventListener('change', rotate);
    window.addEventListener('hashchange', sync);
    document.addEventListener('visibilitychange', hide);
    return () => {
      dispose();
      portrait.removeEventListener('change', rotate);
      window.removeEventListener('hashchange', sync);
      document.removeEventListener('visibilitychange', hide);
      vid.pause();
    };
  }, []);
  function start(at?: number) {
    const vid = player.current!;
    if (error) {
      fail(false);
      vid.load();
    }
    if (at !== undefined) vid.currentTime = at;
    void vid.play().catch(() => {});
  }
  return (
    <section id="top" className={s.top} data-still={still}>
      <div className={s.seascape} aria-hidden="true">
        <picture>
          <source media="(max-aspect-ratio: 3/5)" srcSet="/film/honu-portrait.webp" />
          <img src="/film/honu.webp" alt="" fetchPriority="high" width="1672" height="941" />
        </picture>
        <canvas ref={light} />
      </div>
      <div className={s.intro}>
        <h1 className={titleFace.className}>
          <small>業務システムの受託開発・AI導入支援</small>
          <BrandMessage />
        </h1>
        <p>
          受注と在庫をつなぐ業務システムも、
          <br />
          AIを相手に商談を練習できるサービスも。
          <br />
          企画から開発、導入後の改善まで承ります。
        </p>
        <a className={s.action} href="#demo">
          業種別の開発例を見る <ArrowDown size={19} strokeWidth={1.5} />
        </a>
      </div>
      <div className={s.controls}>
        <button
          className={s.motion}
          type="button"
          aria-label={still ? '背景の動きを再開' : '背景の動きを一時停止'}
          onClick={() => setStill(!still)}
        >
          {still ? <Play size={14} fill="currentColor" /> : <Pause size={14} fill="currentColor" />}
        </button>
        <a
          className={s.watch}
          href="#film"
          aria-haspopup="dialog"
          aria-label={`ブランドムービーを再生　ホヌと海を旅する（${filmSeconds}秒）`}
        >
          <span>
            <Play size={13} fill="currentColor" />
          </span>
          Brand Film <b>0:{filmSeconds}</b>
        </a>
      </div>
      <dialog
        id="film"
        className={s.film}
        ref={film}
        aria-label="ホヌと海を旅する"
        onClose={() => {
          player.current!.pause();
          if (location.hash === '#film')
            history.replaceState(null, '', location.pathname + location.search);
        }}
      >
        <button
          className={s.close}
          type="button"
          aria-label="映像を閉じる"
          onClick={() => film.current?.close()}
        >
          <X size={24} />
        </button>
        <video
          ref={player}
          playsInline
          muted
          preload="none"
          poster="/voyage/waikiki-day.webp"
          aria-label="ワイキキの波からガラスのホヌが飛び出し、海に潜るとAI社員の住む海底都市へ。音声なし"
          onError={() => fail(true)}
          onPlay={() => play(true)}
          onPause={() => play(false)}
          onTimeUpdate={(e) => stamp(e.currentTarget.currentTime)}
        />
        <a href="#demo" className={s.skip} onClick={() => film.current?.close()}>
          開発例へ <ArrowDown size={16} />
        </a>
        <div className={s.player}>
          <button
            type="button"
            aria-label={playing ? '映像を一時停止' : '映像を再生'}
            onClick={() => {
              if (playing) {
                player.current!.pause();
              } else start(time >= filmSeconds ? 0 : undefined);
            }}
          >
            {playing ? (
              <Pause size={19} />
            ) : time >= filmSeconds ? (
              <RotateCcw size={19} />
            ) : (
              <Play size={19} fill="currentColor" />
            )}
          </button>
          {error ? (
            <p>映像を読み込めませんでした。再生ボタンで再試行できます。</p>
          ) : (
            chapters.map(([at, label], i) => {
              const next = chapters[i + 1]?.[0] ?? filmSeconds;
              return (
                <button
                  key={at}
                  type="button"
                  aria-pressed={at <= time && time < next}
                  onClick={() => start(at)}
                >
                  <span>
                    <i
                      style={{
                        transform:
                          'scaleX(' + Math.min(1, Math.max(0, (time - at) / (next - at))) + ')',
                      }}
                    />
                  </span>
                  {label}
                </button>
              );
            })
          )}
        </div>
      </dialog>
    </section>
  );
}
