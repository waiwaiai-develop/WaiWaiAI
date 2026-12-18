// Local coordinates: the nose points along -X. Y is dorsal, Z spans the flippers.
type Vec = [number, number, number];
type UV = [number, number];
type Surface = (u: number, v: number) => Vec;
const { sin, cos, sqrt, hypot, PI } = Math;
const tau = PI * 2;
const mix = (a: number, b: number, f: number) => a + (b - a) * f;
const minus = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
function normal(a: Vec, b: Vec): Vec {
  const x = a[1] * b[2] - a[2] * b[1],
    y = a[2] * b[0] - a[0] * b[2],
    z = a[0] * b[1] - a[1] * b[0];
  const len = hypot(x, y, z) || 1;
  return [x / len, y / len, z / len];
}

const shell: Surface = (u, v) => [
  0.91 * u,
  0.38 * sqrt(Math.max(0, 1 - 0.94 * (u * u + v * v))) - 0.085 - u * 0.042,
  0.674 * v * (1 - 0.19 * u),
];

// Clip the central shields to the same circular perimeter as the marginal plates.
function shield(center: UV, seeds: UV[]) {
  let polygon: UV[] = Array.from({ length: 96 }, (_, i) => [
    0.84 * cos((i * tau) / 96),
    0.84 * sin((i * tau) / 96),
  ]);
  for (const other of seeds) {
    if (other === center) continue;
    const a = other[0] - center[0],
      b = other[1] - center[1];
    const c = (a * (other[0] + center[0]) + b * (other[1] + center[1])) / 2;
    const out: UV[] = [];
    for (let i = 0; i < polygon.length; ++i) {
      const p = polygon[i],
        q = polygon[(i + 1) % polygon.length];
      const d = a * p[0] + b * p[1] - c,
        e = a * q[0] + b * q[1] - c;
      if (d <= 0) out.push(p);
      if (d <= 0 !== e <= 0) out.push([mix(p[0], q[0], d / (d - e)), mix(p[1], q[1], d / (d - e))]);
    }
    polygon = out;
  }
  const points: UV[] = [];
  for (let i = 0; i < polygon.length; i++) {
    const p = polygon[i],
      q = polygon[(i + 1) % polygon.length];
    const n = Math.ceil(hypot(q[0] - p[0], q[1] - p[1]) / 0.066);
    for (let j = 0; j < n; j++) points.push([mix(p[0], q[0], j / n), mix(p[1], q[1], j / n)]);
  }
  return points;
}

export function createHonuMesh() {
  const vertices: number[] = [],
    faces: number[] = [],
    lines: number[] = [],
    guides: number[] = [];
  const stride = 12;
  const plain: Vec = [0, 0, 0];
  function vertex(p: Vec, n: Vec, material: number, u: number, v: number, lift: Vec) {
    vertices.push(...p, ...n, material, u, v, ...lift);
    return vertices.length / stride - 1;
  }
  function quad(a: number, b: number, c: number, d: number) {
    faces.push(a, b, d, b, c, d);
  }
  function grid(n: number, m: number, fn: Surface, material: number, step = 4) {
    const start = vertices.length / stride;
    for (let i = 0; i <= n; i++) {
      for (let j = 0; j <= m; j++) {
        const u = i / n,
          v = j / m;
        const w = Math.min(0.9999, Math.max(0.0001, u));
        const du = minus(fn(w + 0.00005, v), fn(w - 0.00005, v));
        const dv = minus(fn(w, v + 0.00005), fn(w, v - 0.00005));
        const k = vertex(fn(u, v), normal(dv, du), material, u, v, plain);
        if (i && j) quad(k - m - 2, k - 1, k, k - m - 1);
        if (i && j % step === 0) lines.push(k - m - 1, k);
        if (j && i % step === 0) lines.push(k - 1, k);
      }
    }
    return start;
  }
  function oval(p: Vec, r: Vec, material: number, n = 14, m = 20) {
    grid(
      n,
      m,
      (u, v) => [
        p[0] - r[0] * cos(PI * u),
        p[1] + r[1] * sin(PI * u) * cos(tau * v),
        p[2] + r[2] * sin(PI * u) * sin(tau * v),
      ],
      material,
    );
  }
  // Gold keel, curved belly, and a dark translucent foundation visible in the exploded view.
  grid(
    18,
    88,
    (u, v) => {
      const [x, y, z] = shell(u * cos(v * tau), u * sin(v * tau));
      return [x, y - 0.014, z];
    },
    1,
  );
  grid(
    18,
    88,
    (u, v) => {
      const r = sin((u * PI) / 2),
        x = r * cos(tau * v),
        z = r * sin(tau * v);
      const p = shell(x, z);
      return [p[0], p[1] - 0.016 - 0.29 * cos((u * PI) / 2), p[2]];
    },
    2,
  );
  grid(
    96,
    10,
    (u, v) => {
      const r = 0.994 + 0.014 * cos(v * tau),
        p = shell(cos(tau * u) * r, sin(tau * u) * r);
      return [p[0], p[1] - 0.004 + 0.022 * sin(tau * v), p[2]];
    },
    3,
    5,
  );

  // Each plate is a closed, bevelled solid with its own rigid separation vector.
  function plate(center: UV, edge: UV[], peripheral: boolean) {
    const [x, z] = center;
    const lift: Vec = [x * 0.32, 0.72 - 0.3 * hypot(x, z) - 0.11 * x, z * 0.37];
    const start = vertices.length / stride,
      n = edge.length;
    const rings = [
      [0.001, 0.064],
      [0.24, 0.062],
      [0.48, 0.057],
      [0.69, 0.049],
      [0.84, 0.04],
      [0.93, 0.033],
      [0.968, 0.026],
      [0.977, 0.015],
      [0.977, -0.012],
      [0.94, -0.027],
      [0.001, -0.027],
    ];
    const height = peripheral ? 0.64 : 1;
    for (let i = 0; i < rings.length; i++) {
      const [r, h] = rings[i];
      for (let j = 0; j < n; j++) {
        const [a, b] = edge[j],
          u = mix(x, a, r),
          v = mix(z, b, r);
        const point = shell(u, v);
        point[1] += height * h;
        const slope = sqrt(Math.max(0.01, 1 - 0.94 * (u * u + v * v)));
        const bevel = [0, 0.02, 0.04, 0.075, 0.11, 0.15, 0.39, 1.3, 1.3, 0.2, 0][i];
        const nx = (0.4 * u) / slope + 0.05 + (a - x) * bevel * 5;
        const nz = (0.55 * v) / slope + (b - z) * bevel * 5;
        const ny = i < 9 ? 1 : -1;
        const len = hypot(nx, ny, nz);
        const k = vertex(
          point,
          [nx / len, ny / len, nz / len],
          peripheral ? 5 : 4,
          r,
          i / 10,
          lift,
        );
        const next = start + i * n + ((j + 1) % n);
        if (i) quad(k - n, next - n, next, k);
        if (i === 5 || i === 8 || i === 3) lines.push(k, next);
        if (i && j % 6 === 0) lines.push(k - n, k);
      }
    }
    const base = shell(x, z),
      top = vertex(base, [0, 1, 0], 6, 1, 0, lift);
    const bottom = vertex(base, [0, 1, 0], 6, 0, 0, plain);
    guides.push(top, bottom);
  }
  const seeds: UV[] = [
    [-0.672, 0],
    [-0.349, 0],
    [0, 0],
    [0.35, 0],
    [0.665, 0],
  ];
  for (const side of [-1, 1]) {
    for (const x of [-0.51, -0.175, 0.175, 0.51]) seeds.push([x, side * (0.48 - 0.42 * x * x)]);
  }
  for (const seed of seeds) plate(seed, shield(seed, seeds), false);
  for (let i = 0; i < 24; i++) {
    const angle = (i * tau) / 24,
      d = tau / 48;
    const edge: UV[] = [];
    for (let j = 0; j <= 6; j++) {
      const a = angle - d + (2 * d * j) / 6;
      edge.push([cos(a), sin(a)]);
    }
    for (let j = 6; j >= 0; j--) {
      const a = angle - d + (2 * d * j) / 6;
      edge.push([0.84 * cos(a), 0.84 * sin(a)]);
    }
    plate([0.92 * cos(angle), 0.92 * sin(angle)], edge, true);
  }
  // Shoulders taper into swept hydrofoils. Their entire profile bends in the vertex shader.
  for (const side of [-1, 1]) {
    grid(
      44,
      24,
      (u, v) => {
        const span = 0.295 + u * 1.168;
        const chord = (0.165 + 0.145 * sin(u * PI)) * sqrt(1 - u * u);
        const edge = cos(v * tau);
        return [
          -0.51 - 0.53 * u + 1.145 * u * u + chord * edge,
          -0.079 -
            0.097 * sin(u * PI) +
            0.061 * edge * sqrt(1 - u) +
            (0.087 - 0.064 * u) * sqrt(1 - u * u) * sin(tau * v),
          span * side,
        ];
      },
      7,
    );
    grid(
      24,
      20,
      (u, v) => {
        const d = sin(PI * u) ** 0.6;
        return [
          0.47 + 0.598 * u,
          -0.105 - 0.075 * sin(3.6 * u) + 0.068 * d * cos(tau * v),
          side * (0.245 + 0.27 * u + 0.171 * d * sin(tau * v)),
        ];
      },
      8,
    );
  }
  oval([0.792, -0.09, 0], [0.221, 0.058, 0.075], 8);
  // The neck overlaps the skull and tucks under the leading lip.
  oval([-0.803, 0.003, 0], [0.33, 0.16, 0.166], 9, 22, 32);
  grid(
    34,
    40,
    (u, v) => {
      const x = -cos(PI * u),
        r = sin(PI * u);
      const part = cos(v * tau);
      return [
        -1.086 + x * 0.274,
        0.067 - x * 0.045 + r * part * (part > 0 ? 0.218 : 0.145),
        r * sin(tau * v) * 0.212 * (1 + x * 0.125),
      ];
    },
    10,
  );
  oval([-1.253, 0.062, 0], [0.133, 0.086, 0.145], 11, 20, 28);
  for (const side of [-1, 1]) {
    oval([-1.189, 0.157, 0.168 * side], [0.057, 0.058, 0.026], 3);
    oval([-1.194, 0.158, 0.179 * side], [0.052, 0.051, 0.025], 12);
    oval([-1.201, 0.164, 0.187 * side], [0.043, 0.043, 0.021], 13);
    oval([-1.222, 0.179, 0.205 * side], [0.009, 0.009, 0.008], 14, 8, 12);
    oval([-1.326, 0.172, 0.06 * side], [0.018, 0.009, 0.013], 12, 8, 12);
    grid(
      16,
      6,
      (u, v) => [
        -1.383 + 0.17 * u * u,
        0.055 + 0.015 * u + 0.012 * u ** 4 + 0.005 * cos(tau * v),
        side * (0.149 * u + 0.004 * sin(tau * v)),
      ],
      12,
      6,
    );
  }
  return {
    vertices: new Float32Array(vertices),
    stride,
    indices: new Uint16Array([...faces, ...lines, ...guides]),
    solids: faces.length,
    wires: lines.length,
    guides: guides.length,
  };
}
