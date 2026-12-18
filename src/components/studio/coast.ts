// Map the glints to the water in the daylight plate, below its horizon.
export function coast(layer: HTMLElement) {
  const shore = layer.querySelector<HTMLElement>('[data-shore]')!;
  const palms = layer.querySelector<HTMLElement>('[data-fronds]')!;
  const canvas = shore.querySelector('canvas')!;
  const ctx = canvas.getContext('2d');
  let frame = 0,
    visible = false,
    dirty = true,
    last = 0;
  let w = 0,
    h = 0,
    cover = 1,
    anchorX = 0,
    anchorY = 0;

  function resize() {
    w = shore.clientWidth;
    h = shore.clientHeight;
    const scale = Math.min(1, Math.sqrt(1400000 / (w * h)));
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    ctx?.setTransform(scale, 0, 0, scale, 0, 0);
    cover = Math.max(w / 1672, h / 941);
    anchorX = (w - 1672 * cover) * 0.5 + 618 * cover;
    anchorY = (h - 941 * cover) * 0.55 + 520 * cover;
    update();
  }
  function wake() {
    if (!frame && visible && !document.hidden) frame = requestAnimationFrame(draw);
  }
  function update() {
    dirty = true;
    wake();
  }
  function draw(time: number) {
    frame = 0;
    if (!visible || document.hidden) return;
    if (dirty) {
      const rect = layer.getBoundingClientRect();
      const progress = Math.min(
        1,
        Math.max(0, (innerHeight - rect.top) / (innerHeight + rect.height)),
      );
      const amount = Math.max(0, 1 - progress * 2.45);
      shore.style.transform =
        'translate3d(0,' + (progress - 0.5) * 16 + '%,0) scale(' + (1.018 + 0.19 * amount) + ')';
      palms.style.transform =
        'translate3d(' +
        -18 * progress +
        '%,' +
        22 * progress +
        '%,0) rotate(' +
        (-4 + 5 * progress) +
        'deg)';
      layer.style.clipPath = 'inset(0 ' + amount * 10 + '% round ' + amount * 40 + 'px)';
      dirty = false;
    }
    if (!ctx) return;
    if (time - last > 33) {
      last = time;
      const t = time * 0.001;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#f4ffff';
      for (let i = 0; i < 200; i++) {
        const depth = i / 200;
        const x = anchorX + (625 + depth * 98) * Math.cos(i * 72) * Math.sin(i * 569) * cover;
        const y = anchorY + (depth * 227 + Math.cos(t * 1.8 + i) * depth * 5) * cover;
        ctx.globalAlpha = (1 - depth) * 0.86 * (0.5 + 0.5 * Math.sin(t * 2.4 + i * 15)) ** 4;
        ctx.fillRect(x, y, (2 + 9 * depth) * cover, (0.7 + 1.2 * depth) * cover);
      }
      ctx.fillStyle = '#173f55';
      for (let i = 1; i <= 7; i++) {
        const phase = (t * 0.018 + i * 0.014) % 1.3;
        const x = w * (1.08 - phase),
          y = anchorY - cover * (128 + Math.sin(i * 6.9) * 19 + phase * 35 + i * 5);
        const size = cover * (6 + 3.4 * Math.cos(i * 53));
        const beat = Math.sin(t * 4 + i * 9) * size * 0.4;
        ctx.globalAlpha = 0.74;
        ctx.beginPath();
        ctx.moveTo(x - size, y - beat);
        ctx.quadraticCurveTo(x - size * 0.55, y - size * 0.17, x, y);
        ctx.quadraticCurveTo(x + size * 0.55, y - size * 0.17, x + size, y - beat);
        ctx.quadraticCurveTo(x + size * 0.55, y, x, y + size * 0.17);
        ctx.quadraticCurveTo(x - size * 0.55, y, x - size, y - beat);
        ctx.fill();
      }
    }
    wake();
  }
  const size = new ResizeObserver(resize);
  const observer = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    update();
  });
  observer.observe(layer);
  size.observe(shore);
  window.addEventListener('scroll', update, { passive: true });
  document.addEventListener('visibilitychange', update);
  return () => {
    cancelAnimationFrame(frame);
    size.disconnect();
    observer.disconnect();
    window.removeEventListener('scroll', update);
    document.removeEventListener('visibilitychange', update);
    for (const el of [shore, palms, layer]) el.removeAttribute('style');
  };
}
