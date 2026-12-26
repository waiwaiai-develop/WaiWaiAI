// A small, independently lit volume in front of the photograph. The surface
// focuses the sun into moving fans of light, with suspended particles at depth.
export function lightWater(canvas: HTMLCanvasElement, film: HTMLDialogElement) {
  const ctx = canvas.getContext('2d');
  const scene = canvas.closest<HTMLElement>('[data-still]')!;
  if (!ctx) return () => {};
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const dust = Array.from({ length: 94 }, () => ({
    x: Math.random(),
    y: Math.random(),
    depth: 0.5 + Math.random() * 3,
  }));
  let visible = false,
    frame = 0,
    previous = 0,
    t = 0;
  const paint = (ms: number) => {
    frame = requestAnimationFrame(paint);
    if (ms - previous < 32) return;
    t += Math.min(0.06, (ms - previous) / 1000);
    previous = ms;
    const { width: w, height: h } = canvas;
    const tall = w <= h;
    const y = tall ? 0.093 * h : 0;
    const x = (tall ? 0.83 : 0.89) * w;
    const extent = tall ? 0.65 * h : h;
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(x, y);
    const shaft = ctx.createLinearGradient(0, 0, 0, extent);
    shaft.addColorStop(0, '#fffbe6');
    shaft.addColorStop(0.34, '#9eeffa99');
    shaft.addColorStop(1, '#43d5fa00');
    ctx.fillStyle = shaft;
    for (let i = 0; i < 62; i++) {
      const phase = i * 37.29;
      const slope = (i / 62 - 0.72) * 1.44 + 0.042 * Math.sin(t * 0.58 + phase);
      const span = (0.015 + (i % 7) * 0.007) * extent;
      const center = (i / 62 - 0.59) * 0.22 * w + 0.016 * w * Math.sin(phase + t * 0.82);
      ctx.globalAlpha =
        0.008 + 0.048 * Math.pow(0.5 + 0.5 * Math.cos(phase * 4 + t * (0.86 + (i % 3) * 0.21)), 2);
      ctx.beginPath();
      ctx.moveTo(center - 3, 0);
      ctx.lineTo(center + 3, 0);
      ctx.lineTo(center + slope * extent + span, extent);
      ctx.lineTo(center + slope * extent - span, extent);
      ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = '#e0ffff';
    for (const dot of dust) {
      const radius = Math.min(1.65, 0.96 / dot.depth);
      const u = (dot.x + (t * 0.0028) / dot.depth + 0.012 * Math.sin(dot.y * 100 + t * 0.41)) % 1;
      const v = (dot.y + (t * 0.011) / dot.depth) % 1;
      ctx.globalAlpha =
        (0.07 + 0.47 * Math.sin(dot.x * 34 + t * 0.92) ** 4) * Math.sin(v * Math.PI);
      ctx.beginPath();
      ctx.arc(u * w, v * h, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  };
  const resize = () => {
    const ratio = Math.min(1, 1152 / canvas.clientWidth);
    canvas.width = Math.round(canvas.clientWidth * ratio);
    canvas.height = Math.round(canvas.clientHeight * ratio);
  };
  const scroll = () => {
    const progress = Math.max(
      0,
      Math.min(1, -scene.getBoundingClientRect().top / scene.offsetHeight),
    );
    scene.style.setProperty('--travel', String(progress));
  };
  const sync = () => {
    const moving =
      visible &&
      !reduce.matches &&
      !document.hidden &&
      !film.open &&
      scene.dataset.still !== 'true';
    if (!moving) {
      cancelAnimationFrame(frame);
      frame = 0;
      window.removeEventListener('scroll', scroll);
      if (reduce.matches) ctx.clearRect(0, 0, canvas.width, canvas.height);
    } else if (!frame) {
      scroll();
      window.addEventListener('scroll', scroll, { passive: true });
      frame = requestAnimationFrame(paint);
    }
  };
  const watch = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  const ro = new ResizeObserver(resize);
  const changes = new MutationObserver(sync);
  watch.observe(scene);
  ro.observe(canvas);
  changes.observe(film, { attributes: true, attributeFilter: ['open'] });
  changes.observe(scene, { attributes: true, attributeFilter: ['data-still'] });
  reduce.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  return () => {
    cancelAnimationFrame(frame);
    watch.disconnect();
    ro.disconnect();
    changes.disconnect();
    window.removeEventListener('scroll', scroll);
    reduce.removeEventListener('change', sync);
    document.removeEventListener('visibilitychange', sync);
  };
}
