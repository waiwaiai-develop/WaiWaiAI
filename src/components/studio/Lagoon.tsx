import { useEffect, useRef } from 'react';
import s from './studio.module.css';

const { sin, cos, PI } = Math;
function surface(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('2d');
  if (!context) return;
  const ctx = context;
  const hero = canvas.parentElement!;
  const shell = hero.querySelector<HTMLElement>('[data-shell]')!;
  const controller = new AbortController();
  const options = { passive: true, signal: controller.signal };
  let visible = false,
    frame = 0,
    last = 0,
    t = 0;
  let w = 0,
    h = 0,
    mobile = false,
    horizon = 0,
    birdLine = 0,
    spread = 0;
  let dx = 0,
    dy = 0,
    offsetX = 0,
    offsetY = 0;
  const rings: { x: number; y: number; time: number }[] = [];
  function size() {
    w = hero.clientWidth;
    h = hero.clientHeight;
    if (!w || !h) return;
    mobile = w <= 720;
    const scale = Math.min(devicePixelRatio, 1.75, Math.sqrt(1650000 / (w * h)));
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    horizon = h * (mobile ? 0.506 : 0.5);
    spread = mobile ? Math.min(h * 0.126, 101) : h * 0.4;
    birdLine = mobile ? shell.offsetTop + shell.offsetHeight * 0.09 : Math.max(119, h * 0.216);
  }
  function bird(x: number, y: number, r: number, beat: number, lean: number) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(lean);
    ctx.scale(r, r);
    // The wrist leads the tip during each downstroke and locks for a glide.
    const lift = 0.4 + 0.47 * sin(beat);
    const tip = 0.34 + 0.55 * sin(beat - 0.88);
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side, 1);
      ctx.beginPath();
      ctx.moveTo(0, 0.06);
      ctx.quadraticCurveTo(0.35, -lift * 0.78, 0.55, -lift * 0.71);
      ctx.quadraticCurveTo(0.81, -lift * 0.64, 1.1, -tip);
      ctx.quadraticCurveTo(0.77, -lift * 0.84, 0.52, -lift * 0.87);
      ctx.quadraticCurveTo(0.29, -lift * 0.89, 0, -0.12);
      ctx.fill();
      ctx.restore();
    }
    ctx.beginPath();
    ctx.ellipse(0, 0, 0.23, 0.088, 0.12, 0, 2 * PI);
    ctx.fill();
    ctx.restore();
  }
  const cover = hero.parentElement!;
  function wake() {
    if (!frame && !document.hidden && visible && cover.style.visibility !== 'hidden')
      frame = requestAnimationFrame(paint);
  }
  function paint(time: number) {
    frame = 0;
    if (!visible || document.hidden) return;
    wake();
    if (time - last < 31) return;
    t += Math.min(0.075, (time - last) * 0.001);
    last = time;
    offsetX += (dx - offsetX) * 0.09;
    offsetY += (dy - offsetY) * 0.09;
    const glide = sin(t * 1.06);
    shell.style.translate =
      sin(t * 0.61) * (mobile ? 5 : 11) +
      offsetX * 13 +
      'px ' +
      (glide * (mobile ? 8 : 13) + offsetY * 10) +
      'px';
    shell.style.rotate = 1.55 * cos(t * 1.06) + offsetX * 2.8 + 'deg';
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#143e54';
    for (let i = 0; i < 6; i++) {
      const phase = (0.23 + t * (mobile ? 0.068 : 0.049) + i * 0.043) % 1.37;
      const x = w * (1.2 - phase);
      if (x < 0 || x > w) continue;
      const y = birdLine + (mobile ? 11 : 19) * sin(phase * 5 + i * 7.1) + i * (mobile ? 2.2 : 4.5);
      const r = (mobile ? 6.4 : Math.min(13, w / 128)) * (0.92 + 0.27 * cos(i * 2.58));
      ctx.globalAlpha =
        0.88 * Math.min(1, phase * 8, Math.max(0, (x / w - (mobile ? 0 : 0.39)) * 10));
      bird(x, y, r, t * 4.9 + i * 3.2, 0.21 * cos(i + phase * 7));
    }
    // Sun glitter gathers on travelling wave crests in bands across the lagoon.
    ctx.fillStyle = '#fff';
    const count = mobile ? 175 : 460;
    for (let i = 0; i < count; i++) {
      const z = ((i * 0.618034) % 1) ** 1.5;
      const x = ((i * 0.35751) % 1) * w + sin(1.17 * t + i) * 10;
      const y = horizon + spread * z + cos(1.8 * t + i) * z * 5;
      if (!mobile && x < w * 0.36) continue;
      const light = (0.5 + 0.5 * cos(t * (2.35 + z) + i * 0.8 + sin(t + z * 36))) ** 5;
      if (light < 0.04) continue;
      ctx.globalAlpha = light * (1 - z * 0.52) * 0.92;
      const r = (mobile ? 1.5 : 2.4) + z * (mobile ? 6 : 11);
      ctx.beginPath();
      ctx.ellipse(x, y, r, 0.8 + z * 0.87, 0.055 * sin(i + t), 0, 2 * PI);
      ctx.fill();
      if (light > 0.8 && i % 7 === 0) {
        ctx.beginPath();
        ctx.ellipse(x, y, 1, 4 + z * 5, 0, 0, 2 * PI);
        ctx.fill();
      }
    }
    for (let i = rings.length - 1; i >= 0; i--) {
      const ripple = rings[i],
        age = t - ripple.time;
      if (age > 1.55) {
        rings.splice(i, 1);
        continue;
      }
      for (const radius of [age, age - 0.23, age - 0.48]) {
        if (radius <= 0) continue;
        ctx.beginPath();
        ctx.ellipse(ripple.x, ripple.y, radius * 96, radius * 34, 0, 0, 2 * PI);
        ctx.strokeStyle = '#efffff';
        ctx.globalAlpha = (1 - age / 1.55) * 0.95;
        ctx.lineWidth = 3 - radius;
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }
  function move(e: PointerEvent) {
    dx = e.clientX / w - 0.5;
    dy = e.clientY / h - 0.5;
  }
  hero.addEventListener('pointermove', move, options);
  hero.addEventListener(
    'pointerleave',
    () => {
      dx = dy = 0;
    },
    options,
  );
  hero.addEventListener(
    'pointerdown',
    (e) => {
      if ((e.target as Element).closest('a,button')) return;
      const bounds = canvas.getBoundingClientRect();
      rings.push({ time: t, x: e.clientX - bounds.left, y: e.clientY - bounds.top });
      if (rings.length > 5) rings.shift();
    },
    options,
  );
  const visibility = new MutationObserver(wake);
  visibility.observe(cover, { attributes: true, attributeFilter: ['style'] });
  const viewport = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    wake();
  });
  viewport.observe(hero);
  const observer = new ResizeObserver(size);
  observer.observe(hero);
  observer.observe(shell);
  document.addEventListener('visibilitychange', wake, options);
  size();
  return () => {
    controller.abort();
    visibility.disconnect();
    viewport.disconnect();
    observer.disconnect();
    cancelAnimationFrame(frame);
    ctx.clearRect(0, 0, w, h);
    shell.style.translate = '';
    shell.style.rotate = '';
  };
}

export default function Lagoon() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const query = matchMedia('(prefers-reduced-motion: no-preference)');
    let stop: ReturnType<typeof surface>;
    const sync = () => {
      stop?.();
      stop = query.matches ? surface(ref.current!) : undefined;
    };
    sync();
    query.addEventListener('change', sync);
    return () => {
      query.removeEventListener('change', sync);
      stop?.();
    };
  }, []);
  return <canvas className={s.lagoon} ref={ref} aria-hidden="true" />;
}
