// Centimetres, y up, z towards the audience. One phrase is eight beats.
export type Point = { x: number; y: number; z: number };
export const point = (x: number, y: number, z = 0): Point => ({ x, y, z });
export const shift = (p: Point, x: number, y: number, z = 0) => point(p.x + x, p.y + y, p.z + z);
export const { sin, cos, PI, hypot } = Math;
export const beatLength = 0.6;
const dot = (p: Point, q: Point) => p.x * q.x + p.y * q.y + p.z * q.z;
const unit = (p: Point) => {
  const d = hypot(p.x, p.y, p.z) || 1;
  return point(p.x / d, p.y / d, p.z / d);
};
const move = (p: Point, v: Point, d: number) => shift(p, v.x * d, v.y * d, v.z * d);

// Two-bone inverse kinematics. The bend vector keeps elbows behind the
// performer's wrists and knees tracking over the toes as weight transfers.
function bend(a: Point, b: Point, guide: Point, upper: number, lower: number) {
  const dir = shift(b, -a.x, -a.y, -a.z);
  const axis = unit(dir);
  const guideAxis = unit(move(guide, axis, -dot(axis, guide)));
  const d = Math.min(upper + lower - 0.05, Math.max(2, hypot(dir.x, dir.y, dir.z)));
  const along = (d * d + upper * upper - lower * lower) / (2 * d);
  return move(
    move(a, axis, along),
    guideAxis,
    Math.sqrt(Math.max(0, upper * upper - along * along)),
  );
}

function stance(pulse: number) {
  const sway = sin(pulse / 2 - 0.54);
  const dip = 0.5 + 0.5 * cos(pulse * 2 - 0.7);
  const leap = Math.max(0, sin(pulse / 4 - 1.55)) ** 14;
  const yaw = 0.69 * sin(pulse / 4 - 0.15) + 0.19 * sin(pulse);
  const drift = 15 * sway;
  const hip = point(drift, 80 + 6 * dip + 8 * leap - 5 * sway * sway);
  const chest = shift(hip, 8 * sin(pulse / 2 - 0.93), 47 - 2 * dip, 4);
  return { hip, chest, leap, yaw };
}

// Use fixed endpoints in world space so hip and shoulder movement cannot
// steer the staff in midair. The apex is halfway between successive hands.
const airBeats = 0.56;
const release = stance(-PI * airBeats).chest;
const landing = stance(PI * airBeats).chest;
function parabola(side: number, elapsed: number) {
  const u = 0.5 + elapsed / (2 * airBeats);
  const seconds = airBeats * 2 * beatLength;
  return point(
    release.x + (landing.x - release.x) * u + side * 23 * (2 * u - 1),
    release.y + (landing.y - release.y) * u + 45 + 0.5 * 981 * seconds ** 2 * u * (1 - u),
    release.z + 32,
  );
}

export function pose(time: number) {
  const beats = time / beatLength;
  const cycle = Math.floor(beats / 8);
  const count = beats - cycle * 8;
  const side = cycle % 2 === 0 ? 1 : -1;
  const pulse = PI * beats;
  const { hip, chest, leap, yaw } = stance(pulse);
  const look = 0.73 * sin(pulse / 8 + 0.39) + 0.27 * sin(pulse / 2 - 0.48);
  const head = shift(chest, look * 5, 18.5 + sin(pulse - 0.33) * 1.6, 3);
  const shoulder = (s: number) =>
    shift(chest, s * 21 * cos(yaw), s * 4 * sin(pulse / 2), -s * 21 * sin(yaw));
  const leg = (s: number) => {
    const up = Math.max(0, -s * sin(pulse / 2 - 0.54)) ** 6;
    const lift = (1 + cos(pulse / 4)) * 0.5 * up;
    const ankle = point(s * (45 - 22 * lift), 7 + 21 * lift + 8 * leap, s * 6 + 14 * lift);
    const joint = shift(hip, 12 * s, -1, -s * 6 * sin(yaw));
    const knee = bend(joint, ankle, point(s * 0.8, -0.2, 1), 45, 43);
    return { joint, knee, ankle, s, lift };
  };
  // The staff changes hands in the air. Approach and follow-through blend
  // into the same trajectory on both sides of the eight-beat boundary.
  const toCatch = Math.min(count, 8 - count);
  const flight = Math.max(0, 1 - (toCatch / airBeats) ** 2);
  const reach = 1 - Math.min(1, Math.max(0, (toCatch - airBeats) / 1.26));
  const arc = reach * reach * (3 - 2 * reach);
  const roll = sin(PI * count * 0.5 - 0.81);
  const hold = shift(
    chest,
    side * ((36 + roll * 22) * (1 - arc) + arc * 23),
    (10 + 34 * sin(PI * count * 0.5 + 0.65)) * (1 - arc) + arc * 45,
    44 - 12 * arc,
  );

  const arm = (s: number) => {
    const joint = shoulder(s);
    const free = shift(joint, s * (50 + 9 * cos(pulse / 2)), 9 + 26 * sin(pulse * 0.5 - 1.45), 6);
    const reaching = shift(chest, 31 * s, 46 + 7 * flight, 30);
    const target =
      s === side
        ? move(hold, shift(reaching, -hold.x, -hold.y, -hold.z), flight)
        : move(free, shift(reaching, -free.x, -free.y, -free.z), arc);
    const vec = shift(target, -joint.x, -joint.y, -joint.z);
    const hand = move(joint, unit(vec), Math.min(hypot(vec.x, vec.y, vec.z), 68));
    const elbow = bend(joint, hand, point(s * 0.52, -1, -0.76), 32, 37);
    return { joint, elbow, hand, s, grip: s === side && flight === 0 };
  };
  const left = arm(-1),
    right = arm(1);
  const pivot =
    flight > 0
      ? parabola(count < 4 ? side : -side, count < 4 ? count : count - 8)
      : side === 1
        ? right.hand
        : left.hand;
  const spin = 1.48 + beats * PI * 1.5 + 0.72 * sin(pulse / 2) + 0.55 * sin(pulse * 0.25);
  const turn = 0.74 * sin(pulse * 0.5 - 0.5);
  const tip = (s: number) =>
    shift(
      pivot,
      60 * s * cos(spin) * cos(turn),
      60 * s * sin(spin),
      60 * s * cos(spin) * sin(turn),
    );
  return {
    hip,
    chest,
    head,
    look,
    yaw,
    left,
    right,
    legs: [leg(-1), leg(1)],
    ends: [tip(1), tip(-1)],
    time,
    flight,
  };
}

export type Pose = ReturnType<typeof pose>;
