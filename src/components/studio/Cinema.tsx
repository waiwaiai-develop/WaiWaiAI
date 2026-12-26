import Image from 'next/image';
import { useRef, useEffect, useState } from 'react';
import { ArrowDown, ArrowRight, Pause, Play, RotateCcw } from 'lucide-react';
import s from './cinema.module.css';

const chapters = [
  [0, 'ワイキキ'],
  [2.65, 'ホヌ'],
  [6.8, '海の中'],
  [12, '海底都市'],
  [17.3, '火の舞'],
] as const;

// Independent spray particles follow ballistic arcs between the viewer and the beach.
function spray(canvas: HTMLCanvasElement) {
  const c = canvas.getContext('2d');
  if (!c) return () => {};
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false,
    frame = 0,
    then = 0;
  const drops = Array.from({ length: 215 }, () => [
    Math.random(),
    Math.random(),
    Math.random(),
    Math.random(),
  ]);
  const size = () => {
    canvas.width = canvas.clientWidth * 1.3;
    canvas.height = canvas.clientHeight * 1.3;
  };
  const ro = new ResizeObserver(size);
  ro.observe(canvas);
  function paint(ms: number) {
    if (!visible || motion.matches || document.hidden) {
      frame = 0;
      return;
    }
    frame = requestAnimationFrame(paint);
    if (ms - then < 31) return;
    then = ms;
    const w = canvas.width,
      h = canvas.height;
    c!.clearRect(0, 0, w, h);
    for (const [seed, k, q, f] of drops) {
      const t = (ms * 0.00045 * (0.8 + q) + seed) % 1,
        glint = k < 0.41;
      const x = glint ? w * seed : w * (0.72 + (k - 0.72) * 0.69 + (f - 0.5) * t * 0.3);
      const y = glint
        ? h * (0.72 + q * 0.26 + 0.023 * Math.sin(t * 6.28))
        : h * (0.79 - 0.13 * f - (0.6 + q * 1.75) * t * (1 - t));
      const r = (0.0008 + q * q * 0.0022) * h;
      c!.globalAlpha = Math.sin(t * Math.PI) ** (glint ? 14 : 2) * 0.92;
      c!.fillStyle = '#ffffff';
      c!.beginPath();
      c!.ellipse(x, y, r * (glint ? 5 : 1), r, 0, 0, Math.PI * 2);
      c!.fill();
      if (glint && q > 0.64) c!.fillRect(x - r * 0.36, y - 4 * r, r * 0.72, r * 8);
    }
  }
  const sync = () => {
    if (!visible || motion.matches || document.hidden) {
      cancelAnimationFrame(frame);
      frame = 0;
      c.clearRect(0, 0, canvas.width, canvas.height);
    } else if (!frame) frame = requestAnimationFrame(paint);
  };
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  io.observe(canvas);
  motion.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  return () => {
    motion.removeEventListener('change', sync);
    document.removeEventListener('visibilitychange', sync);
    io.disconnect();
    ro.disconnect();
    cancelAnimationFrame(frame);
  };
}

export default function Cinema() {
  const root = useRef<HTMLElement>(null),
    player = useRef<HTMLVideoElement>(null),
    drops = useRef<HTMLCanvasElement>(null);
  const manual = useRef<boolean | undefined>(undefined);
  const [playing, play] = useState(false),
    [time, stamp] = useState(0),
    [error, fail] = useState(false);
  useEffect(() => {
    const node = root.current!,
      vid = player.current!,
      motion = matchMedia('(prefers-reduced-motion: reduce)');
    const dispose = spray(drops.current!);
    let active = false;
    const sync = () => {
      if (
        active &&
        !document.hidden &&
        !vid.ended &&
        (manual.current ??
          (!motion.matches &&
            !(navigator as Navigator & { connection?: { saveData: boolean } }).connection
              ?.saveData))
      ) {
        void vid.play().catch(() => {});
      } else vid.pause();
    };
    const portrait = matchMedia('(orientation: portrait)');
    // Select the actual asset in JS: some WebKit versions ignore source media on video.
    function chooseFilm() {
      const point = vid.currentTime;
      const ended = vid.ended;
      const wasPlaying = !vid.paused;
      vid.src = portrait.matches ? '/film/portrait.mp4' : '/film/wide.mp4';
      if (point > 0) {
        vid.currentTime = point;
        if (!ended && wasPlaying && active) sync();
      }
    }
    chooseFilm();
    portrait.addEventListener('change', chooseFilm);
    const io = new IntersectionObserver(
      ([entry]) => {
        active = entry.intersectionRatio >= 0.52;
        sync();
      },
      { threshold: [0, 0.52] },
    );
    io.observe(node.querySelector('#film')!);
    const cover = node.querySelector<HTMLElement>('[data-cover]')!;
    function scroll() {
      const top = node.getBoundingClientRect().top;
      const p = Math.min(1, Math.max(0, -top / (node.offsetHeight - cover.offsetHeight)));
      cover.style.setProperty('--exit', String(motion.matches ? 0 : p));
    }
    scroll();
    window.addEventListener('scroll', scroll, { passive: true });
    motion.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      dispose();
      portrait.removeEventListener('change', chooseFilm);
      io.disconnect();
      vid.pause();
      window.removeEventListener('scroll', scroll);
      motion.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);
  function start(at?: number) {
    const vid = player.current!;
    if (error) {
      fail(false);
      vid.load();
    }
    if (at !== undefined) vid.currentTime = at;
    manual.current = true;
    void vid.play().catch(() => {});
  }
  return (
    <section id="top" className={s.top} ref={root}>
      <div className={s.cover} data-cover="">
        <div className={s.seascape}>
          <Image
            src="/film/breach.webp"
            alt="ワイキキの海面から水しぶきを上げて跳ぶガラスのホヌ"
            fill
            priority
            unoptimized
          />
          <canvas aria-hidden="true" ref={drops} />
        </div>
        <div className={s.intro}>
          <h1>
            <small>業務システムの受託開発・AI導入支援</small>あなたの会社に、<em>AI社員を。</em>
          </h1>
          <p>
            LINEやSlackで、在庫確認も日報作成も。
            <br />
            開発から導入後の改善まで、
            <wbr />
            お任せください。
          </p>
          <div className={s.links}>
            <a href="#demo">
              開発例を試す <ArrowDown size={17} />
            </a>
            <a href="/ai-check">無料で導入効果を試算</a>
          </div>
          <a className={s.office} href="#ai-office">
            AI社員を見る <ArrowRight size={15} />
          </a>
        </div>
        <a className={s.watch} href="#film" onClick={() => start(0)}>
          <span>
            <Play size={17} fill="currentColor" />
          </span>
          ホヌと海を旅する <b>0:22</b>
        </a>
      </div>
      <div id="film" className={s.film} aria-label="ホヌと海を旅する" role="region">
        <video
          ref={player}
          playsInline
          muted
          preload="none"
          poster="/voyage/waikiki-day.webp"
          aria-label="ワイキキの波からガラスのホヌが飛び出し、海に潜るとAI社員の住む海底都市へ。最後は夕暮れの浜辺でファイヤーダンス。音声なし"
          onError={() => fail(true)}
          onPlay={() => play(true)}
          onPause={() => play(false)}
          onTimeUpdate={(e) => stamp(e.currentTarget.currentTime)}
        />
        <a href="#demo" className={s.skip}>
          開発例へ <ArrowDown size={16} />
        </a>
        <div className={s.player}>
          <button
            type="button"
            aria-label={playing ? '映像を一時停止' : '映像を再生'}
            onClick={() => {
              if (playing) {
                manual.current = false;
                player.current!.pause();
              } else start(time > 21.6 ? 0 : undefined);
            }}
          >
            {playing ? (
              <Pause size={19} />
            ) : time > 21.6 ? (
              <RotateCcw size={19} />
            ) : (
              <Play size={19} fill="currentColor" />
            )}
          </button>
          {error ? (
            <p>映像を読み込めませんでした。再生ボタンで再試行できます。</p>
          ) : (
            chapters.map(([at, label], i) => {
              const next = chapters[i + 1]?.[0] ?? 22;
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
      </div>
    </section>
  );
}
