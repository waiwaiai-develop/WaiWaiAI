const { sin, cos, PI } = Math;

// Position, radius and speed all derive from the same depth coordinate.
export function current(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  let w = 0,
    h = 0;
  const bubbles = Array.from({ length: 96 }, (_, i) => {
    const z = 0.1 + 0.9 * ((i * 0.618034) % 1) ** 3;
    return {
      x: (i * 0.41421) % 1,
      y: (i * 0.17313) % 1,
      z,
      rate: 0.007 + 0.024 * z,
      phase: 2 * PI * ((i * 0.351) % 1),
    };
  });
  function resize(width: number, height: number) {
    w = width;
    h = height;
    const density = Math.min(1.25, devicePixelRatio, Math.sqrt(1600000 / (w * h)));
    canvas.width = Math.round(w * density);
    canvas.height = Math.round(h * density);
    ctx?.setTransform(density, 0, 0, density, 0, 0);
  }
  function draw(time: number, p: number, depth: number) {
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#011e32';
    for (let i = 0; i < 32; i++) {
      const z = 0.33 + 0.67 * (0.5 + 0.5 * sin(i * 73.8));
      const u = 1.25 - ((time * 0.024 + 0.07 * sin(i * 3.2) + i * 0.008 + 0.97 * p) % 1.56);
      const x = w * u;
      const y =
        h * (0.79 - 0.095 * sin(5.1 * u) + 0.047 * sin(i * 87.2) - z * 0.066 - 0.19 * depth);
      const size = (3 + 9 * z) * Math.min(1.4, Math.max(.67, w / 1350));
      const tail = cos(time * 6.1 + i * 7);
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(size, size);
      ctx.rotate(-0.35 * cos(5.1 * u) + 0.15 * sin(i * 12.3));
      ctx.globalAlpha = (0.17 + z * 0.35) * (1 - depth * 0.6);
      ctx.beginPath();
      ctx.moveTo(-1, 0);
      ctx.quadraticCurveTo(-0.3, -0.54, 0.54, -0.06);
      ctx.lineTo(0.92 + tail * 0.1, -0.32);
      ctx.lineTo(0.8 + tail * 0.14, 0);
      ctx.lineTo(0.95 + tail * 0.1, 0.3);
      ctx.lineTo(0.5, 0.06);
      ctx.quadraticCurveTo(-0.3, 0.5, -1, 0);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#ccffff';
    ctx.strokeStyle = '#c2faff';
    for (const b of bubbles) {
      const z = b.z;
      const x = w * (b.x + 0.02 * sin(time * 0.37 + b.phase) + 0.05 * p * cos(b.phase));
      const y = h * (1.08 - 1.2 * ((b.y + time * b.rate + p * (0.21 + z * 0.52)) % 1));
      if (y < h * (0.44 - 0.44 * depth)) continue;
      const r = 0.5 + z ** 3 * 9;
      ctx.globalAlpha = (0.26 + 0.3 * sin(time * 0.66 + b.phase) ** 2) * (0.65 + z * 0.3);
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 2 * PI);
      if (r < 2) {
        ctx.fill();
        continue;
      }
      ctx.globalAlpha *= 0.36;
      ctx.lineWidth = 0.85;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, r * 0.71, 3.6, 4.8);
      ctx.globalAlpha *= 3;
      ctx.lineWidth = 1 + z * 0.5;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  return { draw, resize };
}
