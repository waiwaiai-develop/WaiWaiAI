'use client';

import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import s from './fire.module.css';

type FireShowProps = {
  voyage?: boolean;
  active?: boolean;
  beat?: React.RefObject<((n: number) => void) | null>;
};

export default function FireShow({ voyage = false, active = true, beat }: FireShowProps) {
  const stage = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(true);
  const [visible, setVisible] = useState(false);
  const [near, setNear] = useState(false);
  const player = useRef<{ run: (active: boolean) => void } | null>(null);

  useEffect(() => {
    const node = stage.current!;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setPlaying(!reduced.matches);
    sync();
    reduced.addEventListener('change', sync);
    const preload = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        preload.disconnect();
      },
      { rootMargin: '90% 0px' },
    );
    preload.observe(node);
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.intersectionRatio > 0.05),
      { threshold: [0, 0.05, 0.2] },
    );
    observer.observe(node);
    return () => {
      preload.disconnect();
      observer.disconnect();
      reduced.removeEventListener('change', sync);
    };
  }, []);

  useEffect(() => {
    if (!near) return;
    const node = stage.current!;
    const canvas = node.querySelector('canvas')!;
    let stop = false,
      running = false,
      frame = 0,
      previous = 0,
      time = 0.62,
      lastHit = -1;
    let draw: ((t: number) => void) | undefined;
    let subdivision = 0;
    function paint(now: number) {
      frame = 0;
      if (!draw || document.hidden || stop) return;
      if (running) {
        if (previous) time += Math.min(0.07, (now - previous) / 1000);
        previous = now;
        const hit = Math.floor(time / subdivision);
        if (hit !== lastHit) beat?.current?.(hit);
        lastHit = hit;
      }
      draw(time);
      if (running) frame = requestAnimationFrame(paint);
    }
    function wake() {
      previous = 0;
      if (!frame) frame = requestAnimationFrame(paint);
    }
    function resize() {
      const width = Math.min(
        1180,
        Math.round(canvas.clientWidth * Math.min(2, window.devicePixelRatio)),
      );
      if (width < 1) return;
      if (canvas.width !== width) {
        canvas.width = width;
        canvas.height = Math.round((width * 418) / 360);
      }
      wake();
    }
    const observer = new ResizeObserver(resize);
    observer.observe(node);
    document.addEventListener('visibilitychange', wake);
    player.current = {
      run(active) {
        running = active;
        wake();
      },
    };
    import('./flames').then(({ renderer, beatLength }) => {
      if (stop) return;
      subdivision = beatLength / 2;
      draw = renderer(canvas);
      resize();
    });
    return () => {
      stop = true;
      player.current = null;
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener('visibilitychange', wake);
    };
  }, [near, beat]);

  useEffect(() => {
    player.current?.run(visible && active && playing);
  }, [visible, active, playing, near]);

  return (
    <div
      ref={stage}
      className={voyage ? s.full : s.strip}
      data-fire-show=""
      data-near={near}
      data-playing={playing && active && visible}
    >
      <div
        className={s.scene}
        role="img"
        aria-label="ワイキキの夕暮れ。左右の木彫りのティキの間で踊り手が火のついた棒を回し、宙に投げて受け取る"
      >
        <div className={s.panorama}>
          <i className={s.first} />
          <i className={s.second} />
          <canvas className={s.player} width="360" height="418" aria-hidden="true" />
        </div>
      </div>
      <div className={s.caption}>
        <span lang="en">
          Waikiki <i /> Sunset Fire Dance
        </span>
        <button
          type="button"
          aria-label={playing ? 'ファイヤーダンスを一時停止' : 'ファイヤーダンスを再生'}
          onClick={() => setPlaying(!playing)}
        >
          {playing ? (
            <Pause size={15} fill="currentColor" />
          ) : (
            <Play size={15} fill="currentColor" />
          )}
        </button>
      </div>
    </div>
  );
}
