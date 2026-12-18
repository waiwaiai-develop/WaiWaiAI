import { beatLength, point, pose, type Pose, type Point } from './choreography';
import { dancer, project } from './performer';

type Brush = CanvasRenderingContext2D;
const { sin, cos, PI } = Math;
// Ease back for the toss so the fire clears the top of the frame.
export { beatLength };
const framing = (t: number) =>
  1 - 0.124 * (0.5 + 0.5 * cos(((t - 0.11) * PI) / (4 * beatLength))) ** 5;

// Pre-baked light falloff, reused for both sets of embers and their reflections.
function sprite(stops: [number, string][]) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return canvas;
}

function radiate(ctx: Brush, light: HTMLCanvasElement, x: number, y: number, w: number, h = w) {
  ctx.drawImage(light, x - w / 2, y - h / 2, w, h);
}

function staff(p: Pose) {
  return p.ends.map(project);
}

const trailTime = 0.39;
const steps = 40;
type Track = Point[][];

function paintTrail(
  c: Brush,
  trail: Track,
  side: number,
  light: HTMLCanvasElement,
  coal: HTMLCanvasElement,
  t: number,
) {
  const wick = trail[0][side];
  c.globalCompositeOperation = 'source-over';
  // An amber, optically thick base remains visible even against the sun.
  for (let i = steps - 1; i >= 0; i--) {
    const p = trail[i][side];
    const heat = 1 - i / steps;
    c.globalAlpha = heat * heat * 0.8;
    radiate(c, coal, p.x, p.y, 28 + 12 * heat);
  }
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = 0.4;
  radiate(c, light, wick.x, wick.y, 143);
  c.lineCap = 'round';
  for (let i = steps - 1; i >= 0; i--) {
    const p = trail[i][side];
    const q = trail[i + 1][side];
    const age = i / steps,
      heat = 1 - age;
    c.globalAlpha = 0.59 * heat * heat;
    radiate(c, light, p.x, p.y, 29 + 7 * sin(i * 2));
    // Incandescent filaments cling to the arc, then break up as they rise.
    for (let j = 0; j < 4; j++) {
      const alpha = heat ** (2 + j * 0.32);
      const k = t * 24 + j * 137 + side * 67;
      const freq = 0.17 + 0.14 * j;
      const drift = 2 + age * 12;
      c.globalAlpha = alpha * 0.76;
      c.lineWidth = (j === 0 ? 2 : 4.5) * heat + 0.1;
      c.strokeStyle = j === 0 ? '#fff58e' : '#ff6505';
      c.beginPath();
      c.moveTo(p.x + cos(k - i * freq) * drift, p.y + sin(k * 0.8 - i * freq) * drift + age * 9);
      c.lineTo(
        q.x + cos(k - (i + 1) * freq) * drift,
        q.y + sin(k * 0.8 - (i + 1) * freq) * drift + age * 9,
      );
      c.stroke();
    }
  }
  // Flight is sampled at birth, independently of browser frame rate.
  for (let i = 0; i < 106; i++) {
    const u = (i * 0.6180339 + t * (1.52 + sin(i * 3) * 0.31)) % 1;
    const tick = Math.floor(u * (steps - 1));
    const v = trail[tick][side],
      prior = trail[tick + 1][side];
    const factor = u * (steps - 1) - tick;
    const dx = (v.x - prior.x) * (u * 4 - factor),
      dy = (v.y - prior.y) * (u * 4 - factor);
    const x = v.x + dx + sin(i * 9.32 + u * 4) * u * 24;
    const y = v.y + dy + u * (20 + 12 * sin(i * 25));
    c.globalAlpha = (1 - u) ** 1.5;
    if (i % 3 === 0) radiate(c, light, x, y, 10 + u * 7);
    else {
      c.lineWidth = 0.45 + (1 - u) * 0.57;
      c.strokeStyle = i % 2 ? '#ff8c20' : '#ffcc57';
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + dx * 0.22, y + dy * 0.22 + 1);
      c.stroke();
    }
  }
  c.globalAlpha = 1;
  radiate(c, light, wick.x, wick.y, 36);
}

export function renderer(canvas: HTMLCanvasElement) {
  const c = canvas.getContext('2d');
  if (!c) return;
  const coal = sprite([
    [0, '#ff7601'],
    [0.26, '#ff4812df'],
    [0.64, '#ff3c003c'],
    [1, '#f30b0000'],
  ]);
  const light = sprite([
    [0, '#fffff1'],
    [0.09, '#ffe678ed'],
    [0.3, '#ff71099e'],
    [0.55, '#ff440337'],
    [1, '#ff4d0000'],
  ]);
  const shade = sprite([
    [0, '#18081df7'],
    [0.52, '#270b1a71'],
    [1, '#2d001000'],
  ]);
  const w = 360,
    h = 418,
    floor = 302;
  const reflection = document.createElement('canvas');
  reflection.width = w;
  reflection.height = 157;
  const mirror = reflection.getContext('2d')!;
  const ripple = (p: Point, t: number) => {
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = 0.68;
    radiate(c, light, p.x * 0.84, -7, 128, 24);
    for (let j = 1; j < 45; j++) {
      const x = p.x * 0.84 + sin(j * 56.87 + t * 0.62) * 9;
      const y = -1 - j * 2.6 + 0.7 * sin(t * 3 + j * 4);
      c.globalAlpha = 0.64 * (1 - j / 45) ** 2 * (0.72 + 0.28 * cos(t * 6 + j));
      radiate(c, light, x, y, 44 + sin(j * 1.25) * 32, 3.7);
    }
    c.restore();
  };
  const draw = (t: number) => {
    const scale = canvas.width / w;
    c.setTransform(scale, 0, 0, -scale, canvas.width * 0.5, floor * scale);
    c.clearRect(-w / 2, floor - h, w, h);
    const p = pose(t);
    const trail: Track = [staff(p)];
    for (let i = 1; i <= steps; i++) trail.push(staff(pose(t - (i * trailTime) / steps)));
    c.save();
    const k = framing(t);
    c.scale(k, k);
    radiate(c, shade, p.hip.x * 0.34, -2, 202, 25);
    for (const l of p.legs) {
      const foot = project(point(l.ankle.x, 0, l.ankle.z));
      c.globalAlpha = Math.min(1, 8 / l.ankle.y);
      radiate(c, shade, foot.x + l.s * 6, foot.y - 1, 40, 6);
    }
    c.globalAlpha = 1;
    dancer(c, p);
    for (let i = 0; i < 2; i++) paintTrail(c, trail, i, light, coal, t);
    c.restore();
    // Warp only the projected reflection; the rig above moves in world space.
    c.setTransform(scale, 0, 0, scale, 0, 0);
    c.globalAlpha = 0.36;
    // Take a single half-resolution snapshot. Self-blitting the visible
    // canvas once per ripple would force repeated GPU readbacks on WebKit.
    mirror.globalCompositeOperation = 'copy';
    mirror.drawImage(canvas, 0, (floor - 157) * scale, canvas.width, 157 * scale, 0, 0, w, 157);
    for (let j = 2; j < 114; j += 3) {
      const offset = (1 + j * 0.052) * sin(j * 1.6 + t * 3);
      c.globalAlpha = 0.42 * (1 - j / 114) ** 1.8;
      c.drawImage(reflection, 0, 157 - j * 1.35, w, 4, offset, floor + j, w, 3.1);
    }
    c.globalAlpha = 1;
    c.setTransform(scale, 0, 0, -scale, canvas.width * 0.5, floor * scale);
    c.scale(k, k);
    for (const tip of trail[0]) ripple(tip, t);
  };
  return draw;
}
