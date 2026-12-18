import { honuControls } from './honuControls';
import { createHologram } from './hologram';

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v));
const { sin, cos, PI } = Math;

// The camera crosses a rippling waterline on the ascent to the coast.
function surface(ctx: CanvasRenderingContext2D, w: number, h: number, y: number, time: number) {
  if (y < -80 || y > h + 80) return;
  ctx.globalCompositeOperation = 'lighter';
  const light = ctx.createLinearGradient(0, y - 42, 0, y + 80);
  light.addColorStop(0, '#7affff00');
  light.addColorStop(0.35, '#8cd6ef63');
  light.addColorStop(1, '#2288cc00');
  ctx.fillStyle = light;
  ctx.fillRect(0, y - 42, w, 122);
  for (let k = 0; k < 14; k++) {
    ctx.lineWidth = 0.7 + (k % 3) * 0.4;
    ctx.strokeStyle = k % 2 ? '#a7edff47' : '#94efff33';
    ctx.beginPath();
    for (let u = 0; u < w + 6; u += 5) {
      const v =
        sin((13 * u) / w + time * 2 + k * 0.12) * 9 +
        sin(0.024 * u - time * 3) * 5 +
        cos(0.068 * u + time * 4 + k * 0.64) * 2.7;
      ctx.lineTo(u, y + v + k - 7);
    }
    ctx.stroke();
  }
}

// The school travels in an arc, with larger, faster fish nearer the viewer.
function swimmers(ctx: CanvasRenderingContext2D, t: number, w: number, h: number, birds: boolean) {
  ctx.fillStyle = birds ? '#021b24' : '#002644';
  for (let i = 1; i <= (birds ? 10 : 31); i++) {
    const distance = 0.52 + 0.48 * sin(i * 13.1);
    const speed = birds ? 0.031 : 0.026;
    const u = ((t * speed + 0.52 + 0.09 * sin(i * 4) + i * 0.006) % 1.45) - 0.15;
    const x = w * (birds ? u : 1 - u);
    const y =
      h *
      (birds
        ? 0.26 - 0.08 * u + sin(i * 8) * 0.044
        : (w < h ? 0.55 : 0.79) - 0.065 * sin(u * 5.3) + 0.037 * cos(i * 34) - distance * 0.028);
    const size = (birds ? 4 + 7 * distance : 3 + 6 * distance) * Math.min(1.4, w / 1120 + 0.24);
    const phase = sin(i * 91 + t * 6);
    ctx.save();
    ctx.translate(x, y + sin(i + t * 1.1) * size * 0.4);
    ctx.scale(size, size);
    ctx.globalAlpha *= 0.35 + 0.4 * distance;
    if (birds && w > h) ctx.globalAlpha *= 1 - smooth((u - 0.38) / 0.13);
    ctx.beginPath();
    if (birds) {
      ctx.moveTo(-1, -phase * 0.4);
      ctx.quadraticCurveTo(-0.42, -0.28, 0, 0.055);
      ctx.quadraticCurveTo(0.42, -0.28, 1, -phase * 0.4);
      ctx.quadraticCurveTo(0.5, -0.22, 0, 0.21);
      ctx.quadraticCurveTo(-0.5, -0.22, -1, -phase * 0.4);
    } else {
      ctx.rotate(0.25 * cos(u * 5.3) + (i % 3) * 0.04);
      ctx.moveTo(-1, 0);
      ctx.quadraticCurveTo(-0.32, -0.53, 0.53, -0.025);
      ctx.lineTo(0.92 + 0.1 * phase, -0.25);
      ctx.lineTo(0.78 + 0.12 * phase, 0);
      ctx.lineTo(0.92 + 0.1 * phase, 0.21);
      ctx.lineTo(0.53, 0.05);
      ctx.quadraticCurveTo(-0.2, 0.56, -1, 0);
    }
    ctx.fill();
    ctx.restore();
  }
}

// Anchor reflections to the sunlit coast, including the short portrait plate.
function reflections(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  p: number,
  mobile: boolean,
) {
  const distance = Math.abs(4 - p);
  if (distance >= 0.5) return;
  const plateHeight = mobile ? h * 0.68 : h;
  const cover = Math.max(w / 1672, plateHeight / 941);
  const zoom = 1 + distance * 0.125;
  ctx.save();
  ctx.translate((w * (1 - zoom)) / 2, (plateHeight * (1 - zoom)) / 2);
  ctx.scale(zoom, zoom);
  ctx.translate((w - 1672 * cover) * (mobile ? 0.66 : 0.62), 0);
  ctx.scale(cover, cover);
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = '#f2ffff';
  const opacity = (1 - smooth(distance * 2)) * (mobile ? 0.16 : 0.42);
  for (let i = 1; i <= 190; i++) {
    const depth = i / 190;
    const x = 724 + (565 + depth * 52) * sin(571 * i) * cos(i * 73);
    const y = 523 + depth * (mobile ? 108 : 189) + sin(i + t * 2.5) * depth * 3;
    ctx.globalAlpha = opacity * (1 - depth) * (0.5 + 0.5 * sin(i * 6.5 + t * 3)) ** 4;
    ctx.fillRect(x, y, 3 + depth * 21, 0.75 + depth);
  }
  ctx.restore();
}

function particles(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  progress: number,
  mobile: boolean,
) {
  const ocean = 1 - smooth(progress * 1.8);
  ctx.globalCompositeOperation = 'source-over';
  if (ocean > 0) {
    ctx.globalAlpha = ocean;
    swimmers(ctx, t, w, h, false);
  }
  if (Math.abs(progress - 1) < 0.65) {
    ctx.globalAlpha = 1 - smooth(Math.abs(progress - 1) * 1.6);
    swimmers(ctx, t, w, h, true);
  }

  ctx.globalCompositeOperation = 'lighter';
  const atCoast = progress > 2.8;
  const interior = 1 - smooth(Math.abs(progress - 3) * 2);
  const amount = Math.min(440, Math.floor((w * h) / 2700));
  for (let i = 1; i < amount; i++) {
    const z = 0.5 + 0.5 * sin(i * 482.769);
    const u = (i * 0.754877 + t * 0.002 * z + 0.01 * sin(t * 0.55 + i)) % 1;
    const v = (i * 0.56984 + 100 - t * (0.004 + z * 0.012) - progress * z * 0.3) % 1;
    const radius = 0.42 + z ** 5 * 1.5;
    const shimmer = 0.5 + 0.5 * cos(i * 4 + t * (1 + z));
    const brightness = progress < 0.8 ? 0.5 : progress < 1.5 ? 0.18 : 0.52;
    ctx.globalAlpha =
      (0.15 + shimmer * 0.76) * brightness * (1 - interior) * (atCoast && v > 0.47 ? 0 : 1);
    ctx.fillStyle = i % 6 === 0 ? '#ffa954' : '#b1edff';
    ctx.beginPath();
    ctx.arc(u * w, v * h * (atCoast ? 0.76 : 1), radius, 0, PI * 2);
    ctx.fill();
  }
  if (ocean > 0) {
    // Small sunlit air bubbles drift past the camera on separate depth planes.
    for (let i = 1; i <= (mobile ? 11 : 26); i++) {
      const depth = 0.5 + 0.5 * sin(23.24 * i);
      const v = (i * 0.585 + 200 - t * (0.036 + 0.022 * depth) - progress * 0.6) % 1;
      if (v < (mobile ? 0.34 : 0.45)) continue;
      const x = w * (0.36 + 0.46 * ((i * 23.76) % 1) + 0.032 * sin(9 * v + i));
      const y = v * h;
      const r = 0.8 + depth ** 3 * (mobile ? 3 : 5);
      ctx.globalAlpha = 0.34 * ocean * sin(v * PI);
      ctx.strokeStyle = '#acf1ff';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 2 * PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, r * 0.74, PI, PI * 1.57);
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }
  // Light pulses continue from the carapace out into the current.
  if (ocean > 0 || Math.abs(progress - 2) < 0.7) {
    const digital = !ocean;
    const originX = digital ? 0.71 : 0.8;
    const originY = digital ? (mobile ? 0.31 : 0.5) : mobile ? 0.39 : 0.6;
    for (let k = 0; k < 8; k++) {
      const y = (u: number) =>
        h *
        (originY +
          (digital ? 0.24 : 0.12) * sin(k * 0.62 + t * 0.32 + u * 3) * u +
          0.056 * k * u -
          0.15 * u);
      const x = (u: number) => w * (originX + u * (digital ? 0.38 : 0.24));
      ctx.strokeStyle = k % 3 ? '#7ad9ff' : '#ffbc68';
      ctx.globalAlpha =
        (digital ? 0.115 : 0.12 * ocean) *
        (1 - smooth(Math.abs(progress - 2) * 1.5) * Number(digital));
      ctx.beginPath();
      for (let n = 0; n <= 48; n++) ctx.lineTo(x(n / 48), y(n / 48));
      ctx.lineWidth = 0.75;
      ctx.stroke();
      ctx.fillStyle = ctx.strokeStyle;
      for (let j = 0; j < 24; j++) {
        const u = (j * 0.425 + k * 0.29 + t * (0.085 + 0.03 * sin(k))) % 1;
        const size = 1 + sin(t * 1.6 + j * k);
        ctx.globalAlpha =
          (digital ? 0.5 * (1 - smooth(Math.abs(progress - 2) * 1.65)) : 0.62 * ocean) * u;
        ctx.beginPath();
        ctx.arc(x(u), y(u) + sin(j * 637 + k) * u * h * 0.025, size, 0, 2 * PI);
        ctx.fill();
      }
    }
  }
  ctx.globalAlpha = 1;
}

export function mountSea(root: HTMLElement, onChapter: (i: number) => void) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const layers = Array.from(root.querySelectorAll<HTMLElement>('[data-scene]'));
  const sections = Array.from(root.querySelectorAll('section'));
  const diver = root.querySelector<HTMLElement>('[data-diver]')!;
  const reef = root.querySelector<HTMLElement>('[data-reef]')!;
  const canvas = root.querySelector<HTMLCanvasElement>('[data-water]')!;
  const deep = root.querySelector<HTMLCanvasElement>('[data-hologram]')!;
  const ctx = canvas.getContext('2d');
  let hologram: ReturnType<typeof createHologram>;
  let triedGL = false;
  let w = 0,
    h = 0,
    dpr = 1,
    phone = false;
  let current = -1,
    progress = 0,
    previous = 0,
    elapsed = 0;
  let target = 0,
    follow = 0,
    page = 0;
  let x = 0,
    y = 0,
    targetX = 0,
    targetY = 0;
  let frame = 0,
    dirty = true;
  let offsets: number[] = [];
  let deepSpace = 0;
  const copies = sections.map((section) => section.firstElementChild as HTMLElement);
  const footer = root.querySelector('footer')!;
  const coast = layers[1];
  const plates = layers.map((layer) => layer.querySelector('img'));
  const fronds = coast.querySelectorAll('img')[1];

  function schedule() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(render);
  }
  const model = honuControls(root, schedule);
  function scroll() {
    dirty = true;
    schedule();
  }
  function resize() {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    dpr = Math.min(window.devicePixelRatio, 1.75, Math.sqrt(3600000 / (w * h)));
    phone = (w <= 760 || w / h <= 0.8) && !(w > h && h <= 620);
    const ratio = Math.min(dpr, 1.25);
    const width = Math.round(w * ratio),
      height = Math.round(h * ratio);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      ctx?.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    offsets = sections.map((section) => section.offsetTop);
    deepSpace = copies[2].offsetTop;
    model.resize(deepSpace, phone);
    const fallback = layers[2].querySelector('img')!;
    fallback.style.top = phone ? (deepSpace + 66) / 2 + 'px' : '';
    fallback.style.width = phone ? Math.min(w * 0.62, Math.max(90, deepSpace - 85)) + 'px' : '';
    scroll();
  }
  function measure() {
    page = window.scrollY;
    let i = 0;
    while (i < offsets.length - 1 && page >= offsets[i + 1]) i++;
    // Keep the native scroll position, including extra space for long sections.
    const fraction = i < offsets.length - 1 ? clamp(1 - (offsets[i + 1] - page) / h) : 0;
    const raw = i + fraction;
    // A soft detent leaves a readable frame on either side of the midpoint.
    // Only the camera follows this curve. Never move the user's scrollbar.
    target = reduced.matches ? raw : raw * 0.72 + Math.round(raw) * 0.28;
    if (current < 0 || reduced.matches) progress = follow = target;
    dirty = false;
  }

  function compose() {
    const index = Math.round(progress);
    if (index !== current) {
      onChapter(index);
      current = index;
    }
    layers.forEach((layer, i) => {
      const distance = progress - i;
      const delta = Math.abs(distance);
      const copy = copies[i];
      const fade = 1 - smooth((delta - 0.34) / 0.16);
      // Cancel the document motion while the camera eases between scenes.
      const travel = Math.min(h, Math.max(0, (offsets[i + 1] ?? offsets[i] + h) - offsets[i] - h));
      const relative = page - offsets[i];
      const offset =
        Math.max(-h, Math.min(h, relative - Math.min(travel, Math.max(0, relative)))) -
        Math.max(-0.8, Math.min(0.8, distance)) * h * 0.12;
      copy.style.transform =
        reduced.matches || delta > 1.2 ? '' : 'translate3d(0,' + offset + 'px,0)';
      copy.style.opacity = reduced.matches ? '' : String(fade);
      copy.style.pointerEvents = !reduced.matches && fade < 0.25 ? 'none' : '';
      if (i === 4) footer.style.opacity = copy.style.opacity;
      const visible = Math.abs(distance) < 1;
      layer.style.visibility = visible ? 'visible' : 'hidden';
      if (visible) {
        const alpha = i === 1 ? smooth((distance + 0.66) / 0.19) : smooth((distance + 0.67) / 0.34);
        layer.style.opacity = String(reduced.matches ? Number(i === index) : alpha);
        const image = plates[i];
        if (image && i !== 2) {
          image.style.transform = reduced.matches
            ? ''
            : 'scale(' + (1 + Math.abs(distance) * (i === 0 ? 0.21 : 0.125)) + ')';
        }
      }
    });
    const edge = waterline();
    fronds.style.transform = reduced.matches
      ? ''
      : 'translate3d(0,' + -Math.abs(progress - 1) * 62 + '%,0)';
    fronds.style.opacity = String(1 - smooth(Math.abs(progress - 1) * 1.9));
    coast.style.maskImage =
      progress > 0 && progress < 1 && !reduced.matches
        ? 'linear-gradient(black ' + (edge - 22) + 'px,transparent ' + (edge + 18) + 'px)'
        : '';
    const opacity = reduced.matches ? Number(index === 0) : 1 - smooth((progress - 0.29) / 0.2);
    diver.style.opacity = reef.style.opacity = String(opacity);
    reef.style.transform = reduced.matches
      ? ''
      : 'translate(-8%,' + progress * 62 + '%) scale(' + (1.06 + progress * 0.52) + ')';
  }

  function waterline() {
    return ((phone ? 0.29 : 0.38) + smooth((progress - 0.34) / 0.38)) * h;
  }

  function warmUp() {
    if (triedGL || document.hidden) return;
    triedGL = true;
    hologram = createHologram(deep);
    hologram?.draw(w, h, dpr, phone, elapsed, x, y, 0, deepSpace);
    schedule();
  }

  function render(now: number) {
    frame = 0;
    if (document.hidden) return;
    const dt = Math.min(0.064, Math.max(0, (now - previous) / 1000));
    previous = now;
    elapsed += dt;
    const changed = dirty;
    if (dirty) measure();
    // Two time-based filters produce the same timing on 60 and 120 Hz displays.
    const rate = 1 - Math.exp(-dt * 15);
    const moving = Math.abs(target - progress) > 0.00015 || Math.abs(target - follow) > 0.00015;
    if (moving) {
      follow += (target - follow) * rate;
      progress += (follow - progress) * rate;
    } else progress = follow = target;
    if (changed || moving) compose();
    const t = reduced.matches ? 0 : elapsed;
    const parallax = 1 - Math.exp(-dt * 5);
    x += (targetX - x) * parallax;
    y += (targetY - y) * parallax;
    if (progress < 0.6) {
      diver.style.transform = reduced.matches
        ? ''
        : 'translate3d(' +
          (-50 + x * 3 - progress * 13) +
          '%,' +
          (-50 + y * 3 - progress * 63) +
          '%,0) rotate(' +
          (x * 2 + progress * 19) +
          'deg) scale(' +
          (1 + progress * 0.57) +
          ')';
    }
    if (ctx && (progress < 5 || changed || moving)) {
      ctx.clearRect(0, 0, w, h);
      particles(ctx, w, h, t, reduced.matches ? current : progress, phone);
      reflections(ctx, w, h, t, reduced.matches ? current : progress, phone);
      if (!reduced.matches && progress > 0.34 && progress < 0.71) {
        ctx.globalAlpha = smooth((progress - 0.34) / 0.1);
        surface(ctx, w, h, waterline(), t);
        ctx.globalAlpha = 1;
      }
    }
    if (Math.abs(progress - 2) < 0.76) {
      if (!triedGL) warmUp();
      const { phase, angle } = model.update(dt, progress - 2, reduced.matches);
      hologram?.draw(
        w,
        h,
        dpr,
        phone,
        t,
        x,
        y,
        reduced.matches ? 0 : progress - 2,
        deepSpace,
        phase,
        angle,
      );
    }
    if (!reduced.matches && (progress < 5 || moving)) schedule();
  }

  function pointer(e: PointerEvent) {
    if (reduced.matches || e.pointerType !== 'mouse') return;
    targetX = e.clientX / w - 0.5;
    targetY = e.clientY / h - 0.5;
  }
  function loseContext(e: Event) {
    e.preventDefault();
    delete deep.dataset.ready;
    hologram = undefined;
  }
  function restore() {
    triedGL = false;
    scroll();
  }
  function focus(e: FocusEvent) {
    const section = (e.target as HTMLElement).closest('section');
    if (section && section !== sections[current] && section.matches(':focus-within')) {
      progress = follow = sections.indexOf(section);
      section.scrollIntoView({ behavior: 'instant' });
      scroll();
    }
  }
  const observer = new ResizeObserver(resize);
  sections.forEach((section) => observer.observe(section));
  resize();
  const idle = window.requestIdleCallback?.(warmUp, { timeout: 1800 });
  const timer = idle == null ? window.setTimeout(warmUp, 750) : undefined;
  window.addEventListener('scroll', scroll, { passive: true });
  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', pointer);
  root.addEventListener('focusin', focus);
  document.addEventListener('visibilitychange', scroll);
  reduced.addEventListener('change', scroll);
  deep.addEventListener('webglcontextlost', loseContext);
  deep.addEventListener('webglcontextrestored', restore);
  return () => {
    observer.disconnect();
    cancelAnimationFrame(frame);
    window.removeEventListener('scroll', scroll);
    if (idle != null) window.cancelIdleCallback(idle);
    clearTimeout(timer);
    window.removeEventListener('resize', resize);
    window.removeEventListener('pointermove', pointer);
    root.removeEventListener('focusin', focus);
    document.removeEventListener('visibilitychange', scroll);
    reduced.removeEventListener('change', scroll);
    deep.removeEventListener('webglcontextlost', loseContext);
    deep.removeEventListener('webglcontextrestored', restore);
    model.release();
    hologram?.release();
  };
}
