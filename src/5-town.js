/* ---------- the town, 1: isometric drawing ----------
   Everything is made of solids on a floor: x runs down to the right, y down to the left, z up. Light comes from the left.
   A drawing is a list of [paint, path]: w wall, s wall in shade, r roof, q roof in shade, t pale trim, n window, o opening,
   f fire, g heart of a fire, k wood, b stone, l leaves, m leaves in shade, a water.
   Each has steps of its own shade for the details: e wall in full light, v and x walls under the eaves, h and i roof tiles lighter
   and darker, p tiles in shade, j leaves in full light, d the shadow on the ground */
const IX = 0.87,
  IY = 0.45,
  P3 = (x, y, z = 0) => [(x - y) * IX, (x + y) * IY - z];
const pg = (...a) => 'M' + a.map(p => p.map(v => Math.round(v * 10) / 10).join(' ')).join('L') + 'z',
  p3 = (...a) => pg(...a.map(p => P3(...p)));
const orb = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
/* a block: middle, floor, width along x, depth along y, height */
function block(o, x, y, z, w, d, h, top = 't', L = 'w', S_ = 's') {
  const a = x - w / 2,
    b = x + w / 2,
    e = y - d / 2,
    f = y + d / 2;
  o.push(
    [L, p3([a, f, z], [b, f, z], [b, f, z + h], [a, f, z + h])],
    [S_, p3([b, f, z], [b, e, z], [b, e, z + h], [b, f, z + h])],
  );
  /* a wall has a stone foot, and is a step darker under whatever it carries */
  if (L === 'w' && h > 6 && w > 5) {
    const y0 = z + h - (top ? 1 : 1.9);
    o.push(
      ['v', p3([a, f, y0], [b, f, y0], [b, f, z + h], [a, f, z + h])],
      ['x', p3([b, f, y0], [b, e, y0], [b, e, z + h], [b, f, z + h])],
    );
    if (!z)
      o.push(
        ['b', p3([a, f, 0], [b, f, 0], [b, f, 1.5], [a, f, 1.5])],
        ['x', p3([b, f, 0], [b, e, 0], [b, e, 1.5], [b, f, 1.5])],
      );
  }
  if (top) o.push([top, p3([a, f, z + h], [b, f, z + h], [b, e, z + h], [a, e, z + h])]);
}
/* tiles over one slope of a roof, a few a shade apart, always the same ones. A and B are the ends of the eave, C and D the ridge above them */
function tiles(o, A, B, C, D, dark) {
  const on = (u, v) => A.map((_, i) => lerp(lerp(A[i], B[i], u), lerp(D[i], C[i], u), v)),
    n = Math.max(2, Math.round(Math.hypot(...A.map((v, i) => v - B[i])) / 3.4)),
    m = Math.max(3, Math.round(Math.hypot(...A.map((v, i) => v - D[i])) / 2.8)),
    l = { i: '', h: '', p: '' };
  for (let k = 0; k < m; k++)
    for (let j = 0; j < n; j++) {
      const q = (j * 7 + k * 5 + ((j * k) % 3)) % 11,
        c1 = dark ? (q < 3 ? 'p' : '') : q < 3 ? 'i' : q === 6 ? 'h' : '',
        u = (j + (k % 2) * 0.5) / n;
      if (c1)
        l[c1] += p3(
          on(u, k / m),
          on(Math.min(1, u + 0.9 / n), k / m),
          on(Math.min(1, u + 0.9 / n), (k + 0.82) / m),
          on(u, (k + 0.82) / m),
        );
    }
  for (const k in l) if (l[k]) o.push([k, l[k]]);
  o.push([dark ? 'p' : 'i', p3(on(0, 0), on(1, 0), on(1, 0.07), on(0, 0.07))]);
  if (!dark) o.push(['h', p3(on(0, 0.93), on(1, 0.93), on(1, 1), on(0, 1))]);
}
/* a gabled roof on a block. dir 0: the ridge runs along x and the slope faces left; dir 1: it runs along y and the gable faces left */
function gabled(o, x, y, z, w, d, h, dir = 0, v = 1.3) {
  const a = x - w / 2,
    b = x + w / 2,
    e = y - d / 2,
    f = y + d / 2;
  const lo = z - 0.7,
    hi = z + h;
  if (dir) {
    const l = [
        [a - v, e - v, lo],
        [a - v, f + v, lo],
        [x, f + v, hi],
        [x, e - v, hi],
      ],
      r = [
        [b + v, f + v, lo],
        [b + v, e - v, lo],
        [x, e - v, hi],
        [x, f + v, hi],
      ];
    o.push(['r', p3(...l)]);
    tiles(o, ...l);
    o.push(['w', p3([a, f, z], [b, f, z], [x, f, hi - 1])]);
    /* the two boards along the edge of the gable */
    o.push(
      ['t', p3([a - v, f + v, lo], [a - v + 1.5, f + v, lo], [x, f + v, hi - 1.8], [x, f + v, hi])],
      ['q', p3(...r)],
    );
    tiles(o, ...r, 1);
  } else {
    const l = [
      [a - v, f + v, lo],
      [b + v, f + v, lo],
      [b + v, y, hi],
      [a - v, y, hi],
    ];
    o.push(
      ['q', p3([a - v, e - v, lo], [b + v, e - v, lo], [b + v, y, hi], [a - v, y, hi])],
      ['s', p3([b, f, z], [b, e, z], [b, y, hi - 1])],
      ['r', p3(...l)],
    );
    tiles(o, ...l);
  }
}
function hipped(o, x, y, z, w, d, h, v = 1.3) {
  const a = x - w / 2 - v,
    b = x + w / 2 + v,
    e = y - d / 2 - v,
    f = y + d / 2 + v;
  const top = [x, y, z + h];
  o.push(['r', p3([a, f, z], [b, f, z], top)], ['q', p3([b, f, z], [b, e, z], top)]);
  tiles(o, [a, f, z], [b, f, z], top, top);
  tiles(o, [b, f, z], [b, e, z], top, top, 1);
}
/* a window has a frame around it, and a doorway a step */
const FRAME = 0.55,
  rimOf = (k, w, h) => (k === 'n' && w > 2 && h > 2.5 ? FRAME : 0);
/* someone at a window w wide and h high, as a shadow against its light: a neighbor, one in a pointed hat, or a cat on the sill.
   at turns a place in the window into one on the wall. Whether anyone is home is for homeIs to say */
const SHADES = [
  [
    [-0.34, 0],
    [-0.34, 0.3],
    [-0.15, 0.44],
    [-0.19, 0.62],
    [-0.1, 0.78],
    [0.1, 0.78],
    [0.19, 0.62],
    [0.15, 0.44],
    [0.34, 0.3],
    [0.34, 0],
  ],
  [
    [-0.24, 0],
    [-0.26, 0.26],
    [-0.1, 0.4],
    [-0.14, 0.54],
    [-0.28, 0.58],
    [0.02, 0.96],
    [0.28, 0.58],
    [0.16, 0.54],
    [0.12, 0.4],
    [0.4, 0.44],
    [0.4, 0.34],
    [0.24, 0.24],
    [0.24, 0],
  ],
  [
    [-0.32, 0],
    [-0.44, 0.34],
    [-0.36, 0.38],
    [-0.22, 0.14],
    [-0.14, 0.3],
    [0.02, 0.36],
    [-0.02, 0.62],
    [0.08, 0.52],
    [0.2, 0.52],
    [0.3, 0.62],
    [0.28, 0.34],
    [0.2, 0.26],
    [0.26, 0],
  ],
];
const dweller = (o, w, h, at) => o.push(['y', p3(...SHADES[o.length % 3].map(([u, v]) => at(u * w, v * h)))]);
/* an evening lasts a while, and then some lights go out and others come on. Every window keeps its own hours */
const eveAt = n => (calm ? 0 : Math.floor((T + ((n * 5) % 17)) / 11));
/* what window n shows on that evening: 0 it is dark, 1 it is lit, 2 someone stands in it */
const homeIs = (n, eve) => {
  const u = frac(Math.sin((n + 1) * 12.9898 + eve * 78.233) * 43758.5453);
  return u < 0.16 ? 0 : u < 0.56 ? 1 : 2;
};
function onL(o, x, y, z, w, h, k = 'n') {
  const q = (w, z, h, k) =>
      o.push([k, p3([x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, y, z + h], [x - w / 2, y, z + h])]),
    e = rimOf(k, w, h);
  if (e) q(w + 2 * e, z - e, h + 2 * e, 'k');
  q(w, z, h, k);
  if (e) dweller(o, w, h, (u, v) => [x + u, y, z + v]);
}
function onR(o, x, y, z, w, h, k = 'n') {
  const q = (w, z, h, k) =>
      o.push([k, p3([x, y + w / 2, z], [x, y - w / 2, z], [x, y - w / 2, z + h], [x, y + w / 2, z + h])]),
    e = rimOf(k, w, h);
  if (e) q(w + 2 * e, z - e, h + 2 * e, 'k');
  q(w, z, h, k);
  if (e) dweller(o, w, h, (u, v) => [x, y - u, z + v]);
}
function archL(o, x, y, z, w, h, k = 'o') {
  const q = (w, z, h, k) =>
    o.push([
      k,
      p3(
        [x - w / 2, y, z],
        [x + w / 2, y, z],
        [x + w / 2, y, z + h * 0.68],
        [x + w * 0.3, y, z + h * 0.92],
        [x, y, z + h],
        [x - w * 0.3, y, z + h * 0.92],
        [x - w / 2, y, z + h * 0.68],
      ),
    ]);
  q(w + 1.3, z, h + 0.8, k === 'n' ? 'v' : 'k');
  q(w, z, h, k);
  if (k === 'n') dweller(o, w * 0.9, h * 0.66, (u, v) => [x + u, y, z + v]);
  if (k === 'o' && !z) block(o, x, y + 0.9, 0, w + 1.4, 1.8, 0.8, 't', 'b', 'x');
}
const roundL = (o, x, y, z, r, k) =>
  o.push([
    k,
    p3(
      ...Array.from({ length: 14 }, (_, i) => [x + Math.cos((i * TAU) / 14) * r, y, z + Math.sin((i * TAU) / 14) * r]),
    ),
  ]);
/* round things: a drum, a cone, a dome */
function drum(o, x, y, z, r, h, top = 't', L = 'w', S_ = 's') {
  const [X, Y] = P3(x, y, z),
    R = v => Math.round(v * 10) / 10,
    ry = r * 0.52,
    u = r * 0.2;
  o.push(
    [L, `M${R(X - r)} ${R(Y - h)}V${R(Y)}A${r} ${R(ry)} 0 0 0 ${R(X + r)} ${R(Y)}V${R(Y - h)}z`],
    [S_, `M${R(X + u)} ${R(Y - h)}V${R(Y + ry * 0.98)}A${r} ${R(ry)} 0 0 0 ${R(X + r)} ${R(Y)}V${R(Y - h)}z`],
  );
  if (r > 3.5 && h > 6)
    o.push([
      { w: 'e', b: 't' }[L] || L,
      `M${R(X - r)} ${R(Y - h)}V${R(Y)}A${r} ${R(ry)} 0 0 0 ${R(X - r * 0.62)} ${R(Y + ry * 0.78)}V${R(Y - h + ry * 0.78)}A${r} ${R(ry)} 0 0 1 ${R(X - r)} ${R(Y - h)}z`,
    ]);
  if (top) o.push([top, `M${R(X - r)} ${R(Y - h)}a${r} ${R(ry)} 0 1 0 ${2 * r} 0a${r} ${R(ry)} 0 1 0 ${-2 * r} 0z`]);
}
function cone(o, x, y, z, r, h) {
  const [X, Y] = P3(x, y, z),
    R = v => Math.round(v * 10) / 10,
    ry = r * 0.52;
  o.push(
    ['r', `M${R(X - r)} ${R(Y)}A${r} ${R(ry)} 0 0 0 ${R(X + r)} ${R(Y)}L${R(X)} ${R(Y - h)}z`],
    ['q', `M${R(X + r * 0.2)} ${R(Y + ry * 0.98)}A${r} ${R(ry)} 0 0 0 ${R(X + r)} ${R(Y)}L${R(X)} ${R(Y - h)}z`],
    ['h', `M${R(X - r)} ${R(Y)}A${r} ${R(ry)} 0 0 0 ${R(X - r * 0.6)} ${R(Y + ry * 0.8)}L${R(X)} ${R(Y - h)}z`],
  );
  /* two courses of tiles */
  for (const u of [0.3, 0.6]) {
    const q = r * (1 - u),
      y1 = Y - h * u;
    o.push([
      'i',
      `M${R(X - q)} ${R(y1)}A${R(q)} ${R(q * 0.52)} 0 0 0 ${R(X + q)} ${R(y1)}V${R(y1 - 1)}A${R(q)} ${R(q * 0.52)} 0 0 1 ${R(X - q)} ${R(y1 - 1)}z`,
    ]);
  }
}
function dome(o, x, y, z, r, h, L = 'r', S_ = 'q') {
  const [X, Y] = P3(x, y, z),
    R = v => Math.round(v * 10) / 10,
    ry = r * 0.52;
  o.push(
    [
      L,
      `M${R(X - r)} ${R(Y)}A${r} ${R(ry)} 0 0 0 ${R(X + r)} ${R(Y)}C${R(X + r)} ${R(Y - h * 0.75)} ${R(X + r * 0.5)} ${R(Y - h)} ${R(X)} ${R(Y - h)}S${R(X - r)} ${R(Y - h * 0.75)} ${R(X - r)} ${R(Y)}z`,
    ],
    [
      S_,
      `M${R(X + r * 0.2)} ${R(Y + ry * 0.98)}A${r} ${R(ry)} 0 0 0 ${R(X + r)} ${R(Y)}C${R(X + r)} ${R(Y - h * 0.75)} ${R(X + r * 0.5)} ${R(Y - h)} ${R(X)} ${R(Y - h)}C${R(X + r * 0.35)} ${R(Y - h * 0.7)} ${R(X + r * 0.35)} ${R(Y - h * 0.3)} ${R(X + r * 0.2)} ${R(Y + ry * 0.98)}z`,
    ],
    [
      L === 'w' ? 'e' : 'h',
      `M${R(X - r * 0.86)} ${R(Y - h * 0.1)}C${R(X - r * 0.86)} ${R(Y - h * 0.7)} ${R(X - r * 0.45)} ${R(Y - h * 0.92)} ${R(X - r * 0.1)} ${R(Y - h * 0.94)}C${R(X - r * 0.45)} ${R(Y - h * 0.76)} ${R(X - r * 0.62)} ${R(Y - h * 0.5)} ${R(X - r * 0.62)} ${R(Y + ry * 0.2)}z`,
    ],
  );
}
const at = (o, k, x, y, z, r) => {
  const [X, Y] = P3(x, y, z);
  o.push([k, orb(X, Y, r)]);
};
const fire = (o, x, y, z, s) => {
  const [X, Y] = P3(x, y, z),
    b = (k, q) =>
      o.push([
        k,
        `M${X - 6 * q} ${Y}C${X - 8 * q} ${Y - 8 * q} ${X - 1 * q} ${Y - 9 * q} ${X + 1 * q} ${Y - 19 * q}C${X + 3 * q} ${Y - 12 * q} ${X + 9 * q} ${Y - 9 * q} ${X + 6 * q} ${Y}Q${X} ${Y + 3 * q} ${X - 6 * q} ${Y}z`,
      ]);
  for (const r of [26, 17]) o.push(['z', orb(X, Y - 7 * s, r * s)]);
  b('f', s);
  b('g', s * 0.55);
};
const flag = (o, x, y, z, d = 1) => {
  const [X, Y] = P3(x, y, z);
  o.push(
    ['k', pg([X - 0.5, Y], [X + 0.5, Y], [X + 0.5, Y - 9], [X - 0.5, Y - 9])],
    ['r', pg([X + 0.5 * d, Y - 9], [X + 8 * d, Y - 7], [X + 0.5 * d, Y - 4.5])],
  );
};
const stack = (o, x, y, z, h = 6) => {
  block(o, x, y, z, 2.8, 2.8, h, 'q', 'w', 's');
};
const rail = (o, x, y, z, w, d) => {
  const a = x - w / 2,
    b = x + w / 2,
    f = y + d / 2;
  for (let i = 0; i < Math.round(w / 4); i++) onL(o, a + 1.3 + i * 4, f, z, 2.2, 2.4, 'w');
  for (let i = 0; i < Math.round(d / 4); i++) onR(o, b, f - 1.3 - i * 4, z, 2.2, 2.4, 's');
};
/* an awning in stripes along the left face */
const awning = (o, x, y, z, w, n = 5) => {
  for (let i = 0; i < n; i++) {
    const a = x - w / 2 + (w * i) / n,
      b = a + w / n;
    o.push([i % 2 ? 't' : 'r', p3([a, y, z + 3.5], [b, y, z + 3.5], [b, y + 4, z], [a, y + 4, z])]);
  }
};

/* ---------- the town, 2: buildings. Each district has its own way of building ---------- */
/* 0 Scribes' Row: tidy gables. 1 Kiln Street: a chimney on every roof. 2 The College: steep roofs and finials. 3 Song Green: round and pointed roofs. 4 Old Gate: flat roofs with battlements. 5 The Market: awnings */
/* the shadow a building throws to its right */
const shadow = (o, x, y, w, d, h) => {
  const b = x + w / 2,
    q = Math.min(7, 2 + h * 0.3);
  o.push([
    'd',
    p3([b - 1, y + d / 2, 0], [b + q, y + d / 2 - q * 0.45, 0], [b + q, y - d / 2 - q * 0.3, 0], [b - 1, y - d / 2, 0]),
  ]);
};
function house(o, st, x, y, w, d, h, { fl = 1, dir = st === 0 ? 0 : st === 2 ? 1 : 0, open = 1 } = {}) {
  shadow(o, x, y, w, d, h);
  block(o, x, y, 0, w, d, h, null);
  const n = Math.max(1, Math.round(w / 6)),
    m = Math.max(1, Math.round(d / 7)),
    f = h / fl;
  for (let k = 0; k < fl; k++) {
    for (let i = 0; i < n; i++) {
      const X = x - w / 2 + (w * (i + 0.5)) / n;
      if (open && !k && i === n >> 1) archL(o, X, y + d / 2, 0, 3.2, Math.min(5.5, h - 1.5));
      else {
        onL(o, X, y + d / 2, k * f + f * 0.34, 3, 3.6);
        /* Song Green keeps flowers under its windows */
        if (st === 3) {
          onL(o, X, y + d / 2 + 0.6, k * f + f * 0.36 - 1.4, 3.6, 1.1, 'm');
          for (const e of [-1.1, 0.1, 1.2])
            at(o, e > 0.5 ? 't' : 'r', X + e, y + d / 2 + 0.6, k * f + f * 0.36 - 0.1, 0.62);
        }
      }
    }
    /* a beam between floors */
    if (k) {
      onL(o, x, y + d / 2, k * f - 0.5, w, 1, 'k');
      onR(o, x + w / 2, y, k * f - 0.5, d, 1, 'x');
    }
    for (let i = 0; i < m; i++) onR(o, x + w / 2, y + d / 2 - (d * (i + 0.5)) / m, k * f + f * 0.34, 3, 3.6);
  }
  if (st === 4) {
    block(o, x, y, h, w + 1.6, d + 1.6, 1.4, 't', 'r', 'q');
    rail(o, x, y, h + 1.4, w + 1.6, d + 1.6);
  } else if (st === 3) hipped(o, x, y, h, w, d, Math.min(w, d) * 0.72);
  else {
    gabled(o, x, y, h, w, d, (dir ? w : d) * (st === 2 ? 0.92 : 0.6), dir);
    if (st === 1) stack(o, x - w * 0.2, y - d * 0.12, h + d * 0.3, 7);
    if (st === 2) {
      const [X, Y] = P3(x, y + (dir ? d / 2 + 1 : 0), h + (dir ? w : d) * 0.92);
      o.push(['t', orb(X, Y - 1, 1.3)]);
    }
    if (st === 5) awning(o, x, y + d / 2, h * 0.55, w);
  }
}
function spire(o, st, x, y, r, h) {
  if (st === 4 || st === 1 || st === 5) {
    block(o, x, y, 0, r * 1.7, r * 1.7, h, null);
    for (let z = 6; z < h - 4; z += 8) {
      onL(o, x, y + r * 0.85, z, 2.2, 3.4);
      onR(o, x + r * 0.85, y, z + 3, 2.2, 3.4);
    }
    if (st === 4) {
      block(o, x, y, h, r * 2, r * 2, 1.6, 't', 'r', 'q');
      rail(o, x, y, h + 1.6, r * 2, r * 2);
    } else hipped(o, x, y, h, r * 1.7, r * 1.7, r * 2);
  } else {
    drum(o, x, y, 0, r, h, null);
    const [X, Y] = P3(x, y);
    for (let z = 7, i = 0; z < h - 4; z += 7, i++)
      o.push([
        'n',
        pg(
          [X - r * 0.5 + (i % 2) * 3 - 1.1, Y - z + 2],
          [X - r * 0.5 + (i % 2) * 3 + 1.1, Y - z + 2.3],
          [X - r * 0.5 + (i % 2) * 3 + 1.1, Y - z - 1.5],
          [X - r * 0.5 + (i % 2) * 3 - 1.1, Y - z - 1.8],
        ),
      ]);
    cone(o, x, y, h, r * 1.3, r * 2.2);
  }
}
/* by tier: hall, house, shop, workshop, landmark, square, tower, cross street; s is the stage, 1 to 3 */
const PLACE = {
  0(o, s, st) {
    if (s > 1) house(o, st, -13, -3, 11, 12, 8, { open: 0 });
    if (s > 2) house(o, st, -1, -15, 12, 10, 9, { open: 0 });
    house(o, st, 0, 0, 19, 14, 11 + s, { fl: 1 });
    if (s > 2) {
      const z = st === 4 ? 15.5 : 20;
      block(o, 0, 0, z, 5.5, 5.5, 6, null);
      onL(o, 0, 2.75, z + 1.5, 2, 3);
      hipped(o, 0, 0, z + 6, 5.5, 5.5, 6);
      flag(o, 0, 0, z + 11.5);
    }
    if (s > 1) house(o, st, 13, 5, 9, 9, 7, { open: 0 });
  },
  1(o, s, st, v) {
    if (s > 1) house(o, st, -9, -2, 8, 9, 6, { open: 0 });
    house(o, st, 0, 0, 11, 9.5, 7 + s * 0.6);
    if (s > 2) house(o, st, v ? 9 : 2, v ? 4 : 11, 8, 7, 6, { open: 0 });
  },
  2(o, s, st, v) {
    if (s > 2) house(o, st, -12, -1, 9, 9, 8, { open: 0 });
    house(o, st, 0, 0, 13, 10.5, s > 1 ? 14 : 8, { fl: s > 1 ? 2 : 1 });
    if (st !== 5) awning(o, 0, 5.25, 4.5, 13);
    if (s > 2 && v) house(o, st, 10, 4, 7, 8, 6, { open: 0 });
  },
  3(o, s, st) {
    if (s > 2) house(o, st, -1, -13, 11, 9, 7, { open: 0 });
    house(o, st, 0, 0, 17, 11, 8);
    if (s > 1) {
      stack(o, -5, -3, 8, 15);
      if (st !== 1) house(o, st, 12, 1, 7, 8, 5, { open: 0 });
    }
    if (s > 2) {
      const [X, Y] = P3(-3, 9.5, 4);
      o.push(['k', orb(X, Y, 4.6)], ['s', orb(X, Y, 3)], ['k', orb(X, Y, 1.2)]);
    }
  },
  6(o, s, st) {
    if (s > 1) house(o, st, -9, 2, 10, 9, 7, { open: 0 });
    spire(o, st, 0, 0, 5.6, [17, 25, 33][s - 1]);
    if (s > 1) house(o, st, 8, 6, 9, 8, 6);
    if (s > 2) flag(o, 0, 0, 33 + (st === 4 ? 3 : st === 0 || st === 2 || st === 3 ? 12 : 11));
  },
  /* a gatehouse over the crossing, with a house of each of the two districts beside it */
  7(o, s, st) {
    if (s > 1) house(o, st, -13, -1, 9, 10, 8, { open: 0 });
    block(o, 0, 0, 0, 14, 9, 13, null);
    archL(o, 0, 4.5, 0, 7, 9);
    onR(o, 7, 0, 6, 2.6, 4);
    hipped(o, 0, 0, 13, 14, 9, 7);
    if (s > 2) {
      house(o, (st + 1) % 6, 13, 3, 9, 9, 7, { open: 0 });
      flag(o, 0, 0, 20);
    }
  },
  /* a shop with a wide striped awning, and cloth hung out beside it */
  tailor(o) {
    house(o, 5, 0, 0, 18, 12, 13, { fl: 2 });
    for (const [x, k] of [
      [-15, 'r'],
      [-11.5, 't'],
      [-8, 'm'],
    ])
      o.push([k, p3([x, 13, 3], [x + 3, 13, 3], [x + 3, 13, 10], [x, 13, 10])]);
    for (const x of [-16, -4.6]) onL(o, x, 13, 0, 0.9, 11.5, 'k');
    onL(o, -10.3, 13, 10.4, 12.4, 0.8, 'k');
  },
  /* a round cottage, with a kennel and a low fence */
  pets(o) {
    drum(o, -3, -2, 0, 7.5, 9, null);
    archL(o, -3, 5, 0, 4, 6);
    cone(o, -3, -2, 9, 9.6, 11);
    block(o, 11, 5, 0, 7, 7, 4.5, null);
    archL(o, 11, 8.5, 0, 3.4, 4);
    gabled(o, 11, 5, 4.5, 7, 7, 4.5, 1);
    for (let i = 0; i < 6; i++) onL(o, -13 + i * 3.4, 13, 0, 1.1, 4, 'k');
    onL(o, -4.5, 13, 2, 18, 0.9, 'k');
  },
  depot(o) {
    block(o, 0, 0, 0, 20, 14, 8, null, 'k', 'q');
    archL(o, 0, 7, 0, 8, 7.5);
    onR(o, 10, 0, 3, 3, 3);
    gabled(o, 0, 0, 8, 20, 14, 9, 0);
    at(o, 'k', 12, 10, 2, 2.6);
    at(o, 'k', 7, 12, 2, 2.6);
    at(o, 'k', 9.5, 11, 5.6, 2.6);
  },
};
const FLANK = (o, s, st, x = 19) => {
    if (s > 1) house(o, st, -x, -2, 9, 9, 7, { open: 0 });
  },
  FRONT = (o, s, st, x = 17, y = 9) => {
    if (s > 2) house(o, st, x, y, 9, 8, 6, { open: 0 });
  };
const MARK = {
  callig(o, s) {
    FLANK(o, s, 0, 21);
    block(o, 0, 0, 0, 32, 20, 16, null);
    for (let i = 0; i < 5; i++) if (i !== 2) archL(o, -13 + i * 6.5, 10, 3, 3, 9, 'n');
    archL(o, 0, 10, 0, 5, 9);
    for (let i = 0; i < 3; i++) onR(o, 16, 6 - i * 6, 5, 2.6, 6);
    gabled(o, 0, 0, 16, 32, 20, 13, 0);
    const [X, Y] = P3(0, 0, 29);
    o.push(
      [
        't',
        `M${X - 1} ${Y + 2}C${X + 1} ${Y - 12} ${X + 8} ${Y - 20} ${X + 17} ${Y - 25}C${X + 17} ${Y - 14} ${X + 9} ${Y - 4} ${X + 1} ${Y + 2}z`,
      ],
      [
        's',
        `M${X} ${Y + 2}C${X + 5} ${Y - 9} ${X + 10} ${Y - 17} ${X + 17} ${Y - 25}C${X + 17} ${Y - 14} ${X + 9} ${Y - 4} ${X + 1} ${Y + 2}z`,
      ],
    );
    FRONT(o, s, 0, 20, 11);
  },
  auto(o, s) {
    if (s > 1) house(o, 1, -15, -1, 11, 12, 9, { open: 0 });
    block(o, 0, 0, 0, 15, 15, 38, null);
    for (const z of [7, 17]) for (const x of [-4, 4]) onL(o, x, 7.5, z, 2.4, 4);
    onR(o, 7.5, 0, 10, 2.6, 4);
    roundL(o, 0, 7.5, 29, 6.6, 't');
    roundL(o, 0, 7.5, 29, 5.2, 'n');
    o.push(
      ['o', p3([-0.6, 7.5, 29], [0.6, 7.5, 29], [0.6, 7.5, 33], [-0.6, 7.5, 33])],
      ['o', p3([0, 7.5, 28.5], [3.6, 7.5, 28.5], [3.6, 7.5, 29.6], [0, 7.5, 29.6])],
    );
    archL(o, 0, 7.5, 0, 4, 7);
    block(o, 0, 0, 38, 17, 17, 1.6, 't', 'r', 'q');
    hipped(o, 0, 0, 39.6, 15, 15, 13);
    for (const [x, y, r] of s > 1
      ? [
          [13, 8, 5],
          [17, 13, 3.4],
        ]
      : [[13, 8, 5]]) {
      const [X, Y] = P3(x, y, r);
      for (let i = 0; i < 8; i++) {
        const a = (i * TAU) / 8;
        o.push(['k', orb(X + Math.cos(a) * r, Y + Math.sin(a) * r, 1.4)]);
      }
      o.push(['k', orb(X, Y, r)], ['t', orb(X, Y, r * 0.6)], ['k', orb(X, Y, r * 0.25)]);
    }
    if (s > 2) flag(o, 0, 0, 51);
  },
  voice(o, s) {
    FLANK(o, s, 1, 21);
    dome(o, 0, 0, 0, 18, 40, 'w', 's');
    const [X, Y] = P3(0, 0);
    for (const [z, r] of [
      [9, 17.4],
      [20, 14.6],
    ])
      o.push([
        'r',
        `M${X - r} ${Y - z}A${r} ${r * 0.52} 0 0 0 ${X + r} ${Y - z}V${Y - z - 2.6}A${r} ${r * 0.52} 0 0 1 ${X - r} ${Y - z - 2.6}z`,
      ]);
    drum(o, 0, 0, 38, 5, 9, 'o', 'q', 'q');
    o.push(
      ['o', `M${X - 13} ${Y + 6}V${Y - 3}A6 7 0 0 1 ${X - 1} ${Y + 1}V${Y + 9.2}z`],
      ['f', `M${X - 11.5} ${Y + 6.4}V${Y - 1.5}A5 6 0 0 1 ${X - 2.5} ${Y + 1.5}V${Y + 8.8}z`],
      ['g', `M${X - 9.5} ${Y + 7}V${Y + 2}A3 4 0 0 1 ${X - 4} ${Y + 4}V${Y + 8.5}z`],
    );
    if (s > 2)
      for (const [x, y] of [
        [15, 13],
        [19, 9],
        [12, 17],
      ])
        block(o, x, y, 0, 5, 5, 3.5, 'r', 'k', 'q');
  },
  tongue(o, s) {
    for (let i = 0; i < 4; i++) {
      const w = 24 - i * 5,
        z = i * 12;
      block(o, 0, 0, z, w, w, 10.5, null);
      for (let j = 0; j < 4 - i; j++) {
        archL(o, -w / 2 + (w * (j + 0.5)) / (4 - i), w / 2, z + 2.5, 2.4, 5.5, 'n');
        onR(o, w / 2, w / 2 - (w * (j + 0.5)) / (4 - i), z + 3, 2.2, 4);
      }
      block(o, 0, 0, z + 10.5, w + 2, w + 2, 1.5, 't', i % 2 ? 't' : 'r', i % 2 ? 's' : 'q');
    }
    hipped(o, 0, 0, 48, 8, 8, 13);
    if (s > 1) {
      flag(o, -12, 12, 12, -1);
      flag(o, 12, -12, 12);
    }
    if (s > 2) {
      flag(o, -9.5, 9.5, 24, -1);
      flag(o, 9.5, -9.5, 24);
      flag(o, 0, 0, 60);
    }
  },
  breath(o, s) {
    block(o, 0, 0, 0, 50, 16, 10, null);
    for (let i = 0; i < 8; i++) i === 4 ? archL(o, 3, 8, 0, 5, 8) : archL(o, -22 + i * 6.2, 8, 2.5, 2.6, 5.5, 'n');
    onR(o, 25, 0, 3, 2.6, 4);
    if (s > 1) {
      stack(o, -14, -3, 13, 9);
      stack(o, 12, -3, 13, 9);
    }
    gabled(o, 0, 0, 10, 50, 16, 13, 0);
    if (s > 2)
      for (const x of [-26.5, 26.5]) {
        const [X, Y] = P3(x, 0, 23),
          d = x < 0 ? -1 : 1;
        o.push([
          't',
          `M${X} ${Y + 1}Q${X + 4 * d} ${Y - 4} ${X + 9 * d} ${Y - 9}Q${X + 2 * d} ${Y - 8} ${X - 2 * d} ${Y - 1}z`,
        ]);
      }
  },
  chorus(o, s) {
    drum(o, -15, -4, 0, 6, 33, null);
    {
      const [X, Y] = P3(-15, -4);
      for (const z of [10, 19, 28])
        o.push([
          'n',
          pg(
            [X - 3.6, Y - z + 2.5],
            [X - 1.2, Y - z + 3],
            [X - 1.2, Y - z - 2],
            [X - 2.4, Y - z - 3.4],
            [X - 3.6, Y - z - 2.5],
          ),
        ]);
    }
    cone(o, -15, -4, 33, 8, 20);
    block(o, 4, 0, 0, 26, 17, 14, null);
    for (let i = 0; i < 4; i++) archL(o, -5 + i * 6, 8.5, 3, 3, 8.5, 'n');
    gabled(o, 4, 0, 14, 26, 17, 14, 0);
    {
      const [X, Y] = P3(17, 0, 17);
      o.push(['t', orb(X, Y, 3.4)], ['n', orb(X, Y, 2.3)]);
    }
    if (s > 1) house(o, 2, 14, 14, 10, 8, 7, { open: 0 });
    at(o, 't', -15, -4, s > 2 ? 54.5 : 53, s > 2 ? 2 : 1.2);
  },
  cresc(o, s) {
    FLANK(o, s, 3, 18);
    const c4 = [
      [-7, -7],
      [7, -7],
      [-7, 7],
      [7, 7],
    ];
    for (let k = 0; k < 3; k++) {
      const z = k * 14;
      for (const [x, y] of c4.slice(0, 3)) block(o, x, y, z, 2.6, 2.6, 14, null);
      for (const [x, r] of k === 1
        ? [
            [-3, 3.2],
            [3, 3.2],
          ]
        : [[0, 4.6]]) {
        const [X, Y] = P3(x, 1, z + 3);
        o.push(
          [
            'g',
            `M${X - r} ${Y}C${X - r * 0.6} ${Y - r * 0.6} ${X - r * 0.7} ${Y - r * 1.9} ${X} ${Y - r * 2}S${X + r * 0.6} ${Y - r * 0.6} ${X + r} ${Y}z`,
          ],
          ['k', orb(X, Y, r * 0.28)],
        );
      }
      block(o, 7, 7, z, 2.6, 2.6, 14, null);
      block(o, 0, 0, z + 13, 18, 18, 1.8, 't', 'r', 'q');
    }
    hipped(o, 0, 0, 42.8, 17, 17, 15);
    FRONT(o, s, 3, 16, 12);
  },
  round(o, s) {
    drum(o, 0, 0, 0, 19, 3, 't', 'k', 'k');
    const [X, Y] = P3(0, 0, 3);
    for (const [x, y] of [
      [-15, 2],
      [15, 2],
      [0, 9],
      [-9, -5],
      [9, -5],
    ])
      o.push([
        't',
        pg([X + x - 0.7, Y + y], [X + x + 0.7, Y + y], [X + x + 0.7, Y + y - 17], [X + x - 0.7, Y + y - 17]),
      ]);
    for (const [x, y] of [
      [-9, 3],
      [9, 4],
      [0, -3],
    ])
      o.push([
        'w',
        `M${X + x - 5} ${Y + y - 4}q5-3 7 0l2-5 2.500 1.500-2 6h-9zM${X + x - 4} ${Y + y - 1}v4h1.300v-4zM${X + x + 3} ${Y + y - 1}v4h1.300v-4z`,
      ]);
    const Z = Y - 17,
      r = 22,
      ry = 11;
    for (let i = 0; i < 8; i++) {
      const a = Math.PI - (i * Math.PI) / 8,
        b = Math.PI - ((i + 1) * Math.PI) / 8;
      o.push([
        i % 2 ? 't' : i > 4 ? 'q' : 'r',
        `M${X} ${Z - 17}L${(X + Math.cos(a) * r).toFixed(1)} ${(Z + Math.sin(a) * ry).toFixed(1)}A${r} ${ry} 0 0 0 ${(X + Math.cos(b) * r).toFixed(1)} ${(Z + Math.sin(b) * ry).toFixed(1)}z`,
      ]);
    }
    if (s > 1)
      for (let i = 0; i < 9; i++) {
        const a = Math.PI - ((i + 0.5) * Math.PI) / 9;
        o.push(['n', orb(X + Math.cos(a) * r, Z + Math.sin(a) * ry + 1.5, 1.3)]);
      }
    flag(o, 0, 0, 36);
    FRONT(o, s, 3, 22, 13);
  },
  ember(o, s) {
    FLANK(o, s, 4, 17);
    block(o, 0, 0, 0, 20, 20, 4, 't');
    block(o, 0, 0, 4, 14, 14, 4, 't');
    drum(o, 0, 0, 8, 4, 28, null);
    block(o, 0, 0, 36, 14, 14, 2.4, 't', 'r', 'q');
    block(o, 0, 0, 38.4, 11, 11, 13, null, 'n', 'n');
    fire(o, 0, 0, 40, 0.62);
    {
      const f = 5.5;
      for (const [x, y] of [
        [-f, f],
        [f, f],
        [f, -f],
      ])
        o.push(['q', p3([x - 0.6, y, 38.4], [x + 0.6, y, 38.4], [x + 0.6, y, 51.4], [x - 0.6, y, 51.4])]);
    }
    hipped(o, 0, 0, 51.4, 12, 12, 9);
    if (s > 2)
      for (const [x, y] of [
        [-13, 15],
        [15, -9],
        [15, 13],
      ]) {
        const [X, Y] = P3(x, y);
        o.push(
          ['k', pg([X - 0.6, Y], [X + 0.6, Y], [X + 0.6, Y - 12], [X - 0.6, Y - 12])],
          ['n', orb(X, Y - 13.5, 2.3)],
        );
      }
  },
  bonfire(o, s) {
    for (const [w, z] of [
      [42, 0],
      [31, 8],
      [21, 16],
    ])
      block(o, 0, 0, z, w, w, 8, 't');
    archL(o, 0, 21, 0, 6, 7);
    block(o, 0, 0, 24, 13, 13, 3, 'o', 'q', 'q');
    fire(o, 0, 0, 27, 1.5);
    if (s > 1)
      for (const [x, y] of [
        [-18, 18],
        [18, -18],
        [18, 18],
      ])
        fire(o, x, y, 8, 0.36);
    if (s > 2)
      for (const [x, y] of [
        [-13, 13],
        [13, -13],
        [13, 13],
      ])
        fire(o, x, y, 16, 0.36);
  },
  tinker(o, s) {
    block(o, -2, -4, 0, 26, 22, 15, null);
    for (const x of [-10, 6]) archL(o, x, 7, 2.5, 4, 9, 'n');
    archL(o, -2, 7, 0, 7, 11);
    onR(o, 11, -4, 5, 4, 6);
    block(o, -2, -4, 15, 28, 24, 2, 't', 'r', 'q');
    dome(o, -2, -4, 17, 12, 17);
    at(o, 't', -2, -4, 35, 2);
    const tent = (x, y) => {
      const [X, Y] = P3(x, y);
      o.push(
        ['k', pg([X - 7, Y - 2], [X - 6, Y - 2], [X - 6, Y - 11], [X - 7, Y - 11])],
        ['k', pg([X + 6, Y - 2], [X + 7, Y - 2], [X + 7, Y - 11], [X + 6, Y - 11])],
        ['w', pg([X - 6, Y + 1], [X + 6, Y + 1], [X + 6, Y - 3], [X - 6, Y - 3])],
      );
      for (let i = 0; i < 5; i++)
        o.push([i % 2 ? 't' : 'r', pg([X - 9 + i * 3.6, Y - 9], [X - 5.4 + i * 3.6, Y - 9], [X, Y - 18])]);
    };
    if (s > 1) {
      tent(19, 8);
      tent(-8, 21);
    }
    if (s > 2) {
      tent(8, 22);
      flag(o, -15, 7, 17, -1);
      flag(o, 11, -15, 17);
    }
  },
  keyer(o, s) {
    FLANK(o, s, 4, 23);
    block(o, 0, 0, 0, 36, 26, 2.5, 't');
    block(o, 0, 0, 2.5, 30, 20, 2, 't');
    block(o, 0, -1, 4.5, 26, 15, 14, null, 's', 's');
    roundL(o, 0, 6.5, 12, 2.3, 'o');
    o.push(['o', p3([-1.1, 6.5, 11.5], [1.1, 6.5, 11.5], [1.8, 6.5, 6], [-1.8, 6.5, 6])]);
    for (const x of [-12, -6.5, 6.5, 12]) drum(o, x, 8, 4.5, 1.5, 14, null);
    block(o, 0, 0, 18.5, 30, 20, 2.2, 't', 'r', 'q');
    dome(o, 0, 0, 20.7, 11, 13);
    at(o, 't', 0, 0, 34.5, 1.6);
    if (s > 2)
      for (const x of [-14, 14]) {
        fire(o, x, 12, 4.5, 0.3);
      }
  },
};
const stageOf = (id, lv) => (NODE[id] ? clamp(Math.ceil((lv / NODE[id].max) * 3), 1, 3) : 1),
  artS = {};
function art(id, lv = 1) {
  const s = stageOf(id, lv),
    key = id + s;
  if (artS[key]) return artS[key];
  const o = [],
    n = NODE[id],
    v = [...id].reduce((t, ch) => t + ch.charCodeAt(0), 0) % 2;
  if (MARK[id]) {
    const [X, Y] = P3(0, 0);
    o.push(['d', `M${X - 24} ${Y + 1}a29 15 0 1 0 58 0a29 15 0 1 0-58 0z`]);
    MARK[id](o, s);
  } else PLACE[n ? (n.menu ? id : n.tier) : 1]?.(o, s, n ? Math.max(0, n.b) : 0, v);
  return (artS[key] = o.map(([k, d]) => [k, new Path2D(d)]));
}
/* scaffolding around a building that is not finished yet */
const SCAF = (() => {
  const o = [];
  for (const x of [-9, 0, 9]) o.push(['k', p3([x - 0.5, 9, 0], [x + 0.5, 9, 0], [x + 0.5, 9, 17], [x - 0.5, 9, 17])]);
  for (const z of [6, 13]) o.push(['k', p3([-10.5, 9, z], [10.5, 9, z], [10.5, 9, z + 1.2], [-10.5, 9, z + 1.2])]);
  o.push(['k', p3([-9, 9, 0], [-8, 9, 0], [0, 9, 13], [-1, 9, 13])]);
  return o.map(([k, d]) => [k, new Path2D(d)]);
})();

/* ---------- small things that fill a district as it grows ---------- */
const lamp = o => {
    const [X, Y] = P3(0, 0);
    o.push(
      ['k', pg([X - 0.6, Y], [X + 0.6, Y], [X + 0.6, Y - 13], [X - 0.6, Y - 13])],
      ['z', orb(X, Y - 14.5, 7.5)],
      ['z', orb(X, Y - 14.5, 4.6)],
      ['n', orb(X, Y - 14.5, 2.3)],
    );
  },
  leafy = (o, h = 1) => {
    const [X, Y] = P3(0, 0);
    o.push(
      ['k', pg([X - 1, Y], [X + 1, Y], [X + 1, Y - 6], [X - 1, Y - 6])],
      ['l', orb(X, Y - 11 * h, 6.2 * h)],
      ['m', `M${X + 1} ${Y - 17.2 * h}a${6.2 * h} ${6.2 * h} 0 0 1 0 ${12.4 * h}q4-6 0-${12.4 * h}z`],
      ['l', orb(X - 3.5 * h, Y - 8 * h, 3.8 * h)],
      ['j', orb(X - 2.2 * h, Y - 13.4 * h, 2.5 * h) + orb(X - 5 * h, Y - 8.8 * h, 1.5 * h)],
    );
  };
const bench = o => {
    block(o, 0, 0, 1.5, 9, 2.6, 1.3, 'k', 'k', 'q');
    for (const x of [-3.5, 3.5]) block(o, x, 0, 0, 1, 2.4, 1.5, null, 'q', 'q');
  },
  crate = (o, x = 0, y = 0, z = 0, c = 'k') => block(o, x, y, z, 4.5, 4.5, 4, 't', c, 'q');
const DECOR = [
  [
    lamp,
    o => {
      /* a book stall */ block(o, 0, 0, 0, 10, 5, 4, 't', 'k', 'q');
      for (const [x, k] of [
        [-3, 'r'],
        [0, 'n'],
        [3, 'r'],
      ])
        block(o, x, 0, 4, 2, 3.5, 1.3, k, k, 'q');
    },
    o => {
      /* a scroll on a post */ const [X, Y] = P3(0, 0);
      o.push(
        ['k', pg([X - 0.6, Y], [X + 0.6, Y], [X + 0.6, Y - 15], [X - 0.6, Y - 15])],
        ['t', pg([X - 4, Y - 14], [X + 4, Y - 14], [X + 4, Y - 5], [X - 4, Y - 5])],
        ['r', pg([X - 5, Y - 15], [X + 5, Y - 15], [X + 5, Y - 13.3], [X - 5, Y - 13.3])],
        ['k', pg([X - 2.6, Y - 11.5], [X + 2.6, Y - 11.5], [X + 2.6, Y - 10.7], [X - 2.6, Y - 10.7])],
        ['k', pg([X - 2.6, Y - 9], [X + 1.2, Y - 9], [X + 1.2, Y - 8.2], [X - 2.6, Y - 8.2])],
      );
    },
    bench,
  ],
  [
    o => {
      /* a brazier */ drum(o, 0, 0, 0, 3, 4, 'o', 'q', 'q');
      fire(o, 0, 0, 4, 0.42);
    },
    o => {
      /* stacked wood */ for (const [x, z] of [
        [-3, 1.6],
        [0, 1.6],
        [3, 1.6],
        [-1.5, 4.4],
        [1.5, 4.4],
      ]) {
        const [X, Y] = P3(x, 3, z);
        o.push(['q', orb(X + 3, Y - 1.5, 1.7)], ['k', orb(X, Y, 1.7)], ['t', orb(X, Y, 0.8)]);
      }
    },
    o => {
      crate(o, -3, 0);
      crate(o, 3, 2);
      crate(o, 0, 0, 4);
    },
    o => {
      /* blown glass on a bench */ block(o, 0, 0, 0, 10, 4, 4, 'k', 'k', 'q');
      for (const [x, k] of [
        [-3, 'a'],
        [0, 'n'],
        [3, 'r'],
      ])
        at(o, k, x, 0, 6, 1.7);
    },
  ],
  [
    leafy,
    o => {
      /* a statue */ block(o, 0, 0, 0, 7, 7, 4, 't', 'b', 's');
      const [X, Y] = P3(0, 0, 4);
      o.push(
        ['b', pg([X - 3.5, Y], [X + 3.5, Y], [X + 1.5, Y - 10], [X - 1.5, Y - 10])],
        ['b', orb(X, Y - 11.5, 2.2)],
        ['s', pg([X + 0.6, Y], [X + 3.5, Y], [X + 1.5, Y - 10], [X + 0.4, Y - 10])],
      );
    },
    bench,
    o => {
      /* a tall banner */ const [X, Y] = P3(0, 0);
      o.push(
        ['k', pg([X - 0.6, Y], [X + 0.6, Y], [X + 0.6, Y - 20], [X - 0.6, Y - 20])],
        ['r', pg([X + 0.6, Y - 20], [X + 7, Y - 20], [X + 7, Y - 9], [X + 3.8, Y - 11.5], [X + 0.6, Y - 9])],
      );
    },
  ],
  [
    o => {
      /* a tree in flower */ leafy(o, 1.05);
      const [X, Y] = P3(0, 0);
      for (const [x, y] of [
        [-3, -14],
        [2, -11],
        [-5, -8],
        [3, -15],
      ])
        o.push(['t', orb(X + x, Y + y, 1.2)]);
    },
    o => {
      /* flower beds */ block(o, 0, 0, 0, 11, 5, 1.4, 'm', 'k', 'q');
      for (let i = 0; i < 6; i++) at(o, i % 2 ? 'r' : 't', -4 + i * 1.7, (i % 3) - 1, 2.8, 1.2);
    },
    o => {
      /* paper lanterns on a line */ const [X, Y] = P3(0, 0);
      for (const x of [-9, 9])
        o.push(['k', pg([X + x - 0.5, Y], [X + x + 0.5, Y], [X + x + 0.5, Y - 15], [X + x - 0.5, Y - 15])]);
      o.push([
        'k',
        `M${X - 9} ${Y - 15}Q${X} ${Y - 9} ${X + 9} ${Y - 15}V${Y - 14.3}Q${X} ${Y - 8.3} ${X - 9} ${Y - 14.3}z`,
      ]);
      for (const [x, y, k] of [
        [-5, -10.8, 'n'],
        [0, -9.3, 'r'],
        [5, -10.8, 'n'],
      ])
        o.push([k, orb(X + x, Y + y, 2)]);
    },
    o => {
      /* a small pond */ const [X, Y] = P3(0, 0);
      o.push(
        ['b', `M${X - 10} ${Y}a10 5.200 0 1 0 20 0a10 5.200 0 1 0-20 0z`],
        ['a', `M${X - 8.3} ${Y}a8.300 4 0 1 0 16.600 0a8.300 4 0 1 0-16.600 0z`],
        ['t', `M${X - 5} ${Y - 0.8}h5v.8h-5z`],
      );
    },
  ],
  [
    o => {
      /* a torch */ const [X, Y] = P3(0, 0);
      o.push(['k', pg([X - 0.8, Y], [X + 0.8, Y], [X + 0.8, Y - 11], [X - 0.8, Y - 11])]);
      fire(o, 0, 0, 11, 0.36);
    },
    o => {
      /* a well */ drum(o, 0, 0, 0, 5, 4, 'a', 'b', 's');
      const [X, Y] = P3(0, 0, 4);
      for (const x of [-4.5, 4.5])
        o.push(['k', pg([X + x - 0.5, Y], [X + x + 0.5, Y], [X + x + 0.5, Y - 8], [X + x - 0.5, Y - 8])]);
      o.push(['r', pg([X - 7, Y - 8], [X + 7, Y - 8], [X + 2, Y - 13], [X - 2, Y - 13])]);
    },
    o => {
      /* a rack of shields */ block(o, 0, 0, 0, 11, 2, 6, 'k', 'k', 'q');
      for (const [x, k] of [
        [-3.5, 'r'],
        [0, 't'],
        [3.5, 'r'],
      ])
        roundL(o, x, 1.1, 3.5, 1.7, k);
    },
    o => {
      /* cut stone, waiting for the wall */ block(o, -3, -2, 0, 6, 5, 4, 't', 'b', 's');
      block(o, 3, 2, 0, 6, 5, 4, 't', 'b', 's');
      block(o, 0, 0, 4, 6, 5, 4, 't', 'b', 's');
    },
  ],
  [
    o => {
      /* a stall */ block(o, 0, 0, 0, 11, 6, 4.5, 't', 'k', 'q');
      const [X, Y] = P3(0, 0);
      for (const x of [-7, 7])
        o.push(['k', pg([X + x - 0.5, Y], [X + x + 0.5, Y], [X + x + 0.5, Y - 13], [X + x - 0.5, Y - 13])]);
      for (let i = 0; i < 5; i++)
        o.push([
          i % 2 ? 't' : 'r',
          pg(
            [X - 9 + i * 3.6, Y - 10],
            [X - 5.4 + i * 3.6, Y - 10],
            [X - 4.2 + i * 2.8, Y - 15.5],
            [X - 7 + i * 2.8, Y - 15.5],
          ),
        ]);
      for (const [x, k] of [
        [-3, 'f'],
        [0, 'l'],
        [3, 'n'],
      ])
        at(o, k, x, 1, 5.6, 1.3);
    },
    o => {
      /* a cart */ block(o, 0, 0, 3, 11, 6, 3.5, 't', 'k', 'q');
      for (const x of [-3.5, 3.5]) {
        const [X, Y] = P3(x, 3.5, 2.4);
        o.push(['q', orb(X, Y, 2.5)], ['t', orb(X, Y, 1)]);
      }
      for (const [x, k] of [
        [-3, 'f'],
        [0, 'l'],
        [3, 'n'],
      ])
        at(o, k, x, 0, 7.5, 1.6);
    },
    o => {
      /* barrels */ for (const [x, y] of [
        [-3, -1],
        [3, 1],
        [-1, 4],
      ])
        drum(o, x, y, 0, 2.7, 6, 't', 'k', 'q');
    },
    lamp,
  ],
];
const decorArt = (i, k) =>
  artS['d' + i + k] ||
  (artS['d' + i + k] = (() => {
    const o = [];
    DECOR[i][k](o);
    return o.map(([p, d]) => [p, new Path2D(d)]);
  })());

/* ---------- keepsakes: what the town puts up when a request is met. One for each of ASKS, in its asker's color ---------- */
const post = (o, x, y, h, w = 0.7, k = 'k') => o.push([k, pg([x - w, y], [x + w, y], [x + w, y - h], [x - w, y - h])]),
  ground = (o, w, h = w * 0.42) => o.push(['d', `M${-w} 0a${w} ${h} 0 1 0 ${2 * w} 0a${w} ${h} 0 1 0 ${-2 * w} 0z`]),
  /* a flat oval, middle, half width and half height */
  egg = (x, y, w, h) => `M${x - w} ${y}a${w} ${h} 0 1 0 ${2 * w} 0a${w} ${h} 0 1 0 ${-2 * w} 0z`;
const KEEPSAKES = {
  root: o => {
    ground(o, 11);
    for (let i = 0; i < 9; i++) {
      const a = (i * TAU) / 9;
      o.push([i % 2 ? 'b' : 's', egg(Math.cos(a) * 9, Math.sin(a) * 4, 2.2, 1.6)]);
    }
    for (const s of [-1, 1])
      o.push([s < 0 ? 'k' : 'q', pg([-7 * s, 1.5], [-5.6 * s, 2.6], [3.4 * s, -9], [2 * s, -9.6])]);
    fire(o, 0, 0, 0, 0.95);
  },
  far: o => {
    ground(o, 9);
    post(o, 0, 0, 13);
    o.push(
      ['k', pg([-9, -15], [9, -15], [9, -13.7], [-9, -13.7])],
      [
        'r',
        pg([-8, -16.4], [8, -16.4], [7.4, -11.6], [3.4, -12], [4.2, -5.4], [-4.2, -5.4], [-3.4, -12], [-7.4, -11.6]),
      ],
      ['q', pg([1, -16.4], [8, -16.4], [7.4, -11.6], [3.4, -12], [4.2, -5.4], [1.4, -5.4])],
      [
        'g',
        pg([-9.6, -15.6], [-7.8, -15.6], [-7.8, -12.6], [-9.6, -12.6]) +
          pg([9.6, -15.6], [7.8, -15.6], [7.8, -12.6], [9.6, -12.6]),
      ],
      ['t', orb(0, -19.5, 3.6)],
      ['o', orb(-1.3, -19.6, 0.6) + orb(1.3, -19.6, 0.6)],
      ['k', egg(0, -22, 6, 1.5) + pg([-3.4, -22], [3.4, -22], [1.6, -27], [-1, -26.4])],
    );
    /* and the turnips it looks after */
    for (const x of [-8, -3.5, 6])
      o.push(
        ['l', pg([x, 1], [x - 2.4, -4.4], [x, -2.8], [x + 2.4, -4.4])],
        ['e', orb(x, 1, 2)],
        ['r', egg(x, 0, 1.7, 0.8)],
      );
  },
  steam: o => {
    ground(o, 13, 3.4);
    for (const x of [-12, 12]) post(o, x, 1, 18);
    o.push(['k', 'M-12 -17Q0 -13 12 -17V-16.300Q0 -12.300-12-16.300z']);
    for (const [x, y, w, h, k] of [
      [-9.4, -15.8, 5, 8, 'e'],
      [-3.2, -14.9, 6, 9.5, 'r'],
      [4, -15, 5.4, 7, 'a'],
    ])
      o.push([k, `M${x} ${y}h${w}l.6 ${h}q${-w * 0.3}-1.400${-w * 0.6} 0t${-w * 0.6} 0z`]);
    /* a basket */
    o.push(['q', pg([-3, -1], [4, -1], [3, 3], [-2, 3])], ['e', egg(0.5, -1, 3.5, 1.5)]);
  },
  moth: o => {
    ground(o, 9);
    leafy(o, 1.3);
    for (const [x, y] of [
      [-6.4, -8],
      [-1, -7.5],
      [4.6, -10],
      [-3.6, -13.5],
      [2, -15.5],
      [-0.6, -21],
    ])
      o.push(
        ['e', pg([x - 0.9, y], [x + 0.9, y], [x + 0.9, y - 2.6], [x - 0.9, y - 2.6])],
        ['f', `M${x} ${y - 6.8}q2.600 2.600 0 4.200q-2.600-1.600 0-4.200z`],
        ['g', orb(x, y - 3.7, 0.7)],
      );
  },
  owl: o => {
    ground(o, 6);
    post(o, 0, 0, 12, 1);
    o.push(
      ['k', pg([-6, -12], [6, -12], [6, -10.4], [-6, -10.4])],
      ['x', egg(0, -17.6, 5, 5.8)],
      ['s', egg(-4, -16.6, 1.6, 4) + egg(4, -16.6, 1.6, 4)],
      ['e', egg(0, -15.8, 3, 3.6)],
      ['e', orb(-2, -19.8, 2.2) + orb(2, -19.8, 2.2)],
      ['o', orb(-1.8, -19.8, 1.1) + orb(1.8, -19.8, 1.1)],
      ['f', pg([-0.9, -18.8], [0.9, -18.8], [0, -17])],
      [
        'g',
        pg([-2.6, -11.6], [-0.8, -11.6], [-0.8, -12.8], [-2.6, -12.8]) +
          pg([2.6, -11.6], [0.8, -11.6], [0.8, -12.8], [2.6, -12.8]),
      ],
      /* Perrin's hat. The owl kept it */
      ['q', egg(0, -22.8, 5.8, 1.4)],
      ['r', pg([-3.4, -22.8], [3.4, -22.8], [2.6, -28], [-2.6, -28])],
      ['t', pg([-3.3, -23.4], [3.3, -23.4], [3.1, -24.8], [-3.1, -24.8])],
    );
  },
  husk: o => {
    ground(o, 7);
    block(o, 0, 0, 0, 7, 7, 2.5, 't', 'k', 'q');
    post(o, 0, -2.5, 4);
    o.push(
      ['b', pg([-5, -15], [5, -15], [3.6, -6], [-3.6, -6])],
      ['s', pg([0.6, -15], [5, -15], [3.6, -6], [0.6, -6])],
      ['r', pg([-3.8, -7.6], [3.8, -7.6], [3.6, -6], [-3.6, -6])],
      ['t', orb(-5.4, -13.8, 2.4)],
      ['s', orb(5.4, -13.8, 2.4)],
      ['b', `M-3.400-15.500V-19a3.400 3.400 0 0 1 6.800 0V-15.500z`],
      ['o', pg([-2.4, -19], [2.4, -19], [2.4, -17.8], [-2.4, -17.8])],
      ['r', 'M-.8-22Q0-28 6-26.500Q3.500-24 1-22z'],
    );
  },
  mole: o => {
    ground(o, 12, 4);
    o.push(['k', pg([-11, -4.4], [11, -4.4], [11, -3], [-11, -3])]);
    for (const x of [-9, 8.4]) post(o, x + 0.3, 1, 5);
    for (const [x, s] of [
      [-5, 1],
      [5.2, 0.9],
    ]) {
      [5.2, 4.9, 4, 2.6].forEach((w, i) =>
        o.push([
          i % 2 ? 'g' : 'n',
          `M${x - w * s} ${-4.4 - i * 2.6 * s}a${w * s} 2.200 0 0 0 ${2 * w * s} 0v${-2.6 * s}h${-2 * w * s}z`,
        ]),
      );
      o.push(['n', egg(x, -4.4 - 10.2 * s, 2.6 * s, 1.4)], ['o', orb(x, -6.4, 1.2)]);
    }
    for (const [x, y] of [
      [0, -17],
      [10.5, -13],
      [-11, -11],
    ])
      o.push(
        ['e', egg(x + 0.6, y - 1.2, 1, 0.8)],
        ['g', egg(x, y, 1.3, 0.9)],
        ['o', pg([x, y - 0.9], [x + 0.6, y - 0.9], [x + 0.6, y + 0.9], [x, y + 0.9])],
      );
  },
  hound: o => {
    ground(o, 12, 4);
    for (const [x, y, s, d] of [
      [5, -2.5, 0.85, 1],
      [-4, 1, 1, -1],
    ]) {
      const e = (a, b, w, h) => egg(x + a * s * d, y + b * s, w * s, h * s);
      for (const a of [-3, -1, 2, 3.8]) post(o, x + a * s, y, 3.6 * s, 0.6, 'o');
      o.push(
        ['v', e(0, -5.6, 6, 4)],
        ['e', e(-3.4, -7, 3, 2.8) + e(0, -8.4, 3.4, 2.8) + e(3.2, -7, 3, 2.8) + e(0, -6, 5, 3)],
        ['o', e(6, -8.4, 2.2, 2.6)],
        ['q', e(4.2, -9.4, 1.5, 0.8)],
        ['e', e(5.2, -10.8, 1.9, 1.3) + e(6.6, -8.8, 0.55, 0.6)],
        ['r', e(4.4, -6.2, 1.2, 1.2)],
      );
    }
  },
  puff: o => {
    ground(o, 9);
    fire(o, -3, 3, 0, 0.42);
    fire(o, 3, -3, 0, 0.42);
    for (const s of [-1, 1]) o.push(['k', pg([9 * s, 1], [7.8 * s, 1], [-0.6 * s, -22], [0.6 * s, -22])]);
    o.push(
      ['k', pg([-0.4, -21], [0.4, -21], [0.4, -13], [-0.4, -13])],
      ['o', 'M-7-12Q-8.500-3 0-3Q8.500-3 7-12z'],
      ['s', egg(0, -12, 7.6, 2.4)],
      ['r', egg(0, -12, 6.2, 1.7)],
      ['t', egg(-2.6, -12.6, 1.6, 1.2) + egg(2.4, -12.2, 1.4, 1)],
      ['e', orb(-3, -17, 1.4) + orb(3.4, -19, 1.8) + orb(1.4, -15.6, 1)],
    );
  },
  hexer: o => {
    ground(o, 9);
    block(o, 0, 0, 0, 10, 6, 4, 't', 'b', 's');
    o.push(
      ['r', egg(0, -4.6, 7, 2.6)],
      /* tail, body, head and ears, then a collar */
      ['o', 'M4-5.500Q11-6 9.500-12Q9.200-14 7.600-13.200Q8.600-8 3.500-8z'],
      ['o', 'M-4.500-4.500Q-5.500-13 0-14Q5.500-12 5-4.500z'],
      [
        'o',
        orb(-1.2, -15.4, 3.9) +
          pg([-5, -16], [-4.6, -21.5], [-1.6, -18.6]) +
          pg([2.6, -16], [2.2, -21.5], [-0.8, -18.6]),
      ],
      ['g', egg(-2.8, -15.6, 0.9, 1.1) + egg(0.5, -15.6, 0.9, 1.1)],
      ['h', pg([-4, -12.6], [1.8, -12.6], [1.8, -11.4], [-4, -11.4])],
      ['g', orb(-1.2, -11, 1)],
    );
  },
  wraith: o => {
    ground(o, 9);
    drum(o, 0, 0, 0, 6.5, 2, 't', 'b', 's');
    drum(o, 0, 0, 2, 2.4, 7, 'b', 'b', 's');
    o.push(
      ['s', egg(0, -9, 8.5, 4.4)],
      ['t', egg(0, -10, 8.5, 4.4)],
      ['r', egg(0, -10, 6.8, 3.4)],
      ['t', egg(0, -10, 5.8, 2.8)],
      ['d', pg([0, -10], [6, -8.6], [1, -9])],
      ['g', pg([-3.6, -9.6], [1.4, -10], [1.2, -18])],
      ['k', pg([0.6, -10], [1.4, -10], [1.2, -18])],
    );
  },
  garg: o => {
    ground(o, 8);
    block(o, 0, 0, 0, 8, 8, 5, 't', 'b', 's');
    o.push(
      ['s', 'M2-12Q8-22 12-19Q10-16 11-13Q8-13 7-9Q4-9 2-7z'],
      ['s', 'M-2-12Q-8-22-12-19Q-10-16-11-13Q-8-13-7-9Q-4-9-2-7z'],
      ['b', 'M-4.500-5Q-5.500-13 0-14Q5.500-13 4.500-5z'],
      ['s', 'M1-13.800Q5.500-13 4.500-5H2z'],
      ['b', orb(0, -16, 4.2)],
      ['s', pg([-3.8, -17.6], [-5.4, -22.5], [-1.6, -19.6]) + pg([3.8, -17.6], [5.4, -22.5], [1.6, -19.6])],
      ['o', orb(-1.6, -16.4, 0.8) + orb(1.6, -16.4, 0.8)],
      ['o', 'M-1.800-14.200Q0-12.600 1.800-14.200Q0-13.400-1.800-14.200z'],
    );
    /* a garland around its neck */
    for (let i = 0; i < 5; i++) o.push([i % 2 ? 'g' : 'r', orb(-3.6 + i * 1.8, -11 + (i % 4 ? 1.2 : 0), 1.2)]);
  },
};
const keepsakeArt = id =>
  artS['ask' + id] ||
  (artS['ask' + id] = (() => {
    const o = [];
    KEEPSAKES[id](o);
    return o.map(([p, d]) => [p, new Path2D(d)]);
  })());
const keepsakes = () => Object.keys(ASKS).filter(askLevel);
/* where each stands in the town m: to the left of its building, clear of the mark on its right, or by the square */
const keepsakeSpots = m => {
  const by = Object.entries(build().by);
  return keepsakes().map(id => {
    const at = by.find(q => q[1] === id && m[q[0]])?.[0];
    if (!at) return { id, at: ASKS[id].at, home: 1 };
    const { x, y, tier } = NODE[at];
    return { id, at: [x - PLOT[tier] * 0.8 - 6, y + 8] };
  });
};

/* a citizen: a hood, a cloak and something from the trade */
const TRADE = [
  (g, s) => {
    g.fillStyle = '#fff6df';
    g.fillRect(1.2 * s - 1.2, -6, 2.6, 3.2);
  },
  (g, s) => {
    g.fillStyle = '#ff8a5c';
    g.beginPath();
    g.arc(2.6 * s, -5, 1.3, 0, 7);
    g.fill();
  },
  (g, s, c1) => {
    g.fillStyle = c1;
    g.beginPath();
    g.moveTo(-2.2, -8.6);
    g.lineTo(0, -13);
    g.lineTo(2.2, -8.6);
    g.fill();
  },
  (g, s) => {
    g.fillStyle = '#e0b06c';
    g.beginPath();
    g.ellipse(2 * s, -4.5, 1.3, 2, 0.6 * s, 0, 7);
    g.fill();
  },
  (g, s) => {
    g.fillStyle = '#efe3cf';
    g.fillRect(2.5 * s - 0.4, -12, 0.8, 12);
  },
  (g, s) => {
    g.fillStyle = '#a9744d';
    g.fillRect(1.6 * s - 1.6, -11.5, 3.4, 2.6);
  },
];
/* night: they walk by moonlight, and some carry a lantern */
function person(g, x, y, z, b, dir, t, moving, night = false, lantern = false) {
  const hop = moving ? Math.abs(Math.sin(t)) * 1.1 : 0,
    by = col => (night ? nightly(col, 0.28) : col),
    c1 = by(BRANCH[b].c);
  g.save();
  g.translate(x, y);
  g.scale(z, z);
  g.fillStyle = '#00000040';
  g.beginPath();
  g.ellipse(0.4, 0.2, 2.9, 1.2, 0, 0, 7);
  g.fill();
  g.translate(0, -hop);
  g.fillStyle = c1;
  g.beginPath();
  g.moveTo(-2.7, 0);
  g.quadraticCurveTo(-2, -5.5, 0, -7);
  g.quadraticCurveTo(2, -5.5, 2.7, 0);
  g.fill();
  g.fillStyle = '#00000030';
  g.beginPath();
  g.moveTo(0.5, 0);
  g.lineTo(0.3, -6.5);
  g.quadraticCurveTo(2, -5.5, 2.7, 0);
  g.fill();
  g.fillStyle = by('#ffe3c4');
  g.beginPath();
  g.arc(0.3 * dir, -7.7, 1.9, 0, 7);
  g.fill();
  g.fillStyle = c1;
  g.beginPath();
  g.arc(-0.3 * dir, -8.3, 2.1, Math.PI * 0.95, Math.PI * 2.05);
  g.fill();
  /* a scarf, and two eyes looking where they go */
  g.fillStyle = by('#fff6df');
  g.fillRect(-1.5, -6.4, 3, 1);
  g.fillStyle = '#3b1a2b';
  for (const e of [-0.7, 0.8]) g.fillRect(0.6 * dir + e - 0.3, -7.9, 0.6, 0.9);
  TRADE[b](g, dir, c1);
  if (lantern)
    for (const [r, col] of [
      [8, HEARTH + '24'],
      [4.6, HEARTH + '40'],
      [1.3, '#fff0b4'],
    ]) {
      g.fillStyle = col;
      g.beginPath();
      g.arc(-3.2 * dir, -3.4, r, 0, 7);
      g.fill();
    }
  g.restore();
}

/* ---------- what grows wild in town: bushes, saplings, ferns, stones and the like, h tall ---------- */
const tuft = (o, k, x, y, n, h, lean = 1) => {
    let d = '';
    for (let i = 0; i < n; i++) {
      const u = n > 1 ? (i / (n - 1)) * 2 - 1 : 0,
        t = h * (1 - 0.35 * Math.abs(u));
      d += `M${x + u * 2 - 0.7} ${y}Q${x + u * 2.4} ${y - t * 0.6} ${x + u * h * 0.55 * lean} ${y - t}Q${x + u * 3 + 0.6} ${y - t * 0.5} ${x + u * 2 + 0.7} ${y}z`;
    }
    o.push([k, d]);
  },
  shade = (o, r) =>
    o.push(['d', `M${-r} 0a${r * 1.2} ${r * 0.42} 0 1 0 ${r * 2.4} 0a${r * 1.2} ${r * 0.42} 0 1 0 ${-r * 2.4} 0z`]);
const WILD = [
  {
    h: 11,
    r: 8,
    d: o => (
      shade(o, 8),
      o.push(
        ['m', orb(2.5, -4.5, 5) + orb(6, -2.8, 3)],
        ['l', orb(-2.5, -4.6, 5) + orb(1.5, -6.6, 4.2)],
        ['j', orb(-3.6, -6.4, 2.2) + orb(0.8, -8.6, 1.5)],
      )
    ),
  },
  {
    /* in flower */ h: 9,
    r: 7,
    d: o => (
      shade(o, 7),
      o.push(['m', orb(2, -3.4, 4.2)], ['l', orb(-2, -3.8, 4.2)], ['j', orb(-3, -5.2, 1.7)]),
      o.push([
        't',
        orb(-3.8, -3.4, 0.9) + orb(-0.6, -5.8, 0.9) + orb(2.4, -4.8, 0.9) + orb(1, -2.4, 0.8) + orb(4.4, -2.8, 0.8),
      ])
    ),
  },
  { h: 27, r: 8, d: o => TREE[0].forEach(q => o.push(q)) },
  { h: 27, r: 8, d: o => TREE[1].forEach(q => o.push(q)) },
  { h: 9, r: 6, d: o => (shade(o, 5), tuft(o, 'm', 0.8, 0, 7, 8, 1.3), tuft(o, 'j', 0, 0.4, 5, 6.5, 1.2)) },
  {
    h: 6,
    r: 6,
    d: o => (
      shade(o, 6),
      o.push(
        ['x', 'M-5.500 0Q-5-5-1.500-5.600Q3-6 4-3.500L6 0Q0 2-5.500 0z'],
        ['s', 'M-5.500 0Q-5-5-1.500-5.600Q1.500-4 0.500 1Q-3 1-5.500 0z'],
      ),
      tuft(o, 'l', 5, 1.2, 3, 4)
    ),
  },
  {
    /* an old stump and its mushrooms */ h: 7,
    r: 6,
    d: o => (
      shade(o, 5),
      o.push(
        ['k', 'M-4 0V-4H4V0Q0 2.400-4 0z'],
        ['o', 'M1 1.100V-4H4V0Q3 0.900 1 1.100z'],
        ['t', 'M-4-4a4 1.800 0 1 0 8 0a4 1.800 0 1 0-8 0z'],
      ),
      o.push(['t', 'M5.800 1V-2H7V1z'], ['r', 'M4.200-1.600a2.200 2.200 0 0 1 4.400 0z'])
    ),
  },
  {
    h: 6,
    r: 5,
    d: o => (
      tuft(o, 'l', -3, 0, 3, 5),
      tuft(o, 'm', 3, 1.4, 3, 4.4),
      o.push(['t', orb(-0.6, -2.6, 1) + orb(4.6, -2.2, 0.9) + orb(-5, -3.4, 0.9)])
    ),
  },
];
/* how likely each is, as running shares */
const WILD_ODDS = [0.2, 0.32, 0.42, 0.56, 0.72, 0.8, 0.84, 1];
const wildArt = k =>
  (WILD[k].art ||= (o => (WILD[k].d(o), o.map(([q, d]) => [q, d instanceof Path2D ? d : new Path2D(d)])))([]));

/* ---------- the town, 3: where things stand ---------- */
/* paints for a district by day-lamp light, or sunk into the land around it */
const mixC = {};
const HEARTH = '#ffd07a' /* light through a window */,
  INDOORS = '#5a2d33'; /* and whoever stands in it */
/* the town by night. Its map always shows it so */
const MOONLIT = '#1b1645',
  nightly = (col, a = 0.5) => blend(col, MOONLIT, a),
  nightSet = {};
/* a set of paints by night. Lamps and fires keep their light */
const byNight = (set, key) =>
  (nightSet[key] ||= {
    ...Object.fromEntries(
      Object.entries(set).map(([k, v]) => [k, v.length > 7 ? v : nightly(v, { h: 0.4, e: 0.4, j: 0.42 }[k])]),
    ),
    n: HEARTH,
    f: set.f,
    g: set.g,
    y: INDOORS,
    z: HEARTH + '30',
  });
const nightPaints = tint => byNight(paints(tint), tint);
const paints = (tint, ground, foe) => {
  const k = tint + (ground || '') + (foe || '');
  if (mixC[k]) return mixC[k];
  const a = {
    w: '#f6e7ce',
    s: '#cfb494',
    r: tint,
    q: blend(tint, '#3f1a30', 0.38),
    t: blend(tint, '#fff6df', 0.72),
    n: '#ffd07a',
    o: '#3b1a2b',
    f: '#ff8a5c',
    g: '#ffd98a',
    k: '#9c6b48',
    b: '#c9b8a4',
    l: blend(tint, '#5f8f6a', 0.62),
    m: blend(tint, '#2f5a48', 0.72),
    a: '#7fc4e0',
    e: '#fff4e0',
    v: '#e2ccab',
    x: '#b5987a',
    h: blend(tint, '#fff6df', 0.3),
    i: blend(tint, '#3f1a30', 0.13),
    p: blend(tint, '#3f1a30', 0.48),
    j: blend(blend(tint, '#5f8f6a', 0.62), '#fff6df', 0.24),
    y: INDOORS,
    u: '#4a3550',
  };
  return (mixC[k] = ground
    ? {
        ...Object.fromEntries(
          Object.entries(a).map(([p, v]) => [p, blend(v, ground, p === 'f' || p === 'g' ? 0.1 : 0.52)]),
        ),
        n: blend('#3b1a2b', ground, 0.4),
        d: '#00000026',
        z: HEARTH + '30',
        y: '#00000000',
      }
    : { ...a, d: '#2a112252', z: HEARTH + '30' });
};
/* eve: which evening it is, so that windows are lit and people stand in them by turns */
const paint = (g, l, col, eve = 0) => {
  l.forEach(([k, d], i) => {
    const home = (k === 'n' && l[i + 1]?.[0] === 'y') || k === 'y' ? homeIs(k === 'y' ? i - 1 : i, eve) : 1;
    if (k === 'y' && home < 2) return;
    g.fillStyle = home ? col[k] : col.u;
    g.fill(d);
  });
};
/* Old Gate's own upgrades, and whatever makes the wall hold more, make it taller */
const gateRanks = m => grownIn(4, m);
const planMax = m =>
  m.ember
    ? 100
    : (100 + (m.f1 ? NODE.f1.vals[0][m.f1 - 1] : 0)) *
      (1 + (m.bonfire ? NODE.bonfire.vals[0][m.bonfire - 1] / 100 : 0));
const tallness = (max, m) => clamp((max + gateRanks(m) * 1.1 - 55) / 215, 0, 1);

/* Plots first, then streets. The tree's own links decide which places are joined.
   Each district leans and bends a little differently, and plots that crowd each other are eased apart.
   Then every place gets a spot beside its plot where the street passes, and each street finds its own way between those spots,
   around the plots and never through one. A way already worn is cheaper to follow, so streets run together and branch */
const PLOT = [27, 22, 22, 24, 35, 0, 23, 22],
  STEPS = 24;
const TOWN = (() => {
  const r = seedR(4177),
    lean = [-5, 4, -3, 6, -6, 3],
    size = [0.98, 1.04, 0.95, 1.05, 0.97, 1.03],
    all = Object.values(NODE),
    plots = all.filter(n => n.id !== 'twin');
  for (const n of plots) {
    const a0 = (Math.atan2(n.y, n.x) * 180) / Math.PI,
      q = hyp(n.x, n.y),
      mid = -90 + n.b * 60,
      off = ((a0 - mid + 540) % 360) - 180,
      far = q / 407,
      between = n.tier === 7;
    const a =
        ((mid + lean[n.b] * (between ? 0.4 : 1) + off * (1 + (r() - 0.5) * 0.14) + 17 * far ** 1.3) * Math.PI) / 180,
      d = (q * (between ? 1 : size[n.b]) + (r() - 0.5) * (n.tier ? 20 : 6)) * 1.13;
    n.x = Math.cos(a) * d * 1.03;
    n.y = Math.sin(a) * d * 0.88;
  }
  for (let k = 0; k < 110; k++)
    for (const a of all)
      for (const b of all) {
        if (a === b) continue;
        const wide = a.id === 'twin' || b.id === 'twin' ? 1.35 : a.tier === 4 || b.tier === 4 ? 1.22 : 1,
          dx = (b.x - a.x) / (73 * wide),
          dy = (b.y - a.y) / (63 * wide),
          d = hyp(dx, dy);
        if (d < 1 && d > 0) {
          const s = (1 - d) * 7;
          if (b.id !== 'twin') {
            b.x += (dx / d) * s;
            b.y += (dy / d) * s * 0.84;
          }
          if (a.id !== 'twin') {
            a.x -= (dx / d) * s;
            a.y -= (dy / d) * s * 0.84;
          }
        }
      }
  /* the ground, as a grid of how hard each step is to cross */
  const G0 = 8,
    X0 = -600,
    Y0 = -520,
    nx = 151,
    ny = 131,
    hard = new Float32Array(nx * ny).fill(1),
    worn = new Float32Array(nx * ny).fill(1),
    cell = (x, y) => clamp(Math.round((y - Y0) / G0), 0, ny - 1) * nx + clamp(Math.round((x - X0) / G0), 0, nx - 1);
  for (const n of plots) {
    const rx = PLOT[n.tier] + 6,
      ry = PLOT[n.tier] * 0.6 + 6,
      i0 = Math.floor((n.x - 70 - X0) / G0),
      j0 = Math.floor((n.y - 70 - Y0) / G0);
    for (let j = Math.max(0, j0); j < Math.min(ny, j0 + 19); j++)
      for (let i = Math.max(0, i0); i < Math.min(nx, i0 + 19); i++) {
        const dx = X0 + i * G0 - n.x,
          dy = Y0 + j * G0 - n.y,
          e = hyp(dx / rx, dy / ry),
          k = j * nx + i;
        if (e < 1) hard[k] += 40;
        else if (e < 1.35) hard[k] += (1.35 - e) * 6;
        /* out of sight behind a roof */ if (e >= 1 && dy < 0 && dy > -ry - 24 && Math.abs(dx) < rx * 0.8)
          hard[k] += 1.3;
      }
  }
  /* where the street passes each place */
  const twin = { id: '', x: 0, y: 4, door: [0, 4] },
    near1 = n => [...n.to.map(t => NODE[t]).filter(t => t && t.id !== 'twin'), ...(n.tier === 0 ? [twin] : [])];
  for (const n of plots) {
    let best = 1e9;
    const rx = PLOT[n.tier] + 10,
      ry = PLOT[n.tier] * 0.6 + 10,
      l = near1(n);
    for (let k = 0; k < 16; k++) {
      const a = (k * TAU) / 16,
        x = n.x + Math.cos(a) * rx,
        y = n.y + Math.sin(a) * ry,
        s =
          (hard[cell(x, y)] - 1) * 14 +
          (l.reduce((q, t) => q + hyp(t.x - x, t.y - y), 0) / l.length) * 0.9 +
          (Math.sin(a) < -0.2 ? 34 : Math.sin(a) < 0.3 ? 8 : 0);
      if (s < best) {
        best = s;
        n.door = [x, y];
      }
    }
  }
  /* the cheapest way across the grid */
  const cost = new Float32Array(nx * ny),
    from = new Int32Array(nx * ny),
    heap = [],
    up = (k, c1) => {
      let i = heap.length;
      heap.push([c1, k]);
      while (i) {
        const p = (i - 1) >> 1;
        if (heap[p][0] <= c1) break;
        heap[i] = heap[p];
        i = p;
      }
      heap[i] = [c1, k];
    },
    down = () => {
      const top = heap[0],
        q = heap.pop();
      if (heap.length) {
        let i = 0;
        for (;;) {
          let j = 2 * i + 1;
          if (j >= heap.length) break;
          if (j + 1 < heap.length && heap[j + 1][0] < heap[j][0]) j++;
          if (heap[j][0] >= q[0]) break;
          heap[i] = heap[j];
          i = j;
        }
        heap[i] = q;
      }
      return top[1];
    };
  const way = (a, b) => {
    const s = cell(...a),
      e = cell(...b),
      ex = e % nx,
      ey = (e / nx) | 0;
    cost.fill(1e9);
    heap.length = 0;
    cost[s] = 0;
    from[s] = -1;
    up(s, 0);
    while (heap.length) {
      const k = down();
      if (k === e) break;
      const i = k % nx,
        j = (k / nx) | 0,
        here = cost[k];
      for (let v = -1; v < 2; v++)
        for (let u = -1; u < 2; u++) {
          if (!u && !v) continue;
          const I = i + u,
            J = j + v;
          if (I < 0 || J < 0 || I >= nx || J >= ny) continue;
          const q = J * nx + I,
            c1 = here + (u && v ? 1.414 : 1) * hard[q] * worn[q];
          if (c1 < cost[q] - 1e-4) {
            cost[q] = c1;
            from[q] = k;
            up(q, c1 + hyp(I - ex, J - ey) * 0.5);
          }
        }
    }
    const l = [];
    for (let k = e; k >= 0; k = from[k]) l.push([X0 + (k % nx) * G0, Y0 + ((k / nx) | 0) * G0]);
    l.reverse();
    l[0] = a;
    l[l.length - 1] = b;
    return l;
  };
  const soft1 = l => {
    for (let k = 0; k < 4; k++)
      l = l.map((p, i) =>
        i && i < l.length - 1
          ? [(l[i - 1][0] + 2 * p[0] + l[i + 1][0]) / 4, (l[i - 1][1] + 2 * p[1] + l[i + 1][1]) / 4]
          : p,
      );
    return l;
  };
  /* main streets carry each district outward; the rest are footpaths */
  const MAIN = ['0,1', '0,2', '1,3', '2,5', '2,4', '4,8', '3,6', '5,9', '6,10', '8,11', '9,12', '10,13', '12,14'],
    roads = [],
    seen = new Set(),
    want = [];
  BRANCH.forEach((b, i) => {
    const id = b.n.map(q => q[0]);
    want.push([twin, NODE[id[0]], 2, i]);
    id.forEach((q, k) => {
      for (const t of NODE[q].to) {
        const j = id.indexOf(t),
          w = [q, t].sort().join();
        if (j < 0 || seen.has(w)) continue;
        seen.add(w);
        want.push([NODE[q], NODE[t], MAIN.includes([Math.min(k, j), Math.max(k, j)].join()) ? 1 : 0, i]);
      }
    });
    const x = CROSS[i][0];
    want.push([NODE[id[9]], NODE[BRANCH[(i + 1) % 6].n[6][0]], 1, i]);
    for (const t of NODE[x].to) want.push([NODE[x], NODE[t], 1, NODE[t].b]);
  });
  for (const id in MENUS) for (const t of NODE[id].to) want.push([NODE[id], NODE[t], 0, NODE[id].b]);
  for (const [a, b, main, i] of want.sort((p, q) => q[2] - p[2])) {
    const l = way(a.door, b.door);
    for (const [x, y] of l) worn[cell(x, y)] = 0.55;
    roads.push({ a: a.id, b: b.id, main, i, p: resample(soft1(l), STEPS + 1).slice(0, STEPS + 1) });
  }
  /* room for decorations: beside the streets, clear of plots and of each other */
  const near = (x, y, d) => roads.some(q => q.p.some(([a, b]) => hyp(a - x, b - y) < d)),
    decor = [];
  for (let k = 0; k < 4000 && decor.length < 150; k++) {
    const q = roads[(r() * roads.length) | 0],
      t = 3 + ((r() * (STEPS - 5)) | 0),
      [x0, y0] = q.p[t],
      [x1, y1] = q.p[t - 1],
      l = hyp(x0 - x1, y0 - y1) || 1,
      s = (r() < 0.5 ? -1 : 1) * (12 + r() * 7),
      x = x0 - ((y0 - y1) / l) * s,
      y = y0 + ((x0 - x1) / l) * s * 0.9;
    if (
      hyp(x, y * 1.5) < 56 ||
      plots.some(n => hyp(n.x - x, (n.y - y) * 1.25) < PLOT[n.tier] + 7) ||
      near(x, y, 10) ||
      decor.some(d => hyp(d.x - x, d.y - y) < 17)
    )
      continue;
    decor.push({ x, y, i: q.i, a: q.a, b: q.b, k: (r() * 4) | 0, d: hyp(x, y) });
  }
  for (let i = 0; i < 6; i++)
    decor
      .filter(d => d.i === i)
      .sort((a, b) => a.d - b.d)
      .forEach((d, k) => {
        d.need = 2 + k * 1.7;
        d.k = k % 4;
      });
  /* woods and fields all around */
  const woods = [],
    fields = [];
  for (let k = 0; k < 2600 && woods.length < 170; k++) {
    const a = r() * TAU,
      d = 70 + Math.sqrt(r()) * 580,
      x = Math.cos(a) * d,
      y = Math.sin(a) * d * 0.88;
    if (plots.some(n => hyp(n.x - x, n.y - y) < 36) || near(x, y, 13) || decor.some(q => hyp(q.x - x, q.y - y) < 15))
      continue;
    woods.push([x, y, 7 + r() * 9]);
  }
  for (let k = 0; k < 400 && fields.length < 9; k++) {
    const a = r() * TAU,
      d = 440 + r() * 140,
      x = Math.cos(a) * d,
      y = Math.sin(a) * d * 0.88;
    if (plots.some(n => hyp(n.x - x, n.y - y) < 74) || fields.some(f => hyp(f[0] - x, f[1] - y) < 110)) continue;
    fields.push([x, y, 34 + r() * 22, 26 + r() * 14]);
  }
  /* a river past the edge of town */
  const river = [
    [-1500, -160],
    [-760, 110],
    [-640, 150],
  ];
  const bend = (...q) => {
    for (let i = 1; i < 13; i++) {
      const t = i / 12,
        at = k =>
          (1 - t) ** 3 * q[0][k] + 3 * t * (1 - t) ** 2 * q[1][k] + 3 * t * t * (1 - t) * q[2][k] + t ** 3 * q[3][k];
      river.push([at(0), at(1)]);
    }
  };
  bend([-640, 150], [-470, 230], [-480, 350], [-330, 400]);
  bend([-330, 400], [-190, 450], [-120, 420], [20, 500]);
  bend([20, 500], [107, 553], [160, 627], [180, 720]);
  river.push([230, 1000], [240, 1500]);
  const dry = (x, y) =>
    river.every(([a, b]) => hyp(a - x, b - y) > 36) &&
    fields.every(([a, b, u, v]) => Math.abs(a - x) > u * 1.9 || Math.abs(b - y) > v * 1.5);
  const lily = [5, 8, 11, 13, 17, 21, 24, 29, 32].map((k, i) => [
    river[k][0] + (i % 3) * 5 - 4,
    river[k][1] + (i % 2 ? 9 : -4),
  ]);
  /* low growth between the streets, in squares of land so that only those in view are drawn. Each has one path for each color */
  const MEAD = 155,
    meadow = [];
  for (let y = -542; y < 542; y += MEAD)
    for (let x = -620; x < 620; x += MEAD)
      meadow.push({
        x: x + MEAD / 2,
        y: y + MEAD / 2,
        low: new Path2D(),
        lit: new Path2D(),
        petal: new Path2D(),
        heart: new Path2D(),
        pebble: new Path2D(),
      });
  const bare = (x, y) => {
    for (const dx of [-G0, 0, G0])
      for (const dy of [-G0, 0, G0]) {
        const k = cell(x + dx, y + dy);
        if (hard[k] > 1 || worn[k] < 1) return false;
      }
    return hyp(x, y * 1.5) > 66 && dry(x, y);
  };
  for (let k = 0; k < 4800; k++) {
    const m = meadow[k % meadow.length],
      x = m.x + (r() - 0.5) * MEAD,
      y = m.y + (r() - 0.5) * MEAD,
      z = 0.8 + r() * 0.5,
      u = r();
    if (!bare(x, y)) continue;
    if (u < 0.62) {
      const q = u < 0.32 ? m.lit : m.low;
      for (const a of [-1, 0, 1]) {
        q.moveTo(x + (a * 1.3 - 0.7) * z, y);
        q.quadraticCurveTo(x + a * 1.8 * z, y - 3 * z, x + a * 3.4 * z, y - (a ? 4.4 : 6.2) * z);
        q.quadraticCurveTo(x + (a * 1.9 + 0.8) * z, y - 2.4 * z, x + (a * 1.3 + 0.7) * z, y);
      }
    } else if (u < 0.84) {
      for (let a = 0; a < 5; a++) {
        const X = x + Math.cos(a * 1.257) * 1.5 * z,
          Y = y + Math.sin(a * 1.257) * 1.2 * z;
        m.petal.moveTo(X + z, Y);
        m.petal.arc(X, Y, z, 0, TAU);
      }
      m.heart.moveTo(x + 0.9 * z, y);
      m.heart.arc(x, y, 0.9 * z, 0, TAU);
    } else
      for (const [q, dy, w] of [
        [m.low, 0.8, 3.4],
        [m.pebble, 0, 2.9],
      ]) {
        q.moveTo(x + w * z, y + dy);
        q.ellipse(x, y + dy, w * z, w * 0.55 * z, 0, 0, TAU);
      }
  }
  /* the land rises to the north in long bands, like the field beyond the wall */
  const crest = Array.from({ length: 10 }, (_, i) => {
      const a = r() * 9,
        l = [];
      for (let x = -1400; x <= 1400; x += 20)
        l.push([x, -560 + i * 135 + Math.sin(x / 130 + a) * 20 + Math.sin(x / 57 + a * 2) * 6]);
      return l;
    }),
    /* every other one, so they never lie over one another */
    bands = [0, 2, 4, 6, 8].map(i => new Path2D(pg(...crest[i], ...crest[i + 1].reverse())));
  /* what grows between the houses, in clumps, as it does where nobody plans it. Nothing tall stands before a door */
  const wild = [],
    lake = [];
  for (let k = 0; k < 900 && lake.length < 6; k++) {
    const x = (r() - 0.5) * 780,
      y = (r() - 0.5) * 660;
    if (
      hyp(x, y * 1.5) > 90 &&
      !near(x, y, 25) &&
      dry(x, y) &&
      !plots.some(n => hyp(n.x - x, (n.y - y) * 1.3) < PLOT[n.tier] + 24) &&
      !decor.some(d => hyp(d.x - x, d.y - y) < 26) &&
      !lake.some(q => hyp(q[0] - x, q[1] - y) < 120)
    )
      lake.push([x, y, 13 + r() * 5]);
  }
  for (let k = 0; k < 420; k++) {
    const a = r() * TAU,
      d = 60 + Math.sqrt(r()) * 420,
      X = Math.cos(a) * d,
      Y = Math.sin(a) * d * 0.88;
    for (let j = 2 + ((r() * 4) | 0); j > 0; j--) {
      const x = X + (r() - 0.5) * 46,
        y = Y + (r() - 0.5) * 30,
        u = r(),
        kind = WILD_ODDS.findIndex(v => u < v),
        z = 0.72 + r() * 0.45,
        w = WILD[kind].r * z;
      if (
        hyp(x, y * 1.5) < 76 ||
        near(x, y, 6 + w * 0.7) ||
        !dry(x, y) ||
        lake.some(q => hyp(q[0] - x, (q[1] - y) * 1.6) < q[2] + 4) ||
        plots.some(
          n =>
            hyp(n.x - x, (n.y - y) * 1.5) < PLOT[n.tier] + w ||
            (Math.abs(n.x - x) < PLOT[n.tier] && y > n.y && y - WILD[kind].h * z < n.y + PLOT[n.tier] * 0.6),
        ) ||
        decor.some(q => hyp(q.x - x, q.y - y) < 9 + w) ||
        wild.some(q => hyp(q.x - x, (q.y - y) * 1.5) < 6 + w * 0.6)
      )
        continue;
      wild.push({ x, y, k: kind, z });
    }
  }
  return {
    roads,
    decor,
    wild: wild.filter(w => Object.values(ASKS).every(a => hyp(a.at[0] - w.x, a.at[1] - w.y) > 20)),
    lake,
    woods: woods
      .filter(w => dry(...w) && Object.values(ASKS).every(a => hyp(a.at[0] - w[0], a.at[1] - w[1]) > 18))
      .sort((a, b) => a[1] - b[1]),
    fields,
    river,
    lily,
    meadow,
    bands,
  };
})();
const roadOf = (a, b) => TOWN.roads.find(r => (r.a === a && r.b === b) || (r.a === b && r.b === a));

/* The wall takes in the square, everything that has been built, and the streets between. Open plots stay outside,
   unless the streets already run around one, and then it waits inside as an empty lot.
   The wall is the edge of a soft field around those places, so it bends the way an old wall does */
function wallLine(m, tall = 14) {
  const src = [
      [0, 2, 66],
      ...keepsakeSpots(m)
        .filter(q => q.home)
        .map(q => [...q.at, 34]),
    ],
    keep = new Set(['']),
    built = idsOf(m).filter(id => NODE[id] && id !== 'twin'),
    from = {},
    q = [],
    legs = [];
  for (const id of built)
    if (root(id)) {
      from[id] = '';
      q.push(id);
    }
  while (q.length) {
    const id = q.shift();
    for (const t of NODE[id].to)
      if (m[t] && from[t] === undefined) {
        from[t] = id;
        q.push(t);
      }
  }
  for (const id of built) {
    const n = NODE[id];
    src.push([n.x, n.y - 4, PLOT[n.tier] + 27]);
    keep.add(id);
    const k = from[id] === undefined ? null : roadOf(id, from[id]);
    if (k) legs.push(k);
  }
  for (const k of legs) for (let i = 0; i < k.p.length; i += 2) src.push([k.p[i][0], k.p[i][1], 34]);
  const out = [];
  for (const n of Object.values(NODE)) {
    if (keep.has(n.id) || n.id === 'twin') continue;
    /* how much of the ring around this plot is taken already */
    let hit = 0;
    for (let k = 0; k < 12; k++) {
      const x = n.x + Math.cos((k * TAU) / 12) * (PLOT[n.tier] + 12),
        y = n.y + Math.sin((k * TAU) / 12) * (PLOT[n.tier] * 0.6 + 12);
      if (src.some(([a, b, r]) => hyp(a - x, b - y) < r * 0.8)) hit++;
    }
    if (hit > 5) {
      src.push([n.x, n.y - 2, PLOT[n.tier] + 22]);
      keep.add(n.id);
    } else out.push(n);
  }
  const S0 = 13,
    X0 = -598,
    Y0 = -520,
    nx = 94,
    ny = 84,
    F = new Float32Array(nx * ny).fill(-1);
  /* visit only the cells a place can reach */
  const near = (a, b, r, f) => {
    const i0 = Math.max(0, Math.floor((a - r - X0) / S0)),
      i1 = Math.min(nx - 1, Math.ceil((a + r - X0) / S0)),
      j0 = Math.max(0, Math.floor((b - r - Y0) / S0)),
      j1 = Math.min(ny - 1, Math.ceil((b + r - Y0) / S0));
    for (let j = j0; j <= j1; j++)
      for (let i = i0; i <= i1; i++) F[j * nx + i] = f(F[j * nx + i], hyp(X0 + i * S0 - a, (Y0 + j * S0 - b) * 1.12));
  };
  for (const [a, b, r] of src) near(a, b, r * 1.5, (v, d) => Math.max(v, 1 - d / r));
  for (const n of out)
    near(n.x, n.y + tall * 0.5, 66 + tall * 0.4, (v, d) =>
      Math.min(v, (d - PLOT[n.tier] * 0.86 - 4 - tall * 0.45) / 26),
    );
  /* whatever the plots around them do, what is built and the way between stay in */
  for (const [a, b, r] of src) {
    const q = r === 34 ? 16 : r === 66 ? 50 : r - 19;
    near(a, b, q * 1.4, (v, d) => Math.max(v, 1 - d / q));
  }
  /* walk the edge of the field: each cell gives one or two short pieces, joined end to end */
  const next = new Map(),
    cut = (a, b) => clamp(a / (a - b || 1), 0.02, 0.98);
  for (let i = 0; i < nx; i++) F[i] = F[(ny - 1) * nx + i] = -1;
  for (let j = 0; j < ny; j++) F[j * nx] = F[j * nx + nx - 1] = -1;
  for (let j = 0; j < ny - 1; j++)
    for (let i = 0; i < nx - 1; i++) {
      const a = F[j * nx + i],
        b = F[j * nx + i + 1],
        d = F[(j + 1) * nx + i],
        c1 = F[(j + 1) * nx + i + 1],
        k = (a > 0) | ((b > 0) << 1) | ((c1 > 0) << 2) | ((d > 0) << 3);
      if (!k || k === 15) continue;
      /* each crossing is named by the grid edge it sits on */ const x = X0 + i * S0,
        y = Y0 + j * S0,
        T1 = [x + S0 * cut(a, b), y, 'h' + i + ',' + j],
        R1 = [x + S0, y + S0 * cut(b, c1), 'v' + (i + 1) + ',' + j],
        B1 = [x + S0 * cut(d, c1), y + S0, 'h' + i + ',' + (j + 1)],
        L1 = [x, y + S0 * cut(a, d), 'v' + i + ',' + j];
      const put = (p, q1) => next.set(p[2], [p, q1]);
      ({
        1: [[L1, T1]],
        2: [[T1, R1]],
        3: [[L1, R1]],
        4: [[R1, B1]],
        5: [
          [L1, T1],
          [R1, B1],
        ],
        6: [[T1, B1]],
        7: [[L1, B1]],
        8: [[B1, L1]],
        9: [[B1, T1]],
        10: [
          [T1, R1],
          [B1, L1],
        ],
        11: [[B1, R1]],
        12: [[R1, L1]],
        13: [[R1, T1]],
        14: [[T1, L1]],
      })[k].forEach(q1 => put(...q1));
    }
  let best = [],
    area = 0;
  while (next.size) {
    const k0 = next.keys().next().value,
      l = [];
    let k = k0;
    while (next.has(k)) {
      const [p, q1] = next.get(k);
      next.delete(k);
      l.push([p[0], p[1]]);
      k = q1[2];
    }
    let A = 0;
    l.forEach((p, i) => {
      const q1 = l[(i + 1) % l.length];
      A += p[0] * q1[1] - q1[0] * p[1];
    });
    if (Math.abs(A) > area) {
      area = Math.abs(A);
      best = l;
    }
  }
  if (best.length < 6) return { pts: [], keep, built };
  for (let k = 0; k < 3; k++)
    best = best.map((p, i) => {
      const a = best[(i + best.length - 1) % best.length],
        b = best[(i + 1) % best.length];
      return [(a[0] + 2 * p[0] + b[0]) / 4, (a[1] + 2 * p[1] + b[1]) / 4];
    });
  /* even stretches of wall, a tower at every third corner */
  let len = 0;
  for (let i = 0; i < best.length; i++) {
    const b = best[(i + 1) % best.length];
    len += hyp(best[i][0] - b[0], best[i][1] - b[1]);
  }
  const n = Math.max(9, Math.round(len / 21 / 3) * 3),
    pts = resample([...best, best[0]], n + 1).slice(0, n);
  return { pts, keep, built };
}
