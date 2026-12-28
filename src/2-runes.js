/* ---------- runes: each is one stroke, drawn in either direction, at any size ---------- */
const arcPts = (a, b, n, r = 1) =>
  Array.from({ length: n }, (_, i) => {
    const t = a + ((b - a) * i) / (n - 1);
    return [Math.cos(t) * r, Math.sin(t) * r];
  });
/* fix: what to say when a stroke is not clean, one for each fault readRune looks for */
const RUNES = {
  E: {
    name: 'Ember',
    c: '#ff9670',
    note: 293.7,
    how: 'a peak',
    fix: ['Put the tip halfway between the two ends.', 'End as low as you began.'],
    text: 'Bursts and burns.',
    pts: [
      [-0.85, 0.85],
      [0, -0.85],
      [0.85, 0.85],
    ],
  },
  F: {
    name: 'Frost',
    c: '#8fd8f7',
    note: 349.2,
    how: 'a valley',
    fix: ['Put the tip halfway between the two ends.', 'End as high as you began.'],
    text: 'Slows what it touches, and freezes in numbers.',
    pts: [
      [-0.85, -0.85],
      [0, 0.85],
      [0.85, -0.85],
    ],
  },
  S: {
    name: 'Stone',
    c: '#e0c69c',
    note: 220,
    how: 'a line down',
    fix: ['Keep the line straight.', 'Keep it upright.'],
    text: 'One heavy blow, or something solid in the way.',
    pts: [
      [0, -1],
      [0, 1],
    ],
  },
  G: {
    name: 'Gale',
    c: '#a5e8c2',
    note: 392,
    how: 'a line across',
    fix: ['Keep the line straight.', 'Keep it level.'],
    text: 'A cone of wind. Throws flyers back, but on its own it cannot move a foe that walks.',
    pts: [
      [-1, 0],
      [1, 0],
    ],
  },
  Z: {
    name: 'Storm',
    c: '#ffd659',
    note: 440,
    how: 'a zigzag',
    fix: ['Make both corners equally sharp.'],
    text: 'Lightning that jumps from foe to foe.',
    pts: [
      [-0.75, -0.8],
      [0.75, -0.8],
      [-0.75, 0.8],
      [0.75, 0.8],
    ],
  },
  M: {
    name: 'Moon',
    c: '#cdb2fa',
    note: 523.3,
    how: 'a crescent',
    fix: ['Put the widest part of the curve halfway down.', 'End straight above or below where you began.'],
    text: 'Draws foes together and leaves them open to harm.',
    pts: arcPts(-1.05, -5.23, 15).map(([x, y]) => [x + 0.25, y]),
  },
  O: {
    name: 'Sun',
    c: '#fff0b4',
    note: 587.3,
    how: 'a circle',
    fix: ['Bring the end round to where you began.', 'Keep the curve even all the way round.'],
    text: 'Light that strikes through and dazzles. A dazzled foe does half the harm to the wall.',
    pts: arcPts(-Math.PI / 2, Math.PI * 1.5, 25),
  },
};
const ORDER = 'EFSGZMO',
  keyOf = l => [...l].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b)).join('');

/* even spacing along a path */
function resample(p, n) {
  const out = [p[0]];
  let len = 0;
  for (let i = 1; i < p.length; i++) len += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
  const gap = len / (n - 1);
  let left = gap,
    a = p[0];
  for (let i = 1; i < p.length; i++) {
    let b = p[i],
      d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    while (d >= left && out.length < n) {
      a = [a[0] + ((b[0] - a[0]) * left) / d, a[1] + ((b[1] - a[1]) * left) / d];
      out.push(a);
      d -= left;
      left = gap;
    }
    left -= d;
    a = b;
  }
  while (out.length < n) out.push(p[p.length - 1]);
  return out;
}
const graded = (k, top, ...lost) => ({
  k,
  q: clamp(
    lost.reduce((s, v) => s - v, top),
    0,
    1,
  ),
  why: lost.indexOf(Math.max(...lost)),
});
/* Reads a stroke by how it bends, so size, slant and direction do not matter.
   No bend: a line. One bend: whichever way it points. Two opposite bends: Storm. All the way round: Sun.
   Returns the rune, how clean it was from 0 to 1, and which of the rune's faults cost it most. */
function readRune(raw) {
  let len = 0;
  for (let i = 1; i < raw.length; i++) len += Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]);
  if (raw.length < 3 || len < 34) return null;
  let p = resample(raw, 40);
  for (let k = 0; k < 2; k++)
    p = p.map((q, i) =>
      i && i < 39 ? [(p[i - 1][0] + 2 * q[0] + p[i + 1][0]) / 4, (p[i - 1][1] + 2 * q[1] + p[i + 1][1]) / 4] : q,
    );
  const a = p[0],
    b = p[39],
    dx = b[0] - a[0],
    dy = b[1] - a[1],
    chord = Math.hypot(dx, dy) || 1;
  const xs = p.map(q => q[0]),
    ys = p.map(q => q[1]),
    bw = Math.max(...xs) - Math.min(...xs),
    bh = Math.max(...ys) - Math.min(...ys),
    diag = Math.hypot(bw, bh);
  let far = 0,
    at = 20;
  p.forEach((q, i) => {
    const d = Math.abs((q[0] - a[0]) * dy - (q[1] - a[1]) * dx) / chord;
    if (d > far) {
      far = d;
      at = i;
    }
  });
  if (chord > len * 0.84 && far < chord * 0.17) {
    const flat = Math.abs(dx) > Math.abs(dy),
      off = Math.atan2(Math.min(Math.abs(dx), Math.abs(dy)), Math.max(Math.abs(dx), Math.abs(dy))) / (Math.PI / 4);
    return graded(flat ? 'G' : 'S', 1.1, (far / chord) * 2.5, off * 0.6);
  }
  /* running total of how far the stroke has turned */
  let sum = 0,
    lo = 0,
    hi = 0,
    up = 0,
    dn = 0,
    was = null;
  for (let i = 3; i < 36; i++) {
    const g = Math.atan2(p[i + 1][1] - p[i][1], p[i + 1][0] - p[i][0]);
    if (was !== null) {
      let d = g - was;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      sum += d;
      up = Math.max(up, sum - lo);
      dn = Math.max(dn, hi - sum);
      lo = Math.min(lo, sum);
      hi = Math.max(hi, sum);
    }
    was = g;
  }
  const turn = Math.max(up, dn),
    gap = chord / diag;
  if (Math.min(up, dn) > 1.05) return graded('Z', 1.15, (Math.abs(up - dn) / turn) * 0.9);
  if (turn > 4.5 || (turn > 3.6 && gap < 0.36)) {
    const cx = xs.reduce((s, v) => s + v, 0) / 40,
      cy = ys.reduce((s, v) => s + v, 0) / 40,
      r = p.map(q => Math.hypot(q[0] - cx, q[1] - cy)),
      m = r.reduce((s, v) => s + v, 0) / 40,
      dev = Math.sqrt(r.reduce((s, v) => s + (v - m) ** 2, 0) / 40) / m;
    return graded('O', 1.15, gap * 0.7, dev * 1.8);
  }
  const vx = p[at][0] - (a[0] + b[0]) / 2,
    vy = p[at][1] - (a[1] + b[1]) / 2;
  if (Math.abs(vy) >= Math.abs(vx))
    return graded(vy < 0 ? 'E' : 'F', 1.15, Math.abs(vx / vy) * 0.7, (Math.abs(dy) / diag) * 0.8);
  return graded('M', 1.15, Math.abs(vy / vx) * 0.7, (Math.abs(dx) / diag) * 0.8);
}
/* the finished rune as evenly spaced points, running the same way as the stroke */
const GLYPH = Object.fromEntries(Object.entries(RUNES).map(([k, r]) => [k, resample(r.pts, 40)]));
function matchWay(p, k) {
  const g = GLYPH[k];
  if (k === 'O') {
    /* start the circle where the finger did, and turn the same way */
    const mx = p.reduce((s, q) => s + q[0], 0) / 40,
      my = p.reduce((s, q) => s + q[1], 0) / 40,
      a0 = Math.atan2(p[0][1] - my, p[0][0] - mx);
    let w = 0;
    for (let i = 1; i < 40; i++) w += (p[i - 1][0] - mx) * (p[i][1] - my) - (p[i - 1][1] - my) * (p[i][0] - mx);
    return Array.from({ length: 40 }, (_, i) => {
      const t = a0 + (Math.sign(w || 1) * i * Math.PI * 2) / 39;
      return [Math.cos(t), Math.sin(t)];
    });
  }
  if (k === 'M') {
    const flip = p[20][0] > (p[0][0] + p[39][0]) / 2 ? -1 : 1,
      h = g.map(([x, y]) => [x * flip, y]);
    return (p[39][1] - p[0][1]) * (h[39][1] - h[0][1]) < 0 ? h.reverse() : h;
  }
  const fw = (p[39][0] - p[0][0]) * (g[39][0] - g[0][0]) + (p[39][1] - p[0][1]) * (g[39][1] - g[0][1]);
  return fw < 0 ? [...g].reverse() : g;
}
