/* ---------- drawing: paper shapes, light from the upper left, a flat shadow under each ---------- */
const INK = '#fbf1de',
  DARK = '#1b0f1c';
const disc = (x, y, r) => {
  c.beginPath();
  c.arc(x, y, Math.max(0, r), 0, TAU);
};
const FD = "'Grenze Gotisch','Palatino Linotype',Georgia,serif",
  FB = "'Alegreya Sans','Gill Sans',Candara,system-ui,sans-serif";
function glyph(x, y, r, k, col, lw) {
  const p = RUNES[k].pts;
  c.strokeStyle = col;
  c.lineWidth = lw;
  c.lineCap = c.lineJoin = 'round';
  c.beginPath();
  for (const [a, b] of p) c.lineTo(x + a * r, y + b * r);
  c.stroke();
}
const glyphSvg = (k, o = '') =>
  `<svg viewBox="-1.500 -1.500 3 3" aria-hidden="true" ${o}><path d="M${RUNES[k].pts.map(p => p.map(v => v.toFixed(2)).join(' ')).join('L')}" fill="none" stroke="${RUNES[k].c}" stroke-width=".3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
/* a rune on its small dark stone: the one sign used everywhere in the game */
function stone(x, y, r, k, on, a = 1) {
  c.globalAlpha = a;
  c.fillStyle = '#00000040';
  disc(x + 1, y + 3, r);
  c.fill();
  c.fillStyle = on ? RUNES[k].c : DARK;
  disc(x, y, r);
  c.fill();
  glyph(x, y, r * 0.5, k, on ? DARK : RUNES[k].c, Math.max(2, r * 0.2));
  c.globalAlpha = 1;
}

/* ---------- the land: painted once a night, then only the sky moves behind it ---------- */
const land = { now: null, was: null, f: 1, kind: 'moor', n: 1, p: PAL[0] };
const blend = (a, b, t) => {
  const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)),
    x = h(a),
    y = h(b);
  return (
    '#' +
    x
      .map((v, i) =>
        Math.round(lerp(v, y[i], t))
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  );
};
const AT = [0, 0.12, 0.28, 0.5, 0.76];
function paintLand(kind, p, seed) {
  const cvs = document.createElement('canvas');
  cvs.width = cv.width;
  cvs.height = cv.height;
  const g = cvs.getContext('2d'),
    r = seedR(seed),
    hz = horizon(),
    L = -OX - 10,
    Q = VW - OX + 10;
  g.setTransform(S, 0, 0, S, OX * S, 0);
  const cols = [p.far, blend(p.far, p.mid, 0.55), p.mid, p.near, p.front],
    yy = i => hz + (H - hz) * AT[i];
  const poly = (col, ...a) => {
    g.fillStyle = col;
    g.beginPath();
    for (const [x, y] of a) g.lineTo(x, y);
    g.closePath();
    g.fill();
  };
  const hills = [],
    hill = (i, amp) => {
      const a = r() * 9,
        b = 60 + r() * 50,
        f = x => yy(i) + Math.sin(x / b + a) * amp + Math.sin((x / b) * 0.43 + a * 2) * amp * 0.8;
      hills[i] = f;
      g.fillStyle = cols[i];
      g.beginPath();
      g.moveTo(L, H + 5);
      for (let x = L; x <= Q; x += 8) g.lineTo(x, f(x));
      g.lineTo(Q, H + 5);
      g.fill();
    };
  const side = k => {
    const e = r() ** 1.5 * VW * k;
    return r() < 0.5 ? L + e : Q - e;
  };
  const pine = (x, y, h, col, sh) => {
    const w = h * 0.36;
    poly(sh, [x - h * 0.04, y], [x + h * 0.04, y], [x + h * 0.04, y - h * 0.2], [x - h * 0.04, y - h * 0.2]);
    for (let i = 0; i < 3; i++) {
      const b = y - h * (0.12 + i * 0.26),
        t = b - h * (0.42 - i * 0.02),
        q = w * (1 - i * 0.25);
      poly(col, [x - q, b], [x, t], [x + q, b]);
      poly(sh, [x + q * 0.1, b], [x, t], [x + q, b]);
    }
  };
  const rock = (x, y, w, h, col, sh, li) => {
    const k = (r() - 0.5) * w * 0.3;
    poly(
      sh,
      [x - w * 0.5, y],
      [x - w * 0.4 + k, y - h * 0.92],
      [x - w * 0.05 + k, y - h],
      [x + w * 0.38 + k, y - h * 0.86],
      [x + w * 0.5, y],
    );
    poly(
      col,
      [x - w * 0.5, y],
      [x - w * 0.4 + k, y - h * 0.92],
      [x - w * 0.05 + k, y - h],
      [x + w * 0.12 + k * 0.5, y - h * 0.5],
      [x + w * 0.05, y],
    );
    g.strokeStyle = li;
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(x - w * 0.4 + k, y - h * 0.92);
    g.lineTo(x - w * 0.05 + k, y - h);
    g.stroke();
  };
  const birch = (x, y, h, w, col, sh, leaf) => {
    poly(col, [x - w / 2, y], [x - w * 0.36, y - h], [x + w * 0.36, y - h], [x + w / 2, y]);
    poly(sh, [x + w * 0.1, y], [x + w * 0.12, y - h], [x + w * 0.36, y - h], [x + w / 2, y]);
    g.fillStyle = p.deep;
    for (let i = 0; i < 6; i++) {
      const q = y - h * (0.1 + r() * 0.85);
      g.fillRect(x - w * 0.4 + (i % 2) * w * 0.4, q, w * 0.4, 2);
    }
    g.fillStyle = blend(leaf, p.moon, 0.12);
    for (const [a, b, q] of [
      [-1.6, 0.1, 2.3],
      [1.7, 0.3, 2.1],
      [0, -1.4, 2.7],
    ]) {
      g.beginPath();
      g.ellipse(x + a * w, y - h + b * w, q * w, q * w * 0.82, 0, 0, TAU);
      g.fill();
    }
    g.fillStyle = blend(leaf, p.moon, 0.24);
    for (const [a, b, q] of [
      [-1.9, -0.3, 1.2],
      [-0.5, -2, 1.4],
    ]) {
      g.beginPath();
      g.ellipse(x + a * w, y - h + b * w, q * w, q * w * 0.75, 0, 0, TAU);
      g.fill();
    }
  };
  const dead = (x, y, len, a, w, col) => {
    if (w < 1) return;
    const x2 = x + Math.cos(a) * len,
      y2 = y + Math.sin(a) * len;
    g.strokeStyle = col;
    g.lineWidth = w;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x2, y2);
    g.stroke();
    for (const d of [-1, 1]) dead(x2, y2, len * (0.6 + r() * 0.18), a + d * (0.35 + r() * 0.4), w * 0.62, col);
  };
  const arch = (x, y, w, h, col, sh) => {
    const t = w * 0.2;
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(x - w / 2, y);
    g.lineTo(x - w / 2, y - h * 0.6);
    g.arc(x, y - h * 0.6, w / 2, Math.PI, 0);
    g.lineTo(x + w / 2, y);
    g.lineTo(x + w / 2 - t, y);
    g.lineTo(x + w / 2 - t, y - h * 0.6);
    g.arc(x, y - h * 0.6, w / 2 - t, 0, Math.PI, true);
    g.lineTo(x - w / 2 + t, y);
    g.fill();
    g.fillStyle = sh;
    g.fillRect(x + w / 2 - t, y - h * 0.6, t, h * 0.6);
    g.fillRect(x - w / 2 - 3, y - h * 0.62, t + 6, 5);
    g.fillRect(x + w / 2 - t - 3, y - h * 0.62, t + 6, 5);
  };
  const tower = (x, y, w, h, col, sh) => {
    poly(col, [x - w / 2, y], [x - w * 0.42, y - h], [x + w * 0.42, y - h], [x + w / 2, y]);
    poly(sh, [x + w * 0.08, y], [x + w * 0.08, y - h], [x + w * 0.42, y - h], [x + w / 2, y]);
    g.fillStyle = col;
    for (let i = 0; i < 3; i++)
      if (i !== 1 || r() < 0.5) g.fillRect(x - w * 0.5 + i * w * 0.38, y - h - w * 0.18, w * 0.24, w * 0.2);
    g.fillStyle = p.moon;
    g.globalAlpha = 0.75;
    g.beginPath();
    g.roundRect(x - w * 0.16, y - h * 0.72, w * 0.16, w * 0.3, w * 0.08);
    g.fill();
    g.globalAlpha = 1;
  };
  const peak = (x, y, w, h, col, sh, li) => {
    poly(col, [x - w, y], [x, y - h], [x + w, y]);
    poly(sh, [x + w * 0.12, y], [x, y - h], [x + w, y]);
    poly(
      li,
      [x - w * 0.22, y - h * 0.78],
      [x, y - h],
      [x + w * 0.22, y - h * 0.78],
      [x + w * 0.08, y - h * 0.72],
      [x, y - h * 0.8],
      [x - w * 0.1, y - h * 0.7],
    );
  };
  const tuft = (x, y, h, col) => {
    g.strokeStyle = col;
    g.lineCap = 'round';
    g.lineWidth = 2;
    for (let i = -2; i < 3; i++) {
      g.beginPath();
      g.moveTo(x + i * 2.5, y);
      g.quadraticCurveTo(x + i * 3, y - h * 0.6, x + i * 6, y - h * (1 - Math.abs(i) * 0.14));
      g.stroke();
    }
  };
  const deco = [
    /* behind the first ridge */
    () => {
      if (kind === 'pass')
        for (let i = 0; i < 5; i++)
          peak(
            L + VW * (0.05 + i * 0.24),
            yy(0) + 30,
            70 + r() * 50,
            90 + r() * 70,
            blend(p.sky, p.far, 0.65),
            p.far,
            blend(p.sky, p.moon, 0.35),
          );
      else if (kind === 'ruins') {
        tower(L + VW * 0.2, yy(0) + 20, 34, 86, blend(p.sky, p.far, 0.75), p.far);
        tower(L + VW * 0.84, yy(0) + 20, 26, 64, blend(p.sky, p.far, 0.75), p.far);
      } else if (kind !== 'dead') {
        for (let i = 0; i < 3; i++) {
          const x = L + VW * (0.1 + i * 0.38 + r() * 0.1),
            w = 90 + r() * 70;
          g.fillStyle = blend(p.sky, p.far, 0.55);
          g.beginPath();
          g.ellipse(x, yy(0) + 22, w, 38 + r() * 22, 0, 0, TAU);
          g.fill();
        }
      }
    },
    i => {
      const n = kind === 'pines' ? 17 : kind === 'dead' ? 0 : 7;
      for (let j = 0; j < n; j++) {
        const x = L + (VW * (j + r())) / n;
        pine(x, hills[0](x) + 5, 24 + r() * 24, cols[0], cols[1]);
      }
    },
    i => {
      if (phase === 'title') return townTitle(g, p, 1, hills[1], cols);
      if (kind === 'moor')
        for (const u of [0.13, 0.2, 0.8, 0.9]) {
          const x = L + VW * u;
          rock(x, hills[1](x) + 8, 14 + r() * 8, 32 + r() * 20, cols[2], cols[3], p.far);
        }
      if (kind === 'road')
        for (let j = 0; j < 6; j++) {
          const x = L + (VW * (j + 0.5)) / 6;
          if (Math.abs(x - W / 2) < 50) continue;
          g.fillStyle = cols[2];
          g.fillRect(x, hills[1](x) - 12, 4, 20);
          g.fillRect(x - 26, hills[1](x) - 7, 52, 3);
        }
      if (kind === 'pines' || kind === 'pass')
        for (let j = 0; j < 8; j++) {
          const x = side(0.42);
          pine(x, hills[1](x) + 8, 44 + r() * 26, cols[2], cols[3]);
        }
      if (kind === 'birch')
        for (let j = 0; j < 9; j++) {
          const x = side(0.46);
          birch(
            x,
            hills[1](x) + 10,
            H * (0.1 + r() * 0.05),
            6 + r() * 3,
            blend(p.foe, p.mid, 0.62),
            blend(p.foe, p.mid, 0.8),
            cols[1],
          );
        }
    },
    i => {
      if (phase === 'title') return townTitle(g, p, 2, hills[2], cols);
      if (kind === 'fen')
        for (let j = 0; j < 4; j++) {
          g.fillStyle = j % 2 ? blend(p.sky, p.mid, 0.35) : blend(p.sky, p.mid, 0.55);
          g.beginPath();
          g.ellipse(L + VW * (0.2 + r() * 0.6), yy(2) + 20 + j * 24, 70 + r() * 70, 7 + r() * 5, 0, 0, TAU);
          g.fill();
        }
      if (kind === 'ruins') {
        arch(L + VW * 0.12, hills[2]?.(L + VW * 0.12) + 14 || yy(2), 84, 120, cols[3], cols[4]);
        arch(L + VW * 0.9, yy(2) + 16, 70, 96, cols[3], cols[4]);
      }
      if (kind === 'dead') {
        dead(L + 34, yy(2) + 24, 62, -1.35, 11, cols[3]);
        dead(Q - 30, yy(2) + 36, 70, -1.8, 12, cols[3]);
      }
      if (kind === 'moor')
        for (let j = 0; j < 4; j++) {
          const x = side(0.3);
          rock(x, hills[2](x) + 10, 18 + r() * 12, 44 + r() * 26, cols[3], cols[4], p.mid);
        }
      if (kind === 'pines')
        for (let j = 0; j < 6; j++) {
          const x = side(0.3);
          pine(x, hills[2](x) + 12, 80 + r() * 40, cols[3], cols[4]);
        }
    },
    i => {
      if (kind === 'birch')
        for (let j = 0; j < 4; j++) {
          const x = j % 2 ? L + 6 + r() * 30 : Q - 6 - r() * 30;
          birch(
            x,
            hills[3](x) + 14,
            H * 0.3 + r() * 30,
            13 + r() * 5,
            blend(p.foe, p.near, 0.6),
            blend(p.foe, p.near, 0.78),
            cols[2],
          );
        }
      if (kind === 'pines' || kind === 'pass')
        for (const x of [L + 18, Q - 24]) pine(x, hills[3](x) + 20, 150 + r() * 40, cols[4], p.deep);
      if (kind === 'fen' || kind === 'moor' || kind === 'road')
        for (let j = 0; j < 16; j++) {
          const x = side(0.5);
          if (phase === 'title' && Math.abs(x - W / 2) < W * 0.43) continue;
          tuft(x, hills[3](x) + 6 + r() * 24, 16 + r() * 20, cols[4]);
        }
      if (kind === 'road')
        for (const u of [0.1, 0.9]) {
          const x = L + VW * u,
            y = hills[3](x);
          g.fillStyle = cols[4];
          g.fillRect(x - 3, y - 88, 6, 100);
          g.fillRect(x - 3, y - 88, u < 0.5 ? 24 : -24, 4);
          const q = x + (u < 0.5 ? 20 : -20);
          g.fillStyle = p.moon;
          g.globalAlpha = 0.16;
          g.beginPath();
          g.arc(q, y - 72, 34, 0, TAU);
          g.fill();
          g.globalAlpha = 1;
          g.fillRect(q - 6, y - 82, 12, 16);
        }
    },
  ];
  deco[0]();
  for (let i = 0; i < 5; i++) {
    hill(i, [9, 12, 14, 13, 9][i]);
    if (i < 4) deco[i + 1](i);
    if (kind === 'road' && i > 0 && i < 4) {
      const w = [0, 9, 17, 32][i],
        x = W / 2 + [0, -14, 16, -4][i],
        y = hills[i](x);
      g.fillStyle = blend(cols[i], p.moon, 0.13);
      g.beginPath();
      g.moveTo(x - w, y + 2);
      g.quadraticCurveTo(x + w, (y + yy(i + 1)) / 2, x - w * 2 + [0, 20, -22, 6][i], yy(i + 1) + 20);
      g.lineTo(x + w * 2 + [0, 20, -22, 6][i], yy(i + 1) + 20);
      g.quadraticCurveTo(x + w * 2.6, (y + yy(i + 1)) / 2, x + w, y + 2);
      g.fill();
    }
  }
  if (phase === 'title') land.town = null;
  else townField(p);
  return cvs;
}
function setLand(title) {
  const n = title ? 1 : G.night,
    kind = title
      ? 'moor'
      : bossNight(n)
        ? 'dead'
        : G.path === 'moor'
          ? ['moor', 'pines', 'moor', 'x', 'road', 'fen', 'birch'][(n - 1) % 8] || 'pines'
          : PATHS[G.path].scene;
  land.was = land.now;
  land.f = land.now ? 0 : 1;
  land.kind = kind;
  land.n = n;
  land.p = palOf(n);
  land.now = null;
  const p = land.p,
    r = document.documentElement.style;
  for (const [k, v] of Object.entries({
    bg: p.front,
    s1: p.near,
    s2: p.mid,
    s3: blend(p.mid, p.foe, 0.2),
    deep: p.deep,
    sky: p.sky,
  }))
    r.setProperty('--' + k, v);
}
const stars = Array.from({ length: 46 }, (_, i) => ({
  x: Math.random(),
  y: Math.random() ** 1.4,
  r: 0.7 + (i % 4) * 0.45,
  p: Math.random() * 6,
}));
const flies = Array.from({ length: 15 }, (_, i) => ({
  x: Math.random(),
  y: 0.35 + Math.random() * 0.6,
  p: Math.random() * 9,
  s: 0.4 + Math.random() * 0.6,
}));
let moonAt = null;
function moon(x, y, r, p, eclipse) {
  c.fillStyle = p.moon;
  c.globalAlpha = 0.08;
  disc(x, y, r * 2.1);
  c.fill();
  c.globalAlpha = 0.12;
  disc(x, y, r * 1.5);
  c.fill();
  c.globalAlpha = 1;
  disc(x, y, r);
  c.fill();
  c.save();
  disc(x, y, r);
  c.clip();
  c.fillStyle = blend(p.moon, p.sky, 0.24);
  c.beginPath();
  c.arc(x, y, r * 1.1, 0, TAU);
  c.arc(x - r * 0.32, y - r * 0.28, r * 1.08, 0, TAU, true);
  c.fill('evenodd');
  c.fillStyle = blend(p.moon, p.sky, 0.16);
  for (const [a, b, q] of [
    [-0.35, -0.3, 0.2],
    [0.18, 0.1, 0.27],
    [-0.3, 0.38, 0.14],
    [0.4, -0.42, 0.12],
  ]) {
    disc(x + a * r, y + b * r, q * r);
    c.fill();
  }
  if (eclipse) {
    c.fillStyle = p.deep;
    disc(x + r * 0.3, y + r * 0.1, r * 0.86);
    c.fill();
  }
  c.restore();
}
function sky(dt) {
  if (!land.now) land.now = paintLand(land.kind, land.p, land.n * 97 + 13);
  if (land.f < 1) land.f = Math.min(1, land.f + dt * 0.9);
  const p = land.p,
    hz = horizon();
  c.fillStyle = p.sky;
  c.fillRect(-OX, 0, VW, H);
  c.fillStyle = blend(p.sky, p.moon, 0.1);
  c.fillRect(-OX, hz - 52, VW, 90);
  c.fillStyle = blend(p.sky, p.moon, 0.2);
  c.fillRect(-OX, hz - 22, VW, 60);
  c.fillStyle = p.moon;
  for (const s of stars) {
    c.globalAlpha = 0.35 + 0.4 * Math.sin(T * 0.9 + s.p) ** 2;
    const x = s.x * VW - OX,
      y = s.y * hz * 1.05,
      r = s.r * 1.5;
    c.beginPath();
    c.moveTo(x, y - r);
    c.lineTo(x + r * 0.6, y);
    c.lineTo(x, y + r);
    c.lineTo(x - r * 0.6, y);
    c.fill();
  }
  c.globalAlpha = 1;
  /* the moon crosses the sky once a night: when it sets, the night is over */
  if (phase === 'title') {
    moonAt = null;
    moon(W * 0.57, H * 0.42, Math.min(W * 0.36, H * 0.215), p);
  } else {
    const boss = bossNight(land.n),
      u = boss ? 0.5 : clamp(phase === 'clear' ? 1 + G.end * 0.1 : G.clock / G.len, 0, 1.1);
    moonAt = moonAt === null ? u : lerp(moonAt, u, Math.min(1, dt * 3));
    boss
      ? moon(W / 2, hz - 18, W * 0.24, p, 1)
      : moon(-10 + (W + 20) * moonAt, hz + 12 - Math.sin(Math.PI * clamp(moonAt, 0, 1)) * 74, 25, p);
  }
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  if (land.f < 1 && land.was) {
    c.drawImage(land.was, 0, 0, cv.width, cv.height);
    c.globalAlpha = land.f;
  }
  c.drawImage(land.now, 0, 0);
  c.restore();
  c.globalAlpha = 1;
  if (land.f >= 1) land.was = null;
  c.fillStyle = p.moon;
  for (const f of flies) {
    const a = Math.sin(T * f.s + f.p);
    if (a < 0) continue;
    c.globalAlpha = a * 0.6;
    disc(f.x * VW - OX + Math.sin(T * 0.5 + f.p) * 22, f.y * H + Math.cos(T * 0.4 + f.p * 2) * 16, 1.7);
    c.fill();
  }
  c.globalAlpha = 1;
}

/* ---------- foes: unit shapes, scaled by each foe's size ---------- */
const P2 = s => new Path2D(s);
const BODY = {
  wisp: P2('M-.3-1.600C.1-1.200 1-.8 1 .05A1 1 0 1 1-1 .05C-1-.5-.55-.8-.3-1.600z'),
  wing: P2('M.05-.25L1.450-1.050L1.300 .1L.2 .3zM.12 .15L1.080 .3L.8 1.050L.05 .55z'),
  husk: P2('M-.5-1.050L.5-1.050L.66-.5L1.120-.36L1 .6L.55 1.050L-.55 1.050L-1 .6L-1.120-.36L-.66-.5z'),
  cap: P2('M-1.200 .15C-1.200-1.300 1.200-1.300 1.200 .15Q0 .5-1.200 .15z'),
  stem: P2('M-.48 .1L-.6 .95Q0 1.250 .6 .95L.48 .1z'),
  robe: P2('M0-.6L.98 1.050Q0 1.350-.98 1.050z'),
  hat: P2('M-1-.42Q0-.12 1-.42Q.7-.62 .52-.68L.32-1.650L.02-1.850L-.5-.7Q-.7-.62-1-.42z'),
  mole: P2('M-.98 .85C-1.180-.1-.72-1.020 0-1.020S1.180-.1 .98 .85Q0 1.250-.98 .85z'),
  hound: P2('M-.98-1.200L-.36-.72L.36-.72L.98-1.200L1-.1L.5 .5L.24 1.150L-.24 1.150L-.5 .5L-1-.1z'),
  wraith: P2(
    'M0-1.350C.8-1.350 .92-.6 .98 .95L.62 .62L.32 1.200L0 .74L-.32 1.200L-.62 .62L-.98 .95C-.92-.6-.8-1.350 0-1.350z',
  ),
  stump: P2('M-.78-.62Q0-.92 .78-.62L.7 .5Q.95 .62 1.02 .92L.42 .74L.22 .5L-.22 .5L-.42 .74L-1.02 .92Q-.95 .62-.7 .5z'),
  owl: P2('M-.62-1.120L-.22-.86L.22-.86L.62-1.120L.72-.3Q.78 .62 0 1.080Q-.78 .62-.72-.3z'),
  owing: P2('M.5-.42C1.100-.95 1.900-.75 2.250-.1L1.850-.06L1.750 .26L1.350 .12L1.200 .44L.62 .3z'),
  garg: P2(
    'M-.3-1.080L-.72-1.420L-.62-.72L-.78-.1L-.6 .72L-.24 1.080L.24 1.080L.6 .72L.78-.1L.62-.72L.72-1.420L.3-1.080z',
  ),
  gwing: P2('M.58-.42L1.350-1.250L2.100-.72L1.720-.42L1.780 .12L1.300-.02L1.080 .42L.66 .2z'),
  void: P2(
    'M0-1.300C.9-1.300 1.120-.5 1.080 .3L1.180 1.120L.62 .86L.3 1.150L0 .88L-.3 1.150L-.62 .86L-1.180 1.120L-1.080 .3C-1.120-.5-.9-1.300 0-1.300z',
  ),
  trunk: P2('M-.62-.55L-.98 .95L-.42 .74L0 1.100L.42 .74L.98 .95L.62-.55Q0-.95-.62-.55z'),
  stag: P2('M-.62-.5L.62-.5L.5 .2L.26 1.050L-.26 1.050L-.5 .2z'),
  mane: P2('M-.75-.3L-1.150 .5L-.72 .48L-.7 1.050L-.35 .85L0 1.450L.35 .85L.7 1.050L.72 .48L1.150 .5L.75-.3z'),
  bell: P2('M-.34-.95Q0-1.200 .34-.95C.66-.5 .56 .1 1.050 .72L-1.050 .72C-.56 .1-.66-.5-.34-.95z'),
  wyrm: P2('M1.700 0L.7-.72L-.4-.95L-1.350-1.250L-.85-.4L-.95 0L-.85 .4L-1.350 1.250L-.4 .95L.7 .72z'),
};
function two(path, a, b, at = 0.14) {
  c.fillStyle = a;
  c.fill(path);
  c.save();
  c.clip(path);
  c.fillStyle = b;
  c.fillRect(at, -2.5, 4, 5);
  c.restore();
}
const eyes = (x, y, r, col = DARK, k = 1) => {
  c.fillStyle = col;
  for (const d of [-1, 1]) {
    c.beginPath();
    c.ellipse(d * x, y, r, r * k, 0, 0, TAU);
    c.fill();
  }
};
function branch(x, y, a, len, w, n) {
  if (!n) return;
  const x2 = x + Math.cos(a) * len,
    y2 = y + Math.sin(a) * len;
  c.lineWidth = w;
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x2, y2);
  c.stroke();
  branch(x2, y2, a - 0.5, len * 0.62, w * 0.7, n - 1);
  branch(x2, y2, a + 0.42, len * 0.72, w * 0.75, n - 1);
}
function foeArt(t, f, p, q) {
  const a = p.foe,
    b = p.foeM,
    d = p.foeL,
    k = f?.age || q || 0;
  c.lineCap = c.lineJoin = 'round';
  if (t === 'wisp') {
    two(BODY.wisp, a, b);
    eyes(0.34, -0.42, 0.13, DARK, 1.4);
  } else if (t === 'moth') {
    const w = 0.55 + 0.45 * Math.abs(Math.sin(k * 9 + (f?.ph || 0)));
    for (const s of [-1, 1]) {
      c.save();
      c.scale(s * w, 1);
      c.fillStyle = s < 0 ? a : b;
      c.fill(BODY.wing);
      c.fillStyle = d;
      disc(0.95, -0.5, 0.16);
      c.fill();
      c.restore();
    }
    c.fillStyle = d;
    c.beginPath();
    c.ellipse(0, 0.1, 0.2, 0.75, 0, 0, TAU);
    c.fill();
    c.strokeStyle = d;
    c.lineWidth = 0.08;
    for (const s of [-1, 1]) {
      c.beginPath();
      c.moveTo(0, -0.6);
      c.quadraticCurveTo(s * 0.2, -1, s * 0.5, -1.1);
      c.stroke();
    }
  } else if (t === 'root') {
    const w = Math.sin(k * 7 + (f?.ph || 0));
    for (const s of [-1, 1]) {
      c.fillStyle = d;
      c.beginPath();
      c.ellipse(s * 0.42, 0.82 - Math.max(0, s * w) * 0.22, 0.3, 0.24, 0, 0, TAU);
      c.fill();
    }
    two(BODY.stump, a, b);
    c.fillStyle = b;
    c.beginPath();
    c.ellipse(0, -0.72, 0.76, 0.2, 0, 0, TAU);
    c.fill();
    c.strokeStyle = d;
    c.lineWidth = 0.07;
    c.beginPath();
    c.ellipse(0, -0.72, 0.42, 0.1, 0, 0, TAU);
    c.stroke();
    c.strokeStyle = d;
    c.lineWidth = 0.12;
    c.beginPath();
    c.moveTo(0.2, -0.78);
    c.quadraticCurveTo(0.3, -1.2, 0.62, -1.25);
    c.stroke();
    c.fillStyle = d;
    c.beginPath();
    c.ellipse(0.7, -1.33, 0.26, 0.13, -0.5, 0, TAU);
    c.fill();
    eyes(0.32, -0.32, 0.11, DARK, 1.2);
  } else if (t === 'owl') {
    const w = Math.sin(k * (f && f.y > H * 0.46 ? 13 : 4) + (f?.ph || 0));
    for (const s of [-1, 1]) {
      c.save();
      c.scale(s * (0.62 + 0.12 * w), 1);
      c.rotate(-w * 0.2);
      c.fillStyle = s < 0 ? b : d;
      c.fill(BODY.owing);
      c.restore();
    }
    two(BODY.owl, a, b);
    c.fillStyle = b;
    for (const s of [-1, 1]) {
      disc(s * 0.31, -0.42, 0.3);
      c.fill();
    }
    eyes(0.31, -0.42, 0.17);
    eyes(0.31, -0.42, 0.06, '#ffd659');
    c.fillStyle = '#ffb45e';
    c.beginPath();
    c.moveTo(-0.1, -0.32);
    c.lineTo(0.1, -0.32);
    c.lineTo(0, -0.08);
    c.fill();
  } else if (t === 'garg') {
    const w = Math.sin(k * 3 + (f?.ph || 0));
    for (const s of [-1, 1]) {
      c.save();
      c.scale(s * (0.7 + 0.1 * w), 1);
      c.rotate(-w * 0.12);
      c.fillStyle = s < 0 ? b : d;
      c.fill(BODY.gwing);
      c.restore();
    }
    two(BODY.garg, a, b, 0);
    c.fillStyle = DARK;
    c.beginPath();
    c.moveTo(-0.44, -0.62);
    c.lineTo(-0.08, -0.46);
    c.lineTo(-0.4, -0.38);
    c.fill();
    c.beginPath();
    c.moveTo(0.44, -0.62);
    c.lineTo(0.08, -0.46);
    c.lineTo(0.4, -0.38);
    c.fill();
    c.strokeStyle = d;
    c.lineWidth = 0.07;
    c.beginPath();
    c.moveTo(-0.42, 0.5);
    c.lineTo(-0.18, 0.66);
    c.lineTo(-0.3, 0.86);
    c.stroke();
  } else if (t === 'moonless') {
    c.fillStyle = DARK;
    c.fill(BODY.void);
    c.strokeStyle = a;
    c.lineWidth = 0.1;
    c.stroke(BODY.void);
    c.fillStyle = a;
    disc(0, -0.5, 0.5);
    c.fill();
    c.fillStyle = DARK;
    disc(0.17, -0.44, 0.44);
    c.fill();
    eyes(0.14, -0.42, 0.06, '#ff7d6b');
  } else if (t === 'husk') {
    two(BODY.husk, a, b);
    c.fillStyle = d;
    c.fillRect(-1.05, 0.62, 2.1, 0.12);
    c.fillStyle = DARK;
    c.beginPath();
    c.roundRect(-0.42, -0.82, 0.84, 0.26, 0.1);
    c.fill();
    eyes(0.2, -0.69, 0.07, '#ff9670');
  } else if (t === 'puff') {
    two(BODY.stem, b, d);
    eyes(0.2, 0.62, 0.09, DARK, 1.3);
    two(BODY.cap, a, b, 0.3);
    c.fillStyle = d;
    for (const [x, y, r] of [
      [-0.7, -0.2, 0.17],
      [0.68, -0.32, 0.2],
      [-0.32, -0.72, 0.14],
      [0.25, -0.78, 0.1],
    ]) {
      disc(x, y, r);
      c.fill();
    }
  } else if (t === 'hexer') {
    two(BODY.robe, a, b);
    c.fillStyle = DARK;
    c.beginPath();
    c.ellipse(0, -0.34, 0.36, 0.3, 0, 0, TAU);
    c.fill();
    eyes(0.14, -0.3, 0.07, '#ff9670');
    two(BODY.hat, b, d);
    c.strokeStyle = d;
    c.lineWidth = 0.1;
    c.beginPath();
    c.moveTo(0.95, 1);
    c.lineTo(1.05, -0.5);
    c.stroke();
    const u = f ? clamp(1 - f.gun / 1.2, 0, 1) : 0.3;
    c.fillStyle = '#ff7d6b';
    disc(1.05, -0.62, 0.13 + u * 0.14);
    c.fill();
  } else if (t === 'hound') {
    two(BODY.hound, a, b, 0);
    c.fillStyle = DARK;
    disc(0, 1.02, 0.15);
    c.fill();
    for (const s of [-1, 1]) {
      c.fillStyle = '#ff7d6b';
      c.beginPath();
      c.moveTo(s * 0.86, -0.62);
      c.lineTo(s * 0.44, -0.42);
      c.lineTo(s * 0.76, -0.34);
      c.fill();
    }
  } else if (t === 'mole') {
    two(BODY.mole, a, b);
    c.fillStyle = d;
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++) {
        c.beginPath();
        c.moveTo(s * (0.62 + i * 0.2), 0.5);
        c.lineTo(s * (0.86 + i * 0.24), 1.02 - i * 0.12);
        c.lineTo(s * (0.82 + i * 0.2), 0.42);
        c.fill();
      }
    c.fillStyle = '#ff9d8a';
    c.beginPath();
    c.ellipse(0, -0.28, 0.26, 0.2, 0, 0, TAU);
    c.fill();
    eyes(0.36, -0.52, 0.07);
    c.strokeStyle = d;
    c.lineWidth = 0.06;
    for (const s of [-1, 1])
      for (const q of [-0.1, 0.08]) {
        c.beginPath();
        c.moveTo(s * 0.28, -0.24 + q * 0.4);
        c.lineTo(s * 0.72, -0.26 + q * 2);
        c.stroke();
      }
  } else if (t === 'wraith') {
    two(BODY.wraith, a, b);
    c.fillStyle = DARK;
    c.beginPath();
    c.ellipse(0, -0.62, 0.42, 0.46, 0, 0, TAU);
    c.fill();
    eyes(0.16, -0.62, 0.08, a, 1.5);
  } else if (t === 'elder') {
    c.strokeStyle = b;
    for (const s of [-1, 1]) {
      c.save();
      c.scale(s, 1);
      branch(0.3, -0.6, -1.15 + Math.sin(k) * 0.04, 0.62, 0.17, 3);
      c.restore();
    }
    two(BODY.trunk, a, b);
    c.strokeStyle = d;
    c.lineWidth = 0.07;
    for (const x of [-0.38, 0.42]) {
      c.beginPath();
      c.moveTo(x, 0.1);
      c.lineTo(x * 1.25, 0.65);
      c.stroke();
    }
    c.fillStyle = DARK;
    for (const s of [-1, 1]) {
      c.beginPath();
      c.ellipse(s * 0.28, -0.35, 0.13, 0.2, s * 0.3, 0, TAU);
      c.fill();
    }
    eyes(0.28, -0.32, 0.05, '#ffd659');
  } else if (t === 'stag') {
    c.strokeStyle = b;
    for (const s of [-1, 1]) {
      c.save();
      c.scale(s, 1);
      c.rotate(Math.sin(k * 0.9) * 0.03);
      branch(0.34, -0.4, -0.95, 0.62, 0.15, 4);
      c.restore();
    }
    two(BODY.mane, d, blend(d, DARK, 0.25), 0);
    two(BODY.stag, a, b, 0);
    for (const s of [-1, 1]) {
      c.fillStyle = b;
      c.beginPath();
      c.moveTo(s * 0.6, -0.45);
      c.lineTo(s * 1.15, -0.52);
      c.lineTo(s * 0.62, -0.18);
      c.fill();
      c.fillStyle = DARK;
      c.beginPath();
      c.ellipse(s * 0.3, -0.12, 0.13, 0.2, s * -0.3, 0, TAU);
      c.fill();
    }
    eyes(0.3, -0.1, 0.055, '#ff7d6b');
    c.fillStyle = DARK;
    for (const s of [-1, 1]) {
      disc(s * 0.1, 0.84, 0.05);
      c.fill();
    }
  } else if (t === 'bell') {
    const w = f ? (f.gun < 1.3 ? Math.sin(k * 14) * 0.2 * (1.3 - f.gun) : Math.sin(k * 1.2) * 0.05) : 0;
    c.save();
    c.translate(0, -1);
    c.rotate(w);
    c.translate(0, 1);
    c.strokeStyle = d;
    c.lineWidth = 0.14;
    c.beginPath();
    c.arc(0, -1.2, 0.2, 0, TAU);
    c.stroke();
    c.save();
    c.translate(Math.sin(k * 1.8 + w * 9) * 0.16, 0);
    c.fillStyle = d;
    disc(0, 0.92, 0.2);
    c.fill();
    c.restore();
    two(BODY.bell, a, b);
    c.fillStyle = d;
    c.fillRect(-1.02, 0.52, 2.04, 0.13);
    c.fillStyle = DARK;
    c.beginPath();
    c.ellipse(0, -0.1, 0.36, 0.25, 0, 0, TAU);
    c.fill();
    c.fillStyle = '#ff7d6b';
    disc(Math.sin(k * 0.8) * 0.12, -0.1, 0.13);
    c.fill();
    c.strokeStyle = d;
    c.lineWidth = 0.06;
    c.beginPath();
    c.moveTo(0.5, -0.3);
    c.lineTo(0.36, -0.02);
    c.lineTo(0.56, 0.18);
    c.stroke();
    c.restore();
  } else if (t === 'wyrm') {
    c.save();
    c.rotate(f?.a ?? Math.PI / 2);
    c.strokeStyle = b;
    c.lineWidth = 0.09;
    for (const s of [-1, 1]) {
      c.beginPath();
      c.moveTo(1.35, s * 0.25);
      c.quadraticCurveTo(1.5, s * 1.2 + Math.sin(k * 4) * 0.2, 0.4, s * 1.5);
      c.stroke();
    }
    c.fillStyle = a;
    c.fill(BODY.wyrm);
    c.save();
    c.clip(BODY.wyrm);
    c.fillStyle = b;
    c.fillRect(-2, 0.05, 4, 2);
    c.restore();
    for (const s of [-1, 1]) {
      c.fillStyle = DARK;
      c.beginPath();
      c.ellipse(0.42, s * 0.4, 0.2, 0.12, s * 0.4, 0, TAU);
      c.fill();
      c.fillStyle = '#ff7d6b';
      disc(0.46, s * 0.4, 0.07);
      c.fill();
    }
    c.restore();
  } else if (t === 'coil') {
    c.fillStyle = b;
    c.beginPath();
    c.moveTo(-0.4, -0.8);
    c.lineTo(0, -1.5);
    c.lineTo(0.4, -0.8);
    c.fill();
    disc(0, 0, 1);
    c.fillStyle = a;
    c.fill();
    c.fillStyle = b;
    c.beginPath();
    c.arc(0, 0, 1, -Math.PI / 4, Math.PI * 0.75);
    c.fill();
  } else if (t === 'mask') {
    const s = f?.side || 1;
    c.fillStyle = d;
    for (let i = 0; i < 9; i++) {
      const g = (i * TAU) / 9 + k * 0.2 * s;
      c.beginPath();
      c.moveTo(Math.cos(g) * 1.42, Math.sin(g) * 1.42);
      c.lineTo(Math.cos(g + 0.25) * 0.95, Math.sin(g + 0.25) * 0.95);
      c.lineTo(Math.cos(g - 0.25) * 0.95, Math.sin(g - 0.25) * 0.95);
      c.fill();
    }
    disc(0, 0, 1.02);
    c.fillStyle = s < 0 ? a : b;
    c.fill();
    c.fillStyle = s < 0 ? b : a;
    c.beginPath();
    c.arc(0, 0, 1.02, -Math.PI / 2, Math.PI / 2);
    c.fill();
    c.strokeStyle = DARK;
    c.lineWidth = 0.1;
    if (s < 0) {
      for (const e of [-1, 1]) {
        c.beginPath();
        c.arc(e * 0.38, -0.24, 0.2, 0.2, Math.PI - 0.2);
        c.stroke();
      }
      c.beginPath();
      c.arc(0, 0.42, 0.22, 0.2, Math.PI - 0.2);
      c.stroke();
    } else {
      eyes(0.38, -0.2, 0.17);
      eyes(0.38, -0.2, 0.06, '#ff7d6b');
      c.fillStyle = DARK;
      c.beginPath();
      c.ellipse(0, 0.5, 0.16, 0.22, 0, 0, TAU);
      c.fill();
    }
  }
}
const depth = y => lerp(0.86, 1.08, clamp((y - horizon()) / (H * 0.55), 0, 1));
/* the chain in hand, counted once a frame: which signs would it answer? */
let hand = '';
/* something under the ground: a moving mound, and a sign of what brings it up */
function deepDraw(f, r, a) {
  const p = land.p,
    soil = blend(p.near, '#a5845f', 0.62),
    dark = blend(p.near, p.deep, 0.7),
    lit = hand && digs(hand),
    x = f.x,
    y = f.y;
  for (let i = 6; i > 0; i--) {
    c.globalAlpha = a * (1 - i / 7) * 0.8;
    c.fillStyle = dark;
    c.beginPath();
    c.ellipse(x + Math.sin(f.age * 2 + i) * 3, y - i * 13, r * (0.62 - i * 0.05), r * 0.2, 0, 0, TAU);
    c.fill();
  }
  c.globalAlpha = a;
  c.fillStyle = dark;
  c.beginPath();
  c.ellipse(x, y + r * 0.42, r * 1.22, r * 0.42, 0, 0, TAU);
  c.fill();
  const h = r * (0.86 + 0.07 * Math.sin(f.age * 9));
  c.fillStyle = soil;
  c.beginPath();
  c.moveTo(x - r * 1.08, y + r * 0.45);
  c.quadraticCurveTo(x - r * 0.6, y + r * 0.4 - h * 1.5, x, y + r * 0.4 - h);
  c.quadraticCurveTo(x + r * 0.7, y + r * 0.4 - h * 1.15, x + r * 1.08, y + r * 0.45);
  c.quadraticCurveTo(x, y + r * 0.8, x - r * 1.08, y + r * 0.45);
  c.fill();
  c.strokeStyle = dark;
  c.lineWidth = 2;
  c.lineCap = 'round';
  for (const [u, v] of [
    [-0.45, 0.1],
    [0.1, -0.1],
    [0.5, 0.16],
  ]) {
    c.beginPath();
    c.moveTo(x + r * u, y + r * (v - 0.12));
    c.lineTo(x + r * (u + 0.1), y + r * (v + 0.12));
    c.lineTo(x + r * (u - 0.03), y + r * (v + 0.3));
    c.stroke();
  }
  c.fillStyle = soil;
  for (let i = 0; i < 5; i++) {
    const u = (f.age * 1.7 + i * 0.2) % 1;
    c.globalAlpha = a * (1 - u);
    disc(x + Math.sin(i * 2.7) * r * (0.5 + u * 0.6), y - r * 0.2 - Math.sin(u * Math.PI) * 15, 2.6);
    c.fill();
  }
  const Y = y - r * 1.3 - 11 + (f.nope > 0 ? Math.sin(f.nope * 22) * 3 * f.nope : 0);
  c.globalAlpha = a;
  if (lit) {
    c.strokeStyle = '#ffe9a8';
    c.lineWidth = 3.5;
    c.beginPath();
    c.ellipse(x, y + 3, r * 1.45 + Math.sin(T * 8) * 2, r * 0.86, 0, 0, TAU);
    c.stroke();
  }
  c.fillStyle = lit ? '#ffe9a8' : DARK;
  c.beginPath();
  c.roundRect(x - 25, Y - 13, 50, 26, 13);
  c.fill();
  stone(x - 12, Y, 10, 'S', lit, a);
  c.globalAlpha = a;
  c.fillStyle = lit ? RUNES.M.c : DARK;
  disc(x + 12, Y, 10);
  c.fill();
  c.strokeStyle = lit ? DARK : RUNES.M.c;
  c.lineWidth = 2;
  c.beginPath();
  for (let i = 0; i <= 18; i++) {
    const q = i / 18,
      g = q * TAU * 1.5 - T * 3;
    c.lineTo(x + 12 + Math.cos(g) * q * 6.5, Y + Math.sin(g) * q * 6.5);
  }
  c.stroke();
  c.globalAlpha = 1;
}
function foeDraw(f) {
  const p = land.p,
    s = depth(f.y),
    r = f.r * s,
    t = f.type,
    fogged = G.path === 'fog' && !f.boss ? clamp((f.y - H * 0.36) / (H * 0.16), 0.0, 1) : 1;
  const born = f.born,
    a = born * (t === 'wraith' ? 1 - 0.72 * f.fade : 1) * fogged;
  if (a <= 0.02) return;
  if (f.deep) return deepDraw(f, r, a);
  c.save();
  c.translate(f.x, f.y);
  c.globalAlpha = a;
  /* a flyer's shadow falls well below it; a walker stands on its own */
  const air = f.air && !f.boss;
  c.fillStyle = air ? '#00000024' : '#00000038';
  c.beginPath();
  air
    ? c.ellipse(5, r * 1.25 + 15, r * 0.7, r * 0.19, 0, 0, TAU)
    : c.ellipse(3, r * 1.12, r * 0.98, r * 0.27, 0, 0, TAU);
  c.fill();
  const bob = f.stun > 0 ? 0 : f.air ? Math.sin(f.age * 2.6 + f.ph) * 4 : -Math.abs(Math.sin(f.age * 5 + f.ph)) * 2;
  c.translate(0, bob);
  if (!f.air && !f.boss && f.stun <= 0 && t !== 'elder') c.rotate(Math.sin(f.age * 5 + f.ph) * 0.06);
  c.save();
  if (f.nope > 0) c.translate(Math.sin(f.nope * 22) * 3 * f.nope, 0);
  c.scale(r, r);
  if (t === 'mote') {
    c.fillStyle = '#ff7d6b';
    c.globalAlpha = a * 0.35;
    disc(0, 0, 1.7);
    c.fill();
    c.globalAlpha = a;
    c.fillStyle = DARK;
    c.beginPath();
    c.moveTo(0, -1.3);
    c.lineTo(1, 0);
    c.lineTo(0, 1.3);
    c.lineTo(-1, 0);
    c.fill();
    c.fillStyle = '#ff7d6b';
    disc(0, 0, 0.4);
    c.fill();
  } else if (t === 'spore') {
    c.fillStyle = p.foe;
    disc(0, 0, 1.35);
    c.fill();
  } else foeArt(t, f, p);
  c.restore();
  if (f.hit > 0 || f.stun > 0 || f.chill > 0.15 || f.burn > 0.5 || f.hush > 0 || f.hex > 0 || f.daze > 0) {
    if (f.hit > 0) {
      c.globalAlpha = a * f.hit * (soft() ? 0.18 : 0.5);
      c.fillStyle = '#fff';
      disc(0, 0, r * 0.98);
      c.fill();
    }
    if (f.chill > 0.15 || f.stun > 0) {
      c.globalAlpha = a * (f.stun > 0 ? 0.55 : 0.35);
      c.fillStyle = RUNES.F.c;
      disc(0, 0, r * 1.05);
      c.fill();
    }
    c.globalAlpha = a;
    if (f.stun > 0) {
      c.strokeStyle = '#eafaff';
      c.lineWidth = 2;
      c.beginPath();
      for (let i = 0; i < 6; i++) {
        const g = (i * TAU) / 6 + 0.3;
        c.lineTo(Math.cos(g) * r * 1.15, Math.sin(g) * r * 1.15);
      }
      c.closePath();
      c.stroke();
    }
    if (f.burn > 0.5) {
      c.fillStyle = RUNES.E.c;
      for (let i = 0; i < 3; i++) {
        const x = (i - 1) * r * 0.6,
          h = 7 + Math.sin(T * 11 + i * 2 + f.ph) * 3;
        c.beginPath();
        c.moveTo(x - 4, -r * 0.9);
        c.quadraticCurveTo(x - 2, -r - h, x, -r - h * 1.7);
        c.quadraticCurveTo(x + 4, -r - h * 0.4, x + 4, -r * 0.9);
        c.fill();
      }
    }
    if (f.hush > 0) {
      c.strokeStyle = RUNES.M.c;
      c.lineWidth = 2;
      c.setLineDash([5, 5]);
      disc(0, 0, r + 6);
      c.stroke();
      c.setLineDash([]);
    }
    /* dazzled: short rays all round it, fading as it wears off */
    if (f.daze > 0) {
      c.strokeStyle = RUNES.O.c;
      c.globalAlpha = a * Math.min(1, f.daze * 0.7);
      c.lineWidth = 2.5;
      c.lineCap = 'round';
      c.beginPath();
      for (let i = 0; i < 8; i++) {
        const g = (i * TAU) / 8 + T * 0.5,
          x = Math.cos(g),
          y = Math.sin(g),
          q = i % 2 ? 6 : 9;
        c.moveTo(x * (r + 4), y * (r + 4));
        c.lineTo(x * (r + 4 + q), y * (r + 4 + q));
      }
      c.stroke();
      c.globalAlpha = a;
    }
    if (f.hex > 0) {
      c.strokeStyle = RUNES.Z.c;
      c.lineWidth = 2;
      c.beginPath();
      for (let i = 0; i < 3; i++) {
        const g = (i * TAU) / 3 + T;
        c.lineTo(Math.cos(g) * (r + 9), Math.sin(g) * (r + 9));
      }
      c.closePath();
      c.stroke();
    }
  }
  c.globalAlpha = a;
  const my =
    t === 'hexer'
      ? r * 0.5
      : t === 'puff'
        ? -r * 0.36
        : t === 'wraith'
          ? r * 0.5
          : t === 'wisp'
            ? r * 0.45
            : t === 'hound'
              ? r * 0.22
              : t === 'husk'
                ? r * 0.16
                : t === 'root'
                  ? r * 0.24
                  : t === 'owl'
                    ? r * 0.42
                    : t === 'garg'
                      ? r * 0.22
                      : t === 'moonless'
                        ? r * 0.45
                        : t === 'moth'
                          ? r * 0.12
                          : t === 'mole'
                            ? r * 0.42
                            : 0;
  if (f.weak && !f.seal.length && !f.shut) {
    const on = hand.includes(f.weak),
      z = t === 'spore' ? 8.5 : f.boss === 1 ? 14 : 10.5;
    stone(0, t === 'wyrm' ? 0 : my, z, f.weak, on, a);
    if (on) {
      c.globalAlpha = a;
      c.strokeStyle = '#fff6df';
      c.lineWidth = 2;
      disc(0, t === 'wyrm' ? 0 : my, z + 2.5);
      c.stroke();
    }
  }
  if (f.shut) {
    c.strokeStyle = p.foe;
    c.lineWidth = 3;
    disc(0, 0, r * 1.6);
    c.stroke();
  }
  if (f.seal.length) {
    const ready = hand && opens(hand, f.seal, f.pure),
      over = f.pure && hand && !ready && !lacks(hand, f.seal),
      n = f.seal.length,
      z = f.boss === 1 ? 13 : 11,
      gap = z * 2 + 3,
      y = f.boss === 1 ? r * 1.5 + 14 : -r * (t === 'elder' ? 2 : 1.25) - z - 3;
    let left = hand;
    c.strokeStyle = ready ? '#ffe9a8' : p.foe;
    c.lineWidth = ready ? 3.5 : 2;
    c.globalAlpha = a * (ready ? 1 : 0.75);
    disc(0, 0, r * 1.28 + (ready ? Math.sin(T * 8) * 2 : 0));
    if (!ready && !f.pure) c.setLineDash([7, 6]);
    c.lineDashOffset = -T * 9;
    c.stroke();
    for (let i = 1; i < f.lock; i++) {
      disc(0, 0, r * 1.28 + 6 * i);
      c.lineDashOffset = T * 9 * (i % 2 ? 1 : -1);
      c.stroke();
    }
    c.setLineDash([]);
    /* one plate for each spell it takes. A pure seal is square and framed, and its frame turns red when the chain holds too much */
    const X = -(n * gap) / 2 - 2,
      B = n * gap + 4,
      Q = z * 2 + 6,
      round = f.pure ? 4 : z + 3;
    c.globalAlpha = a;
    for (let i = f.lock - 1; i > 0; i--) {
      c.fillStyle = DARK;
      c.strokeStyle = ready ? '#ffe9a8' : p.foe;
      c.lineWidth = 1.8;
      c.beginPath();
      c.roundRect(X + 2 * i, y - z - 3 - 6 * i, B - 4 * i, Q, round);
      c.fill();
      c.stroke();
    }
    c.fillStyle = ready ? '#ffe9a8' : DARK;
    c.beginPath();
    c.roundRect(X, y - z - 3, B, Q, round);
    c.fill();
    if (f.lock > 1 || f.pure) {
      c.strokeStyle = over ? '#ff7d6b' : f.pure ? '#ffd659' : ready ? '#ffe9a8' : p.foe;
      c.lineWidth = f.pure ? 3 : 1.8;
      c.stroke();
    }
    f.seal.forEach((k, i) => {
      const h = left.indexOf(k),
        on = h >= 0;
      if (on) left = left.slice(0, h) + left.slice(h + 1);
      stone((i - (n - 1) / 2) * gap, y, z, k, on, a);
    });
  }
  if (f.hp < f.mhp && (f.mhp > 30 || f.boss) && f.boss !== 2) {
    const w = f.boss ? 96 : t === 'elder' ? 56 : 30,
      y = f.boss ? r * 1.5 + 38 : r * 1.25 + 7;
    c.globalAlpha = a;
    c.fillStyle = '#0006';
    c.beginPath();
    c.roundRect(-w / 2, y, w, f.boss ? 6 : 4, 3);
    c.fill();
    c.fillStyle = p.foe;
    c.beginPath();
    c.roundRect(-w / 2, y, Math.max(3, (w * f.hp) / f.mhp), f.boss ? 6 : 4, 3);
    c.fill();
  }
  c.restore();
  c.globalAlpha = 1;
}

/* ---------- the keeper ---------- */
function flameArt(x, y, r, col = '#ff9670', in_ = '#fff0b4') {
  const w = Math.sin(T * 9) * 0.12;
  for (const [k, q] of [
    [1, col],
    [0.56, in_],
  ]) {
    c.fillStyle = q;
    c.beginPath();
    c.moveTo(x - r * 0.7 * k, y);
    c.bezierCurveTo(x - r * 0.9 * k, y - r * 0.9 * k, x - r * 0.1, y - r * k, x + r * w, y - r * 2.1 * k);
    c.bezierCurveTo(x + r * 0.3 * k, y - r * 1.2 * k, x + r * 0.95 * k, y - r * 0.8 * k, x + r * 0.7 * k, y);
    c.quadraticCurveTo(x, y + r * 0.5 * k, x - r * 0.7 * k, y);
    c.fill();
  }
}
function keeperDraw(x, y, s, id, flame = 1, cast = 0, glow = 1) {
  const k = KEEPERS[id] || KEEPERS.hazel;
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  if (glow) {
    const g = c.createRadialGradient(17, -56, 4, 17, -56, 95);
    g.addColorStop(0, 'rgba(255,214,140,' + (0.34 * (0.4 + 0.6 * flame) + cast * 0.3) + ')');
    g.addColorStop(1, 'rgba(255,214,140,0)');
    c.fillStyle = g;
    c.fillRect(-90, -160, 214, 210);
  }
  c.fillStyle = '#00000038';
  c.beginPath();
  c.ellipse(6, 15, 30, 7, 0, 0, TAU);
  c.fill();
  const b = Math.sin(T * 1.6) * 0.8;
  /* staff and lantern */
  c.strokeStyle = '#6b4a35';
  c.lineWidth = 3.5;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(18, 14);
  c.lineTo(16, -48 - cast * 7);
  c.quadraticCurveTo(15, -62 - cast * 7, 24, -61 - cast * 7);
  c.stroke();
  c.translate(0, -cast * 7);
  c.fillStyle = '#4b3226';
  c.beginPath();
  c.roundRect(12, -57, 11, 3, 1.5);
  c.fill();
  flameArt(17.5, -59, 5 * (0.55 + 0.45 * flame) * (1 + cast * 0.7));
  c.translate(0, cast * 7);
  /* cloak */
  const p = (col, ...a) => {
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(a[0], a[1]);
    for (let i = 2; i < a.length; i += 4) c.quadraticCurveTo(a[i], a[i + 1], a[i + 2], a[i + 3]);
    c.fill();
  };
  p(k.a, 0, -42 + b, -15, -28, -23, 14, -10, 18, 0, 15, 0, -10, 0, -42 + b);
  p(k.b, 0, -42 + b, 16, -28, 24, 14, 11, 18, 0, 15, 0, -10, 0, -42 + b);
  c.strokeStyle = k.trim;
  c.lineWidth = 2.5;
  c.beginPath();
  c.moveTo(-21.5, 9);
  c.quadraticCurveTo(0, 17, 22, 9);
  c.stroke();
  p(k.b, 2, -20, 14, -22, 20, -14, 16, -9, 3, -10, 2, -14, 2, -20);
  /* hood */
  p(k.a, 2, -62 + b, -18, -52 + b, -13, -29 + b, -6, -23 + b, 0, -25 + b, 0, -42 + b, 2, -62 + b);
  p(k.b, 2, -62 + b, 14, -50 + b, 13, -29 + b, 6, -23 + b, 0, -25 + b, 0, -42 + b, 2, -62 + b);
  c.fillStyle = DARK;
  c.beginPath();
  c.ellipse(0, -36 + b, 7.8, 8.8, 0, 0, TAU);
  c.fill();
  c.fillStyle = '#fff0b4';
  const bl = Math.sin(T * 0.7) > 0.985 ? 0.15 : 1;
  for (const d of [-1, 1]) {
    c.beginPath();
    c.ellipse(d * 3, -36 + b, 1.5, 2.1 * bl, 0, 0, TAU);
    c.fill();
  }
  c.restore();
}
const socket = i => {
  const n = G.cap,
    a = (i - (n - 1) / 2) * (n > 4 ? 0.4 : 0.44);
  return [W / 2 + Math.sin(a) * 92, G.y - 18 - Math.cos(a) * 92];
};
function chainDraw(dt) {
  const n = G.chain.length;
  for (let i = 0; i < G.cap; i++) {
    const [x, y] = socket(i);
    if (i >= n) {
      c.strokeStyle = INK;
      c.globalAlpha = 0.3;
      c.lineWidth = 1.5;
      disc(x, y, 11);
      c.stroke();
      c.globalAlpha = 1;
    }
  }
  /* runes drawn in one stroke stay tied together */
  G.chain.forEach((r, i) => {
    const s = G.chain[i + 1];
    if (!r.join || s?.join !== r.join || r.t < 0.34) return;
    c.strokeStyle = '#fff6df';
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(r.x, r.y);
    c.lineTo(s.x, s.y);
    c.stroke();
  });
  G.chain.forEach((r, i) => {
    const [tx, ty] = socket(i),
      u = clamp(r.t / 0.34, 0, 1),
      e = 1 - (1 - u) ** 3;
    if (r.from && u < 1) {
      /* the stroke straightens into its rune, then flies to the chain */
      const f = r.from,
        m = clamp(u * 2.2, 0, 1),
        z = lerp(f.s, 7, e),
        cx = lerp(f.cx, tx, e * e),
        cy = lerp(f.cy, ty, e * e);
      c.strokeStyle = RUNES[r.k].c;
      c.lineWidth = lerp(7, 2.6, e);
      c.lineCap = c.lineJoin = 'round';
      c.beginPath();
      f.p.forEach((q, j) => {
        const g = f.g[j];
        c.lineTo(cx + lerp((q[0] - f.cx) / f.s, g[0], m) * z, cy + lerp((q[1] - f.cy) / f.s, g[1], m) * z);
      });
      c.stroke();
      r.x = cx;
      r.y = cy;
    } else {
      r.x = lerp(r.x, tx, r.from || r.t < 0.02 ? 1 : Math.min(1, dt * 14));
      r.y = lerp(r.y, ty, r.from || r.t < 0.02 ? 1 : Math.min(1, dt * 14));
      const pop = 1 + 0.25 * Math.max(0, 1 - (r.t - 0.34) * 6) * (r.t > 0.34 ? 1 : 0);
      stone(r.x, r.y, 13 * pop, r.k, true);
      if (r.clean) {
        c.strokeStyle = '#fff6df';
        c.lineWidth = 2;
        disc(r.x, r.y, 15.5 * pop);
        c.stroke();
      }
    }
  });
  if (n) {
    const tired = Math.round((1 - wearOf(hand)) * 100),
      push = Math.round(pushOf(hand) * 100),
      known = resolve(hand).every(knows),
      s =
        nameOf(hand) +
        (known && isJoined() ? `, ${Math.round((1 - TUNE.joined) * 100)}% softer` : '') +
        (known && tired >= 8 ? `, ${tired}% worn` : '') +
        (known && push < 95 ? (push < 5 ? ', no push' : `, ${push}% push`) : '');
    c.font = `600 19px ${FD}`;
    c.textAlign = 'center';
    const y = G.y - 138,
      w = Math.min(W - 40, c.measureText(known ? s : 'A new spell').width) + 24;
    c.fillStyle = land.p.deep;
    c.globalAlpha = 0.72;
    c.beginPath();
    c.roundRect(W / 2 - w / 2, y - 14, w, 27, 13.5);
    c.fill();
    c.globalAlpha = 1;
    c.fillStyle = !known ? '#ffe08a' : tired >= 8 || push < 95 ? '#ffb49a' : INK;
    c.fillText(known ? s : 'A new spell', W / 2, y + 1, W - 44);
  }
}
/* every rune you know, and what it would make with the chain in hand */
const shelfAt = i => {
  const n = G.runes.length,
    w = Math.min(76, (W - 16) / n);
  return [W / 2 + (i - (n - 1) / 2) * w, H - 40, w];
};
function shelfDraw() {
  const l = ORDER.split('').filter(k => G.runes.includes(k));
  c.fillStyle = land.p.deep;
  c.globalAlpha = 0.62;
  c.fillRect(-OX, H - 66, VW, 66);
  c.globalAlpha = 1;
  c.textAlign = 'center';
  l.forEach((k, i) => {
    const [x, y, w] = shelfAt(i),
      full = G.chain.length >= G.cap,
      next = G.chain.length && !full ? keyOf([...hand, k]) : '',
      ps = next ? resolve(next) : [],
      own = ps.length === 1;
    glyph(x, y - 4, 10, k, RUNES[k].c, 3);
    if (!save.opt.names) return;
    c.font = `500 13px ${FB}`;
    c.fillStyle = INK;
    c.globalAlpha = next ? (own ? 1 : 0.6) : 0.75;
    const s = !next ? RUNES[k].name : !own ? RUNES[k].name : knows(next) ? SPELLS[next][0] : 'new';
    if (s === 'new') {
      c.globalAlpha = 1;
      c.fillStyle = '#ffe08a';
    }
    c.fillText(s, x, y + 22, w - 5);
    c.globalAlpha = 1;
  });
}

/* ---------- spells in the air ---------- */
const flake = (x, y, r) => {
  c.beginPath();
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI) / 3;
    c.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r);
    c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  c.stroke();
};
function spiral(x, y, r, col, sp, n = 3, w = 4) {
  c.strokeStyle = col;
  c.lineWidth = w;
  c.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    c.beginPath();
    for (let j = 0; j <= 14; j++) {
      const u = j / 14,
        a = T * sp + (i * TAU) / n + u * 3.4,
        d = r * (0.14 + 0.86 * u);
      c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.72);
    }
    c.stroke();
  }
}
function zoneDraw(z) {
  const u = Math.min(1, z.t * 4, (z.l - z.t) * 2.5),
    x = z.x,
    y = z.y,
    r = z.r;
  c.globalAlpha = u;
  if (z.k === 'steam')
    for (let i = 0; i < 8; i++) {
      const a = i * 2.4 + z.ph,
        d = r * 0.62 * Math.sqrt((i + 0.5) / 8);
      c.globalAlpha = u * 0.3;
      c.fillStyle = i % 2 ? '#ffffff' : '#ffd9c4';
      disc(x + Math.cos(a) * d + Math.sin(T + i) * 7, y + Math.sin(a) * d * 0.8 - ((T * 16 + i * 9) % 20), r * 0.36);
      c.fill();
    }
  if (z.k === 'lava') {
    for (const [q, col] of [
      [1, '#a8362e'],
      [0.82, '#ff7a4d'],
      [0.5, '#ffc06b'],
    ]) {
      c.fillStyle = col;
      c.beginPath();
      for (let i = 0; i <= 16; i++) {
        const a = (i * TAU) / 16,
          d = r * q * (1 + 0.1 * Math.sin(i * 2.7 + z.ph + T * 1.3));
        c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.62);
      }
      c.fill();
    }
    c.fillStyle = '#fff0b4';
    for (let i = 0; i < 4; i++) {
      const v = (T * 0.8 + i * 0.27) % 1;
      c.globalAlpha = u * (1 - v);
      disc(x + Math.sin(i * 4 + z.ph) * r * 0.55, y + Math.cos(i * 7) * r * 0.25 - v * 18, 3.5 * (1 - v * 0.5));
      c.fill();
    }
  }
  if ((z.k === 'snow' || z.k === 'ash') && r) {
    c.globalAlpha = u * 0.2;
    c.fillStyle = z.k === 'ash' ? RUNES.E.c : RUNES.F.c;
    disc(x, y, r);
    c.fill();
    c.globalAlpha = u * 0.16;
    disc(x, y, r * 0.7);
    c.fill();
    c.globalAlpha = u * 0.9;
    c.strokeStyle = '#f2fbff';
    c.fillStyle = '#ffb08a';
    c.lineWidth = 1.6;
    for (let i = 0; i < 18; i++) {
      const a = i * 2.4 + z.ph + T * (z.k === 'ash' ? 0.3 : 0.9),
        d = r * 0.94 * Math.sqrt((i + 0.5) / 18),
        X = x + Math.cos(a) * d,
        Y = y + Math.sin(a) * d + Math.sin(T * 2 + i) * 5;
      z.k === 'ash' ? (disc(X, Y, 1.8 + (i % 3)), c.fill()) : flake(X, Y, 3 + (i % 3) * 1.5);
    }
  } else if (z.k === 'snow' || z.k === 'ash') {
    const h = z.o.h || 80;
    c.globalAlpha = u * 0.17;
    c.fillStyle = z.k === 'ash' ? RUNES.E.c : RUNES.F.c;
    c.fillRect(-OX, Math.max(horizon() - 10, y - h), VW, Math.min(H, h * 2));
    c.globalAlpha = u * 0.85;
    c.strokeStyle = '#f2fbff';
    c.fillStyle = '#ffb08a';
    c.lineWidth = 1.6;
    for (let i = 0; i < 30; i++) {
      const q = (i * 0.618 + T * (z.k === 'ash' ? 0.05 : 0.16)) % 1,
        e = (i * 0.377 + T * (0.11 + (i % 3) * 0.04)) % 1;
      const X = q * VW - OX,
        Y = Math.max(horizon(), y - h) + e * Math.min(H * 0.6, h * 2);
      z.k === 'ash' ? (disc(X, Y, 1.5 + (i % 3)), c.fill()) : flake(X, Y, 3 + (i % 3) * 1.5);
    }
  }
  if (z.k === 'cloud') {
    const R1 = Math.min(r, W * 0.42);
    c.fillStyle = blend(land.p.deep, '#6b7aa8', 0.5);
    for (let i = 0; i < 7; i++) {
      disc(x + (i - 3) * R1 * 0.27, y - R1 * 0.62 + Math.sin(i * 1.9 + T) * 5, R1 * (0.3 - 0.04 * Math.abs(i - 3)));
      c.fill();
    }
    c.fillStyle = blend(land.p.deep, '#a9b6dd', 0.55);
    for (let i = 0; i < 4; i++) {
      disc(x + (i - 1.8) * R1 * 0.26, y - R1 * 0.75 + Math.sin(i * 2.3 + T) * 4, R1 * 0.17);
      c.fill();
    }
    c.globalAlpha = u * 0.12;
    c.fillStyle = RUNES.Z.c;
    c.beginPath();
    c.ellipse(x, y + R1 * 0.1, R1, R1 * 0.6, 0, 0, TAU);
    c.fill();
  }
  if (z.k === 'whirl') spiral(x, y, r, RUNES.G.c, -7, 4, 4);
  if (z.k === 'fire') {
    spiral(x, y, r, '#ff7a4d', -8, 4, 8);
    spiral(x, y, r * 0.8, '#ffd08a', -9, 3, 4);
  }
  if (z.k === 'well' || z.k === 'rift') {
    c.fillStyle = DARK;
    c.globalAlpha = u * 0.75;
    c.beginPath();
    c.ellipse(x, y, r * 0.62, r * 0.45, 0, 0, TAU);
    c.fill();
    c.globalAlpha = u;
    spiral(x, y, r, z.k === 'rift' ? RUNES.S.c : RUNES.M.c, 5, 3, 3);
    if (z.k === 'rift') {
      c.fillStyle = '#0b0510';
      c.beginPath();
      for (let i = 0; i <= 10; i++)
        c.lineTo(x - r * 0.7 + (r * 1.4 * i) / 10, y + (i % 2 ? 9 : -9) * Math.sin((i / 10) * Math.PI));
      for (let i = 10; i >= 0; i--)
        c.lineTo(x - r * 0.7 + (r * 1.4 * i) / 10, y + (i % 2 ? 22 : 12) * Math.sin((i / 10) * Math.PI));
      c.fill();
    }
  }
  if (z.k === 'aurora')
    for (const [j, col] of [
      [0, RUNES.F.c],
      [1, RUNES.M.c],
      [2, RUNES.O.c],
    ]) {
      const L = x - z.o.half,
        N = 16,
        e = i => Math.sqrt(Math.sin((Math.PI * i) / N));
      c.globalAlpha = u * 0.34;
      c.fillStyle = col;
      c.beginPath();
      for (let i = 0; i <= N; i++) {
        const X = L + (z.o.half * 2 * i) / N;
        c.lineTo(X, y - (z.o.h + 14 - Math.sin(X / 30 + T * 1.1 + j * 2) * 12 - j * 14) * e(i));
      }
      for (let i = N; i >= 0; i--) {
        const X = L + (z.o.half * 2 * i) / N;
        c.lineTo(X, y + (z.o.h * 0.8 + Math.sin(X / 27 + T * 0.9 + j * 2) * 10 - j * 9) * e(i));
      }
      c.fill();
    }
  c.globalAlpha = 1;
}
function wallDraw(w) {
  const u = Math.min(1, w.t * 5),
    o = Math.min(1, (w.l - w.t) * 2),
    part = w.half < 900,
    n = part ? Math.round((w.half * 2) / 32) : Math.ceil(VW / 34),
    x0 = part ? w.x - n * 17 : -OX,
    col =
      w.k === 'ice'
        ? ['#bfeaff', '#7cc3e8']
        : w.k === 'light'
          ? ['#fff3c4', '#ffd98a']
          : [blend(land.p.mid, land.p.foe, 0.55), blend(land.p.mid, land.p.foe, 0.3)];
  c.globalAlpha = o;
  for (let i = 0; i < n; i++) {
    const x = x0 + i * 34 + 17,
      h =
        (w.k === 'stone' ? 52 : 36) *
        (0.75 + 0.35 * Math.abs(Math.sin(i * 2.7))) *
        u *
        (part && (i === 0 || i === n - 1) ? 0.7 : 1);
    for (const [a, q] of [
      [0, col[0]],
      [1, col[1]],
    ]) {
      c.fillStyle = q;
      c.beginPath();
      if (w.k === 'ice') {
        c.moveTo(x - 17 + a * 17, w.y + 8);
        c.lineTo(x + (i % 2 ? 5 : -5), w.y + 8 - h);
        c.lineTo(x + 17, w.y + 8);
      } else {
        c.moveTo(x - 15 + a * 17, w.y + 8);
        c.lineTo(x - 12 + a * 14, w.y + 8 - h);
        c.lineTo(x + 12, w.y + 8 - h * 0.93);
        c.lineTo(x + 15, w.y + 8);
      }
      c.fill();
    }
  }
  c.globalAlpha = 1;
}
function waveDraw(w) {
  if (w.k === 'corona') {
    c.strokeStyle = '#ff7a4d';
    c.lineWidth = 16;
    c.globalAlpha = 0.85;
    disc(w.x, w.y, w.r || 1);
    c.stroke();
    c.strokeStyle = '#fff0b4';
    c.lineWidth = 5;
    c.stroke();
    c.globalAlpha = 1;
    return;
  }
  const y = w.y,
    o = clamp(Math.min((y - horizon() + 40) / 80, (y - w.end) / 50), 0, 1),
    part = w.half < 900,
    x0 = part ? w.x - w.half : -OX,
    x1 = part ? w.x + w.half : VW - OX,
    thin = x => (part ? Math.sqrt(Math.max(0, 1 - ((x - w.x) / w.half) ** 2)) : 1),
    A = part ? w.half : W * 0.5,
    X = part ? w.x : W / 2;
  c.globalAlpha = o;
  if (w.k === 'halo') {
    c.strokeStyle = RUNES.O.c;
    c.lineWidth = 7;
    c.beginPath();
    c.arc(W / 2, G.y, Math.max(1, G.y - y), -Math.PI, 0);
    c.stroke();
    c.globalAlpha = o * 0.35;
    c.lineWidth = 20;
    c.stroke();
  }
  if (w.k === 'fire')
    for (const [k, col] of [
      [1, '#ff7a4d'],
      [0.6, '#ffd08a'],
    ]) {
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(x0, y + 16);
      for (let x = x0; x < x1 - 2; x += 14)
        (c.lineTo(x + 7, y + 16 - (24 + 22 * Math.abs(Math.sin(x * 0.7 + T * 9))) * k * (0.4 + 0.8 * thin(x + 7))),
          c.lineTo(Math.min(x1, x + 14), y + 12));
      c.lineTo(x1, y + 16);
      c.fill();
    }
  if (w.k === 'snow')
    for (const [dy, col] of [
      [0, '#bfe3f5'],
      [12, '#f3fbff'],
    ]) {
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(x0, y + 44);
      for (let x = x0; x <= x1 + 1; x += 8)
        c.lineTo(x, y + dy + Math.sin(x / 21 + T * 4 + dy) * 9 * thin(x) - 6 + (1 - thin(x)) * 34);
      c.lineTo(x1, y + 44);
      c.fill();
    }
  if (w.k === 'phoenix') {
    const f = Math.sin(T * 11) * 22;
    for (const [k, col] of [
      [1, '#ff7a4d'],
      [0.68, '#ffb45e'],
      [0.38, '#fff0b4'],
    ]) {
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(X, y - 34 * k);
      for (const s of [1, -1]) {
        if (s < 0) c.moveTo(X, y - 34 * k);
        c.quadraticCurveTo(X + s * A * 0.36 * k, y - 30 * k - f, X + s * A * k, y - 44 * k + f);
        c.lineTo(X + s * A * 0.72 * k, y + 4 * k + f * 0.4);
        c.lineTo(X + s * A * 0.48 * k, y + 2 * k);
        c.lineTo(X + s * A * 0.26 * k, y + 24 * k);
        c.lineTo(X, y + 66 * k);
      }
      c.fill();
    }
  }
  if (w.k === 'wyrm') {
    c.lineCap = c.lineJoin = 'round';
    for (const [k, col] of [
      [34, '#ffb45e'],
      [20, '#fff0b4'],
    ]) {
      c.strokeStyle = col;
      c.lineWidth = k;
      c.beginPath();
      for (let i = 0; i <= 22; i++) {
        const v = i / 22;
        c.lineTo(X + Math.sin(v * 7 + T * 5) * A * 0.84 * (0.4 + v * 0.6), y + v * 210);
      }
      c.stroke();
    }
    const x = X + Math.sin(T * 5) * A * 0.84 * 0.4;
    c.fillStyle = '#ffd98a';
    c.beginPath();
    c.moveTo(x, y - 34);
    c.lineTo(x + 22, y - 4);
    c.lineTo(x + 38, y - 26);
    c.lineTo(x + 20, y + 20);
    c.lineTo(x - 20, y + 20);
    c.lineTo(x - 38, y - 26);
    c.lineTo(x - 22, y - 4);
    c.fill();
    c.fillStyle = DARK;
    disc(x - 8, y - 2, 3);
    c.fill();
    disc(x + 8, y - 2, 3);
    c.fill();
  }
  c.globalAlpha = 1;
}
function fxDraw(e) {
  const u = e.t / e.l,
    o = 1 - u;
  c.globalAlpha = o;
  c.lineCap = c.lineJoin = 'round';
  if (e.k === 'ring') {
    c.strokeStyle = e.c;
    c.lineWidth = 5 * o + 0.5;
    disc(e.x, e.y, lerp(e.r, e.to, 1 - o * o * o));
    c.stroke();
  }
  if (e.k === 'disc') {
    c.globalAlpha = o * (soft() ? 0.2 : 0.5);
    c.fillStyle = e.c;
    disc(e.x, e.y, e.r * (1 - o ** 4));
    c.fill();
    c.globalAlpha = o * o * (soft() ? 0.15 : 0.5);
    c.fillStyle = '#fff6df';
    disc(e.x, e.y, e.r * 0.55 * (1 - o ** 4));
    c.fill();
  }
  if (e.k === 'bit') {
    c.fillStyle = e.c;
    c.save();
    c.translate(e.x, e.y);
    c.rotate(e.rot + u * 4);
    c.beginPath();
    c.moveTo(0, -e.r);
    c.lineTo(e.r * 0.9, e.r * 0.7);
    c.lineTo(-e.r * 0.9, e.r * 0.7);
    c.fill();
    c.restore();
  }
  if (e.k === 'spark') {
    c.strokeStyle = '#ffe08a';
    c.lineWidth = 3 * o + 0.5;
    for (let i = 0; i < 8; i++) {
      const a = (i * TAU) / 8 + 0.2,
        q = e.r * (1 + u * 0.5);
      c.beginPath();
      c.moveTo(e.x + Math.cos(a) * q, e.y + Math.sin(a) * q);
      c.lineTo(e.x + Math.cos(a) * (q + 8 * o), e.y + Math.sin(a) * (q + 8 * o));
      c.stroke();
    }
  }
  if (e.k === 'num') {
    c.globalAlpha = Math.min(1, o * 2.5);
    c.font = `600 16px ${FB}`;
    c.textAlign = 'center';
    c.lineWidth = 3;
    c.strokeStyle = DARK;
    c.strokeText(e.s, e.x, e.y - u * 18);
    c.fillStyle = '#fff6df';
    c.fillText(e.s, e.x, e.y - u * 18);
  }
  if (e.k === 'dull') {
    c.globalAlpha = o * 0.7;
    c.strokeStyle = '#8c8791';
    c.lineWidth = 3;
    c.setLineDash([4, 5]);
    disc(e.x, e.y, e.r * (1.1 - u * 0.1));
    c.stroke();
    c.setLineDash([]);
  }
  if (e.k === 'chip') stone(e.x, e.y, 10, e.g, true, o);
  if (e.k === 'text') {
    c.globalAlpha = Math.min(1, o * 2.2);
    c.fillStyle = e.c;
    c.font = `600 21px ${FD}`;
    c.textAlign = 'center';
    c.fillText(e.s, e.x, e.y - u * 20);
  }
  if (e.k === 'cone') {
    const L = Math.min(e.len, H * 0.86),
      f = 1 - (1 - Math.min(1, u * 1.5)) ** 2;
    c.save();
    c.translate(e.x, e.y);
    c.rotate(e.a);
    c.globalAlpha = o * 0.2;
    c.fillStyle = e.c;
    c.beginPath();
    c.moveTo(14, 0);
    c.arc(0, 0, L * f, -e.half, e.half);
    c.fill();
    c.globalAlpha = o;
    c.strokeStyle = e.c;
    c.lineWidth = 3.5;
    const n = e.half > 0.4 ? 9 : e.half > 0.25 ? 7 : 5;
    for (let i = 0; i < n; i++) {
      const g = (i / (n - 1) - 0.5) * 1.8 * e.half,
        q = L * f * (0.78 + 0.22 * Math.abs(Math.sin(i * 2.3))),
        l = 40 + L * 0.16,
        s = Math.sin(g),
        k = Math.cos(g),
        r0 = Math.max(24, q - l);
      c.beginPath();
      c.moveTo(k * r0, s * r0);
      c.bezierCurveTo(
        k * (r0 + l * 0.35) - s * 9,
        s * (r0 + l * 0.35) + k * 9,
        k * (q - l * 0.3) + s * 9,
        s * (q - l * 0.3) - k * 9,
        k * q,
        s * q,
      );
      c.stroke();
    }
    c.restore();
  }
  if (e.k === 'suck') {
    c.strokeStyle = e.c;
    c.lineWidth = 3;
    for (let i = 0; i < 2; i++) {
      disc(e.x, e.y, e.r * Math.max(0, 1 - u - i * 0.3));
      c.stroke();
    }
  }
  if (e.k === 'zap') {
    const jag = (w, col) => {
      c.strokeStyle = col;
      c.lineWidth = w;
      c.beginPath();
      c.moveTo(e.p[0], e.p[1]);
      for (let i = 2; i < e.p.length; i += 2) {
        const x = e.p[i],
          y = e.p[i + 1],
          a = e.p[i - 2],
          b = e.p[i - 1];
        c.lineTo((a * 2 + x) / 3 + (y - b) * 0.13, (b * 2 + y) / 3 - (x - a) * 0.13);
        c.lineTo((a + x * 2) / 3 - (y - b) * 0.13, (b + y * 2) / 3 + (x - a) * 0.13);
        c.lineTo(x, y);
      }
      c.stroke();
    };
    jag(7 * o + 1, e.c);
    jag(2.5 * o + 0.5, '#fff');
  }
  if (e.k === 'pillar') {
    c.globalAlpha = o * (soft() ? 0.5 : 0.9);
    c.fillStyle = e.c;
    const w = e.w * (0.4 + 0.6 * o);
    c.beginPath();
    c.moveTo(e.x - w * 0.7, -5);
    c.lineTo(e.x + w * 0.7, -5);
    c.lineTo(e.x + w, e.y);
    c.quadraticCurveTo(e.x, e.y + w * 0.8, e.x - w, e.y);
    c.fill();
    c.fillStyle = '#fff';
    c.fillRect(e.x - w * 0.25, -5, w * 0.5, e.y + 5);
  }
  if (e.k === 'beam') {
    const L = H * 1.4,
      b = (w, col, a) => {
        c.globalAlpha = a * o;
        c.strokeStyle = col;
        c.lineWidth = w;
        c.lineCap = 'butt';
        c.beginPath();
        c.moveTo(e.x, e.y);
        c.lineTo(e.x + e.ux * L, e.y + e.uy * L);
        c.stroke();
      };
    b(e.w * 2, e.c, 0.45);
    b(e.w * 1.2 * o + 1, e.c2, 0.8);
    b(e.w * 0.5 * o + 1, '#fff', soft() ? 0.4 : 0.95);
  }
  c.globalAlpha = 1;
}
function ghostDraw() {
  const g = G.ghost;
  if (!g || pen) return;
  const need = [...g.k],
    have = [...hand];
  for (const k of have) {
    const i = need.indexOf(k);
    if (i >= 0) need.splice(i, 1);
  }
  const k = need[0];
  if (!k) return;
  const u = (g.t * 0.7) % 1.5,
    p = GLYPH[k],
    n = Math.min(39, Math.floor(u * 46)),
    x = W / 2,
    y = H * 0.57,
    r = Math.min(62, H * 0.08);
  c.lineCap = c.lineJoin = 'round';
  c.strokeStyle = RUNES[k].c;
  c.globalAlpha = 0.25;
  c.lineWidth = 11;
  c.beginPath();
  for (const q of p) c.lineTo(x + q[0] * r, y + q[1] * r);
  c.stroke();
  c.globalAlpha = 0.95;
  c.lineWidth = 6;
  c.beginPath();
  for (let i = 0; i <= n; i++) c.lineTo(x + p[i][0] * r, y + p[i][1] * r);
  c.stroke();
  if (u < 1.05) {
    c.fillStyle = '#fff6df';
    disc(x + p[n][0] * r, y + p[n][1] * r, 12);
    c.fill();
  }
  c.globalAlpha = 1;
}
function penDraw() {
  if (!pen || pen.p.length < 2) return;
  const k = pen.guess,
    known = k && [...k].every(r => G.runes.includes(r)),
    col = known ? RUNES[k[0]].c : INK,
    two = known && k.length > 1;
  c.lineCap = c.lineJoin = 'round';
  for (const [w, q, a] of [
    [two ? 26 : 15, two ? RUNES[k[1]].c : col, two ? 0.36 : 0.22],
    [7, col, 1],
    [2.5, '#fffaf0', 0.9],
  ]) {
    c.globalAlpha = a;
    c.strokeStyle = q;
    c.lineWidth = w;
    c.beginPath();
    for (const [x, y] of pen.p) c.lineTo(x, y);
    c.stroke();
  }
  c.globalAlpha = 1;
}
function draw(dt) {
  c.setTransform(S, 0, 0, S, OX * S, 0);
  c.textBaseline = 'middle';
  if (shake > 0) {
    shake = Math.max(0, shake - dt * 2.6);
    if (!calm) c.translate(Math.sin(T * 67) * 5 * shake, Math.cos(T * 51) * 4 * shake);
  }
  if (phase === 'fly') return flyDraw(dt);
  if (phase === 'title') {
    sky(dt);
    titleDraw();
    return;
  }
  fieldDraw(dt);
}
function fieldDraw(dt) {
  sky(dt);
  hand = chainKey();
  rampart(dt);
  townFront();
  for (const d of G.deep) {
    const u = Math.min(1, (d.l - d.t) * 2, d.t / 2),
      n = G.deep.filter(e => hyp(e.x - d.x, e.y - d.y) < d.r * 1.15).length;
    c.globalAlpha = u * (n > 1 ? 0.5 : 0.3);
    c.fillStyle = '#0b0510';
    c.beginPath();
    c.ellipse(d.x, d.y, d.r * 0.8, d.r * 0.52, 0, 0, TAU);
    c.fill();
    if (n > 1) {
      c.globalAlpha = u * (0.5 + 0.3 * Math.sin(T * 6));
      c.strokeStyle = land.p.foe;
      c.lineWidth = 2;
      c.stroke();
      c.fillStyle = '#ff7d6b';
      for (const s of [-1, 1]) {
        disc(d.x + s * 7, d.y, 2.4);
        c.fill();
      }
    }
    c.globalAlpha = 1;
  }
  for (const z of G.zones) if (z.k !== 'cloud') zoneDraw(z);
  for (const d of G.falls) {
    const u = d.t / d.d;
    c.fillStyle = '#000';
    c.globalAlpha = 0.12 + 0.25 * u;
    c.beginPath();
    c.ellipse(d.x, d.y + 6, d.r * (0.3 + 0.6 * u), d.r * (0.3 + 0.6 * u) * 0.5, 0, 0, TAU);
    c.fill();
    c.globalAlpha = 1;
  }
  const items = [
    ...G.foes.map(f => [f.y + (f.air ? 2000 : 0), () => foeDraw(f)]),
    ...G.walls.map(w => [w.y, () => wallDraw(w)]),
  ].sort((a, b) => a[0] - b[0]);
  /* flyers go over everything on the ground */ for (const i of items) i[1]();
  for (const w of G.waves) waveDraw(w);
  for (const z of G.zones) if (z.k === 'cloud') zoneDraw(z);
  for (const d of G.falls) {
    const u = d.t / d.d,
      y = d.y - (1 - u) * (1 - u) * H * 0.7 - (1 - u) * 60,
      r = Math.max(9, d.r * 0.42);
    c.save();
    c.translate(d.x + (1 - u) * 40, y);
    c.rotate(u * 4);
    c.fillStyle = d.o.fire ? '#ff7a4d' : blend(land.p.mid, '#e0c69c', 0.8);
    c.beginPath();
    for (let i = 0; i < 7; i++) {
      const a = (i * TAU) / 7;
      c.lineTo(
        Math.cos(a) * r * [1, 0.86, 1.05, 0.9, 1, 0.84, 0.96][i],
        Math.sin(a) * r * [1, 0.86, 1.05, 0.9, 1, 0.84, 0.96][i],
      );
    }
    c.fill();
    c.fillStyle = d.o.fire ? '#ffd08a' : blend(land.p.mid, '#e0c69c', 0.5);
    c.beginPath();
    c.arc(0, 0, r * 0.6, 0, Math.PI);
    c.fill();
    c.restore();
  }
  for (const d of G.darts)
    if (d.t >= 0) {
      const v = hyp(d.vx, d.vy) || 1,
        x = d.vx / v,
        y = d.vy / v;
      c.fillStyle = d.c;
      c.beginPath();
      c.moveTo(d.x + x * 10, d.y + y * 10);
      c.lineTo(d.x - y * 5, d.y + x * 5);
      c.lineTo(d.x - x * 16, d.y - y * 16);
      c.lineTo(d.x + y * 5, d.y - x * 5);
      c.fill();
      c.fillStyle = '#fff6df';
      disc(d.x + x * 2, d.y + y * 2, 2.3);
      c.fill();
    }
  if (G.path === 'fog') {
    c.fillStyle = blend(land.p.sky, '#ffffff', 0.18);
    for (let i = 0; i < 9; i++) {
      c.globalAlpha = 0.2;
      c.beginPath();
      c.ellipse(
        (((i * 0.37 + T * 0.012 * (1 + (i % 3))) % 1.3) - 0.15) * VW - OX,
        horizon() + i * H * 0.034,
        150,
        26,
        0,
        0,
        TAU,
      );
      c.fill();
    }
    c.globalAlpha = 1;
  }
  for (const e of G.fx) if (e.k !== 'page') fxDraw(e);
  if (G.ward)
    for (let i = 0; i < G.ward; i++) {
      c.strokeStyle = RUNES.S.c;
      c.globalAlpha = 0.8;
      c.lineWidth = 2.5;
      c.beginPath();
      c.ellipse(W / 2, G.y - 18, 44 + i * 7, 50 + i * 7, 0, Math.PI * 1.08, Math.PI * 1.92);
      c.stroke();
      c.globalAlpha = 1;
    }
  keeperDraw(W / 2, G.y, 1.12, G.keeper, phase === 'over' ? 0 : Math.max(0.02, G.flame / G.max), G.cast);
  rampRim();
  if (G.lesson && !G.ghost && G.chain.length) {
    const f = G.foes[0];
    if (f) {
      const u = (T * 1.3) % 1;
      c.strokeStyle = '#fff6df';
      c.lineWidth = 3;
      c.globalAlpha = 1 - u;
      const m = G.foes.reduce((s, q) => s + q.x, 0) / G.foes.length;
      disc(m, f.y, 22 + u * 36);
      c.stroke();
      c.globalAlpha = 1;
    }
  }
  ghostDraw();
  for (const s of G.shots) {
    const u = (s.t / s.l) ** 1.3;
    s.list.forEach((k, i) => {
      const n = s.list.length,
        a = (i - (n - 1) / 2) * 0.44,
        x0 = W / 2 + Math.sin(a) * 92,
        y0 = G.y - 18 - Math.cos(a) * 92,
        x = lerp(x0, s.x, u),
        y = lerp(y0, s.y, u);
      c.strokeStyle = RUNES[k].c;
      c.globalAlpha = 0.5;
      c.lineWidth = 7;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(lerp(x0, s.x, u * 0.6), lerp(y0, s.y, u * 0.6));
      c.lineTo(x, y);
      c.stroke();
      stone(x, y, 10, k, true);
    });
  }
  if (phase === 'play' || phase === 'pause') {
    chainDraw(dt);
    shelfDraw();
  }
  penDraw();
  /* a find is announced just under the flame, clear of the field */
  const pg = G.fx.filter(e => e.k === 'page').pop();
  if (pg) {
    const u = pg.t / pg.l,
      a = Math.min(1, u * 8, (1 - u) * 5),
      y = 134 / ((cv.clientHeight || 760) / H) + 6 - 12 * (1 - Math.min(1, u * 6));
    c.textAlign = 'left';
    c.font = `600 25px ${FD}`;
    const w1 = c.measureText(pg.s).width;
    c.font = `500 15px ${FB}`;
    const t = 'new in your grimoire',
      w2 = c.measureText(t).width,
      x = W / 2 - (w1 + w2 + 9) / 2;
    c.globalAlpha = a * 0.86;
    c.fillStyle = land.p.deep;
    c.beginPath();
    c.roundRect(x - 18, y - 19, w1 + w2 + 45, 38, 19);
    c.fill();
    c.globalAlpha = a;
    c.fillStyle = '#ffe08a';
    c.font = `600 25px ${FD}`;
    c.fillText(pg.s, x, y);
    c.font = `500 15px ${FB}`;
    c.fillStyle = INK;
    c.fillText(t, x + w1 + 9, y + 2);
    c.globalAlpha = 1;
  }
}
function titleDraw() {
  const y = Math.min(H * 0.69, ($('#best').getBoundingClientRect().top / (cv.clientHeight || 760)) * H - 52),
    s = 1.75;
  /* the tower they keep watch from */
  const p = land.p,
    st = blend(p.near, p.foe, 0.26),
    sh = blend(p.near, p.foe, 0.13),
    li = blend(p.near, p.foe, 0.42),
    ty = y + 21,
    bot = ($('#bKeep').getBoundingClientRect().bottom / (cv.clientHeight || 760)) * H - 8;
  c.fillStyle = st;
  c.fillRect(W / 2 - 92, ty, 184, bot - ty);
  c.fillStyle = sh;
  c.fillRect(W / 2 + 20, ty, 72, bot - ty);
  c.globalAlpha = 0.6;
  for (let q = ty + 44, k = 0; q < bot - 6; q += 15, k++)
    for (let x = -88 + (k % 2) * 20; x < 84; x += 42) c.fillRect(W / 2 + x, q, 22, 2);
  c.globalAlpha = 1;
  c.fillStyle = sh;
  c.beginPath();
  c.ellipse(W / 2, ty + 6, 102, 21, 0, 0, TAU);
  c.fill();
  c.fillStyle = li;
  c.beginPath();
  c.ellipse(W / 2, ty, 102, 20, 0, 0, TAU);
  c.fill();
  c.fillStyle = blend(p.near, p.foe, 0.2);
  c.beginPath();
  c.ellipse(W / 2, ty - 1, 90, 16, 0, 0, TAU);
  c.fill();
  keeperDraw(W / 2, y, s, save.keeper, 1, 0.15 + 0.15 * Math.sin(T * 1.3));
  for (let i = 0; i < 9; i++) {
    const a = Math.PI * (0.06 + (0.88 * i) / 8),
      x = W / 2 + Math.cos(a) * 99,
      q = ty + Math.sin(a) * 20;
    c.fillStyle = x > W / 2 + 22 ? blend(p.near, p.foe, 0.24) : blend(p.near, p.foe, 0.38);
    c.fillRect(x - 9, q - 10, 18, 16);
    c.fillStyle = blend(p.near, p.foe, 0.54);
    c.fillRect(x - 9, q - 12, 18, 4);
  }
  /* the runes this keeper knows, circling the lantern */
  const l = [...KEEPERS[save.keeper].runes],
    q = H < 720 ? 108 : 142;
  l.forEach((k, i) => {
    const a = -Math.PI / 2 + (i - (l.length - 1) / 2) * Math.min(0.62, 2.5 / l.length) + Math.sin(T * 0.5) * 0.06,
      x = W / 2 + Math.cos(a) * q * (H < 720 ? 1.2 : 1),
      Y = y - 34 + Math.sin(a) * q + Math.sin(T * 1.2 + i * 1.3) * 5;
    stone(x, Y, l.length > 5 ? 15 : 19, k, true);
  });
}
