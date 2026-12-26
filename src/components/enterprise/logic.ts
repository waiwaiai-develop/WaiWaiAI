export const requests = [
  {
    part: 'アルミ製ハウジング',
    code: 'AH-204',
    qty: 360,
    material: 3150,
    minutes: 16,
    finish: 730,
    setup: 75000,
    capacity: 110,
    days: 4,
  },
  {
    part: 'ステンレス製シャフト',
    code: 'SS-508',
    qty: 260,
    material: 5500,
    minutes: 23,
    finish: 890,
    setup: 96000,
    capacity: 61,
    days: 5,
  },
  {
    part: '精密ギア',
    code: 'GR-130',
    qty: 680,
    material: 1830,
    minutes: 9,
    finish: 480,
    setup: 128000,
    capacity: 168,
    days: 4,
  },
];
export function schedule(index: number, qty: number, margin: number, extra: boolean) {
  const item = requests[index];
  const slots = Array.from({ length: 8 }, (_, i) =>
    Math.floor(item.capacity * [0.6, 1, 0.8, 1, 1, 1, 1, 1][i]),
  );
  const daily = slots.map((n) => n + (extra ? Math.round(item.capacity * 0.32) : 0));
  let left = qty;
  const days = daily.map((n) => {
    const used = Math.min(left, n);
    left -= used;
    return used;
  });
  const lead = days.filter(Boolean).length;
  const materials = item.material * qty;
  const machining = item.minutes * qty * 90;
  const finish = item.finish * qty;
  const overtime =
    days.reduce((sum, n, i) => sum + Math.max(0, n - slots[i]), 0) * item.minutes * 35;
  const cost = materials + machining + finish + overtime + item.setup;
  const unit = Math.ceil(cost / (1 - margin / 100) / qty);
  const total = unit * qty;
  return {
    total,
    unit,
    profit: total - cost,
    cost,
    days,
    lead,
    late: lead > item.days || left > 0,
    left,
    rows: [
      ['材料費', materials],
      ['加工費', machining],
      ['表面処理', finish],
      ['段取り費', item.setup],
      ['増産分の割増', overtime],
    ] as const,
  };
}
export const listings = [
  {
    name: '海岸通り 302',
    rent: 11,
    walk: 6,
    plan: '1LDK',
    area: 41,
    open: true,
    feature: '南向きのリビング',
  },
  {
    name: '緑道沿い 205',
    rent: 10,
    walk: 9,
    plan: '1LDK',
    area: 39,
    open: true,
    feature: '独立したワークスペース',
  },
  {
    name: '駅前通り 701',
    rent: 13,
    walk: 3,
    plan: '2LDK',
    area: 55,
    open: true,
    feature: '駅直結のエントランス',
  },
  {
    name: '公園西 403',
    rent: 11,
    walk: 5,
    plan: '1LDK',
    area: 40,
    open: false,
    feature: '公園向きのバルコニー',
  },
];
export function matches(budget: number, walk: number) {
  return listings.filter((row) => row.open && row.rent <= budget && row.walk <= walk);
}
export const stores = [
  { name: '駅前店', sales: 840, staff: 268, stock: 9, needed: 48 },
  { name: '中央店', sales: 926, staff: 214, stock: 83, needed: 41 },
  { name: '港店', sales: 608, staff: 183, stock: 22, needed: 40 },
  { name: '南店', sales: 773, staff: 176, stock: 58, needed: 36 },
  { name: '空港店', sales: 1010, staff: 247, stock: 75, needed: 52 },
];
export function balance(to: number, from: number, units: number, hours: number) {
  const dest = stores[to],
    origin = stores[from];
  const limit = Math.max(0, Math.min(dest.needed - dest.stock, origin.stock - origin.needed));
  const moved = Math.min(limit, Math.max(0, units));
  const transfer = moved ? moved * 2500 - 1800 : 0;
  const labor = hours * 1800;
  const total = stores.reduce((sum, row) => sum + row.sales, 0);
  const payroll = stores.reduce((sum, row) => sum + row.staff, 0);
  return {
    limit,
    moved,
    transfer,
    labor,
    total,
    payroll,
    gain: transfer + labor,
    profit: (total * 0.54 - payroll - 764) * 10000,
  };
}
export function license(monthly: number, accounts: number, active: number) {
  const sales = monthly * accounts;
  const costs = 180000 + active * accounts * 750;
  const contribution = monthly - active * 750;
  return {
    sales,
    costs,
    profit: sales - costs,
    threshold: contribution > 0 ? Math.ceil(180000 / contribution) : null,
  };
}
