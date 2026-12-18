import { point, shift, type Point, type Pose } from './choreography';

const { sin, cos, PI, atan2, hypot } = Math;
type Brush = CanvasRenderingContext2D;
type Paint = string | CanvasGradient;
const ink = '#100b17';
const skin = '#251219';
const coals = '#5b2019';
const gold = '#f3a33f';
const scarlet = '#b32718';

// The camera is at waist height. Keep the feet on the sand as they advance.
export function project(p: Point) {
  const k = 1100 / (1100 - p.z);
  return point(p.x * k, 84 + (p.y - 84) * k, p.z);
}

function oval(c: Brush, paint: Paint, x: number, y: number, w: number, h: number, angle = 0) {
  c.fillStyle = paint;
  c.beginPath();
  c.ellipse(x, y, w, h, angle, 0, 2 * PI);
  c.fill();
}
function shade(c: Brush, width: number, ...colors: string[]) {
  const g = c.createLinearGradient(-width, 0, width, 0);
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
  return g;
}

// Sculpt each limb in bone space, tapering at wrists, ankles and joints.
function limb(c: Brush, a: Point, b: Point, width: number, lower = false, arm = false) {
  const len = hypot(b.x - a.x, b.y - a.y);
  c.save();
  c.translate(a.x, a.y);
  c.rotate(atan2(b.y - a.y, b.x - a.x) - PI / 2);
  const r = width * (lower ? 0.43 : 0.71);
  const start = width * (lower ? 0.74 : 0.85);
  c.beginPath();
  c.moveTo(-start, 0);
  c.bezierCurveTo(-start, -start * 1.2, start, -start * 1.2, start, 0);
  c.bezierCurveTo(width * 1.23, len * 0.34, r * 1.22, len * 0.6, r, len);
  c.bezierCurveTo(r, len + r * 1.24, -r, len + r * 1.24, -r, len);
  c.bezierCurveTo(-r, len * 0.66, -width * 1.41, len * 0.47, -start, 0);
  c.fillStyle = shade(c, width, '#b5451e', coals, skin, ink, '#150e18', '#71301b');
  c.fill();
  if (lower) {
    const band = arm ? 0.77 : 0.67;
    for (let i = 0; i < 7; i++) {
      const w = r * (1.39 - i * 0.042);
      c.fillStyle = i % 3 === 0 ? gold : i % 2 === 0 ? scarlet : '#470f19';
      c.fillRect(-w, len * band + i * 1.12, 2 * w, 1.22);
    }
    if (!arm) {
      for (let j = -5; j <= 5; j++)
        oval(
          c,
          j % 3 === 0 ? '#ca6a23' : '#52151b',
          j * 1.5,
          len * band - 2,
          1.2,
          5 + sin(j * 17) * 2,
          j * 0.079,
        );
    }
  } else if (arm) {
    for (let i = 0; i < 4; i++) {
      c.fillStyle = i === 1 ? '#e79438' : '#1c101b';
      c.fillRect(-width, len * 0.43 + i * 1.4, width * 2, 1.1);
    }
  }
  c.restore();
}

function leg(c: Brush, leg: Pose['legs'][0]) {
  const { s, lift } = leg;
  const foot = project(leg.ankle);
  const knee = project(leg.knee);
  limb(c, project(leg.joint), knee, 13);
  limb(c, knee, foot, 8.2, true);
  c.save();
  c.translate(foot.x, foot.y);
  c.scale(s, 1);
  c.rotate(-lift * 0.74);
  c.fillStyle = ink;
  c.beginPath();
  c.moveTo(-3, 3);
  c.quadraticCurveTo(-7, -5, -3, -7);
  c.lineTo(18, -7);
  c.quadraticCurveTo(21, -3, 13, -3);
  c.quadraticCurveTo(7, -2, 3, 3);
  c.fill();
  c.restore();
}

function arm(c: Brush, arm: Pose['left']) {
  const { joint, elbow, hand, s, grip } = arm;
  const a = project(joint),
    b = project(elbow),
    wrist = project(hand);
  limb(c, a, b, 8.5, false, true);
  limb(c, b, wrist, 6.6, true, true);
  oval(c, skin, a.x, a.y, 8.2, 8.3);
  // Braided shoulder cord and amber rim from the backlight.
  c.strokeStyle = '#aa431e';
  c.lineWidth = 0.8;
  c.beginPath();
  c.arc(a.x, a.y, 8.1, 0.78, 2.8);
  c.stroke();
  c.save();
  c.translate(wrist.x, wrist.y);
  c.rotate(atan2(wrist.y - b.y, wrist.x - b.x));
  oval(c, ink, 1, 0, 5, 3.9);
  if (!grip) {
    for (let i = 0; i < 4; i++)
      oval(c, ink, 5.8 + sin(i), i * 2 - 2.9, 4.4, 0.88, (i - 1.5) * 0.16);
    oval(c, skin, 3, s * 4, 3.5, 1.2, s * 0.57);
  }
  c.restore();
}

function costume(c: Brush, pose: Pose) {
  const { time, yaw } = pose;
  const hip = project(pose.hip);
  c.save();
  c.translate(hip.x, hip.y);
  c.rotate(-0.1 * sin(5 * time));
  const flutter = 5 * sin(5.2 * time - 0.2);
  // Wrapped cloth and independently swaying strips of palm fibre.
  c.fillStyle = shade(c, 29, '#fb731a', '#801811', '#370e13', '#801512', '#dc3615');
  c.beginPath();
  c.moveTo(-16, 7);
  c.lineTo(16, 7);
  c.quadraticCurveTo(22, -12, 32 + flutter, -30);
  c.quadraticCurveTo(flutter, -40, -34 + flutter, -30);
  c.closePath();
  c.fill();
  for (let i = -26; i <= 26; i++) {
    const u = i / 26;
    const sway = 6 * sin(5.2 * time + i * 0.09) + sin(time * 8 + i) * 1.5;
    const hem = -32 - 7 * cos(i * 29) - 5 * cos(i * 47 + time * 5);
    const tip = 34 * u + sway;
    c.fillStyle = ['#ae2816', '#551016', '#280f18', '#db4312', '#370f16', '#660f12', '#f17e1c'][
      (i + 28) % 7
    ];
    c.beginPath();
    c.moveTo(u * 15, 4);
    c.quadraticCurveTo(22 * u, -17, tip, hem);
    c.quadraticCurveTo(23 * u + 4, -18, 15 * u + 2, 6);
    c.fill();
  }
  // Patterned sash, knot and the two trailing ends.
  c.fillStyle = ink;
  c.fillRect(-17, -2, 34, 10);
  for (let i = -5; i <= 5; i++) {
    c.fillStyle = gold;
    c.beginPath();
    c.moveTo(i * 3, 0);
    c.lineTo(i * 3 - 1.35, 5);
    c.lineTo(i * 3 + 1.35, 5);
    c.fill();
  }
  const knot = 10 + 2 * yaw;
  for (let i = 0; i < 2; i++) {
    c.fillStyle = i ? '#771919' : '#de3b15';
    c.beginPath();
    c.moveTo(knot, 4);
    const end = 48 + 12 * i + 8 * sin(time * 6 + i);
    c.bezierCurveTo(25, 4, 38, -16 + flutter, end, -12 + flutter * 2);
    c.quadraticCurveTo(end - 10, -23 + flutter * 2, 27, -7);
    c.lineTo(knot, -2);
    c.fill();
  }
  oval(c, scarlet, knot, 3, 4, 4);
  c.restore();
}

function torso(c: Brush, pose: Pose) {
  const { yaw, time } = pose;
  const hip = project(pose.hip),
    chest = project(pose.chest);
  const neck = project(shift(pose.head, 0, -12));
  limb(c, chest, neck, 9);
  c.save();
  c.translate(hip.x, hip.y);
  c.rotate(atan2(hip.x - chest.x, chest.y - hip.y));
  const r = 22 * cos(yaw);
  c.fillStyle = shade(c, r, '#d06227', coals, '#32151b', '#1a0d17', ink, '#140d17', '#96311d');
  c.beginPath();
  c.moveTo(-16, -3);
  c.bezierCurveTo(-11, 17, -r - 1, 25, -r - 3, 44);
  c.quadraticCurveTo(-r - 4, 52, -9, 54);
  c.quadraticCurveTo(0, 60, 9, 54);
  c.quadraticCurveTo(r + 4, 52, r + 3, 44);
  c.bezierCurveTo(r + 1, 26, 12, 19, 16, -3);
  c.fill();
  // Curved shell necklace with a double strand of leaves.
  for (let i = -14; i <= 14; i++) {
    const a = i / 14;
    const x = 15 * a + 4 * sin(yaw);
    const y = 33 + 20 * a * a + 1.5 * sin(time * 6 + a * 3);
    oval(c, i % 2 === 0 ? '#6a2110' : '#352621', x, y, 2.4, 5, a);
    oval(c, i % 3 ? '#a6451d' : gold, x, y + 1, 1.36, 1.4);
  }
  c.restore();
}

function portrait(c: Brush, pose: Pose) {
  const { time, look } = pose;
  const p = project(pose.head);
  c.save();
  c.translate(p.x, p.y);
  c.rotate(0.12 * sin(time * 4) - 0.19 * look + 0.2 * pose.flight);

  oval(c, ink, -3 * look, 5, 11.2, 11.4);
  oval(c, ink, -6 * look, 14, 7.5, 6.6);
  for (let i = 1; i <= 14; i++) {
    oval(c, ink, -6 * look + 6 * sin(i * 21), 14 + 5 * cos(i * 21), 2.4, 2.1);
  }
  c.fillStyle = shade(c, 10, '#e6732e', '#51201a', '#27111b', '#180f1a', '#3e191b');
  c.beginPath();
  c.moveTo(-9, 5);
  c.bezierCurveTo(-10, -7, -4 + 3 * look, -13, 5 * look, -12.9);
  c.bezierCurveTo(5 + 4 * look, -12, 10, -5, 9, 5);
  c.fill();
  oval(c, skin, look * 10, -3, 2, 1.9);
  oval(c, '#160d15', look * 4, -3, 5.8, 6.7);
  c.strokeStyle = '#8d3c27';
  c.lineWidth = 0.7;
  c.beginPath();
  c.moveTo(5 * look - 1.8, -7);
  c.quadraticCurveTo(5 * look, -7.6, 5 * look + 1.9, -6.9);
  c.stroke();
  oval(c, coals, look * 6, -2, 1.47, 2.7);
  oval(c, '#d98247', look * 6 - 0.6, -2, 0.46, 1.7);
  for (const dir of [-1, 1]) oval(c, ink, look * 4 + dir * 3.8, 0.15, 2.6, 0.9, dir * 0.2);
  // Red headband, tied above the ear.
  c.fillStyle = shade(c, 11, '#fa9138', '#d12b15', '#790d0e', '#3a0b15');
  c.fillRect(-11, 3.1, 22, 4.3);
  for (let i = 0; i < 3; i++) {
    const waving = 6 * sin(6 * time - i * 0.6);
    c.beginPath();
    c.moveTo(-9, 4);
    c.quadraticCurveTo(-16, 8, -24 - i * 4 + look * 3, 6 + waving - i * 4);
    c.quadraticCurveTo(-17, 0.5, -8, 4 - i);
    c.fill();
  }
  for (let i = -2; i <= 3; i++)
    oval(c, i % 2 ? gold : scarlet, 7 + look * 2 + i * 0.7, 9 + i, 1.4, 4 + i, (i - 2) * 0.21);
  c.restore();
}

export function dancer(c: Brush, p: Pose) {
  const near = p.left.grip || (!p.right.grip && p.left.hand.z > p.right.hand.z) ? p.left : p.right;
  const far = near === p.left ? p.right : p.left;
  leg(c, p.legs[0]);
  leg(c, p.legs[1]);
  arm(c, far);
  torso(c, p);
  costume(c, p);
  portrait(c, p);
  arm(c, near);
  const a = project(p.ends[0]),
    b = project(p.ends[1]);
  const len = hypot(a.x - b.x, a.y - b.y);
  c.save();
  c.translate((a.x + b.x) / 2, (a.y + b.y) / 2);
  c.rotate(atan2(a.y - b.y, a.x - b.x));
  c.fillStyle = '#210e10';
  c.fillRect(-len / 2, -1.55, len, 3.1);
  c.fillStyle = '#ee8222';
  c.fillRect(-len / 2, -1.35, len, 0.55);
  for (const sign of [-1, 1]) {
    c.fillStyle = '#331014';
    c.fillRect(sign * (len / 2 - 4) - 7, -3, 14, 6);
    for (let i = 0; i < 4; i++) {
      c.fillStyle = gold;
      c.fillRect(sign * (len / 2 - 11 - i * 3), -1.7, 1.3, 3.4);
    }
  }
  if (near.grip) {
    oval(c, skin, 0, 0, 5.4, 4.8);
    for (let i = -1; i < 3; i++)
      oval(c, i === -1 ? coals : '#42181a', i * 2 - 1, 1, 0.93, 2.8, 0.17);
  }
  c.restore();
}
