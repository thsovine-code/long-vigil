/* ---------- the town, 4: the map ---------- */
const MAP = {
  key: '',
  pal: '',
  m: {},
  got: [],
  walk: [],
  guard: [],
  still: [],
  spr: {},
  way: new Set(),
  pop: null,
  wall: { pts: [] },
  hw: 12,
};
/* a drawing kept as a picture, sharp enough for the closest view */
function sprite(key, list, col, w = 30, up = 54, dn = 18, eve = 0) {
  const s = MAP.spr[key];
  if (s) return s;
  const K = 3,
    q = document.createElement('canvas');
  q.width = w * 2 * K;
  q.height = (up + dn) * K;
  const g = q.getContext('2d');
  g.scale(K, K);
  g.translate(w, up);
  paint(g, list, col, eve);
  return (MAP.spr[key] = { q, w, up, dn });
}
const stamp = (g, s, x, y, k = 1, ky = k) =>
  g.drawImage(s.q, x - s.w * k, y - s.up * ky, s.w * 2 * k, (s.up + s.dn) * ky);
/* a tree of the woods, s high: a pine in three tiers, or a round one */
const TREE = [
  o => {
    o.push(['d', 'M-6 0a8 3 0 1 0 16 0a8 3 0 1 0-16 0z'], ['o', 'M-1.2 0V-5H1.2V0z']);
    for (const [y, w, h] of [
      [-3, 8, 11],
      [-9, 6.4, 10],
      [-15, 4.6, 9],
    ])
      o.push(
        [
          'l',
          `M${-w} ${y}Q${-w * 0.3} ${y - h * 0.4} 0 ${y - h}Q${w * 0.3} ${y - h * 0.4} ${w} ${y}Q${w / 2} ${y + 1.6} 0 ${y + 0.6}Q${-w / 2} ${y + 1.6} ${-w} ${y}z`,
        ],
        [
          'm',
          `M${w * 0.1} ${y + 0.7}L0 ${y - h}Q${w * 0.3} ${y - h * 0.4} ${w} ${y}Q${w / 2} ${y + 1.6} ${w * 0.1} ${y + 0.7}z`,
        ],
        ['j', `M${-w} ${y}Q${-w * 0.3} ${y - h * 0.4} 0 ${y - h}Q${-w * 0.16} ${y - h * 0.3} ${-w * 0.5} ${y + 1}z`],
      );
  },
  o => {
    o.push(
      ['d', 'M-6 0a9 3.300 0 1 0 18 0a9 3.300 0 1 0-18 0z'],
      ['o', 'M-1.400 0V-8H1.400V0z'],
      ['m', orb(1, -12.5, 8) + orb(5.5, -9, 4.5)],
      ['l', orb(-1.2, -13.5, 7) + orb(-5, -9.5, 4.2)],
      ['j', orb(-3.2, -16, 3.2) + orb(-6.4, -10.6, 1.8)],
    );
  },
].map(fn => {
  const o = [];
  fn(o);
  return o.map(([k, d]) => [k, new Path2D(d)]);
});
const TOWER = h => {
  const o = [];
  drum(o, 0, 0, 0, 6.5, h, 'o', 'b', 's');
  const [X, Y] = P3(0, 0, h);
  o.push(['t', `M${X - 7.5} ${Y}a7.500 4 0 0 0 15 0v-2.500a7.500 4 0 0 1-15 0z`]);
  for (const x of [-6.5, -2.2, 2.2, 6.5]) {
    const y = Y + 3.7 * Math.sqrt(Math.max(0, 1 - (x / 7.5) ** 2));
    o.push([
      x > 1 ? 's' : 'b',
      pg([X + x - 1.2, y - 2], [X + x + 1.2, y - 2], [X + x + 1.2, y - 5.5], [X + x - 1.2, y - 5.5]),
    ]);
  }
  return o.map(([k, d]) => [k, new Path2D(d)]);
};
const GATE = h => {
  const o = [],
    b = (x, w, t, k) => o.push([k, pg([x - w / 2, 3], [x + w / 2, 3], [x + w / 2, -t], [x - w / 2, -t])]);
  b(0, 17, h + 2, 'b');
  b(4.5, 8, h + 2, 's');
  o.push(['o', `M-5 3V${-h * 0.45}a5 5 0 0 1 10 0V3z`], ['k', `M-3.800 3V${-h * 0.45}a3.800 3.800 0 0 1 7.600 0V3z`]);
  for (const x of [-1.6, 1.2]) b(x, 0.6, h * 0.45 + 2.5, 'o');
  for (const x of [-11, 11]) {
    b(x, 8, h + 7, 'b');
    b(x + 2, 4, h + 7, 's');
    for (const d of [-2.8, 0, 2.8]) b(x + d, 1.8, h + 9.5, d > 1 ? 's' : 'b');
    onL(o, x / IX / 2 - 0.4, -x / IX / 2, h * 0.62, 1.6, 4);
  }
  for (const x of [-5, 0, 5]) b(x, 2.4, h + 4.6, x > 1 ? 's' : 'b');
  return o.map(([k, d]) => [k, new Path2D(d)]);
};
const roadPath = (l, P) => {
  const q = new Path2D();
  for (const r of l)
    r.p.forEach((v, i) => {
      const [x, y] = P ? P(...v) : v;
      i ? q.lineTo(x, y) : q.moveTo(x, y);
    });
  return q;
};
const flat0 = (x, y) => [x, y];
/* how large a building stands: with its own level, and a little with its whole district */
const girth = (id, m, got) => {
  const q = NODE[id];
  return (
    [1.08, 1.04, 1.03, 1, 0.94, 1, 1.04, 1.04][q.tier] *
    (q.kit !== undefined ? 0.95 : 1) *
    (0.84 + (0.2 * Math.min(m[id], q.max)) / q.max) *
    (1 + 0.0032 * got[q.b])
  );
};
const done1 = (m, a) => a === '' || !!m[a];
/* everything that depends on the plan, worked out again only when it changes */
function mapPlan(m = build().r) {
  const key = JSON.stringify([m, keepsakeSpots(m)]);
  if (key === MAP.key) return;
  const old = MAP.key ? MAP.wall.pts : [],
    oldH = MAP.hw;
  MAP.key = key;
  MAP.m = { ...m };
  const got = (MAP.got = BRANCH.map((_, i) =>
    idsOf(m).reduce((n, id) => n + (NODE[id]?.b === i && NODE[id].kit === undefined ? m[id] : 0), 0),
  ));
  const on = TOWN.roads.filter(r => done1(m, r.a) && done1(m, r.b)),
    off = TOWN.roads.filter(r => !on.includes(r));
  MAP.roads = {
    main: roadPath(on.filter(r => r.main)),
    wide: roadPath(on.filter(r => r.main === 2)),
    foot: roadPath(on.filter(r => !r.main)),
    dim: roadPath(off.filter(r => r.main)),
    dimF: roadPath(off.filter(r => !r.main)),
    on,
    /* from each door to its street */
    step: null,
    doors: idsOf(m)
      .filter(id => NODE[id]?.door)
      .map(id => ({ p: [[NODE[id].x, NODE[id].y + 4], NODE[id].door] })),
  };
  MAP.roads.step = roadPath(MAP.roads.doors);
  MAP.tint = BRANCH.map((_, i) => {
    const q = new Path2D();
    for (const id of idsOf(m)) {
      const n = NODE[id];
      if (n.b === i && n.id !== 'twin') {
        /* a patch of its own ground, with no straight edge to it */
        for (let k = 0; k <= 26; k++) {
          const a = (k * TAU) / 26,
            z = 1 + 0.13 * Math.sin(a * 3 + n.x) + 0.09 * Math.sin(a * 5 + n.y);
          q[k ? 'lineTo' : 'moveTo'](n.x + Math.cos(a) * 52 * z, n.y + Math.sin(a) * 37 * z);
        }
      }
    }
    return q;
  });
  MAP.hw = 9 + 18 * tallness(planMax(m), m);
  const w = (MAP.wall = wallLine(m, MAP.hw)),
    still = [];
  const h = MAP.hw,
    n = w.pts.length,
    gates = [];
  /* gates: where a main street carries on past the wall, toward somewhere not built yet */
  for (const r of off.filter(r => r.main && (done1(m, r.a) || done1(m, r.b))))
    for (let i = 1; i < r.p.length; i++)
      for (let j = 0; j < n; j++) {
        const a = r.p[i - 1],
          b = r.p[i],
          c1 = w.pts[j],
          d = w.pts[(j + 1) % n],
          D = (b[0] - a[0]) * (d[1] - c1[1]) - (b[1] - a[1]) * (d[0] - c1[0]);
        if (!D) continue;
        const t = ((c1[0] - a[0]) * (d[1] - c1[1]) - (c1[1] - a[1]) * (d[0] - c1[0])) / D,
          u = ((c1[0] - a[0]) * (b[1] - a[1]) - (c1[1] - a[1]) * (b[0] - a[0])) / D;
        if (t >= 0 && t <= 1 && u >= 0 && u <= 1) {
          const x = a[0] + (b[0] - a[0]) * t,
            y = a[1] + (b[1] - a[1]) * t;
          if (gates.length < 7 && !gates.some(g => hyp(g[0] - x, g[1] - y) < 75)) gates.push([x, y]);
        }
      }
  const hk = Math.round(h),
    stone = nightPaints('#e9dcc6');
  sprite('tw' + hk, TOWER(hk), stone, 12, 44, 8);
  sprite('gt' + hk, GATE(hk), stone, 18, 46, 8);
  /* where the wall has moved, the new stretch rises stone by stone and the old one sinks away */
  const far1 = (l, x, y) =>
      l.every((a, i) => {
        const b = l[(i + 1) % l.length],
          dx = b[0] - a[0],
          dy = b[1] - a[1],
          t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        return hyp(a[0] + dx * t - x, a[1] + dy * t - y) > 9;
      }),
    t0 = performance.now() / 1000,
    grow = old.length && !calm;
  let fresh = 0;
  const rise = grow ? w.pts.map(([x, y]) => (far1(old, x, y) ? 0.2 + fresh++ * 0.022 : -1)) : null,
    up = (i, t) => {
      if (!rise || rise[i] < 0) return 1;
      const u = clamp((t - t0 - rise[i]) / 0.45, 0, 1);
      return u * u * (3 - 2 * u);
    };
  if (grow && n)
    old.forEach((a, i) => {
      const b = old[(i + 1) % old.length],
        x = (a[0] + b[0]) / 2,
        y = (a[1] + b[1]) / 2;
      if (far1(w.pts, x, y))
        still.push({
          x,
          y: Math.max(a[1], b[1]),
          f: (g, t) => {
            const u = 1 - clamp((t - t0) / 0.5, 0, 1);
            if (u > 0) wallPiece(g, a, b, oldH * u * u);
          },
        });
    });
  for (let i = 0; i < n; i++) {
    const a = w.pts[i],
      b = w.pts[(i + 1) % n];
    still.push({
      x: (a[0] + b[0]) / 2,
      y: Math.max(a[1], b[1]) - (b[0] < a[0] ? 6 : 0),
      f: (g, t, P, hx) => {
        const u = Math.min(up(i, t), up((i + 1) % n, t));
        if (u > 0) wallPiece(g, P(...a), P(...b), h * u * hx, P(...w.pts[(i + n - 1) % n]), P(...w.pts[(i + 2) % n]));
      },
    });
    if (i % 3 === 0 && !gates.some(q => hyp(q[0] - a[0], q[1] - a[1]) < 20))
      still.push({
        x: a[0],
        y: a[1] + 1,
        f: (g, t, P, hx) => {
          const u = up(i, t);
          if (u <= 0) return;
          const [x, y] = P(...a);
          stamp(g, MAP.spr['tw' + hk], x, y, 1, u * hx);
          if (u < 1) return;
          if (got[4] > 4) torch(g, x, y - hk * hx - 6, i);
          if (got[4] > 11 && i % 2 === 0) pennant(g, x, y - hk * hx - 5, i, BRANCH[4].c);
        },
      });
  }
  for (const [x, y] of gates)
    still.push({ x, y: y + 2, f: (g, t, P, hx) => stamp(g, MAP.spr['gt' + hk], ...P(x, y), 1, hx) });
  /* how far north the wall stands above each part of town, smoothed: the way to line it up with the wall you hold */
  const tx0 = Math.min(...w.pts.map(a => a[0])),
    tx1 = Math.max(...w.pts.map(a => a[0])),
    tops = [];
  for (let x = tx0 + 6; x < tx1 - 5; x += 8) {
    let y = 1e9;
    for (let i = 0; i < n; i++) {
      const a = w.pts[i],
        b = w.pts[(i + 1) % n];
      if (a[0] <= x !== b[0] <= x) y = Math.min(y, lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0])));
    }
    tops.push(y < 1e9 ? y : tops[tops.length - 1] || 0);
  }
  MAP.tops = tops.map((_, i) => {
    let s = 0,
      k = 0;
    for (let j = -3; j < 4; j++)
      if (tops[i + j] !== undefined) {
        s += tops[i + j];
        k++;
      }
    return s / k;
  });
  MAP.tx = [tx0, tx1];
  /* buildings: larger with each level, and a little larger again as their whole district grows */
  for (const id of idsOf(m)) {
    const q = NODE[id];
    if (!q || id === 'twin') continue;
    const full = m[id] >= q.max,
      mark = q.tier === 4,
      k = girth(id, m, got),
      s = stageOf(id, m[id]),
      /* two evenings, by turns */
      look = eve =>
        sprite(id + s + eve, art(id, m[id]), nightPaints(q.c), mark ? 52 : 32, mark ? 78 : 60, mark ? 30 : 20, eve);
    still.push({
      id,
      x: q.x,
      y: q.y + 3,
      f: (g, t, P) => {
        const [X, Y] = P(q.x, q.y);
        let ky = k;
        if (MAP.pop?.id === id) {
          const u = Math.min(1, (t - MAP.pop.t) / 0.55);
          ky = k * (1 + (1 - u) ** 2 * -0.8 + Math.sin(u * Math.PI) * 0.1);
          if (u >= 1) MAP.pop = null;
        }
        stamp(g, look(eveAt(q.x + q.y) % 2), X, Y - 2, k, ky);
        if (!full && !mark) {
          g.save();
          g.translate(X, Y - 1);
          g.scale(k, k);
          paint(g, SCAF, nightPaints(q.c));
          g.restore();
        }
        if (q.b === 1 && (m[id] > 1 || mark)) smoke(g, X - 3 * k, Y - (mark ? 48 : 24 + s * 3) * k, t, q.x);
      },
    });
  }
  for (const d of TOWN.decor)
    if (done1(m, d.a) && done1(m, d.b) && got[d.i] >= d.need) {
      const sp = sprite('d' + d.i + d.k, decorArt(d.i, d.k), nightPaints(BRANCH[d.i].c), 16, 26, 9);
      still.push({ x: d.x, y: d.y, f: (g, t, P) => stamp(g, sp, ...P(d.x, d.y), 1.05) });
    }
  for (const { id, at } of keepsakeSpots(m)) {
    const sp = sprite('ask' + id, keepsakeArt(id), nightPaints(BRANCH[ASKS[id].b].c), 16, 32, 8);
    still.push({ x: at[0], y: at[1], f: (g, t, P) => stamp(g, sp, ...P(...at), 1.15) });
  }
  /* growth keeps clear of the wall, and what stands outside is hidden behind it */
  for (const { x, y, k, z } of TOWN.wild) {
    if (w.pts.some(([a, b]) => hyp(a - x, b - y) < 15)) continue;
    const tint = BRANCH[(((Math.atan2(y, x) / TAU) * 6 + 8) % 6) | 0].c;
    still.push({
      x,
      y,
      wild: 1,
      f: (g, t, P) =>
        stamp(
          g,
          sprite(`wild${k}${tint}`, wildArt(k), leafPaints(tint), 14, 30, 6),
          ...P(x, y),
          z * (k === 2 || k === 3 ? 0.85 : 1),
        ),
    });
  }
  MAP.warm = [
    ...idsOf(m)
      .filter(id => NODE[id] && id !== 'twin')
      .map(id => [NODE[id].x, NODE[id].y + 3, PLOT[NODE[id].tier] * 1.75]),
    ...TOWN.decor
      .filter(d => d.k === 0 && done1(m, d.a) && done1(m, d.b) && got[d.i] >= d.need)
      .map(d => [d.x, d.y, 24]),
  ];
  MAP.still = still;
  /* people: more of them as a district fills, in its colors, on its streets */
  const walk = [];
  BRANCH.forEach((_, i) => {
    const l = on.filter(r => r.i === i),
      k = Math.min(8, got[i] ? 1 + Math.floor(got[i] / 5) : 0);
    for (let j = 0; j < k && l.length; j++) {
      const was = MAP.walk.filter(q => q.b === i)[j];
      walk.push(
        was && on.includes(was.r)
          ? was
          : {
              b: i,
              r: pick(l),
              t: R(),
              d: R() < 0.5 ? -1 : 1,
              v: 7 + R() * 7,
              o: (R() - 0.5) * 5,
              ph: R() * 9,
              wait: R() * 3,
            },
      );
    }
  });
  MAP.walk = walk;
  MAP.guard = Array.from({ length: n > 8 ? Math.min(7, Math.floor(got[4] / 4)) : 0 }, (_, i) => ({
    t: ((i + R() * 0.5) / 7) * n,
    v: (i % 2 ? -1 : 1) * (0.24 + R() * 0.12),
    ph: R() * 9,
  }));
}
const torch = (g, x, y, i) => {
  const s = 1 + 0.2 * Math.sin(T * 9 + i * 2);
  g.fillStyle = '#ff8a5c55';
  g.beginPath();
  g.arc(x, y, 5 * s, 0, 7);
  g.fill();
  g.fillStyle = '#ffd98a';
  g.beginPath();
  g.arc(x, y, 1.9 * s, 0, 7);
  g.fill();
};
const pennant = (g, x, y, i, col) => {
  const f = Math.sin(T * 3 + i) * 1.5;
  g.fillStyle = '#6b4a35';
  g.fillRect(x - 0.5, y - 13, 1, 13);
  g.fillStyle = col;
  g.beginPath();
  g.moveTo(x + 0.5, y - 13);
  g.quadraticCurveTo(x + 5, y - 13 + f, x + 10, y - 10.5);
  g.quadraticCurveTo(x + 5, y - 9 + f, x + 0.5, y - 8);
  g.fill();
};
const smoke = (g, x, y, t, i) => {
  for (let k = 0; k < 3; k++) {
    const u = (t * 0.22 + k / 3 + Math.abs(i) * 0.013) % 1;
    g.globalAlpha = 0.34 * (1 - u);
    g.fillStyle = '#f3e2d6';
    g.beginPath();
    g.arc(x + Math.sin(u * 5 + i) * 3 + u * 7, y - u * 26, 2 + u * 4.5, 0, 7);
    g.fill();
  }
  g.globalAlpha = 1;
};
/* one stretch of town wall. Facing you it shows its outside; on the far side of town, its walkway and inside */
const inward = (a, b) => {
  const x = b[0] - a[0],
    y = b[1] - a[1],
    l = hyp(x, y) || 1;
  return [(y / l) * 5, (-x / l) * 3.6];
};
/* before and after are the corners on either side, so neighbors share an edge at each bend */
function wallPiece(g, a, b, h, before, after) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    me = inward(a, b),
    pa = before ? inward(before, a) : me,
    pb = after ? inward(b, after) : me,
    [ax, ay] = [(me[0] + pa[0]) / 2, (me[1] + pa[1]) / 2],
    [bx, by] = [(me[0] + pb[0]) / 2, (me[1] + pb[1]) / 2],
    face = dx > 0,
    left = dy < 0;
  const quad = (p, q, r, s, col) => {
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(...p);
    g.lineTo(...q);
    g.lineTo(...r);
    g.lineTo(...s);
    g.fill();
  };
  const merl = () => {
    for (let k = 0; k < 3; k++) {
      const u = (k + 0.2) / 3,
        v = (k + 0.72) / 3,
        X = a[0] + dx * u,
        Y = a[1] + dy * u - h,
        X2 = a[0] + dx * v,
        Y2 = a[1] + dy * v - h;
      quad(
        [X, Y + 0.6],
        [X2, Y2 + 0.6],
        [X2, Y2 - 3.6],
        [X, Y - 3.6],
        face ? (left ? nightly('#cdbda6') : nightly('#b09c86')) : nightly('#8f7a6b'),
      );
    }
  };
  if (!face) {
    merl();
    quad(
      [a[0], a[1] - h],
      [b[0], b[1] - h],
      [b[0] + bx, b[1] - h + by],
      [a[0] + ax, a[1] - h + ay],
      nightly('#e4d6c0'),
    );
    quad(
      [a[0] + ax, a[1] - h + ay],
      [b[0] + bx, b[1] - h + by],
      [b[0] + bx, b[1] + by],
      [a[0] + ax, a[1] + ay],
      left ? nightly('#a08c79') : nightly('#8b7767'),
    );
  } else {
    quad(
      [a[0], a[1] - h],
      [b[0], b[1] - h],
      [b[0] + bx, b[1] - h + by],
      [a[0] + ax, a[1] - h + ay],
      nightly('#efe2cd'),
    );
    quad(
      [a[0], a[1] - h],
      [b[0], b[1] - h],
      [b[0], b[1] + 1],
      [a[0], a[1] + 1],
      left ? nightly('#cdbda6') : nightly('#b09c86'),
    );
    g.fillStyle = '#4a2036';
    g.globalAlpha = 0.16;
    for (let k = 1; k * 5 < h; k++)
      for (let q = 0; q < 2; q++) {
        const u = (q + 0.15 + (k % 2) * 0.3) / 2,
          X = a[0] + dx * u,
          Y = a[1] + dy * u - h + k * 5;
        g.fillRect(X, Y, Math.abs(dx) * 0.24 + 1.5, 1);
      }
    g.globalAlpha = 1;
    merl();
  }
}
/* People keep to the paving around the square, since the keeper stands in the middle. A street that ends there stops at this ring */
const RING = 40,
  onRing = a => [Math.cos(a) * RING, 4 + Math.sin(a) * RING * 0.6],
  offRing = ([x, y]) => hyp(x, (y - 4) / 0.6) - RING;
/* a place along a street, u from 0 to 1, and which way it runs there */
const along = (r, u) => {
  const i = Math.min(STEPS - 1, (u * STEPS) | 0),
    A = r.p[i],
    B = r.p[i + 1],
    k = u * STEPS - i;
  return [lerp(A[0], B[0], k), lerp(A[1], B[1], k), B[0] - A[0]];
};
/* the part of a street people walk, and its length */
function walkway(r) {
  if (r.walk) return r.walk;
  let u0 = 0,
    u1 = 1;
  while (r.a === '' && u0 < 0.95 && offRing(along(r, u0)) < 0) u0 += 0.005;
  while (r.b === '' && u1 > 0.05 && offRing(along(r, u1)) < 0) u1 -= 0.005;
  const L = r.p.reduce((s, v, i, l) => (i ? s + hyp(v[0] - l[i - 1][0], v[1] - l[i - 1][1]) : 0), 0) || 1;
  return (r.walk = { u0, u1, L });
}
/* one step for someone out walking: along a street, around the square if it leads there, then on along another */
function stroll(a, dt, on) {
  if (a.wait > 0) {
    a.wait -= dt;
    return;
  }
  if (a.arc) {
    a.arc.u = Math.min(1, a.arc.u + (a.v * dt) / (Math.abs(a.arc.d) * RING * 0.8 || 1));
    if (a.arc.u === 1) a.arc = null;
    return;
  }
  const { u0, u1, L } = walkway(a.r);
  a.t = clamp(a.t, u0, u1) + (a.d * a.v * dt) / L;
  if (a.t >= u0 && a.t <= u1) return;
  const end = a.t < u0 ? a.r.a : a.r.b,
    was = a.r;
  a.r = pick(on.filter(r => (r.a === end || r.b === end) && (r.i === a.b || end === ''))) || was;
  const to = walkway(a.r),
    turn = u => {
      const [x, y] = along(...u);
      return Math.atan2((y - 4) / 0.6, x);
    },
    from = [was, clamp(a.t, u0, u1)];
  a.d = a.r.a === end ? 1 : -1;
  a.t = a.r.a === end ? to.u0 : to.u1;
  if (end === '' && a.r !== was) {
    const at = turn(from),
      d = turn([a.r, a.t]) - at;
    /* the shorter way around */
    a.arc = { at, d: Math.atan2(Math.sin(d), Math.cos(d)), u: 0 };
  }
  if (R() < 0.3) a.wait = 1 + R() * 4;
}
/* where someone stands, and which way they face */
function footing(a) {
  const { u0, u1 } = walkway(a.r),
    k = a.arc && a.arc.at + a.arc.d * a.arc.u,
    [x, y, dx] = a.arc ? [...onRing(k), -Math.sin(k) * a.arc.d] : along(a.r, clamp(a.t, u0, u1));
  return [x + a.o, y + a.o * 0.4, a.arc ? dx : dx * a.d];
}
/* which way to look: shared with the invisible buttons laid over the map */
function townMap(dt) {
  const e = $('#tC'),
    w = e.clientWidth,
    h = e.clientHeight;
  if (!w || !eyeT.w) return;
  mapPlan();
  const d = Math.min(devicePixelRatio || 1, 2);
  if (e.width !== Math.round(w * d) || e.height !== Math.round(h * d)) {
    e.width = Math.round(w * d);
    e.height = Math.round(h * d);
  }
  paintTown(e.getContext('2d'), { w, h, d, x: eyeT.x, y: eyeT.y, z: w / eyeT.w, dt, plan: true });
}
/* leaves by night: all much the same green, with flowers in the district's color */
const leafPaints = tint => {
  const set = nightPaints(tint),
    leaf = (a, b) => nightly(blend(a, tint, b), 0.5);
  return {
    ...set,
    l: leaf('#6fa47a', 0.1),
    m: leaf('#3f7058', 0.1),
    j: leaf('#a5cf9c', 0.12),
    t: nightly(blend(tint, '#fff6df', 0.4), 0.2),
  };
};
/* the land around the town by night */
const townDark = p =>
  (DARKS[p.near] ||= Object.fromEntries(
    Object.entries(p).map(([k, v]) => [k, blend(v, MOONLIT, { foe: 0.3, foeM: 0.3, foeL: 0.3, moon: 0.2 }[k] || 0.56)]),
  ));
const DARKS = {};
/* The town from above, for the map and for the flight that opens a vigil.
   plan adds what the map is for: open plots, levels, signs. P moves each thing as the view tips toward the wall, and hx stretches the wall */
function paintTown(g, { w, h, d, x: ex, y: ey, z, dt, plan, P = flat0, hx = 1, tip = 0 }) {
  const p = townDark(land.p),
    m = MAP.m,
    far = z < 0.8,
    ground = blend(blend(p.near, p.mid, 0.4), p.front, tip * 0.6),
    t = performance.now() / 1000,
    L0 = ex - w / z / 2 - 60,
    L1 = ex + w / z / 2 + 60,
    U0 = ey - h / z / 2 - 60,
    V1 = ey + h / z / 2 + 90,
    vis = (x, y) => x > L0 && x < L1 && y > U0 && y < V1;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, Math.ceil(w * d), Math.ceil(h * d));
  g.fillStyle = ground;
  tip || g.fillRect(0, 0, Math.ceil(w * d), Math.ceil(h * d));
  g.setTransform(z * d, 0, 0, z * d, (w / 2 - ex * z) * d, (h / 2 - ey * z) * d);
  g.lineCap = g.lineJoin = 'round';
  /* as the view tips, the ground ends at the wall and the field shows beyond it */
  if (tip) {
    g.beginPath();
    g.moveTo(L0, V1);
    for (let x = L0; x < L1 + 10; x += 10) g.lineTo(x, P(x, topAt(x))[1]);
    g.lineTo(L1 + 10, V1);
    g.fill();
  }
  /* the country around: long bands of land, plowed fields, a river past the edge of town, woods */
  const wild = 1 - tip,
    lit = blend(ground, p.moon, 0.14),
    low = blend(ground, p.deep, 0.24),
    oval = (x, y, rx, ry, col) => {
      g.fillStyle = col;
      g.beginPath();
      g.ellipse(x, y, rx, ry, 0, 0, TAU);
      g.fill();
    };
  if (wild) {
    g.globalAlpha = wild;
    g.fillStyle = blend(ground, p.front, 0.2);
    for (const q of TOWN.bands) g.fill(q);
    for (const [x, y, a, b] of TOWN.fields) {
      const q = (u, v) => [x + (u - v) * a * IX, y + (u + v) * b * 0.7],
        bed = (u0, u1, col, dy = 0) => {
          g.fillStyle = col;
          g.beginPath();
          for (const [u, v] of [
            [u0, -1],
            [u1, -1],
            [u1, 1],
            [u0, 1],
          ])
            g.lineTo(q(u, v)[0], q(u, v)[1] + dy);
          g.fill();
        };
      bed(-1.08, 1.08, low, 2.5);
      bed(-1.08, 1.08, blend(ground, p.foe, 0.1));
      for (let i = 0; i < 5; i++) {
        const u = -0.8 + i * 0.4;
        bed(u - 0.12, u + 0.14, blend(ground, p.deep, 0.2));
        /* a row of crops along each furrow */
        for (const [dy, lw, col] of [
          [0, 5, blend(ground, nightly('#5f8f6a'), 0.5)],
          [-1.6, 3, blend(ground, i % 2 ? nightly('#ffb45e') : nightly('#a8cf98'), 0.55)],
        ]) {
          g.strokeStyle = col;
          g.lineWidth = lw;
          g.setLineDash([0.1, 7.4]);
          g.beginPath();
          g.moveTo(q(u, -0.9)[0], q(u, -0.9)[1] + dy);
          g.lineTo(q(u, 0.92)[0], q(u, 0.92)[1] + dy);
          g.stroke();
        }
      }
    }
    const water = [
      [48, 0, blend(ground, nightly('#d9b98c'), 0.3)],
      [39, 2, blend(nightly('#3f6f92'), ground, 0.42)],
      [33, 4, blend(nightly('#6fa9c4'), ground, 0.42)],
      [15, 2, blend(nightly('#8cc3d8'), ground, 0.42)],
    ];
    for (const [lw, dy, col, dash] of [
      ...water,
      [1.8, -6, blend(nightly('#cfeaf5'), ground, 0.35), [22, 58]],
      [1.8, 9, blend(nightly('#cfeaf5'), ground, 0.35), [12, 71]],
    ]) {
      g.strokeStyle = col;
      g.lineWidth = lw;
      g.setLineDash(dash || []);
      /* the light on it drifts downstream */
      g.lineDashOffset = dash && !calm ? -t * 7 : 0;
      g.beginPath();
      for (const [x, y] of TOWN.river) g.lineTo(x, y + dy);
      g.stroke();
    }
    g.setLineDash([]);
    g.lineDashOffset = 0;
    /* lily pads, some in flower */
    TOWN.lily.forEach(([x, y], i) => {
      if (!vis(x, y)) return;
      oval(x, y + 1, 5, 2.8, blend(nightly('#3f6f92'), ground, 0.42));
      oval(x, y, 4.6, 2.5, blend(nightly('#8fd1a2'), ground, 0.35));
      if (i % 2) oval(x + 0.6, y - 1.2, 1.7, 1.4, nightly('#ffd9d2'));
    });
  }
  if (tip < 1)
    BRANCH.forEach((b, i) => {
      g.fillStyle = b.c;
      g.globalAlpha = (0.07 + 0.002 * Math.min(50, MAP.got[i])) * wild;
      g.fill(MAP.tint[i]);
    });
  /* grass, flowers and pebbles, once near enough to see */
  if (wild && z > 0.5) {
    g.globalAlpha = wild * clamp((z - 0.5) * 5, 0, 1);
    const seen = TOWN.meadow.filter(q => q.x > L0 - 30 && q.x < L1 + 30 && q.y > U0 - 30 && q.y < V1 + 30);
    for (const [k, col] of [
      ['low', low],
      ['lit', lit],
      ['petal', blend(ground, p.moon, 0.48)],
      ['heart', blend(ground, '#ffb45e', 0.75)],
      ['pebble', lit],
    ]) {
      g.fillStyle = col;
      for (const q of seen) g.fill(q[k]);
    }
  }
  if (wild) {
    g.globalAlpha = wild;
    const l = blend(p.near, nightly('#5f9a78'), 0.52),
      wood = {
        l,
        m: blend(l, p.deep, 0.28),
        j: blend(l, p.moon, 0.2),
        o: blend(p.near, p.deep, 0.75),
        d: blend(p.near, p.deep, 0.45) + '80',
      };
    TOWN.woods.forEach(([wx, wy, s], i) => {
      if (!vis(wx, wy)) return;
      const k = i % 3 ? 0 : 1;
      stamp(g, sprite(`tree${k}${p.near}`, TREE[k], wood, 13, 27, 5), ...P(wx, wy), s / 14 + 0.25);
    });
  }
  g.globalAlpha = 1;
  /* ponds, with reeds on the far bank */
  if (wild)
    for (const [x, y, r] of TOWN.lake) {
      if (!vis(x, y)) continue;
      g.globalAlpha = wild;
      for (const [dy, a, col] of [
        [0, 1.16, low],
        [0.6, 1, blend(nightly('#3f6f92'), ground, 0.25)],
        [1.6, 0.78, blend(nightly('#6fa9c4'), ground, 0.25)],
      ])
        oval(x, y + dy, r * a * 1.25, r * a * 0.68, col);
      oval(x - r * 0.3, y - r * 0.05, r * 0.34, r * 0.1, blend(ground, p.moon, 0.5));
      oval(x + r * 0.5, y + r * 0.26, 3.6, 2, nightly('#8fd1a2'));
      for (const [d, k] of [
        [-1.05, 4],
        [-0.65, 7],
        [1.1, 4],
      ])
        stamp(g, sprite(`wild${k}reed`, wildArt(k), leafPaints('#a8cf98'), 14, 30, 6), x + d * r, y - r * 0.32, 0.8);
    }
  g.globalAlpha = 1;
  /* streets and footpaths: a worn track until both ends are built */
  const q = tip
      ? {
          on: MAP.roads.on,
          main: roadPath(
            MAP.roads.on.filter(r => r.main),
            P,
          ),
          wide: roadPath(
            MAP.roads.on.filter(r => r.main === 2),
            P,
          ),
          foot: roadPath(
            MAP.roads.on.filter(r => !r.main),
            P,
          ),
          step: roadPath(MAP.roads.doors, P),
        }
      : MAP.roads,
    line = (path, lw, col, dash) => {
      g.strokeStyle = col;
      g.lineWidth = lw;
      g.setLineDash(dash || []);
      g.stroke(path);
    },
    dirt = blend(ground, p.foe, 0.2),
    path = nightly('#a5845f'),
    side = blend(ground, nightly('#7f6048'), 0.55),
    cob = nightly('#b99772'),
    pale = nightly('#c9a985');
  if (plan || !tip) {
    line(q.dim, 4, dirt, [1, 7]);
    line(q.dimF, 2.4, dirt, [1, 7]);
  }
  /* a street is a little raised: its near side in shade, its bed, then cobbles, a few of them paler */
  for (const [dy, more, col] of [
    [2.2, 0.8, side],
    [0, 0, path],
  ]) {
    g.translate(0, dy);
    line(q.foot, 4.8 + more, col);
    line(q.step, 4.8 + more, col);
    line(q.main, 11 + more, col);
    line(q.wide, 14.5 + more, col);
    g.translate(0, -dy);
  }
  line(q.main, 6.5, cob, [4, 3.4]);
  line(q.wide, 9, cob, [4, 3.4]);
  line(q.foot, 2.2, cob, [2.4, 4.5]);
  if (!far) {
    line(q.main, 2.6, pale, [1.2, 13.6]);
    line(q.wide, 3.4, pale, [1.2, 13.6]);
  }
  if (plan && MAP.wayP) line(MAP.wayP, 3.4, '#ffe08a', [6, 7]);
  g.setLineDash([]);
  /* the square: rings of paving around a star */
  const [qx, qy] = P(0, 4),
    slant = 0.6 * (1 - 0.3 * tip);
  for (const [r, dy, col] of [
    [47, 4, blend(ground, p.deep, 0.34)],
    [46, 2.4, side],
    [46, 0, path],
    [40, 0, cob],
    [31, 0, path],
    [29, 0, pale],
  ])
    oval(qx, qy + dy, r, r * slant, col);
  for (const [n, r0, r1, col] of [
    [24, 32.5, 38.5, path],
    [8, 0, 27, nightly('#dcc09b')],
  ]) {
    g.fillStyle = col;
    g.beginPath();
    for (let i = 0; i < n; i++) {
      const a = (i * TAU) / n + 0.2,
        e = r0 ? 0.035 : 0.2,
        on = (r, a) => [qx + Math.cos(a) * r, qy + Math.sin(a) * r * slant];
      g.moveTo(...on(r0 || 9, a - e));
      g.lineTo(...(r0 ? on(r1, a - e) : on(r1, a)));
      if (r0) g.lineTo(...on(r1, a + e));
      g.lineTo(...on(r0 || 9, a + e));
      if (!r0) g.lineTo(qx, qy);
    }
    g.fill();
  }
  oval(qx, qy, 9.5, 9.5 * slant, nightly('#dcc09b'));
  /* what falls from windows and lamps onto the ground */
  for (const [x, y, r] of MAP.warm)
    if (vis(x, y))
      for (const z of [1, 0.66]) {
        g.globalAlpha = 0.09;
        oval(...P(x, y), r * z, r * z * slant, HEARTH);
      }
  g.globalAlpha = 1;
  /* plots: the rim is cut into one piece for each level */
  for (const n of Object.values(NODE)) {
    if (n.id === 'twin' || !vis(n.x, n.y)) continue;
    const k = m[n.id] || 0;
    if (!plan) {
      if (k) oval(...P(n.x, n.y), PLOT[n.tier], PLOT[n.tier] * slant, blend(ground, n.c, 0.22));
      continue;
    }
    const rx = PLOT[n.tier],
      ry = rx * 0.6,
      way = MAP.way.has(n.id),
      nx = !k && (root(n.id) || n.to.some(a => m[a] && !rim(a)));
    oval(n.x, n.y + 3, rx + 1.4, ry + 1.4, blend(ground, p.deep, 0.34));
    oval(n.x, n.y, rx, ry, k ? blend(ground, n.c, 0.3) : blend(ground, p.deep, 0.5));
    if (k) oval(n.x - 1.5, n.y - 1.5, rx * 0.72, ry * 0.7, blend(blend(ground, n.c, 0.3), HEARTH, 0.2));
    const most = Math.max(n.max, k);
    for (let i = 0; i < most; i++) {
      const a = -Math.PI / 2 + (i * TAU) / most,
        gap = most > 1 ? 0.13 : 0;
      g.strokeStyle = i < k ? n.c : way ? '#ffe08a' : nx ? blend(n.c, ground, 0.42) : blend(n.c, ground, 0.78);
      g.lineWidth = i < k ? 3.6 : 2.8;
      g.beginPath();
      g.ellipse(n.x, n.y, rx, ry, 0, a + gap, a + TAU / most - gap);
      g.stroke();
    }
    if (!k && !far) {
      g.fillStyle = n.c;
      g.globalAlpha = nx || way ? 1 : 0.5;
      g.save();
      g.translate(n.x - 10, n.y - 11);
      g.scale(0.83, 0.83);
      g.fill(n.ic || (n.ic = new Path2D(n.d)), 'evenodd');
      g.restore();
      g.globalAlpha = 1;
    }
  }
  const sel = NODE[star];
  if (plan && sel) {
    const rx = (sel.id === 'twin' ? 46 : PLOT[sel.tier]) + 7 + Math.sin(t * 3) * 0.8;
    g.strokeStyle = INK;
    g.lineWidth = 2.6;
    g.beginPath();
    g.ellipse(sel.x, sel.y + (sel.id === 'twin' ? 4 : 0), rx, rx * 0.6, 0, 0, 7);
    g.stroke();
  }
  /* everything that stands, back to front, with people between the houses */
  const items = [];
  for (const s of MAP.still) if (vis(s.x, s.y)) items.push([P(s.x, s.y)[1], s.f]);
  if (!far || z > 0.36)
    for (const a of MAP.walk) {
      if (!calm) stroll(a, dt, q.on);
      const [x0, y0, dx] = footing(a);
      if (vis(x0, y0)) {
        const [x, y] = P(x0, y0);
        items.push([
          y + 1,
          () => person(g, x, y, 1.12, a.b, dx < 0 ? -1 : 1, t * 8 + a.ph, a.wait <= 0 && !calm, true, a.ph % 1 < 0.4),
        ]);
      }
    }
  const wp = MAP.wall.pts,
    wn = wp.length;
  for (const a of MAP.guard) {
    if (!calm) a.t = (a.t + a.v * dt + wn) % wn;
    const i = a.t | 0,
      A = wp[i],
      B = wp[(i + 1) % wn],
      [x, y] = P(lerp(A[0], B[0], a.t - i), lerp(A[1], B[1], a.t - i));
    items.push([
      y + 3,
      () => person(g, x, y - MAP.hw * hx - 1, 0.95, 4, (B[0] - A[0]) * a.v < 0 ? -1 : 1, t * 7 + a.ph, !calm, true),
    ]);
  }
  if (tip < 0.6)
    items.push([
      6,
      () => {
        if (m.twin) {
          g.fillStyle = nightly('#8fd8f7');
          g.beginPath();
          g.ellipse(0, 17, 22, 8, 0, 0, 7);
          g.fill();
          g.fillStyle = nightly('#d6f2ff');
          g.beginPath();
          g.ellipse(0, 16, 15, 5, 0, 0, 7);
          g.fill();
          for (const s of [-1, 1]) {
            g.strokeStyle = nightly('#d6f2ff');
            g.lineWidth = 1.5;
            g.beginPath();
            g.moveTo(0, 8);
            g.quadraticCurveTo(s * (8 + Math.sin(t * 5)), -2, s * 14, 15);
            g.stroke();
          }
        }
        if (!plan) return;
        const was = c;
        c = g;
        try {
          keeperDraw(0, 8, 0.5, save.keeper, 1, 0.1 + 0.1 * Math.sin(t * 1.3));
        } finally {
          c = was;
        }
      },
    ]);
  items.sort((a, b) => a[0] - b[0]);
  for (const i of items) i[1](g, t, P, hx);
  /* signs: what each building is for */
  if (plan && !far)
    for (const id of idsOf(m)) {
      const n = NODE[id];
      if (id === 'twin' || !vis(n.x, n.y)) continue;
      const x = n.x + [22, 17, 18, 20, 30, 0, 18, 18][n.tier],
        y = n.y + [9, 8, 8, 9, 14, 0, 9, 8][n.tier];
      g.fillStyle = p.deep;
      g.strokeStyle = n.c;
      g.lineWidth = 1.4;
      g.beginPath();
      g.arc(x, y, 7.8, 0, 7);
      g.fill();
      g.stroke();
      g.fillStyle = n.c;
      g.save();
      g.translate(x - 5.3, y - 5.3);
      g.scale(0.44, 0.44);
      g.fill(n.ic || (n.ic = new Path2D(n.d)), 'evenodd');
      g.restore();
    }
}

/* ---------- the town, 5: in the field and on the title hill ---------- */
/* what stands in the town, grandest first. An empty plan still has a few huts to protect */
const HUTS = ['hut a', 'hut b', 'hut c'];
const townOf = m => {
  const w = id => [3, 1, 1.5, 1.7, 6, 0, 4, 1.7][NODE[id].tier] + m[id] / NODE[id].max;
  const l = idsOf(m)
    .filter(id => NODE[id] && id !== 'twin')
    .sort((a, b) => w(b) - w(a));
  return l.length < 3 ? [...l, ...HUTS.slice(l.length)] : l;
};
function raise(g, id, lv, x, y, s, ground, moonC, wins) {
  const col = paints(NODE[id]?.c || '#e6c79a', ground),
    l = art(id, lv);
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  paint(g, l, moonC ? { ...col, n: moonC } : col);
  g.restore();
  if (wins) {
    const placed = q => {
      const to = new Path2D();
      to.addPath(q, new DOMMatrix([s, 0, 0, s, x, y]));
      return to;
    };
    l.forEach(([k, q], i) => {
      if (k === 'n') wins.push({ q: placed(q), who: l[i + 1]?.[0] === 'y' ? placed(l[i + 1][1]) : null });
    });
  }
}
/* Where the keeper stands: the stretch of the north wall with the most to see behind it.
   up here the ground is seen at a slant, so depth is squeezed */
const SEE = { z: 1.12, flat: 0.62, base: 94 };
const topAt = x => {
  const l = MAP.tops;
  return l.length ? l[clamp(Math.round((x - MAP.tx[0] - 6) / 8), 0, l.length - 1)] : -50;
};
function lookout(m) {
  mapPlan(m);
  const l = idsOf(m)
      .filter(id => NODE[id] && id !== 'twin')
      .map(id => ({ id, x: NODE[id].x, d: NODE[id].y - topAt(NODE[id].x), big: NODE[id].tier === 4 })),
    half = VW / 2 / SEE.z;
  let cx = 0,
    best = -1e9;
  for (let x = MAP.tx[0] + 30; x <= MAP.tx[1] - 30; x += 6) {
    let s = -Math.abs(x) * 0.002;
    for (const b of l) {
      const u = Math.abs(b.x - x);
      if (u < half && b.d < 110) s += (b.big ? 3 : 1) * (1 - b.d / 170) - (b.big && u < 62 ? 3 : u < 24 ? 0.5 : 0);
    }
    if (s > best) {
      best = s;
      cx = x;
    }
  }
  return { cx, top: topAt(cx), l };
}
/* the same town seen from the wall, on its own layer so the wall can stand behind it. Whatever the flight ends on is what stands here */
const TOWN_UP = 150;
function townField(p) {
  const m = G.town || {},
    o = lookout(m),
    z = SEE.z,
    base = H - SEE.base,
    got = MAP.got,
    P = (x, y) => [W / 2 + (x - o.cx) * z, base + (y - topAt(x)) * SEE.flat * z],
    wins = [],
    show = [],
    q = document.createElement('canvas');
  q.width = cv.width;
  q.height = TOWN_UP * S;
  const g = q.getContext('2d');
  g.setTransform(S, 0, 0, S, OX * S, -(H - TOWN_UP) * S);
  g.lineCap = g.lineJoin = 'round';
  g.fillStyle = p.front;
  g.beginPath();
  g.moveTo(-OX, H);
  for (let x = -OX; x <= VW - OX + 8; x += 8) g.lineTo(x, H - 86 + Math.sin(x / 47) * 2.5);
  g.lineTo(VW - OX + 8, H);
  g.fill();
  g.save();
  g.beginPath();
  g.rect(-OX, H - 84, VW, 84);
  g.clip();
  for (const [l, lw, col] of [
    [MAP.roads.on, 15, blend(p.front, p.deep, 0.5)],
    [MAP.roads.doors, 8, blend(p.front, p.deep, 0.5)],
    [MAP.roads.on, 11, blend(p.front, '#b99772', 0.26)],
    [MAP.roads.doors, 5, blend(p.front, '#b99772', 0.26)],
  ])
    for (const r of l) {
      g.strokeStyle = col;
      g.lineWidth = lw * (r.main === 0 ? 0.6 : 1);
      g.stroke(roadPath([r], P));
    }
  g.restore();
  const left = [];
  for (const b of o.l) {
    const [x, y] = P(NODE[b.id].x, NODE[b.id].y);
    Math.abs(x - W / 2) < VW / 2 + 34 && y < H - 14
      ? show.push([b.id, x, Math.max(y, base + 13), girth(b.id, m, got) * z])
      : left.push(b);
  }
  /* where the town is narrower than the view, the rest of it fills the wings; an empty plan has a few huts */
  const spare = [
    ...left.sort((a, b) => b.big - a.big || a.d - b.d).map(b => [b.id, girth(b.id, m, got) * z]),
    ...(o.l.length < 3 ? HUTS.map(h => [h, 0.95]) : []),
  ];
  for (let k = 1; k < 9 && spare.length; k++)
    for (const d of [-1, 1]) {
      const x = W / 2 + d * (34 + k * 41),
        y = base + (k % 2 ? 21 : 36);
      if (!spare.length || Math.abs(x - W / 2) > VW / 2 + 10 || show.some(s => Math.abs(s[1] - x) < 38)) continue;
      const [id, s] = spare.shift();
      show.push([id, x, y, s]);
    }
  for (const d of TOWN.decor)
    if (done1(m, d.a) && done1(m, d.b) && got[d.i] >= d.need) {
      const [x, y] = P(d.x, d.y);
      if (Math.abs(x - W / 2) < VW / 2 + 10 && y < H - 10 && y > base + 6)
        show.push([0, x, y, z * 0.95, decorArt(d.i, d.k), BRANCH[d.i].c]);
    }
  for (const [id, x, y, s, art1, tint] of show.sort((a, b) => a[2] - b[2])) {
    if (id) raise(g, id, m[id] || 1, x, y, s, y < base + 30 ? p.near : p.front, null, wins);
    else {
      g.save();
      g.translate(x, y);
      g.scale(s, s);
      paint(g, art1, paints(tint, p.near));
      g.restore();
    }
  }
  land.town = q;
  land.homes = show.filter(s => s[0]).map(([, x, y, s]) => [x, y - 10 * s, 30 * s]);
  land.wins = wins.map((w, i) => ({ ...w, o: (i * 7919) % 101 })).sort((a, b) => a.o - b.o);
}
function townFront() {
  if (!land.town) return;
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha = land.f;
  c.drawImage(land.town, 0, (H - TOWN_UP) * S);
  c.restore();
  c.globalAlpha = 1;
}
/* the town's windows, over the dark. Fewer are lit as the wall falls */
function townLights() {
  for (const [x, y] of land.lamps) lightUp(x, y, 70, land.p.moon, 0.9, 0.35);
  if (!land.town || land.f < 0.6) return;
  const n = Math.ceil(land.wins.length * clamp(G.flame / G.max, 0, 1)),
    away = [];
  for (const [x, y, r] of land.homes) lightUp(x, y, r, HEARTH, 0.7 * (G.flame / G.max), 0.3);
  c.fillStyle = HEARTH;
  for (let i = 0; i < n; i++) {
    const w = land.wins[i];
    c.globalAlpha = 0.8 + 0.2 * Math.sin(T * 2.1 + w.o);
    c.fill(w.q);
    if (w.who && homeIs(w.o, eveAt(w.o)) === 2) away.push(w.who);
  }
  c.globalAlpha = 1;
  c.fillStyle = INDOORS;
  for (const q of away) c.fill(q);
}
/* the wall you hold. Each stone falls at its own share of damage and is set back as the wall mends */
const RAMP = { n: 0, b: [], guard: [] };
function rampart(dt) {
  const p = land.p,
    base = H - 94,
    y = G.y,
    ember = G.max <= 1,
    hi = Math.max(22, base - y - 20),
    tall = ember ? 6 : lerp(17, hi, tallness(G.max, G.town || {})),
    bw = 16,
    n = Math.ceil(VW / bw) + 1,
    frac = ember ? 1 : clamp(G.flame / G.max, 0, 1);
  if (RAMP.n !== n || RAMP.g !== G) {
    const r = seedR(n * 31 + 7);
    RAMP.n = n;
    RAMP.g = G;
    RAMP.b = Array.from({ length: n }, (_, i) => ({
      r: r() * 0.72 + Math.abs(i / n - 0.5) * 0.9,
      j: r(),
      k: r(),
      cur: 1,
    }));
    [...RAMP.b].sort((a, b) => a.r - b.r).forEach((b, i) => (b.o = (i + 0.5) / n));
    RAMP.guard = Array.from({ length: 2 + Math.min(4, Math.floor(gateRanks(G.town || {}) / 6)) }, (_, i) => ({
      x: -OX + VW * (0.08 + R() * 0.84),
      d: i % 2 ? 1 : -1,
      v: 5 + R() * 4,
      ph: R() * 9,
    }));
  }
  const { st, li, sh, dk } = stoneOf(p);
  RAMP.tall = RAMP.tall === undefined || RAMP.g2 !== G ? tall : lerp(RAMP.tall, tall, Math.min(1, dt * 2));
  RAMP.g2 = G;
  const h = Math.round(RAMP.tall),
    face = rampFace(p, n, bw, h);
  RAMP.b.forEach((b, i) => {
    const gone = 1 - frac > b.o * 0.96 + 0.02,
      to = gone ? 0.16 + 0.34 * b.j : 1,
      was = b.cur;
    b.cur += clamp(to - b.cur, -dt * 3.5, dt * 0.9);
    if (gone && was > 0.98 && b.cur <= 0.98 && G.fx.length < 150) bits(-OX + (i + 0.5) * bw, base - h, 4, li);
  });
  /* standing blocks of one height are copied together, since each copy costs the same however wide it is */
  for (let i = 0, to; i < n; i = to) {
    const { cur } = RAMP.b[i];
    for (to = i + 1; RAMP.b[to]?.cur === cur;) to++;
    if (cur <= 0.94) continue;
    const u = face.width / n;
    c.drawImage(
      face,
      i * u,
      0,
      (to - i) * u,
      face.height,
      -OX + i * bw,
      base - h * cur - RAMP_UP,
      (to - i) * bw + 0.4,
      h + RAMP_UP + 12,
    );
  }
  RAMP.b.forEach((b, i) => {
    const x = -OX + i * bw,
      t = base - h * b.cur,
      whole = b.cur > 0.94;
    if (!whole) {
      c.fillStyle = st;
      c.beginPath();
      c.moveTo(x, base + 10);
      c.lineTo(x, t + 4 * b.k);
      c.lineTo(x + bw * 0.3, t - 3 + 6 * b.j);
      c.lineTo(x + bw * 0.55, t + 5 * b.k);
      c.lineTo(x + bw * 0.8, t - 1);
      c.lineTo(x + bw + 0.6, t + 6 * b.j);
      c.lineTo(x + bw + 0.6, base + 10);
      c.fill();
      c.fillStyle = li;
      for (let k = 0; k < 2; k++) {
        const X = x + bw * (0.25 + k * 0.45),
          s = 2.5 + b.j * 2;
        c.beginPath();
        c.moveTo(X - s, base - 1);
        c.lineTo(X - s * 0.3, base - 1 - s * 1.3);
        c.lineTo(X + s, base - 1);
        c.fill();
      }
      c.fillStyle = sh;
      c.globalAlpha = 0.75;
      for (let k = 0, q = t + 10; q < base - 1; q += 7, k++) c.fillRect(x + ((k + i) % 2) * 7 + 1, q, 8, 1.2);
      c.globalAlpha = 1;
    }
    /* cracks run before stones fall */
    if (whole && 1 - frac > b.o * 0.6) {
      c.strokeStyle = dk;
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(x + bw * 0.5, t + 5);
      c.lineTo(x + bw * 0.35, t + 5 + h * 0.3);
      c.lineTo(x + bw * 0.6, t + 5 + h * 0.5);
      c.stroke();
    }
  });
  for (const a of RAMP.guard) {
    if (!calm && phase !== 'pause') a.x += a.d * a.v * dt;
    if (a.x < -OX + 8 || a.x > VW - OX - 8) a.d *= -1;
    if (Math.abs(a.x - W / 2) < 56) continue;
    const b = RAMP.b[Math.floor((a.x + OX) / bw)];
    if (!b || b.cur < 0.9) continue;
    person(c, a.x, base - h * b.cur + 3, 1.15, 4, a.d, T * 7 + a.ph, !calm);
  }
  /* torches along the top, while the stones under them stand */
  for (const u of [0.07, 0.27, 0.73, 0.93]) {
    const i = Math.round(u * (n - 1)) | 1,
      b = RAMP.b[i];
    if (!b || b.cur < 0.94) continue;
    const x = -OX + (i + 0.5) * bw,
      y = base - h - 5;
    c.fillStyle = '#4b3226';
    c.fillRect(x - 1, y, 2, 8);
    glow(x, y - 3, 17 + sway(8, i) * 1.5, '#ffb45e', 0.5);
    lightUp(x, y + 8, 46, '#ffb45e', 0.8);
    flameArt(x, y + 1, 2.7);
  }
  towerDraw(p, W / 2, y, base);
}
/* the keeper's tower, for a keeper standing at tx, y */
function towerDraw(p, tx, y, base) {
  const rx = 50,
    ty = y + 15,
    ry = 12,
    tall2 = base + 26 - ty + ry + 6;
  c.drawImage(
    kept(`tower${p.near} ${Math.round(tall2)}`, 124 * S, tall2 * S, () => {
      c.scale(S, S);
      c.translate(62 - tx, ry + 6 - ty);
      towerArt(p, tx, ty, rx, ry, base);
    }),
    tx - 62,
    ty - ry - 6,
    124,
    tall2,
  );
  /* its banner, in the keeper's color */
  const k = keeper(),
    f = sway(1.7) * 2.5,
    g = sway(1.7, -0.8) * 3.5,
    by = ty + ry + 8,
    bh = Math.min(38, base - by - 4);
  if (bh > 20) {
    c.fillStyle = blend(k.trim, p.near, 0.25);
    c.beginPath();
    c.moveTo(tx - 11, by);
    c.lineTo(tx + 11, by);
    c.quadraticCurveTo(tx + 11 + f, by + bh * 0.5, tx + 11 + g, by + bh);
    c.lineTo(tx + g, by + bh - 7);
    c.lineTo(tx - 11 + g, by + bh);
    c.quadraticCurveTo(tx - 11 + f, by + bh * 0.5, tx - 11, by);
    c.fill();
    c.fillStyle = blend(p.deep, k.trim, 0.12);
    c.beginPath();
    star4(tx + f * 0.7, by + bh * 0.42, 6.5);
    c.fill();
    c.fillRect(tx - 13, by - 2, 26, 3);
  }
}
/* the stone of the wall and tower on this night */
const stoneOf = p => ({
  st: blend(p.near, p.foe, 0.36),
  li: blend(p.near, p.foe, 0.54),
  sh: blend(p.near, p.foe, 0.22),
  dk: blend(p.front, p.deep, 0.4),
});
/* the colors the same stone has in the town's own light, as the map and the flight show it */
const townlight = () => ({
  near: nightly('#a9937d', 0.42),
  front: nightly('#6b5546', 0.42),
  deep: '#1d1230',
  foe: nightly('#fff6df', 0.3),
  moon: '#ffe2ac',
});
/* courses of cut stone, each its own shade, between x0 and x1 */
function courses(p, x0, x1, y0, y1, seed) {
  const r = seedR(seed),
    { st, li, sh } = stoneOf(p);
  c.fillStyle = blend(st, sh, 0.5);
  c.fillRect(x0, y0, x1 - x0, y1 - y0);
  for (let y = y0, k = 0; y < y1; y += 8, k++)
    for (let x = x0 - (k % 2) * 8; x < x1;) {
      const w = 12 + r() * 9,
        u = r();
      c.fillStyle = u < 0.2 ? blend(st, li, 0.32) : u < 0.4 ? blend(st, sh, 0.32) : st;
      c.beginPath();
      c.roundRect(x + 0.6, y + 0.6, w - 1.2, 6.8, 1.6);
      c.fill();
      c.fillStyle = blend(st, li, 0.5);
      c.fillRect(x + 2, y + 0.9, w - 4, 0.9);
      x += w;
    }
}
/* moss and hanging ivy, always in the same places */
function ivy(p, x, y, len) {
  const leaf = blend(p.near, '#7fb58a', 0.55);
  c.strokeStyle = blend(leaf, p.deep, 0.35);
  c.lineWidth = 1.1;
  c.beginPath();
  c.moveTo(x, y);
  c.quadraticCurveTo(x + 3, y + len * 0.5, x - 1, y + len);
  c.stroke();
  for (let i = 0; i < len / 4; i++) {
    c.fillStyle = i % 3 ? leaf : blend(leaf, p.moon, 0.22);
    c.beginPath();
    c.ellipse(x + 1.5 + (i % 2 ? 2.4 : -2.4), y + i * 4, 2.6, 1.8, i % 2 ? 0.5 : -0.5, 0, TAU);
    c.fill();
  }
}
/* the whole wall unbroken. Standing blocks copy their own strip from this */
const RAMP_UP = 9;
const rampFace = (p, n, bw, h) =>
  kept(`ramp${p.near} ${n} ${h}`, Math.round(bw * S) * n, (h + RAMP_UP + 12) * S, () => {
    c.scale(Math.round(bw * S) / bw, S);
    c.translate(0, RAMP_UP);
    const { st, li, sh } = stoneOf(p),
      w = n * bw;
    courses(p, 0, w, 4, h + 12, 5);
    c.fillStyle = p.deep;
    c.globalAlpha = 0.16;
    c.fillRect(0, h * 0.62, w, h);
    c.globalAlpha = 1;
    for (let i = 0; i < n; i += 2) {
      c.fillStyle = sh;
      c.beginPath();
      c.roundRect(i * bw + 1, -7, bw - 2, 10, 2);
      c.fill();
      c.fillStyle = st;
      c.fillRect(i * bw + 2, -7, bw - 4, 2.4);
    }
    c.fillStyle = li;
    c.fillRect(0, 0, w, 5);
    c.fillStyle = blend(li, '#ffffff', 0.25);
    c.fillRect(0, 0, w, 1.2);
    c.fillStyle = sh;
    c.fillRect(0, 5, w, 1.4);
    const r = seedR(n);
    for (let i = 0; i < n; i++) if (r() < 0.28) ivy(p, (i + 0.5) * bw, 4, 6 + r() * h * 0.5);
  });
function towerArt(p, tx, ty, rx, ry, base) {
  const { li, sh, dk } = stoneOf(p);
  c.save();
  c.beginPath();
  c.moveTo(tx - rx, ty);
  c.lineTo(tx - rx - 3, base + 10);
  c.quadraticCurveTo(tx, base + 24, tx + rx + 3, base + 10);
  c.lineTo(tx + rx, ty);
  c.clip();
  courses(p, tx - rx - 4, tx + rx + 4, ty + 6, base + 26, 11);
  /* round, so it darkens toward the right */
  c.fillStyle = p.near;
  c.globalAlpha = 0.34;
  c.fillRect(tx + 10, ty, rx, base + 30 - ty);
  c.fillRect(tx + 32, ty, rx, base + 30 - ty);
  c.globalAlpha = 1;
  c.restore();
  for (const x of [-33, 33]) {
    c.fillStyle = dk;
    c.beginPath();
    c.roundRect(tx + x - 4, ty + ry + 8, 8, 14, 4);
    c.fill();
    c.fillStyle = blend('#ffd07a', p.near, 0.18);
    c.beginPath();
    c.roundRect(tx + x - 2.4, ty + ry + 9.8, 4.8, 10.4, 2.4);
    c.fill();
    c.fillStyle = dk;
    c.fillRect(tx + x - 0.5, ty + ry + 9, 1, 12);
  }
  ivy(p, tx - 45, ty + 10, 30);
  ivy(p, tx + 46, ty + 10, 18);
  for (const [dy, a, b, col] of [
    [4, rx + 5, ry + 3, sh],
    [0, rx + 4, ry + 3, li],
    [0, rx - 3, ry - 1, blend(p.near, p.foe, 0.3)],
  ]) {
    c.fillStyle = col;
    c.beginPath();
    c.ellipse(tx, ty + dy, a, b, 0, 0, TAU);
    c.fill();
  }
  /* flagstones underfoot */
  c.strokeStyle = blend(p.near, p.foe, 0.2);
  c.lineWidth = 1;
  c.beginPath();
  c.ellipse(tx, ty, rx * 0.6, ry * 0.55, 0, 0, TAU);
  for (let i = 0; i < 8; i++) {
    const a = (i * TAU) / 8 + 0.2;
    c.moveTo(tx + Math.cos(a) * rx * 0.6, ty + Math.sin(a) * ry * 0.55);
    c.lineTo(tx + Math.cos(a) * (rx - 4), ty + Math.sin(a) * (ry - 1.5));
  }
  c.stroke();
}
/* low stones along the near rim of the tower, in front of the keeper */
function rampRim() {
  const p = land.p,
    tx = W / 2,
    ty = G.y + 15;
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * (0.1 + (0.8 * i) / 6),
      x = tx + Math.cos(a) * 52,
      y = ty + Math.sin(a) * 14;
    c.fillStyle = blend(p.near, p.foe, x > tx + 8 ? 0.3 : 0.46);
    c.fillRect(x - 5, y - 5, 10, 8);
    c.fillStyle = blend(p.near, p.foe, 0.62);
    c.fillRect(x - 5, y - 6.5, 10, 2.5);
  }
}
/* on the title: the same town behind the same wall, at rest */
function townTitle(g, p, i, ground, cols) {
  if (i !== 1) return;
  const m = build()?.r || {},
    l = townOf(m),
    slots = [],
    h = lerp(13, 27, tallness(planMax(m), m)),
    far = VW / 2,
    g0 = cols[1],
    y0 = x => ground(x) + 26;
  for (let k = 0; k < 4; k++)
    for (const d of [-1, 1]) if (76 + k * 40 < far + 4) slots.push([W / 2 + d * (76 + k * 40), 0]);
  for (let k = 0; k < 4; k++)
    for (const d of [1, -1]) if (96 + k * 42 < far + 4) slots.push([W / 2 + d * (96 + k * 42), 1]);
  l.slice(0, slots.length)
    .map((id, j) => [id, ...slots[j]])
    .sort((a, b) => a[2] - b[2])
    .forEach(([id, x, row]) => raise(g, id, m[id] || 1, x, ground(x) + (row ? 12 : 1), row ? 1.05 : 0.98, g0, HEARTH));
  const st = blend(p.mid, p.foe, 0.3),
    li = blend(p.mid, p.foe, 0.46),
    sh = blend(p.mid, p.foe, 0.16),
    end = Math.min(far + 10, 232);
  for (let x = W / 2 - end, k = 0; x < W / 2 + end; x += 9, k++) {
    const y = y0(x) - h;
    g.fillStyle = st;
    g.fillRect(x, y, 9.6, h + 5);
    g.fillStyle = li;
    g.fillRect(x, y, 9.6, 2.5);
    if (k % 2 === 0) g.fillRect(x + 1, y - 4.5, 7, 5);
    g.fillStyle = sh;
    for (let q = 6; q < h; q += 6) g.fillRect(x + ((k + q / 6) % 2) * 4, y + q, 4.5, 1);
  }
  if (end < far)
    for (const d of [-1, 1]) {
      const x = W / 2 + d * end,
        y = y0(x);
      g.fillStyle = st;
      g.fillRect(x - 11, y - h - 12, 22, h + 18);
      g.fillStyle = sh;
      g.fillRect(x + 3, y - h - 12, 8, h + 18);
      g.fillStyle = li;
      for (const q of [-11, -2.5, 6]) g.fillRect(x + q, y - h - 17, 5, 6);
    }
}
