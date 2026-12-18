import { useEffect, useRef } from 'react';
import { Rotate3D } from 'lucide-react';
import { honuControls } from '../voyage/honuControls';
import s from './studio.module.css';

export default function Honu() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const canvas = el.querySelector('canvas')!;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let alive = true,
      visible = false,
      frame = 0,
      previous = 0,
      t = 0,
      loading = false;
    const section = el.closest('section')!;
    const desktop = matchMedia('(min-width:1021px) and (min-height:560px)');
    let position = -1;
    let renderer: ReturnType<typeof import('../voyage/hologram').createHologram>;
    const controls = honuControls(el, schedule);
    function schedule() {
      if (visible && alive && renderer && !frame && !document.hidden)
        frame = requestAnimationFrame(draw);
    }
    function draw(time: number) {
      frame = 0;
      if (!alive || !renderer || !visible || document.hidden) return;
      const dt = Math.min(0.05, (time - previous) / 1000);
      previous = time;
      if (!reduced.matches) t += dt;
      let scrub: number | undefined;
      if (!reduced.matches && desktop.matches) {
        const box = section.getBoundingClientRect();
        const target = Math.min(
          1,
          Math.max(0, (innerHeight * 0.61 - box.top) / (box.height - innerHeight * 0.17)),
        );
        position =
          position < 0 ? target : position + (target - position) * (1 - Math.exp(-dt * 13));
        scrub = 2 * (1 - position * position * (3 - 2 * position));
      }
      const { angle, phase } = controls.update(dt, 0, reduced.matches, scrub);
      const { width, height, top } = canvas.getBoundingClientRect();
      if (!width || !height) return;
      const drift = reduced.matches
        ? 0
        : Math.max(-1, Math.min(1, (top + height / 2 - innerHeight / 2) / innerHeight));
      renderer.draw(
        width,
        height,
        Math.min(devicePixelRatio, 1.8),
        false,
        t,
        0,
        drift * 0.35,
        0,
        0,
        phase,
        angle + drift * 0.8 + (scrub === undefined ? 0 : (position - 0.5) * 2.5),
        true,
      );
      if (!reduced.matches) schedule();
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !loading) {
          loading = true;
          import('../voyage/hologram')
            .then(({ createHologram }) => {
              if (!alive) return;
              renderer = createHologram(canvas);
              if (renderer) schedule();
            })
            .catch(() => {
              /* The coastal image remains visible without WebGL. */
            });
        }
        schedule();
      },
      { rootMargin: '120px' },
    );
    observer.observe(el);
    const size = new ResizeObserver(schedule);
    size.observe(canvas);
    document.addEventListener('visibilitychange', schedule);
    reduced.addEventListener('change', schedule);
    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
      size.disconnect();
      document.removeEventListener('visibilitychange', schedule);
      reduced.removeEventListener('change', schedule);
      controls.release();
      renderer?.release();
    };
  }, []);
  return (
    <div ref={ref} className={s.honu}>
      <div data-honu-view="">
        <canvas aria-hidden="true" />
        <button
          data-orbit=""
          className={s.orbit}
          aria-label="ホヌを回す。ドラッグまたは矢印キーで回転"
        >
          <Rotate3D size={16} />
          ドラッグで回転
        </button>
        <div className={s.modes}>
          {['設計図', '分解', '完成'].map((label, i) => (
            <button key={label} data-phase={2 - i} aria-pressed={i === 0}>
              {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
