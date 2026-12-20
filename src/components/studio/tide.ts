import type { Proposal } from '@/data/proposals';
import { coast } from './coast';
import { current } from './current';
import { typeset } from './estimatePaper';

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const smooth = (a: number, b: number, value: number) => {
  const v = clamp((value - a) / (b - a));
  return v * v * (3 - 2 * v);
};
const node = <T extends HTMLElement = HTMLElement>(root: Element, key: string) =>
  root.querySelector<T>('[data-' + key + ']')!;

export function followTide(root: HTMLElement, plan: Proposal['id']) {
  const query = matchMedia(
    'screen and (min-height:560px) and (prefers-reduced-motion:no-preference)',
  );
  const narrow = matchMedia('(max-width:1020px)');
  let stop: (() => void) | undefined;
  function sync() {
    stop?.();
    stop = query.matches ? mount(root, plan, narrow.matches) : undefined;
  }
  sync();
  query.addEventListener('change', sync);
  narrow.addEventListener('change', sync);
  return () => {
    query.removeEventListener('change', sync);
    narrow.removeEventListener('change', sync);
    stop?.();
  };
}

function mount(root: HTMLElement, plan: Proposal['id'], narrow: boolean) {
  const controller = new AbortController();
  const options = { signal: controller.signal, passive: true };
  const site = root.parentElement!;
  const stopShore = narrow ? undefined : coast(node(site, 'coast'));
  const header = node(site, 'studio-nav'),
    pin = node(root, 'pin'),
    cover = node(root, 'cover');
  const copies = Array.from(cover.querySelectorAll<HTMLElement>('[data-copy]'));
  const shell = node(root, 'shell'),
    lens = node(root, 'lens'),
    ocean = node(root, 'ocean');
  const sky = node(root, 'horizon'),
    rays = node(root, 'beams'),
    reef = node(root, 'coral');
  const note = node(root, 'note'),
    detail = node(root, 'detail'),
    meter = node(root, 'meter');
  const sheet = node(root, 'paper'),
    ink = node<HTMLCanvasElement>(root, 'ink');
  const diver = node(root, 'diver'),
    canvas = node<HTMLCanvasElement>(diver, 'mesh');
  const currentLayer = node<HTMLCanvasElement>(root, 'current');
  const water = current(currentLayer);
  const paper = typeset(ink, plan);
  let model: ReturnType<typeof import('../voyage/hologram').createHologram>;
  let w = 0,
    h = 0,
    meshWidth = 0,
    docWidth = 0,
    radius = 0,
    range = 0,
    frame = 0,
    prev = 0,
    t = 0;
  let p = -1,
    goal = 0,
    scrollDirty = true,
    onscreen = true,
    headerInRange = true,
    layer = -1;
  let x = 0,
    y = 0,
    mx = 0,
    my = 0,
    waterTime = -1;
  let drawScale = 1;

  function wake() {
    if (!frame && !document.hidden && !controller.signal.aborted)
      frame = requestAnimationFrame(paint);
  }
  function resize() {
    w = narrow ? ocean.clientWidth : pin.clientWidth;
    h = narrow ? ocean.clientHeight : pin.clientHeight;
    if (!w || !h) return;
    if (!narrow) {
      const grid = shell.offsetParent as HTMLElement;
      const cx = grid.offsetLeft + shell.offsetLeft + shell.offsetWidth * 0.61;
      const cy = grid.offsetTop + shell.offsetTop - shell.offsetHeight * 0.15;
      root.style.setProperty('--cx', cx + 'px');
      root.style.setProperty('--cy', cy + 'px');
      radius = Math.hypot(Math.max(w - cx, cx), Math.max(h - cy, cy)) + 8;
    }
    range = Math.max(root.offsetHeight - h - (narrow ? cover.offsetHeight : 0), 1);
    meshWidth = canvas.clientWidth;
    docWidth = sheet.offsetWidth;
    drawScale = Math.min(1.6, devicePixelRatio, Math.sqrt(1750000 / (meshWidth * h)));
    water.resize(w, h);
    waterTime = -1;
    scroll();
  }
  function scroll() {
    scrollDirty = true;
    wake();
  }
  function pointer(event: PointerEvent) {
    mx = event.clientX / w - 0.5;
    my = event.clientY / h - 0.5;
  }
  function paint(time: number) {
    frame = 0;
    if (document.hidden || controller.signal.aborted || !w || !h) return;
    if (scrollDirty) {
      const top = narrow ? cover.getBoundingClientRect().bottom : root.getBoundingClientRect().top;
      goal = narrow
        ? 0.31 + 0.69 * clamp((h * 0.84 - top) / (range + h * 0.84))
        : clamp(-top / range);
      onscreen = top <= h && top + range + h > 0;
      if (p < 0 || !onscreen || top + range < 0) p = goal;
      headerInRange = top + range > -0.65 * h;
      scrollDirty = false;
    }
    const elapsed = layer === 0 ? 0.05 : (time - prev) / 1000;
    const dt = Math.min(0.05, elapsed);
    prev = time;
    const follow = 1 - Math.exp(-dt * 15);
    // Follow real scroll time even when rendering falls below 20 fps.
    p += (goal - p) * (1 - Math.exp(-Math.min(elapsed, 0.15) * 15));
    if (Math.abs(p - goal) < 0.00012 || (goal === 0 && p <= 0.004)) p = goal;
    if (!narrow) header.toggleAttribute('data-immersed', p > 0.242 && headerInRange);
    const now = p === 0 ? 0 : p < 0.296 ? 1 : 2;
    if (!narrow && layer !== now) {
      cover.style.visibility = now === 2 ? 'hidden' : '';
      cover.inert = now === 2;
      ocean.style.visibility = now === 0 ? 'hidden' : 'visible';
      ocean.inert = now === 0;
      layer = now;
    }
    if (!onscreen) return;
    const open = smooth(0.006, 0.294, p);
    const push = smooth(0.004, 0.24, p);
    if (!narrow && open < 1) {
      shell.style.scale = String(1 + push * 0.64);
      shell.style.transformOrigin = '61% 35%';
      const fade = smooth(0.057, 0.122, p);
      for (const copy of copies) {
        copy.style.opacity = String(1 - fade);
        copy.style.translate = '0 ' + -fade * 22 + 'px';
      }
      if (cover.inert !== fade > 0.85) cover.inert = fade > 0.85;
      cover.style.opacity = String(1 - smooth(0.105, 0.23, p));
      const r = open * radius;
      lens.style.opacity = String(smooth(0.008, 0.047, p) * (1 - smooth(0.16, 0.255, p)));
      lens.style.transform = 'scale(' + r / 1000 + ')';
      ocean.style.clipPath = 'circle(' + r + 'px at var(--cx) var(--cy))';
    } else if (!narrow) {
      lens.style.opacity = '0';
      ocean.style.clipPath = 'none';
    }
    if (p === 0) return;
    t += dt;
    x += (mx - x) * follow;
    y += (my - y) * follow;
    const dive = smooth(0.39, 0.91, p);
    const message = smooth(0.197, 0.309, p);
    const transfer = narrow ? smooth(0.76, 0.93, p) : smooth(0.48, 0.846, p);
    const reveal = narrow ? smooth(0.905, 0.98, p) : smooth(0.811, 0.946, p);
    const explain = smooth(0.578, 0.76, p);
    sky.style.transform =
      'translate3d(' +
      -x * 12 +
      'px,' +
      (-h * dive * 0.253 + y * 8) +
      'px,0) scale(' +
      (1.045 + dive * 0.82) +
      ')';
    rays.style.opacity = String(dive * 0.56);
    reef.style.transform =
      'translate3d(' +
      -x * 42 +
      'px,' +
      (h * (0.19 - 0.18 * dive) + y * 28) +
      'px,0) scale(' +
      (1 + dive * 0.45) +
      ')';
    meter.style.transform = 'scaleX(' + p + ')';
    if (!narrow) {
      note.style.opacity = String(message);
      note.style.transform = 'translate3d(0,' + (-21 - 29 * explain + (1 - message) * 11) + '%,0)';
      detail.style.opacity = String(explain);
      if (detail.inert !== explain < 0.85) detail.inert = explain < 0.85;
      detail.style.transform = 'translate3d(0,' + (1 - explain) * 32 + 'px,0)';
    }
    sheet.style.opacity = String(reveal);
    sheet.style.transform =
      'translate3d(-50%,-50%,0) perspective(1100px) rotateY(' +
      ((1 - reveal) * -10 + x * 4 * reveal) +
      'deg) rotateX(' +
      y * -5 * reveal +
      'deg)';
    if (t - waterTime > 0.03 || p !== goal) {
      water.draw(t, p, dive);
      waterTime = t;
    }
    const arrival = smooth(0.06, 0.49, p);
    const orbit = smooth(0.24, 0.64, p);
    const cx = narrow ? 0.54 + 0.08 * (1 - orbit) : 0.755 - 0.023 * orbit + x * 0.012;
    const cy = narrow ? 0.49 : 0.53 + 0.156 * smooth(0.045, 0.315, p) - 0.157 * orbit + y * 0.018;
    diver.style.opacity = String(1 - reveal);
    if (model && reveal < 1) {
      const toX = (u: number) => 1 - ((1 - u) * 2 * w) / meshWidth;
      model.draw(
        meshWidth,
        h,
        drawScale,
        false,
        t + p * 3.4,
        x * 0.27,
        y * 0.32,
        0,
        0,
        0,
        0,
        false,
        {
          x: toX(cx),
          y: 1 - 2 * cy,
          width: narrow
            ? Math.min(0.57 * w, 0.34 * h)
            : Math.min(w * 0.345, h * 0.55) * (0.28 + 0.72 * arrival),
          yaw: -1.13 + orbit * 1.42,
          pitch: -0.39 + orbit * 0.3,
          bank: 0.57 - 0.34 * orbit,
          transfer,
          paperWidth: docWidth,
          paperX: narrow ? 0 : toX(0.73),
          paperY: narrow ? 0.02 : -0.06,
        },
      );
    } else if (!model) {
      diver.style.transform =
        'translate3d(' +
        (1 - orbit) * 6 +
        '%,' +
        (arrival * 6 + Math.sin(t) * 1.1) +
        '%,0) scale(' +
        (0.53 + 0.47 * arrival) +
        ')';
      diver.style.opacity = String(1 - (narrow ? smooth(0.79, 0.92, p) : smooth(0.67, 0.88, p)));
    }
    wake();
  }
  function prepare() {
    if (!paper) return;
    import('../voyage/hologram')
      .then(({ createHologram }) => {
        if (controller.signal.aborted) return;
        model = createHologram(canvas, paper);
        diver.style.transform = '';
        wake();
      })
      .catch(() => {
        /* The still turtle and estimate also work without WebGL. */
      });
  }
  canvas.addEventListener(
    'webglcontextlost',
    (event) => {
      event.preventDefault();
      model?.release();
      model = undefined;
    },
    { signal: controller.signal },
  );
  canvas.addEventListener('webglcontextrestored', prepare, options);
  const size = new ResizeObserver(resize);
  size.observe(narrow ? ocean : pin);
  if (narrow) size.observe(cover);
  size.observe(shell);
  window.addEventListener('scroll', scroll, options);
  window.addEventListener('pointermove', pointer, options);
  document.addEventListener('visibilitychange', scroll, options);
  resize();
  prepare();
  return () => {
    controller.abort();
    stopShore?.();
    cancelAnimationFrame(frame);
    size.disconnect();
    model?.release();
    header.removeAttribute('data-immersed');
    cover.inert = false;
    ocean.inert = detail.inert = false;
    for (const el of [
      cover,
      shell,
      ...copies,
      ocean,
      lens,
      sky,
      rays,
      reef,
      diver,
      note,
      meter,
      sheet,
      detail,
    ])
      if (el === shell) {
        el.style.scale = '';
        el.style.transformOrigin = '';
      } else el.removeAttribute('style');
  };
}
