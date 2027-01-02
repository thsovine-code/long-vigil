/* ---------- runes: each is one stroke, drawn in either direction, at any size ---------- */
const arcPts = (a, b, n, r = 1) =>
  Array.from({ length: n }, (_, i) => {
    const t = a + ((b - a) * i) / (n - 1);
    return [Math.cos(t) * r, Math.sin(t) * r];
  });
/* fix: what to say when a stroke is not clean, one for each fault readRune looks for. after: the winter that has to be won before the rune can be learned */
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
    text: 'Draws foes together and leaves them open to harm, so cast it before a larger spell.',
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
  P: {
    name: 'Plant',
    after: 2,
    c: '#6fc25a',
    note: 261.6,
    how: 'a leaf with a stem',
    fix: ['Loop round and cross your line near the end, with both ends pointing sideways.'],
    text: 'Hardly harms. It holds foes that walk, and readies them or the ground for your next spell.',
    pts: smooth(
      resample(
        [
          [-1, 0.62],
          [-0.5, 0.3],
          [0, -0.14],
          [0.28, -0.4],
          [0.55, -0.5],
          [0.82, -0.36],
          [0.95, 0],
          [0.82, 0.36],
          [0.55, 0.5],
          [0.28, 0.4],
          [0, 0.14],
          [-0.5, -0.3],
          [-1, -0.62],
        ],
        40,
      ),
    ),
  },
  I: {
    name: 'Metal',
    after: 4,
    c: '#8f9fb5',
    note: 196,
    how: 'a square corner',
    fix: ['Make one side upright and the other level, about as long as each other.'],
    text: 'Builds things that stand and work for you, such as turrets, fans and pylons.',
    pts: [
      [-0.75, -0.85],
      [-0.75, 0.75],
      [0.85, 0.75],
    ],
  },
};
const ORDER = 'EFSGZMOPI',
  keyOf = l => [...l].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b)).join('');

/* ---------- joined strokes: two runes drawn without lifting ----------
   Two rules make all nine. A rune drawn twice is that rune doubled, and a loop adds Sun */
const JOINS = {
  EE: {
    how: 'two peaks',
    fix: ['Make the two peaks the same height.'],
    pts: [
      [-1, 0.7],
      [-0.5, -0.7],
      [0, 0.7],
      [0.5, -0.7],
      [1, 0.7],
    ],
  },
  FF: {
    how: 'two valleys',
    fix: ['Make the two valleys the same depth.'],
    pts: [
      [-1, -0.7],
      [-0.5, 0.7],
      [0, -0.7],
      [0.5, 0.7],
      [1, -0.7],
    ],
  },
  ZZ: {
    how: 'a long zigzag',
    fix: ['Keep the three lines across the same length.'],
    pts: [
      [-0.7, -1],
      [0.7, -1],
      [-0.7, 0],
      [0.7, 0],
      [-0.7, 1],
      [0.7, 1],
    ],
  },
  MM: {
    how: 'a spiral',
    fix: ['Go twice around, with an even gap between the rings.'],
    pts: Array.from({ length: 50 }, (_, i) => {
      const a = (i / 49) * 4.3 * Math.PI - Math.PI / 2,
        r = 0.12 + (0.88 * i) / 49;
      return [Math.cos(a) * r, Math.sin(a) * r];
    }),
  },
  OO: {
    how: 'a figure eight',
    fix: ['Make both rings the same size.'],
    pts: Array.from({ length: 48 }, (_, i) => {
      const t = Math.PI / 2 + (i / 47) * TAU;
      return [Math.sin(2 * t) * 0.55, -Math.cos(t)];
    }),
  },
  EO: {
    how: 'a peak with a loop at its tip',
    fix: ['Put the loop right at the tip, with even legs below it.'],
    pts: [[-0.75, 1], ...arcPts(Math.PI * 0.15, -Math.PI * 1.15, 22, 0.42).map(([x, y]) => [x, y - 0.5]), [0.75, 1]],
  },
  FO: {
    how: 'a valley with a loop at its tip',
    fix: ['Put the loop right at the tip, with even legs above it.'],
    pts: [[-0.75, -1], ...arcPts(-Math.PI * 0.15, Math.PI * 1.15, 22, 0.42).map(([x, y]) => [x, y + 0.5]), [0.75, -1]],
  },
  SO: {
    how: 'a line down with a loop',
    fix: ['Put the loop halfway down, on one side of the line.'],
    pts: [[-0.35, -1.1], ...arcPts(Math.PI, -Math.PI, 24, 0.4).map(([x, y]) => [x + 0.05, y]), [-0.35, 1.1]],
  },
  GO: {
    how: 'a line across with a loop',
    fix: ['Put the loop halfway across, on one side of the line.'],
    pts: [[-1.1, 0.35], ...arcPts(Math.PI / 2, -Math.PI * 1.5, 24, 0.4).map(([x, y]) => [x, y - 0.05]), [1.1, 0.35]],
  },
};
/* how a stroke looks and what it is called: a rune, or a joined pair, which goes by the name of its spell */
const formOf = k => RUNES[k] || { ...JOINS[k], name: SPELLS[k][0] };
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
/* takes the shake out of a stroke. The ends stay where they are */
function smooth(p) {
  for (let k = 0; k < 2; k++)
    p = p.map((q, i) =>
      i && i < p.length - 1
        ? [(p[i - 1][0] + 2 * q[0] + p[i + 1][0]) / 4, (p[i - 1][1] + 2 * q[1] + p[i + 1][1]) / 4]
        : q,
    );
  return p;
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
  const p = smooth(resample(raw, 40)),
    a = p[0],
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
  if (turn > 4.5 || (turn > 3.75 && gap < 0.45)) {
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
/* runes told by their shape, not by how they bend */
const SHAPED = 'PI';
/* the finished rune as evenly spaced points, running the same way as the stroke */
const GLYPH = Object.fromEntries(Object.entries({ ...RUNES, ...JOINS }).map(([k, r]) => [k, resample(r.pts, 40)]));
function matchWay(p, k) {
  const g = GLYPH[k];
  if (JOINS[k] || SHAPED.includes(k)) return matchJoin(p, k).g;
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

/* ---------- reading a joined stroke ---------- */
/* where two pieces of a stroke cross, if they do */
function crossing(a, b, c, d) {
  const rx = b[0] - a[0],
    ry = b[1] - a[1],
    sx = d[0] - c[0],
    sy = d[1] - c[1],
    q = rx * sy - ry * sx;
  if (!q) return null;
  const t = ((c[0] - a[0]) * sy - (c[1] - a[1]) * sx) / q,
    u = ((c[0] - a[0]) * ry - (c[1] - a[1]) * rx) / q;
  return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? [a[0] + t * rx, a[1] + t * ry] : null;
}
/* The longest loop in a stroke, if it has one. size: how long it is. m, n: how long the two ends that stick out of it are.
   u, v: the ways they point, and along: how alike those are, from 1 for the same way to -1 for opposite */
function loopOf(p) {
  const last = p.length - 1;
  let l = null;
  for (let i = 0; i < last; i++)
    for (let j = i + 4; j < last; j++)
      if (!l || j - i > l.j - l.i) {
        const at = crossing(p[i], p[i + 1], p[j], p[j + 1]);
        if (at) l = { i, j, at };
      }
  if (!l) return null;
  const out = q => {
      const x = q[0] - l.at[0],
        y = q[1] - l.at[1],
        d = Math.hypot(x, y) || 1;
      return [x / d, y / d];
    },
    u = out(p[0]),
    v = out(p[last]);
  return { size: l.j - l.i, m: l.i, n: last - l.j, u, v, along: u[0] * v[0] + u[1] * v[1] };
}
/* the turns of a stroke, one after another: how far it bends one way before it bends back. Small wavers do not count */
function swings(p) {
  const out = [];
  let sum = 0,
    was = null,
    lo = 0,
    hi = 0,
    dir = 0,
    from = 0,
    peak = 0;
  for (let i = 3; i < p.length - 4; i++) {
    const g = Math.atan2(p[i + 1][1] - p[i][1], p[i + 1][0] - p[i][0]);
    if (was !== null) sum += Math.atan2(Math.sin(g - was), Math.cos(g - was));
    was = g;
    if (!dir) {
      lo = Math.min(lo, sum);
      hi = Math.max(hi, sum);
      if (sum - lo > 1.2 || hi - sum > 1.2) {
        dir = sum - lo > 1.2 ? 1 : -1;
        from = dir > 0 ? lo : hi;
        peak = sum;
      }
    } else if ((sum - peak) * dir > 0) peak = sum;
    else if ((peak - sum) * dir > 1.2) {
      out.push(peak - from);
      from = peak;
      peak = sum;
      dir = -dir;
    }
  }
  if (dir) out.push(peak - from);
  return out;
}
/* Reads a joined stroke, or gives null and leaves it to readRune. Size, slant, direction and mirroring do not matter */
function joinOf(raw) {
  const N = 56,
    p = smooth(resample(raw, N)),
    a = p[0],
    b = p[N - 1],
    xs = p.map(q => q[0]),
    ys = p.map(q => q[1]),
    bw = Math.max(...xs) - Math.min(...xs),
    bh = Math.max(...ys) - Math.min(...ys),
    diag = Math.hypot(bw, bh),
    ends = Math.hypot(a[0] - b[0], a[1] - b[1]) / diag;
  const sw = swings(p),
    way = d => sw.reduce((s, v) => s + Math.max(0, v * d), 0),
    /* how far a point is from the middle. The inner end of a spiral is close to it */
    depth = q =>
      Math.hypot(q[0] - (Math.max(...xs) + Math.min(...xs)) / 2, q[1] - (Math.max(...ys) + Math.min(...ys)) / 2) / diag;
  /* a thin zigzag is only a line that shook */
  if (Math.min(bw, bh) > diag * 0.3 && sw.length > 2 && sw.slice(0, 4).every(v => Math.abs(v) > 1.35)) {
    if (sw.length > 3) return 'ZZ';
    if (Math.abs(a[0] - b[0]) > diag * 0.5) {
      const tips = (p[Math.round(N * 0.25)][1] + p[Math.round(N * 0.75)][1]) / 2;
      return tips < (p[N >> 1][1] + (a[1] + b[1]) / 2) / 2 ? 'EE' : 'FF';
    }
  }
  if (sw.length === 1 && Math.abs(sw[0]) > (Math.min(depth(a), depth(b)) < 0.32 ? 7 : 9.4)) return 'MM';
  const l = loopOf(p);
  /* an eight is a full turn one way and then the other. It crosses itself, unless it starts and ends right where it would */
  if ((l || ends < 0.45) && way(1) > 2.5 && way(-1) > 2.5 && way(1) + way(-1) > 7) return 'OO';
  if (!l) return null;
  const { m, n, u, v, along } = l;
  if (l.size < 8 || m + n < N * 0.3 || Math.min(m, n) < N * 0.09) return null;
  if (along < -0.6) return Math.abs(u[0] - v[0]) > Math.abs(u[1] - v[1]) ? 'GO' : 'SO';
  if (Math.abs(u[0] + v[0]) > Math.abs(u[1] + v[1])) return null;
  /* ends that curl back to meet are the other half of an eight */
  if (ends < 0.32 && sw.length > 1) return 'OO';
  return u[1] + v[1] > 0 ? 'EO' : 'FO';
}
/* a shape and its mirror images. Only a corner may also stand on its head */
const WAYS = [
  [1, 1],
  [-1, 1],
  [1, -1],
  [-1, -1],
];
/* the finished shape laid the same way round as the stroke, and how far the stroke strays from it as a share of its size */
function matchJoin(p, k) {
  const fit = l => {
      const xs = l.map(q => q[0]),
        ys = l.map(q => q[1]),
        x = (Math.max(...xs) + Math.min(...xs)) / 2,
        y = (Math.max(...ys) + Math.min(...ys)) / 2,
        s = Math.max(Math.max(...xs) - x, Math.max(...ys) - y) || 1;
      return l.map(q => [(q[0] - x) / s, (q[1] - y) / s]);
    },
    a = fit(p),
    g = fit(GLYPH[k]),
    n = p.length,
    best = { g, stray: 9 };
  for (const [mx, my] of k === 'I' ? WAYS : WAYS.slice(0, 2))
    /* an eight may start anywhere along itself */
    for (let from = 0; from < (k === 'OO' ? n : 1); from += 3)
      for (const l of [g, [...g].reverse()]) {
        const way = l.map((_, i) => [l[(i + from) % n][0] * mx, l[(i + from) % n][1] * my]),
          stray = way.reduce((s, q, i) => s + hyp(a[i][0] - q[0], a[i][1] - q[1]), 0) / n;
        if (stray < best.stray) Object.assign(best, { g: way, stray });
      }
  return best;
}
/* how clean a stroke is as the shape k, told the way readRune tells a rune */
const shaped = (raw, k) => ({ k, q: clamp(1.15 - matchJoin(resample(raw, 40), k).stray * 1.2, 0, 1), why: 0 });
/* Plant is a loop whose ends cross and point sideways, and so is told apart from Sun and from the loops on joined strokes */
function isLeaf(p) {
  const l = loopOf(p),
    N = p.length;
  if (!l || l.size < 8 || l.m + l.n < N * 0.16 || Math.min(l.m, l.n) < N * 0.05) return false;
  return l.along >= -0.6 && Math.abs(l.u[0] + l.v[0]) > Math.abs(l.u[1] + l.v[1]);
}
/* Metal is two straight sides, one upright and one level. Ember and Frost lean both of theirs */
function isCorner(p) {
  const [x, y] = [0, 1].map(d => p.map(q => q[d])),
    bw = Math.max(...x) - Math.min(...x),
    bh = Math.max(...y) - Math.min(...y),
    diag = Math.hypot(bw, bh),
    last = p.length - 1;
  if (Math.min(bw, bh) < diag * 0.3) return false;
  /* how far the stroke strays from a straight line between two of its points */
  const off = (i, j) => {
      const a = p[i],
        b = p[j],
        len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return p
        .slice(i + 1, j)
        .reduce((s, q) => s + (((q[0] - a[0]) * (b[1] - a[1]) - (q[1] - a[1]) * (b[0] - a[0])) / len) ** 2, 0);
    },
    steep = (a, b) => Math.atan2(Math.abs(b[1] - a[1]), Math.abs(b[0] - a[0]));
  let at = 0,
    least = Infinity;
  for (let i = 6; i < last - 5; i++) {
    const e = off(0, i) + off(i, last);
    if (e < least) {
      least = e;
      at = i;
    }
  }
  if (Math.sqrt(least / p.length) > diag * 0.06) return false;
  const sides = [steep(p[0], p[at]), steep(p[at], p[last])];
  return Math.max(...sides) > Math.PI / 3 && Math.min(...sides) < Math.PI / 6;
}
/* What a stroke says to someone who knows these runes: a joined pair if they know both, or else one rune.
   Plant and Metal are only looked for by those who know them, so their shapes are in nobody else's way */
function readStroke(raw, known) {
  const r = readRune(raw);
  if (!r) return r;
  const k = joinOf(raw),
    p = smooth(resample(raw, 56));
  if (!k && known.includes('P') && isLeaf(p)) return shaped(raw, 'P');
  if (k && [...k].every(x => known.includes(x))) return shaped(raw, k);
  return known.includes('I') && isCorner(p) ? shaped(raw, 'I') : r;
}
