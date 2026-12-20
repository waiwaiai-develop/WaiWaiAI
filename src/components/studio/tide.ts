import { coast } from './coast';
import { current } from './current';

const clamp = (n: number) => Math.min(1, Math.max(0, n));

export function followTide(root: HTMLElement) {
  const query = matchMedia('(prefers-reduced-motion: no-preference)');
  const desktop = matchMedia('(min-width: 1021px) and (min-height: 560px)');
  let stop: (() => void) | undefined;
  const sync = () => {
    stop?.();
    stop = undefined;
    if (!query.matches) return;
    const release = mount(root);
    const shore = root.parentElement?.querySelector<HTMLElement>('[data-coast]');
    const releaseShore = desktop.matches && shore ? coast(shore) : undefined;
    stop = () => {
      release();
      releaseShore?.();
    };
  };
  sync();
  query.addEventListener('change', sync);
  desktop.addEventListener('change', sync);
  return () => {
    query.removeEventListener('change', sync);
    desktop.removeEventListener('change', sync);
    stop?.();
  };
}

function mount(root: HTMLElement) {
  const controller = new AbortController();
  const options = { signal: controller.signal, passive: true };
  const horizon = root.querySelector<HTMLElement>('[data-horizon]')!;
  const reef = root.querySelector<HTMLElement>('[data-coral]')!;
  const canvas = root.querySelector<HTMLCanvasElement>('[data-mesh]')!;
  const water = current(root.querySelector<HTMLCanvasElement>('[data-current]')!);
  let model: ReturnType<typeof import('../voyage/hologram').createHologram>;
  let w = 0,
    h = 0,
    density = 1;
  let frame = 0,
    prev = 0,
    time = 0,
    lastWater = -1;
  let visible = false,
    loading = false,
    dirty = true;
  let progress = -1,
    goal = 0,
    mx = 0,
    my = 0,
    x = 0,
    y = 0;

  function wake() {
    if (!frame && visible && !document.hidden && !controller.signal.aborted)
      frame = requestAnimationFrame(paint);
  }
  function scroll() {
    dirty = true;
    wake();
  }
  function resize() {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    if (!w || !h) return;
    density = Math.min(1.7, devicePixelRatio, Math.sqrt(1450000 / (w * h)));
    water.resize(root.clientWidth, root.clientHeight);
    lastWater = -1;
    scroll();
  }
  function paint(now: number) {
    frame = 0;
    if (!visible || !w || !h || document.hidden || controller.signal.aborted) return;
    if (dirty) {
      const rect = canvas.getBoundingClientRect();
      goal = clamp((innerHeight - rect.top) / (innerHeight + h));
      if (progress < 0) progress = goal;
      dirty = false;
    }
    const dt = Math.min((now - prev) / 1000, 0.06);
    prev = now;
    time += dt;
    const follow = 1 - Math.exp(-dt * 10);
    progress += (goal - progress) * follow;
    x += (mx - x) * follow;
    y += (my - y) * follow;
    const p = progress;
    // Camera and swimmer follow the viewport. Text and links stay in normal document flow.
    horizon.style.transform = `translate3d(${-x * 12}px,${-p * 11}%,0) scale(${1.03 + p * 0.38})`;
    reef.style.transform = `translate3d(${-x * 34}px,${(1 - p) * 24}%,0) scale(${1 + p * 0.34})`;
    if (time - lastWater >= 0.032) {
      water.draw(time, p, p);
      lastWater = time;
    }
    const motion = p * p * (3 - 2 * p);
    model?.draw(w, h, density, false, time + p * 2.2, x * 0.45, y * 0.5, 0, 0, 0, 0, false, {
      x: 0.24 - motion * 0.42 + x * 0.05,
      y: -0.14 + motion * 0.14 + y * 0.03,
      width: Math.min(w * 0.77, h * 0.85) * (0.61 + motion * 0.45),
      yaw: -1.16 + motion * 2.05,
      pitch: -0.4 + motion * 0.32,
      bank: 0.62 - motion * 0.56,
      transfer: 0,
      paperWidth: 0,
      paperX: 0,
      paperY: 0,
    });
    wake();
  }
  async function prepare() {
    if (loading || model) return;
    loading = true;
    try {
      const { createHologram } = await import('../voyage/hologram');
      if (!controller.signal.aborted) model = createHologram(canvas);
      wake();
    } catch {
      // The daylight illustration stays visible when WebGL is unavailable.
    }
  }
  canvas.addEventListener(
    'webglcontextlost',
    (e) => {
      e.preventDefault();
      model?.release();
      model = undefined;
      loading = false;
    },
    { signal: controller.signal },
  );
  canvas.addEventListener('webglcontextrestored', prepare, options);
  const observer = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      if (visible) {
        void prepare();
        progress = -1;
        scroll();
      }
    },
    { rootMargin: '100px' },
  );
  observer.observe(root);
  const size = new ResizeObserver(resize);
  size.observe(root);
  size.observe(canvas);
  window.addEventListener('scroll', scroll, options);
  document.addEventListener('visibilitychange', scroll, options);
  root.addEventListener(
    'pointermove',
    (e) => {
      mx = e.clientX / innerWidth - 0.5;
      my = e.clientY / innerHeight - 0.5;
    },
    options,
  );
  resize();
  return () => {
    controller.abort();
    observer.disconnect();
    size.disconnect();
    cancelAnimationFrame(frame);
    model?.release();
    horizon.style.transform = reef.style.transform = '';
  };
}
