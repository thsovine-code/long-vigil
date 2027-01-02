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
const glyphSvg = (k, o = '') => {
  const { pts } = formOf(k),
    line = (l, q) =>
      `<path d="M${l.map(p => p.map(v => v.toFixed(2)).join(' ')).join('L')}" fill="none" stroke="${RUNES[q].c}" stroke-width=".3" stroke-linecap="round" stroke-linejoin="round"/>`;
  /* between the ends of a joined stroke is the loop, which is Sun's */
  return `<svg viewBox="-1.500 -1.500 3 3" aria-hidden="true" ${o}>${line(pts, k[0])}${k.length > 1 && k[0] !== k[1] ? line(pts.slice(1, -1), k[1]) : ''}</svg>`;
};
/* the signs of the tags, on the field and in the lists */
const TAG_SIGN = Object.fromEntries(Object.entries(TAGS).map(([k, t]) => [k, new Path2D(t.d)])),
  tagSvg = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${TAGS[k].d}" fill="${RUNES[k].c}"/></svg>`;
/* a tag on a dark disc, with a dot for each stack. lit: what is in hand would set it off */
function tagDraw(x, y, r, k, n, lit) {
  if (lit) glow(x, y, r * 2.6, '#ffe9a8', 0.7);
  c.fillStyle = DARK;
  disc(x, y, r);
  c.fill();
  if (lit) {
    c.strokeStyle = '#ffe9a8';
    c.lineWidth = 2;
    c.stroke();
  }
  const z = (r * 1.35) / 24;
  c.save();
  c.translate(x - 12 * z, y - 12 * z);
  c.scale(z, z);
  c.fillStyle = RUNES[k].c;
  c.fill(TAG_SIGN[k]);
  c.restore();
  c.beginPath();
  for (let i = 0; i < n; i++) {
    const px = x + (i - (n - 1) / 2) * 6,
      py = y + r + 3.5;
    c.moveTo(px + 2.2, py);
    c.arc(px, py, 2.2, 0, TAU);
  }
  c.fillStyle = RUNES[k].c;
  c.fill();
}
/* a rune on its small dark stone: the one sign used everywhere in the game */
function stone(x, y, r, k, on, a = 1) {
  const z = Math.ceil((r * S) / 6) * 6,
    q = kept(`stone${k}${on ? 1 : 0} ${z}`, z * 2.6, z * 2.8, () => {
      const col = RUNES[k].c,
        base = on ? col : DARK;
      c.scale(z, z);
      c.translate(1.3, 1.3);
      c.fillStyle = '#00000048';
      disc(0.05, 0.2, 1.02);
      c.fill();
      /* three flat steps: its edge, its face, and light across the top */
      c.fillStyle = on ? blend(base, DARK, 0.34) : blend(DARK, '#000000', 0.5);
      disc(0, 0.1, 1);
      c.fill();
      c.fillStyle = base;
      disc(0, 0, 1);
      c.fill();
      c.fillStyle = blend(base, on ? '#ffffff' : col, on ? 0.38 : 0.2);
      c.save();
      disc(0, 0, 1);
      c.clip();
      c.beginPath();
      c.rect(-1.2, -1.2, 2.4, 2.4);
      c.arc(0.1, 0.15, 0.98, 0, TAU, true);
      c.fill('evenodd');
      c.restore();
      glyph(0, 0, 0.5, k, on ? DARK : col, 0.23);
    });
  c.globalAlpha = a;
  c.drawImage(q, x - r * 1.3, y - r * 1.3, r * 2.6, r * 2.8);
  c.globalAlpha = 1;
}
/* a foe's mark: its rune, glowing through a crack in its shell. It lights up when that rune is in hand.
   r is half the rune's width. On a slight foe the crack is no wider than the rune itself, so the body still shows */
const FISSURE = {
  /* the jagged edge of the hole, as angle and reach. Its long points taper out over the body */
  rim: [
    [-1.75, 1.45],
    [-1.3, 2.05],
    [-1.02, 1.4],
    [-0.5, 1.5],
    [-0.28, 2.25],
    [-0.02, 1.4],
    [0.5, 1.4],
    [0.8, 2.1],
    [1.05, 1.4],
    [1.7, 1.5],
    [2.05, 2.0],
    [2.3, 1.42],
    [2.7, 1.45],
    [2.92, 2.2],
    [3.2, 1.42],
    [3.7, 1.45],
    [4.0, 2.1],
    [4.2, 1.42],
  ],
  /* the splits round a slight foe's rune: angle, and how far out each runs. All start under the rune, so they meet it whatever its shape */
  splits: [
    [-2.5, 2.0],
    [-0.95, 1.75],
    [-0.2, 2.15],
    [0.85, 1.9],
    [2.2, 1.8],
    [3.05, 2.1],
  ],
  pit: '#2b2034',
  lit: '#fff6df',
};
function fissure(x, y, r, k, on, a, slight) {
  const z = Math.ceil((r * S) / 3) * 3,
    q = kept(`fissure${k}${on ? 1 : 0}${slight ? 1 : 0} ${z}`, z * 6, z * 6, () => {
      const col = RUNES[k].c,
        edge = on ? FISSURE.lit : '#ffffff';
      c.scale(z, z);
      c.translate(3, 3);
      if (slight) {
        /* splits run out from the rune, thin enough to see the body between them */
        c.beginPath();
        const from = 0.5;
        for (const [g, to] of FISSURE.splits) {
          const at = (a, l) => c.lineTo(Math.cos(a) * l, Math.sin(a) * l),
            bend = g + 0.16,
            mid = lerp(from, to, 0.6);
          c.moveTo(Math.cos(g - 0.5) * from, Math.sin(g - 0.5) * from);
          at(bend - 0.16, mid);
          at(g - 0.02, to);
          at(bend + 0.16, mid);
          at(g + 0.5, from);
        }
        c.fillStyle = FISSURE.pit;
        c.fill();
        if (on) glyph(0, 0, 1, k, FISSURE.lit, 1.36);
        glyph(0, 0, 1, k, FISSURE.pit, on ? 1 : 0.96);
        /* dark inside the rune's shape too, closed from end to end */
        c.fillStyle = FISSURE.pit;
        c.fill();
        glyph(0, 0, 1, k, col, on ? 0.6 : 0.42);
        return;
      }
      const hole = m => {
        c.beginPath();
        for (const [g, v] of FISSURE.rim) c.lineTo(Math.cos(g) * v * m, Math.sin(g) * v * m);
        c.closePath();
      };
      c.strokeStyle = edge;
      c.lineWidth = on ? 0.6 : 0.24;
      hole(1);
      c.stroke();
      c.fillStyle = on ? blend(col, DARK, 0.35) : FISSURE.pit;
      c.fill();
      c.fillStyle = on ? col : blend(FISSURE.pit, col, 0.2);
      c.translate(0.05, 0.14);
      hole(0.84);
      c.fill();
      c.translate(-0.05, -0.14);
      glyph(0, 0, 0.84, k, on ? DARK : col, 0.44);
    });
  c.globalAlpha = a;
  c.drawImage(q, x - r * 3, y - r * 3, r * 6, r * 6);
  c.globalAlpha = 1;
}

/* a rune to keep away from a foe: on its stone, and struck through. It turns red and swells while the chain holds it */
function keepOff(x, y, r, k, on, a) {
  if (on) r *= 1.15 + 0.08 * Math.sin(T * 8);
  stone(x, y, r, k, false, a);
  c.globalAlpha = a;
  c.strokeStyle = on ? '#ff5a48' : '#ff9a8c';
  c.lineWidth = on ? 3.5 : 2.5;
  c.lineCap = 'round';
  disc(x, y, r);
  c.moveTo(x - r * 0.7, y + r * 0.7);
  c.lineTo(x + r * 0.7, y - r * 0.7);
  c.stroke();
  /* the rune again, over the stroke, so it stays easy to read */
  glyph(x, y, r * 0.5, k, DARK, 5);
  glyph(x, y, r * 0.5, k, RUNES[k].c, 2.5);
  c.globalAlpha = a;
}

/* ---------- the land: painted once a night, then only the sky moves behind it ---------- */
const land = {
  now: null,
  was: null,
  skyWas: null,
  grass: [],
  lamps: [],
  f: 1,
  kind: 'moor',
  event: '',
  n: 1,
  p: PAL[0],
};
const BLENDS = new Map(); /* mixed colors, since a frame asks for the same few hundred over and over */
const blend = (a, b, t) => {
  const key = a + b + t,
    had = BLENDS.get(key);
  if (had) return had;
  if (BLENDS.size > 4000) BLENDS.clear();
  const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)),
    x = h(a),
    y = h(b);
  const mixed =
    '#' +
    x
      .map((v, i) =>
        Math.round(lerp(v, y[i], t))
          .toString(16)
          .padStart(2, '0'),
      )
      .join('');
  BLENDS.set(key, mixed);
  return mixed;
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
  land.lamps = [];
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
      /* flat bands, each a shade deeper, like sheets of paper laid one over another */
      const top = yy(i),
        span = (i < 4 ? yy(i + 1) : H) - top;
      for (const [u, col] of [
        [0, blend(cols[i], p.moon, 0.1 - i * 0.012)],
        [0.16, cols[i]],
        [0.58, i < 4 ? blend(cols[i], cols[i + 1], 0.3) : blend(cols[i], p.deep, 0.3)],
      ]) {
        g.fillStyle = col;
        g.beginPath();
        g.moveTo(L, H + 5);
        for (let x = L; x <= Q; x += 8) g.lineTo(x, f(x + u * 90) + u * span);
        g.lineTo(Q, H + 5);
        g.fill();
      }
    };
  /* small things on the ground, larger as they come nearer. All low in contrast, so a foe always stands out */
  const scatter = i => {
    const near = 0.45 + i * 0.2,
      span = (i < 4 ? yy(i + 1) : H - 90) - yy(i),
      lit = blend(cols[i], p.moon, 0.17),
      low = blend(cols[i], p.deep, 0.32),
      n = Math.round(VW / 13);
    g.lineCap = 'round';
    for (let j = 0; j < n; j++) {
      const x = L + r() * (Q - L),
        y = hills[i](x) + 10 + r() * span,
        u = r();
      if (u < 0.62) {
        /* a blade or three of grass */
        g.strokeStyle = u < 0.3 ? lit : low;
        g.lineWidth = 1.3 * near;
        g.beginPath();
        for (const a of [-1, 0, 1]) {
          g.moveTo(x + a * 1.6 * near, y);
          g.quadraticCurveTo(x + a * 2 * near, y - 3 * near, x + a * 4 * near, y - (a ? 5 : 7) * near);
        }
        g.stroke();
      } else if (u < 0.82) {
        g.fillStyle = low;
        g.beginPath();
        g.ellipse(x, y + near, 4.4 * near, 2.2 * near, 0, 0, TAU);
        g.fill();
        g.fillStyle = lit;
        g.beginPath();
        g.ellipse(x - 0.4, y, 3.6 * near, 1.8 * near, 0, 0, TAU);
        g.fill();
      } else if (u < 0.94 && kind !== 'dead') {
        /* a flower */
        g.fillStyle = blend(cols[i], p.moon, 0.42);
        for (let a = 0; a < 5; a++) {
          g.beginPath();
          g.arc(x + Math.cos(a * 1.257) * 1.7 * near, y + Math.sin(a * 1.257) * 1.4 * near, 1.15 * near, 0, TAU);
          g.fill();
        }
        g.fillStyle = blend(cols[i], '#ffb45e', 0.6);
        g.beginPath();
        g.arc(x, y, near, 0, TAU);
        g.fill();
      } else if (kind === 'pines' || kind === 'birch' || kind === 'fen') {
        /* a mushroom */
        g.fillStyle = blend(cols[i], p.foe, 0.4);
        g.fillRect(x - 0.9 * near, y - 4 * near, 1.8 * near, 4.4 * near);
        g.fillStyle = blend(cols[i], RUNES.E.c, 0.5);
        g.beginPath();
        g.ellipse(x, y - 3.6 * near, 3.6 * near, 3.2 * near, 0, Math.PI, 0);
        g.fill();
      }
    }
  };
  const side = k => {
    const e = r() ** 1.5 * VW * k;
    return r() < 0.5 ? L + e : Q - e;
  };
  /* boughs that droop and curl at the hem, lit from the left */
  const pine = (x, y, h, col, sh) => {
    const w = h * 0.36,
      li = blend(col, p.moon, 0.14);
    g.fillStyle = '#0000001c';
    g.beginPath();
    g.ellipse(x + h * 0.06, y, w * 0.95, h * 0.045, 0, 0, TAU);
    g.fill();
    poly(sh, [x - h * 0.04, y], [x + h * 0.04, y], [x + h * 0.04, y - h * 0.2], [x - h * 0.04, y - h * 0.2]);
    for (let i = 0; i < 4; i++) {
      const b = y - h * (0.1 + i * 0.2),
        t = b - h * (0.36 - i * 0.02),
        q = w * (1 - i * 0.2),
        tier = (from, to) => {
          g.beginPath();
          g.moveTo(x, t);
          g.quadraticCurveTo(x + from * q * 0.32, b - (b - t) * 0.42, x + from * q, b);
          const n = 4,
            step = ((to - from) * q) / n;
          for (let j = 0; j < n; j++) {
            const a = x + from * q + j * step;
            g.quadraticCurveTo(a + step / 2, b + h * 0.035, a + step, b - (j < n - 1 ? h * 0.008 : 0));
          }
          g.quadraticCurveTo(x + to * q * 0.32, b - (b - t) * 0.42, x, t);
          g.fill();
        };
      g.fillStyle = col;
      tier(-1, 1);
      g.fillStyle = sh;
      tier(0.12, 1);
      if (h > 40) {
        g.fillStyle = li;
        tier(-1, -0.5);
      }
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
    /* the light on its top */
    poly(
      li,
      [x - w * 0.4 + k, y - h * 0.92],
      [x - w * 0.05 + k, y - h],
      [x + w * 0.02 + k, y - h * 0.9],
      [x - w * 0.36 + k, y - h * 0.82],
    );
    /* moss at its foot */
    g.fillStyle = blend(col, p.moon, 0.14);
    for (const [u, q] of [
      [-0.36, 0.17],
      [-0.12, 0.13],
      [0.2, 0.15],
    ]) {
      g.beginPath();
      g.ellipse(x + u * w, y, q * w, q * w * 0.6, 0, 0, TAU);
      g.fill();
    }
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
    () => {
      const n = kind === 'pines' ? 17 : kind === 'dead' ? 0 : 7;
      for (let j = 0; j < n; j++) {
        const x = L + (VW * (j + r())) / n;
        pine(x, hills[0](x) + 5, 24 + r() * 24, cols[0], cols[1]);
      }
    },
    () => {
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
    () => {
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
    () => {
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
      /* the nearest grass is left for grassDraw, so it can move */
      land.grass = [];
      if (kind !== 'dead' && kind !== 'pass')
        for (let j = 0; j < 16; j++) {
          const x = side(0.5);
          if (phase === 'title' && Math.abs(x - W / 2) < W * 0.43) continue;
          land.grass.push([x, hills[3](x) + 6 + r() * 24, 16 + r() * 20]);
        }
      if (kind === 'road')
        for (const u of [0.1, 0.9]) {
          const x = L + VW * u,
            y = hills[3](x);
          g.fillStyle = cols[4];
          g.fillRect(x - 3, y - 88, 6, 100);
          g.fillRect(x - 3, y - 88, u < 0.5 ? 24 : -24, 4);
          const q = x + (u < 0.5 ? 20 : -20);
          land.lamps.push([q, y - 72]);
          g.globalAlpha = 0.5;
          g.drawImage(faded('glow', p.moon), q - 52, y - 124, 104, 104);
          g.globalAlpha = 1;
          g.fillStyle = p.moon;
          g.beginPath();
          g.roundRect(q - 6, y - 82, 12, 16, 3);
          g.fill();
          poly(cols[4], [q - 9, y - 81], [q, y - 89], [q + 9, y - 81]);
        }
    },
  ];
  deco[0]();
  eventFar(g, p, L, yy(0));
  for (let i = 0; i < 5; i++) {
    hill(i, [9, 12, 14, 13, 9][i]);
    scatter(i);
    eventHill(g, p, i, hills[i], L, Q);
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
  /* the old night fades from its picture, sky and all */
  land.was = land.now;
  land.skyWas = land.p;
  land.f = land.now ? 0 : 1;
  land.kind = kind;
  land.n = n;
  land.event = title ? '' : eventOf(n);
  land.p = EVENTS[land.event]?.p || palOf(n);
  land.now = null;
  const p = land.p,
    r = document.documentElement.style;
  for (const [k, v] of Object.entries({
    bg: p.front,
    s1: p.near,
    s2: p.mid,
    s3: blend(p.mid, p.foe, 0.2),
    deep: p.deep,
  }))
    r.setProperty('--' + k, v);
}
const stars = Array.from({ length: 64 }, (_, i) => ({
  x: Math.random(),
  y: Math.random() ** 1.4,
  r: 0.7 + (i % 4) * 0.45,
  p: Math.random() * 6,
}));
/* what drifts on the air, by the kind of land */
const flies = Array.from({ length: 18 }, () => ({
  x: Math.random(),
  y: 0.35 + Math.random() * 0.6,
  p: Math.random() * 9,
  s: 0.4 + Math.random() * 0.6,
}));
const DRIFT = { birch: ['leaf', 22], pines: ['leaf', 13], pass: ['snow', 34], dead: ['ember', -20] };
function driftDraw(p) {
  const [k, fall] = DRIFT[land.kind] || ['fly', 0],
    top = horizon();
  c.fillStyle = k === 'ember' ? '#ff9670' : k === 'leaf' ? blend(p.mid, p.moon, 0.5) : p.moon;
  for (const f of flies) {
    if (k === 'fly') {
      const a = Math.sin(T * f.s + f.p);
      if (a < 0) continue;
      const x = f.x * VW - OX + Math.sin(T * 0.5 + f.p) * 22,
        y = f.y * H + Math.cos(T * 0.4 + f.p * 2) * 16;
      glow(x, y, 9, p.moon, a * 0.5);
      c.globalAlpha = a * 0.85;
      disc(x, y, 1.6);
      c.fill();
    } else {
      const u = (((f.y + (T * fall * f.s) / (H - top)) % 1) + 1) % 1,
        x = (((f.x + Math.sin(T * 0.4 + f.p) * 0.05 + (fall > 30 ? T * 0.05 * f.s : 0)) % 1) + 1) % 1;
      c.globalAlpha = 0.55 * Math.min(1, u * 6, (1 - u) * 5);
      c.beginPath();
      k === 'leaf'
        ? c.ellipse(
            x * VW - OX,
            top + u * (H - top),
            3.6,
            1.7 * Math.abs(Math.sin(T * 1.3 + f.p)) + 0.4,
            T * f.s + f.p,
            0,
            TAU,
          )
        : c.arc(x * VW - OX, top + u * (H - top), k === 'ember' ? 1.5 : 1.3 + f.s, 0, TAU);
      c.fill();
    }
  }
  c.globalAlpha = 1;
}
/* the near grass, all in one stroke */
function grassDraw(p) {
  c.strokeStyle = blend(p.front, p.deep, 0.1);
  c.lineCap = 'round';
  c.lineWidth = 2.2;
  c.globalAlpha = land.f;
  c.beginPath();
  for (const [x, y, h] of land.grass) {
    const w = sway(1.1, x * 0.03) * h * 0.11;
    for (let i = -2; i < 3; i++) {
      const t = h * (1 - Math.abs(i) * 0.14);
      c.moveTo(x + i * 2.5, y);
      c.quadraticCurveTo(x + i * 3, y - h * 0.6, x + i * 6 + w, y - t);
    }
  }
  c.stroke();
  c.globalAlpha = 1;
}
/* a paper cloud: puffs along a flat base */
const cloudPic = p =>
  kept('cloud' + p.sky, 150 * S, 46 * S, () => {
    c.scale(S, S);
    for (const [dy, col] of [
      [0, blend(p.sky, p.moon, 0.3)],
      [5, blend(p.sky, p.moon, 0.17)],
    ]) {
      c.fillStyle = col;
      c.beginPath();
      c.rect(0, 0, 150, 40);
      c.save();
      c.clip();
      c.beginPath();
      for (const [x, y, r] of [
        [28, 36, 14],
        [50, 28, 18],
        [78, 22, 21],
        [104, 30, 17],
        [124, 37, 12],
      ]) {
        c.moveTo(x + r, y + dy);
        c.arc(x, y + dy, r, 0, TAU);
      }
      c.fill();
      c.restore();
    }
  });
let moonAt = null;
/* lit: how much of its face is, from 0 to 1. The dark creeps in from the right, as it does after a full moon */
function moon(x, y, r, p, eclipse, lit = 1) {
  const z = Math.ceil(r * S);
  glow(x, y, r * 2.2, p.moon, eclipse ? 0.16 : 0.12 + 0.3 * lit);
  const q = kept(`moon${p.moon}${p.sky}${eclipse ? 1 : 0}${lit.toFixed(2)} ${z}`, z * 2.1, z * 2.1, () => {
    const mix = u => blend(p.moon, p.sky, u);
    c.scale(z, z);
    c.translate(1.05, 1.05);
    c.fillStyle = p.moon;
    disc(0, 0, 1);
    c.fill();
    c.clip();
    c.fillStyle = mix(0.24);
    c.globalAlpha = 0.6;
    c.beginPath();
    c.arc(0, 0, 1.1, 0, TAU);
    c.arc(-0.32, -0.28, 1.08, 0, TAU, true);
    c.fill('evenodd');
    c.globalAlpha = 1;
    /* each crater with its lit far lip */
    for (const [a, b, k] of [
      [-0.35, -0.3, 0.2],
      [0.18, 0.1, 0.27],
      [-0.3, 0.38, 0.14],
      [0.4, -0.42, 0.12],
      [-0.62, 0.06, 0.08],
      [0.02, -0.62, 0.07],
      [0.12, 0.62, 0.1],
      [0.62, 0.3, 0.07],
    ]) {
      c.fillStyle = blend(p.moon, '#ffffff', 0.35);
      disc(a + k * 0.1, b + k * 0.13, k);
      c.fill();
      c.fillStyle = mix(0.17);
      disc(a, b, k * 0.96);
      c.fill();
      c.fillStyle = mix(0.25);
      c.beginPath();
      c.arc(a, b, k * 0.96, 0, TAU);
      c.arc(a + k * 0.2, b + k * 0.22, k * 0.86, 0, TAU, true);
      c.fill('evenodd');
    }
    if (lit < 1 && !eclipse) {
      c.fillStyle = blend(nightSky(p).sky, p.moon, 0.05);
      c.globalAlpha = 0.9;
      c.beginPath();
      c.arc(0, 0, 1.1, -Math.PI / 2, Math.PI / 2);
      c.ellipse(0, 0, Math.abs(2 * lit - 1) * 1.02, 1.1, 0, Math.PI / 2, -Math.PI / 2, lit > 0.5);
      c.fill();
      c.globalAlpha = 1;
    }
    if (eclipse) {
      c.fillStyle = p.deep;
      disc(0.3, 0.1, 0.86);
      c.fill();
    }
  });
  c.drawImage(q, x - r * 1.05, y - r * 1.05, r * 2.1, r * 2.1);
}
/* the empty sky of one night, down to a little below the horizon. As wide as the screen, so it is copied without being stretched */
function skyDraw(p, a = 1) {
  const deep = horizon() + 90,
    q = kept(`sky${p.sky} ${cv.width} ${Math.round(deep)}`, cv.width, deep * S, () => {
      /* bands of dusk that lift toward the middle, palest at the hills */
      c.fillStyle = blend(p.sky, p.deep, 0.24);
      c.fillRect(0, 0, cv.width, deep * S);
      for (const [u, col] of [
        [0.3, blend(p.sky, p.deep, 0.12)],
        [0.52, p.sky],
        [0.72, blend(p.sky, p.moon, 0.1)],
        [0.88, blend(p.sky, p.moon, 0.2)],
      ]) {
        c.fillStyle = col;
        c.beginPath();
        c.moveTo(0, deep * S);
        c.lineTo(0, u * (deep - 90) * S);
        c.quadraticCurveTo(cv.width / 2, (u - 0.13) * (deep - 90) * S, cv.width, u * (deep - 90) * S);
        c.lineTo(cv.width, deep * S);
        c.fill();
      }
    });
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha = a;
  c.drawImage(q, 0, 0);
  c.restore();
}
function sky(dt) {
  if (!land.now) land.now = paintLand(land.kind, land.p, land.n * 97 + 13);
  if (land.f < 1) land.f = Math.min(1, land.f + dt * 0.8);
  const p = land.p,
    hz = horizon(),
    /* one night melts into the next */
    mixed = eased(land.f);
  const melting = land.f < 1 && land.was;
  if (melting) skyDraw(land.skyWas);
  const dark = nightness(),
    nightP = nightSky(p);
  /* late at night the dark sky covers it */
  if (dark < 0.8) skyDraw(p, melting ? mixed : 1);
  if (dark > 0.01) skyDraw(nightP, Math.min(1, dark * 1.25));
  sunDraw(p);
  /* few stars at sunset, and the most under no moon */
  c.fillStyle = p.moon;
  for (const s of stars) {
    const out = clamp(dark * 1.5 + 0.35 - s.y * 0.5, 0, 1);
    if (!out) continue;
    c.globalAlpha = out * (0.35 + 0.5 * Math.sin(T * 0.9 + s.p) ** 2);
    const x = s.x * VW - OX,
      y = s.y * hz * 1.05,
      r = s.r * 1.9;
    c.beginPath();
    star4(x, y, r);
    c.fill();
  }
  /* now and then one falls */
  const fall = ((T + 8) % 17) / 0.9;
  if (fall < 1 && !calm) {
    const n = Math.floor((T + 8) / 17),
      x = ((n * 0.37) % 0.7) * VW - OX + 20 + fall * 90,
      y = hz * (0.52 + ((n * 0.23) % 0.2)) + fall * 34;
    c.strokeStyle = p.moon;
    c.lineCap = 'round';
    c.lineWidth = 1.8;
    c.globalAlpha = Math.sin(Math.PI * fall) * 0.9;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x - 30, y - 11);
    c.stroke();
  }
  c.globalAlpha = 1;
  /* the moon crosses the sky once a night: when it sets, the night is over */
  if (phase === 'title') {
    moonAt = null;
    moon(W * 0.57, H * 0.42, Math.min(W * 0.36, H * 0.215), p);
  } else {
    const boss = bossNight(land.n),
      /* larger, and lower, so it stays clear of the words above it */
      full = land.event === 'fullmoon',
      u = boss ? 0.5 : clamp(phase === 'clear' ? 1 + G.end * 0.1 : G.clock / G.len, 0, 1.1);
    moonAt = moonAt === null ? u : lerp(moonAt, u, Math.min(1, dt * 3));
    boss
      ? moon(W / 2, hz - 18, W * 0.24, p, 1)
      : moon(
          -10 + (W + 20) * moonAt,
          hz + 12 - Math.sin(Math.PI * clamp(moonAt, 0, 1)) * (full ? 48 : 74),
          full ? 50 : 25,
          p,
          0,
          moonLit(),
        );
  }
  for (const [i, u, z] of [
    [0, 0.44, 1],
    [1, 0.68, 0.7],
    [2, 0.3, 0.55],
  ]) {
    const x = ((i * 0.41 + (calm ? 0 : T * (0.004 + i * 0.002))) % 1.4) - 0.3;
    for (const [q, a] of [
      [p, 0.6 * (1 - dark)],
      [nightP, 0.6 * dark],
    ])
      if (a > 0.01) {
        c.globalAlpha = a;
        c.drawImage(cloudPic(q), x * VW - OX, hz * u, 150 * z, 46 * z);
      }
  }
  c.globalAlpha = 1;
  /* the clouds of an event darken with the sky. In steps, so that few colors are mixed */
  eventSky(dark < 0.05 ? p : nightSky(p, Math.round(dark * 12) / 12), mixed);
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  if (melting) {
    c.drawImage(land.was, 0, 0, cv.width, cv.height);
    c.globalAlpha = mixed;
  }
  /* not the empty part above the treetops, once that is known */
  const from = DARKNESS.of === land.now ? Math.floor((DARKNESS.top / NIGHTFALL.grain) * S) : 0,
    high = land.now.height - from;
  c.drawImage(land.now, 0, from, land.now.width, high, 0, from, land.now.width, high);
  c.restore();
  c.globalAlpha = 1;
  if (land.f >= 1) land.was = null;
  grassDraw(p);
}
/* what drifts on the air, over the dark */
function air() {
  const p = land.p;
  land.event ? eventAir(p, eased(land.f)) : driftDraw(p);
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
/* The keeper, in what they wear. Cloth that holds still is kept as a picture for each look; the scarf, the eyes and the flame move */
/* mood: 1 when a reaction has just helped, -1 when one has cost, 0 otherwise */
function keeperDraw(x, y, s, id, flame = 1, cast = 0, light = 1, mood = 0, look = wornBy(id)) {
  const k = dressed(id, look),
    b = sway(1.6) * 0.8,
    lift = cast * 7,
    lean = sway(0.8) * 0.012 - cast * 0.03;
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  if (light) {
    const a = 0.3 * (0.4 + 0.6 * flame) + cast * 0.25;
    /* on the field it goes with the other light on the ground, which costs less than a glow this wide */
    c === stage && G
      ? lightUp(17, -56, 190 + sway(7) * 2, '#ffd68c', a * 1.5)
      : glow(17, -56, 104 + sway(7) * 2, '#ffd68c', a);
  }
  c.fillStyle = '#00000038';
  c.beginPath();
  c.ellipse(6, 15, 30, 7, 0, 0, TAU);
  c.fill();
  c.rotate(lean);
  const z = Math.ceil((s * S) / 0.25) * 0.25,
    cloth = (name, fn, up = 0) =>
      c.drawImage(
        kept(`keeper ${name} ${k.a} ${k.b} ${k.trim} ${z}`, 80 * z, 100 * z, () => {
          c.scale(z, z);
          c.translate(40, 74);
          fn();
        }),
        -40,
        -74 - up,
        80,
        100,
      ),
    /* a run of curves from a first point */
    run = (...a) => {
      c.beginPath();
      c.moveTo(a[0], a[1]);
      for (let i = 2; i < a.length; i += 4) c.quadraticCurveTo(a[i], a[i + 1], a[i + 2], a[i + 3]);
    },
    fold = (col, ...a) => {
      run(...a);
      c.fillStyle = col;
      c.fill();
    };
  /* staff and lantern */
  c.lineCap = c.lineJoin = 'round';
  for (const [w, col, dx] of [
    [4.4, '#6b4a35', 0],
    [1.6, '#8f6749', -1],
  ]) {
    c.strokeStyle = col;
    c.lineWidth = w;
    c.beginPath();
    c.moveTo(18 + dx, 14);
    c.lineTo(16 + dx, -48 - lift);
    c.quadraticCurveTo(15 + dx, -62 - lift, 25, -61 - lift);
    c.stroke();
  }
  c.fillStyle = '#4b3226';
  c.beginPath();
  c.roundRect(11, -57.5 - lift, 13, 4, 2);
  c.fill();
  glow(17.5, -64 - lift, 17 + cast * 12, k.lamp?.[0] || '#ffb45e', 0.55 * (0.4 + 0.6 * flame));
  flameArt(17.5, -59 - lift, 5.6 * (0.55 + 0.45 * flame) * (1 + cast * 0.7), ...(k.lamp || []));
  /* the robe has the keeper's colors unless its cut has its own */
  const [robeA, robeB] = CLOTH[look.cut] || [k.a, k.b],
    shade = blend(robeB, DARK, 0.17);
  /* the hem swings a little, a cape swings more, and both are thrown back as a spell leaves */
  const swing = sway(1.3) * 0.022 - cast * 0.03;
  leaning(-28, swing, () => {
    cloth('cloak ' + (look.cut || ''), () => {
      fold(robeA, 0, -42, -15, -28, -23, 14, -10, 18, 0, 15, 0, -10, 0, -42);
      fold(robeB, 0, -42, 16, -28, 24, 14, 11, 18, 0, 15, 0, -10, 0, -42);
      /* light down one side, and folds that widen toward the hem */
      fold(blend(robeA, '#ffffff', 0.55), -2, -40, -15, -28, -23, 14, -20, 15.5, -17.5, 16, -12, -24, -2, -40);
      fold(blend(robeA, robeB, 0.6), -7, -20, -13, 0, -13.5, 16, -11, 16.6, -9, 16.8, -9, 0, -7, -20);
      fold(shade, 8, -24, 17, -4, 24, 14, 20, 16, 14, 16.8, 13, -4, 8, -24);
      /* hem, with a small stitch of runes above it */
      c.strokeStyle = k.trim;
      c.lineWidth = 3;
      run(-21.5, 9, 0, 17, 22, 9);
      c.stroke();
      c.fillStyle = k.trim;
      c.beginPath();
      for (const [X, Y] of [
        [-15, 5],
        [-8, 7.5],
        [0, 8.6],
        [8, 7.5],
        [15, 5],
      ])
        star4(X, Y, 1.9);
      c.fill();
      if (!(look.cut in LOOSE)) CUTS[look.cut]?.(k, fold);
    });
    CUT_MOVES[look.cut]?.(k, fold);
  });
  if (look.cut in LOOSE)
    leaning(-30, sway(1.7, -0.6) * LOOSE[look.cut] - cast * 0.12, () =>
      cloth('loose ' + look.cut, () => CUTS[look.cut](k, fold)),
    );
  /* the sleeve that holds the staff rises as a spell leaves */
  c.save();
  c.translate(0, -lift * 0.7);
  fold(shade, 1, -19, 14, -21, 20, -13, 16, -7, 3, -8, 1, -12, 1, -19);
  fold(blend(robeA, robeB, 0.45), 2, -21, 14, -23, 20, -15, 16, -11, 3, -12, 2, -15, 2, -21);
  c.fillStyle = '#ffe3c4';
  disc(17.2, -14, 2.7);
  c.fill();
  c.restore();
  scarfTail(k, b, cast);
  c.translate(0, b);
  const hat = HATS[look.hat] || {};
  hat.behind?.(k, fold, cast);
  cloth(
    'head ' + (look.hat || ''),
    () => {
      c.translate(0, HAT_UP);
      headArt(k, hat, run, fold);
    },
    HAT_UP,
  );
  /* a soft hat leans from the brim up, and hops as a spell leaves */
  if (hat.top)
    leaning(-46, sway(1.1, 0.7) * hat.soft + cast * 0.06, () => {
      c.translate(0, -12 * cast * (1 - cast));
      cloth(
        'top ' + look.hat,
        () => {
          c.translate(0, HAT_UP);
          hat.top(k, fold);
        },
        HAT_UP,
      );
    });
  hat.over?.(k, fold, cast);
  /* eyes: wide as a spell is let go, now and then a blink */
  c.fillStyle = '#fff0b4';
  const shut = Math.sin(T * 1.9) > 0.988 ? 0.15 : 1 + cast * 0.25;
  c.beginPath();
  if (mood) {
    /* glad eyes curve up, sorry ones down */
    for (const d of [-1, 1]) {
      const y = mood > 0 ? -34.8 : -36.2;
      c.moveTo(d * 3.2 - 2.2, y);
      c.quadraticCurveTo(d * 3.2, y - mood * 3.6, d * 3.2 + 2.2, y);
    }
    c.strokeStyle = c.fillStyle;
    c.lineWidth = 1.7;
    c.stroke();
  } else {
    for (const d of [-1, 1]) {
      c.moveTo(d * 3.2 + 1.8, -36);
      c.ellipse(d * 3.2, -36, 1.8, 2.6 * shut, 0, 0, TAU);
    }
    c.fill();
  }
  if (look.pal)
    palDraw(
      PALS[look.pal],
      b,
      fold,
      calm ? 0 : Math.max(4 * cast * (1 - cast), mood > 0 ? Math.abs(Math.sin(T * 8)) * 0.8 : 0),
    );
  c.restore();
}
const socket = i => {
  const n = G.cap,
    a = (i - (n - 1) / 2) * (n > 4 ? 0.4 : 0.44);
  return [W / 2 + Math.sin(a) * 92, G.y - 18 - Math.cos(a) * 92];
};
/* a ring that shows how much of something is left, from 0 to 1 */
function timeRing(x, y, r, left, col) {
  c.strokeStyle = col;
  c.lineWidth = 2.5;
  c.lineCap = 'round';
  c.beginPath();
  c.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(left, 0, 1));
  c.stroke();
}
function chainDraw(dt) {
  const n = G.chain.length;
  /* a thread of light joins the runes in hand */
  if (n > 1) {
    c.lineCap = c.lineJoin = 'round';
    c.strokeStyle = '#fff0b4';
    for (const [w, a] of [
      [9, 0.14],
      [2, 0.55],
    ]) {
      c.lineWidth = w;
      c.globalAlpha = a;
      c.beginPath();
      for (const r of G.chain) if (r.t > 0.3) c.lineTo(r.x, r.y);
      c.stroke();
    }
    c.globalAlpha = 1;
  }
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
      glow(r.x, r.y, 26 * pop, RUNES[r.k].c, 0.4);
      stone(r.x, r.y, 13 * pop, r.k, true);
      if (r.clean) {
        c.strokeStyle = '#fff6df';
        c.lineWidth = 2;
        disc(r.x, r.y, 15.5 * pop);
        c.stroke();
      }
      if (keeper().fade) timeRing(r.x, r.y, 19, 1 - r.t / keeper().fade, RUNES[r.k].c);
      if (r.found) {
        /* a rough ring marks the rune that was found */
        c.setLineDash([3, 4]);
        c.strokeStyle = '#ffe08a';
        c.lineWidth = 2;
        disc(r.x, r.y, 17 * pop);
        c.stroke();
        c.setLineDash([]);
      }
    }
  });
  if (n) {
    const tired = Math.round((1 - wearOf(hand)) * 100),
      push = Math.round(pushOf(hand) * 100),
      sky = Math.round((skyOf(hand) - 1) * 100),
      found = !ownRunes().length,
      known = found || resolve(hand).every(knows),
      s =
        (found ? `Found ${RUNES[hand].name}` : nameOf(hand)) +
        (known && tired >= 8 ? `, ${tired}% worn` : '') +
        (known && push < 95 ? (push < 5 ? ', no push' : `, ${push}% push`) : '') +
        (known && Math.abs(sky) >= 5 ? `, ${sky > 0 ? '+' : '\u2212'}${Math.abs(sky)}%` : '');
    c.font = `600 19px ${FD}`;
    c.textAlign = 'center';
    /* the tags it leaves stand before its name */
    const y = G.y - 138,
      tags = known && !found ? [...acts.leaves].filter(k => TAGS[k]) : [],
      room = tags.length * 20,
      text = Math.min(W - 44 - room, c.measureText(known ? s : 'A new spell').width),
      w = text + room + 24;
    c.fillStyle = land.p.deep;
    c.globalAlpha = 0.72;
    c.beginPath();
    c.roundRect(W / 2 - w / 2, y - 14, w, 27, 13.5);
    c.fill();
    c.globalAlpha = 1;
    c.fillStyle = !known ? '#ffe08a' : tired >= 8 || push < 95 || sky <= -5 ? '#ffb49a' : INK;
    c.fillText(known ? s : 'A new spell', W / 2 + room / 2, y + 1, W - 44 - room);
    tags.forEach((k, i) => tagDraw(W / 2 - w / 2 + 19 + i * 20, y - 0.5, 9, k, 0));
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
      next = G.chain.length && !full ? keyIn([...G.chain.map(r => r.k), k]) : '',
      ps = next ? resolve(next) : [],
      own = ps.length === 1;
    if (EVENTS[land.event]?.runes.includes(k)) {
      /* a rune tonight's event lifts */
      glow(x, y - 4, 34 + sway(2.4) * 3, RUNES[k].c, 0.75);
    }
    /* runes to tap wear a ring, and dim for the moment the row rests */
    const { rest } = keeper();
    c.globalAlpha = rest ? 1 - 0.5 * clamp(G.rest / rest, 0, 1) : 1;
    glyph(x, y - 4, 10, k, RUNES[k].c, 3);
    if (rest) timeRing(x, y - 4, 17, 1, RUNES[k].c);
    c.globalAlpha = 1;
    if (!save.opt.names) return;
    c.font = `500 13px ${FB}`;
    c.fillStyle = INK;
    c.globalAlpha = next ? (own ? 1 : 0.6) : 0.75;
    const s = !next ? RUNES[k].name : !own ? RUNES[k].name : knows(next) ? spellOf(next)[0] : 'new';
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
      c.lineTo(...onGround(x, y, a, d));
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
  if (PATCH[z.k]) return patchDraw(z, u);
  if (z.k === 'pollen') {
    for (let i = 0; i < 22; i++) {
      const [X, Y] = onGround(x, y, i * 2.4 + z.ph + T * 0.25, r * 0.95 * Math.sqrt((i + 0.5) / 22));
      c.globalAlpha = u * (i % 3 ? 0.9 : 0.16);
      c.fillStyle = i % 3 ? '#f3e27a' : '#d9e88a';
      disc(X, Y - 8 + Math.sin(T * 2 + i) * 5, i % 3 ? 2.6 : r * 0.34);
      c.fill();
    }
    glow(x, y, r, '#e8e07a', 0.25 * u);
  }
  if (z.k === 'bloom') {
    /* opens wider as it ripens */
    const open = Math.min(1, z.t / TUNE.bloom.ripe),
      q = 9 + 13 * open;
    c.strokeStyle = MATTER.P.tones[0];
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(x, y + 20);
    c.lineTo(x, y);
    c.stroke();
    glow(x, y, q * (open === 1 ? 2.6 : 1.8), RUNES.O.c, 0.5);
    for (const [col, k, t] of [
      ['#ff9ec4', 1, 0],
      ['#ffd3e4', 0.68, 0.4],
    ]) {
      c.fillStyle = col;
      c.beginPath();
      for (let i = 0; i < 7; i++) {
        const a = (i * TAU) / 7 + t;
        piece('P', x + Math.cos(a) * q * 0.7 * k, y + Math.sin(a) * q * 0.6 * k, a, q * 0.5 * k);
      }
      c.fill();
    }
    c.fillStyle = '#ffe08a';
    disc(x, y, 4 + 2 * open);
    c.fill();
  }
  if (z.k === 'steam')
    for (let i = 0; i < 8; i++) {
      const a = i * 2.4 + z.ph,
        d = r * 0.62 * Math.sqrt((i + 0.5) / 8);
      c.globalAlpha = u * 0.3;
      c.fillStyle = i % 2 ? '#ffffff' : '#ffd9c4';
      const X = x + Math.cos(a) * d + Math.sin(T + i) * 7,
        v = (T * 0.55 + i * 0.37) % 1,
        q = r * (0.26 + 0.16 * v);
      c.globalAlpha = u * 0.42 * Math.min(1, v * 5, (1 - v) * 3);
      disc(X, y + Math.sin(a) * d * 0.8 - v * 26, q);
      c.fill();
      c.beginPath();
      c.arc(X - q * 0.2, y + Math.sin(a) * d * 0.8 - v * 26 - q * 0.2, q * 0.6, 0, TAU);
      c.fill();
    }
  if (z.k === 'lava') {
    glow(x, y, r * 1.6, '#ff7a4d', 0.5 * u);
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
        c.lineTo(...onGround(x, y, a, d));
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
    laid(x, y, () => {
      disc(x, y, r);
      c.fill();
      c.globalAlpha = u * 0.16;
      disc(x, y, r * 0.7);
      c.fill();
    });
    c.globalAlpha = u * 0.9;
    c.strokeStyle = '#f2fbff';
    c.fillStyle = '#ffb08a';
    c.lineWidth = 1.6;
    for (let i = 0; i < 18; i++) {
      const a = i * 2.4 + z.ph + T * (z.k === 'ash' ? 0.3 : 0.9),
        d = r * 0.94 * Math.sqrt((i + 0.5) / 18),
        [X, y0] = onGround(x, y, a, d),
        Y = y0 + Math.sin(T * 2 + i) * 5;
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
    laid(x, y, () => c.arc(x, y, R1, 0, TAU));
    c.fill();
  }
  if (z.k === 'whirl') {
    glow(x, y, r * 1.2, RUNES.G.c, 0.3);
    spiral(x, y, r, RUNES.G.c, -7, 4, 4);
    /* leaves caught up in it */
    c.fillStyle = '#e9fff2';
    for (let i = 0; i < 7; i++) {
      const a = T * -6 + i * 2.4,
        q = r * (0.35 + 0.6 * ((i * 0.37 + T * 0.3) % 1));
      c.beginPath();
      c.ellipse(...onGround(x, y, a, q), 3.6, 1.7, a + 1.4, 0, TAU);
      c.fill();
    }
  }
  if (z.k === 'fire') {
    glow(x, y, r * 1.5, '#ff7a4d', 0.5);
    spiral(x, y, r, '#ff7a4d', -8, 4, 8);
    spiral(x, y, r * 0.8, '#ffd08a', -9, 3, 4);
  }
  if (z.k === 'well' || z.k === 'rift') {
    c.fillStyle = DARK;
    c.globalAlpha = u * 0.75;
    c.beginPath();
    laid(x, y, () => c.arc(x, y, r * 0.6, 0, TAU));
    c.fill();
    c.globalAlpha = u;
    glow(x, y, r * 1.3, z.k === 'rift' ? RUNES.S.c : RUNES.M.c, 0.35);
    if (z.o.far) {
      /* how far it pulls from, fainter than where it grinds */
      c.globalAlpha = u * 0.4;
      spiral(x, y, r * z.o.far, RUNES.M.c, 5, 4, 2);
      c.globalAlpha = u;
    }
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
/* a split in the ground, with what fills it moving between its rims */
function canyonDraw(w) {
  const { deep } = TUNE.canyon,
    /* one across the whole field has its ends out of sight */
    part = w.half < 900,
    mid = part ? w.x : W / 2,
    half = part ? w.half : VW / 2 + 30,
    n = part ? 14 : 28,
    flecks = part ? 9 : 18,
    open = outward(w.up * 2.5),
    k = w.fill?.q.k[0],
    /* the edge at step i, above for side -1 and below for 1, drawn in by so much */
    rim = (i, side, by) => {
      const u = i / n,
        tall = Math.sin(Math.PI * u) ** 0.4 * (deep / 2) * (0.8 + 0.35 * speck(i + (side > 0 ? 31 : 7)));
      return [
        mid + (u * 2 - 1) * half * open * (1 - by * 0.06),
        w.y + deep / 2 + side * Math.max(0, tall * open - by * 4),
      ];
    },
    shape = (by, drop = 0) => {
      c.beginPath();
      for (let i = 0; i <= n; i++) c.lineTo(rim(i, -1, by)[0], rim(i, -1, by)[1] + drop);
      for (let i = n; i >= 0; i--) c.lineTo(...rim(i, 1, by));
      c.fill();
    };
  c.globalAlpha = Math.min(1, (w.l - w.t) / TUNE.wallEnd);
  c.fillStyle = blend(land.p.mid, land.p.foe, 0.45);
  shape(-0.8);
  c.fillStyle = '#0b0510';
  shape(0);
  if (k) {
    const { tones, piece: bit } = MATTER[k];
    c.fillStyle = tones[0];
    shape(0.5, 5);
    c.fillStyle = tones[1];
    shape(1.5, 7);
    glow(mid, w.y + deep / 2, half * 0.9, RUNES[k].c, 0.35);
    c.fillStyle = bit;
    c.beginPath();
    for (let i = 0; i < flecks; i++) {
      const u = (T * 0.7 + speck(i)) % 1;
      piece(
        k,
        mid + (((i + 0.5) / flecks) * 2 - 1) * half * 0.85,
        w.y + deep / 2 - u * 16,
        i + T * (k === 'S' ? 0 : 1.5),
        6 * (1 - u),
      );
    }
    c.fill();
  }
  c.globalAlpha = 1;
}
/* the lit and the shaded side of what is made of metal */
const IRON = () => [blend(land.p.mid, '#b9c5d6', 0.9), blend(land.p.mid, '#66738a', 0.9)];
/* plates of iron that stand up and walk, with a lantern's light between them */
function golemDraw(g) {
  const up = spring(Math.min(1, g.t * 2)),
    a = Math.min(1, g.l - g.t),
    step = g.walks ? Math.sin(g.t * 8) : 0,
    [face, side] = IRON(),
    slab = (x, y, w, h, tilt) => {
      c.save();
      c.translate(x, y);
      c.rotate(tilt);
      for (const [d, col] of [
        [0, side],
        [-w * 0.14, face],
      ]) {
        c.fillStyle = col;
        c.beginPath();
        c.moveTo(-w / 2, -h * 0.42);
        c.lineTo(-w * 0.3, -h / 2);
        c.lineTo(w * 0.4 + d, -h * 0.46);
        c.lineTo(w / 2 + d, h * 0.4);
        c.lineTo(w * 0.2 + d, h / 2);
        c.lineTo(-w * 0.45, h * 0.44);
        c.fill();
      }
      c.restore();
    };
  c.save();
  c.translate(g.x, g.y);
  c.globalAlpha = a * 0.8;
  laid(0, 18, () => timeRing(0, 18, 24, 1 - g.t / g.l, RUNES.I.c));
  c.globalAlpha = a;
  c.fillStyle = '#00000038';
  c.beginPath();
  c.ellipse(3, 25, 27, 8, 0, 0, TAU);
  c.fill();
  c.scale(g.side * up, up);
  slab(-9, 16 - Math.max(0, step) * 4, 13, 18, 0);
  slab(9, 16 - Math.max(0, -step) * 4, 13, 18, 0);
  slab(-22, -4, 12, 30, 0.2 + step * 0.15);
  slab(0, -7 - Math.abs(step) * 2, 36, 32, 0.03);
  /* the arm that strikes goes up, then down */
  const blow = Math.sin(g.swing * Math.PI);
  slab(23 + blow * 7, -5 - blow * 16, 15, 32, -0.2 - blow * 1.5);
  slab(2, -31 - Math.abs(step) * 2, 20, 17, -0.05);
  c.fillStyle = RUNES.O.c;
  disc(0, -31, 2.4);
  c.fill();
  disc(8, -31, 2.4);
  c.fill();
  c.restore();
  c.globalAlpha = a;
  glow(g.x, g.y - 7, 26, RUNES.O.c, 0.5);
  glyph(g.x, g.y - 7, 7, 'I', '#fff6df', 3);
  c.globalAlpha = 1;
}
function wallDraw(w) {
  const o = Math.min(1, (w.l - w.t) / TUNE.wallEnd),
    part = w.half < 900,
    n = part ? Math.round((w.half * 2) / 32) : Math.ceil(VW / 34),
    x0 = part ? w.x - n * 17 : -OX,
    col =
      w.k === 'ice'
        ? ['#bfeaff', '#7cc3e8']
        : w.k === 'light'
          ? ['#fff3c4', '#ffd98a']
          : w.k === 'hedge'
            ? ['#5fa84f', '#3f7d3a']
            : [blend(land.p.mid, land.p.foe, 0.55), blend(land.p.mid, land.p.foe, 0.3)];
  c.globalAlpha = o;
  for (let i = 0; i < n; i++) {
    const x = x0 + i * 34 + 17,
      h =
        (w.k === 'stone' ? 52 : 36) *
        lerp(0.35, 1, w.whole) *
        (0.75 + 0.35 * Math.abs(Math.sin(i * 2.7))) *
        spring(w.up * 4.5 - Math.abs(i / n - 0.5) * 0.6) *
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
      } else if (w.k === 'hedge') {
        /* round heads of leaves, the shaded ones to the right */
        for (const [d, v, z] of [
          [-9, 0.45, 11],
          [4, 0.8, 12],
          [10, 0.35, 10],
        ]) {
          const X = x + d + a * 4;
          c.moveTo(X + z, w.y + 8 - h * v);
          c.arc(X, w.y + 8 - h * v, z - a * 4, 0, TAU);
        }
        c.rect(x - 14 + a * 16, w.y + 8 - h * 0.5, 28 - a * 16, h * 0.5);
      } else {
        c.moveTo(x - 15 + a * 17, w.y + 8);
        c.lineTo(x - 12 + a * 14, w.y + 8 - h);
        c.lineTo(x + 12, w.y + 8 - h * 0.93);
        c.lineTo(x + 15, w.y + 8);
      }
      c.fill();
    }
    c.lineCap = 'round';
    c.strokeStyle =
      w.k === 'stone' ? blend(land.p.mid, land.p.foe, 0.75) : w.k === 'hedge' ? MATTER.P.piece : '#ffffff';
    c.lineWidth = 2;
    c.beginPath();
    if (w.k === 'hedge') {
      for (const d of [-9, 1, 10]) {
        c.moveTo(x + d, w.y + 6 - h * 0.7);
        c.lineTo(x + d + 5, w.y - h * 0.9);
      }
    } else if (w.k === 'ice') {
      c.moveTo(x - 10, w.y - h * 0.1);
      c.lineTo(x + (i % 2 ? 1 : -7), w.y + 4 - h * 0.76);
    } else {
      c.moveTo(x - 11, w.y + 9 - h);
      c.lineTo(x + 10, w.y + 9 - h * 0.94);
    }
    c.stroke();
    if (w.k === 'stone') {
      c.fillStyle = blend(land.p.mid, '#7fb58a', 0.6);
      c.beginPath();
      c.ellipse(x - 5, w.y + 7, 8, 3.4, 0, 0, TAU);
      c.fill();
      if (w.sing > T) glow(x, w.y - h * 0.5, 40, w.tone, (w.sing - T) * 0.9);
    } else if (w.k === 'light') glow(x, w.y - h * 0.4, 34, '#ffe9a8', 0.3);
  }
  c.globalAlpha = 1;
}
/* A construct: an iron post with what it does on top, and the rune or two that say so. The ring at its foot is the time it has left */
function workDraw(s) {
  const up = spring(Math.min(1, s.t * 2.5)),
    o = Math.min(1, s.l - s.t),
    h = 42 * up,
    { x, y, kind } = s,
    lit = s.lit > T,
    marks = s.r || WORKS[kind].rune,
    col = RUNES[marks[0]].c,
    [face, side] = IRON(),
    shape = (fill, ...p) => {
      c.fillStyle = fill;
      c.beginPath();
      for (const [a, b] of p) c.lineTo(x + a, y - b * up);
      c.fill();
    };
  c.globalAlpha = o * 0.8;
  laid(x, y, () => {
    timeRing(x, y, 19, 1 - s.t / s.l, col);
    if (kind === 'brazier' || kind === 'cold' || kind === 'trellis') {
      /* how far it reaches */
      const far = kind === 'trellis' ? TUNE.works.trellis.reach : TUNE.works[kind].reach * farther(s);
      c.strokeStyle = col;
      c.lineWidth = 2;
      c.globalAlpha = o * 0.35;
      disc(x, y, far);
      c.stroke();
    }
  });
  if (kind === 'fan') {
    /* its wind, up the lane */
    const { reach: far, half } = TUNE.works.fan;
    c.strokeStyle = RUNES.G.c;
    c.lineWidth = 2.5;
    c.lineCap = 'round';
    for (let i = 0; i < 7; i++) {
      const u = (T * 0.9 + i * 0.37) % 1,
        X = x + (((i * 0.43) % 1) * 2 - 1) * half * 0.9,
        Y = y - 20 - u * far * farther(s);
      c.globalAlpha = o * 0.6 * Math.sin(u * Math.PI);
      c.beginPath();
      c.moveTo(X, Y);
      c.quadraticCurveTo(X + 5, Y - 12, X, Y - 26);
      c.stroke();
    }
  }
  if (kind === 'pylon')
    for (const t of G.works)
      if (t !== s && t.kind === 'pylon' && hyp(t.x - x, t.y - y) < TUNE.works.pylon.join * farther(s)) {
        c.globalAlpha = o * 0.35;
        c.strokeStyle = RUNES.Z.c;
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(x, y - h);
        c.lineTo(t.x, t.y - h);
        c.stroke();
      }
  c.globalAlpha = o;
  c.fillStyle = '#00000038';
  c.beginPath();
  c.ellipse(x + 2, y + 5, 16, 5, 0, 0, TAU);
  c.fill();
  /* a broad body carries turrets, and the rest stand on a post */
  if (kind === 'turret') {
    shape(face, [-13, -4], [-10, 34], [0, 42], [10, 34], [13, -4]);
    shape(side, [3, -4], [2, 41], [10, 34], [13, -4]);
  } else {
    shape(face, [-10, -4], [-4, 6], [-3, 24], [3, 24], [4, 6], [10, -4]);
    shape(side, [2, -4], [1, 24], [3, 24], [4, 6], [10, -4]);
  }
  c.strokeStyle = face;
  c.lineWidth = 4;
  c.lineCap = c.lineJoin = 'round';
  const top = y - h;
  if (kind === 'brazier') {
    shape(side, [-14, 36], [-8, 24], [8, 24], [14, 36]);
    c.fillStyle = '#ff7a4d';
    c.beginPath();
    for (const d of [-8, 0, 8]) upright('E', x + d, y - 35 * up, 15 + sway(8, d) * 3, 5, 0, sway(5, d) * 2);
    c.fill();
  } else if (kind === 'cold') {
    shape(side, [-10, 24], [-10, 46], [0, 54], [10, 46], [10, 24]);
    shape('#e4f7ff', [-6, 28], [-6, 44], [6, 44], [6, 28]);
  } else if (kind === 'ballista') {
    c.beginPath();
    c.moveTo(x - 20, y - 24 * up);
    c.quadraticCurveTo(x, y - 46 * up, x + 20, y - 24 * up);
    c.stroke();
    c.strokeStyle = INK;
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(x - 20, y - 24 * up);
    c.lineTo(x, y - (lit ? 34 : 18) * up);
    c.lineTo(x + 20, y - 24 * up);
    c.stroke();
    shape(INK, [-2, 18], [-2, 46], [0, 54], [2, 46], [2, 18]);
  } else if (kind === 'fan') {
    c.fillStyle = face;
    c.beginPath();
    for (let i = 0; i < 4; i++)
      piece(
        'G',
        ...[x + Math.cos(T * 9 + i * 1.57) * 9, top + 6 + Math.sin(T * 9 + i * 1.57) * 9],
        T * 9 + i * 1.57,
        9,
      );
    c.fill();
  } else if (kind === 'pylon') {
    shape(side, [-9, 26], [9, 26], [0, 46]);
    c.fillStyle = lit ? '#fffbe0' : RUNES.Z.c;
    disc(x, top - 4, 6);
    c.fill();
  } else if (kind === 'lodestone') {
    c.lineWidth = 7;
    c.beginPath();
    c.arc(x, top + 8, 11, 0, Math.PI);
    c.stroke();
    c.strokeStyle = RUNES.M.c;
    c.beginPath();
    for (const d of [-11, 11]) {
      c.moveTo(x + d, top + 7);
      c.lineTo(x + d, top - 2);
    }
    c.stroke();
  } else if (kind === 'mirror') {
    shape(side, [-15, 36], [0, 56], [15, 36], [0, 16]);
    shape(lit ? '#ffffff' : '#fff0b4', [-10, 36], [0, 50], [10, 36], [0, 22]);
  } else if (kind === 'trellis') {
    c.lineWidth = 3;
    c.beginPath();
    for (const d of [-10, 0, 10]) {
      c.moveTo(x + d, y - 4);
      c.lineTo(x + d, top - 4);
      c.moveTo(x - 14, top + 6 + d);
      c.lineTo(x + 14, top + 6 + d);
    }
    c.stroke();
    c.fillStyle = RUNES.P.c;
    c.beginPath();
    for (const [a, b, g] of [
      [-9, 12, 0.6],
      [8, 20, 2.4],
      [-5, 30, 0.2],
      [9, 38, 2.9],
      [0, 46, -1],
    ])
      piece('P', x + a, y - b * up, g, 6);
    c.fill();
  }
  glow(x, top + 10, lit ? 34 : 20, col, lit ? 0.9 : 0.4);
  if (kind === 'turret') {
    const two = s.r.length > 1;
    [...s.r].forEach((k, i) =>
      glyph(
        x,
        y - h * (two ? 0.68 - i * 0.38 : 0.5),
        (two ? 5 : 6.5) * up,
        k,
        lit ? '#fff6df' : blend(RUNES[k].c, DARK, 0.62),
        2.8,
      ),
    );
  }
  c.globalAlpha = 1;
}
/* a fruit by the wall. It hangs green until it is ripe, then glows, orange if it mends and green if it only shields, and fades as it is lost */
function fruitDraw(f) {
  const { ripe, last } = TUNE.fruit,
    u = Math.min(1, f.t / ripe),
    done = f.t > ripe,
    r = 4 + 7 * u;
  c.globalAlpha = Math.min(1, last - f.t);
  c.strokeStyle = MATTER.P.tones[0];
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(f.x, f.y + 26);
  c.quadraticCurveTo(f.x - 8, f.y + 4, f.x, f.y - r);
  c.stroke();
  if (done) glow(f.x, f.y, 30 + sway(5) * 4, RUNES[f.brief ? 'P' : 'O'].c, 0.8);
  c.fillStyle = f.brief
    ? blend(RUNES.P.c, '#ffffff', done ? 0.45 : 0)
    : blend(RUNES.P.c, '#ff8f5a', done ? 1 : u * 0.4);
  disc(f.x, f.y, r);
  c.fill();
  c.fillStyle = MATTER.P.piece;
  c.beginPath();
  piece('P', f.x + 5, f.y - r - 3, -0.5, 6);
  c.fill();
  if (done) timeRing(f.x, f.y, r + 5, 1 - (f.t - ripe) / (last - ripe), INK);
  c.globalAlpha = 1;
}
/* what Plant grows, and Caltrops. Each patch is a quiet tint with a clear edge, and its own small growth on it */
const PATCH = {
  thicket: { ground: '#2f6b33', sign: 'P', n: 26, col: '#7cc766' },
  tinder: { ground: '#8a6a34', sign: 'P', n: 26, col: '#e0bd6c' },
  moss: { ground: '#3f8f74', sign: 'P', n: 16, col: '#9fe3c4' },
  nettles: { ground: '#5a7f2c', sign: 'Z', n: 22, col: '#d9ea6a' },
  nails: { ground: '#4a5468', sign: 'I', n: 9, col: '#dfe7f2' },
};
function patchDraw(z, u) {
  const { x, y, r } = z,
    { ground, sign, n, col } = PATCH[z.k],
    left = z.k === 'nails' ? Math.ceil((n * (z.o.once - z.in.size)) / z.o.once) : n,
    /* how many there are to draw on a patch this large */
    all = Math.round(left * clamp(z.full / 88, 1, 3));
  c.globalAlpha = u * 0.34;
  c.fillStyle = ground;
  laid(x, y, () => {
    disc(x, y, r);
    c.fill();
    c.globalAlpha = u * 0.55;
    c.strokeStyle = col;
    c.lineWidth = 2;
    c.stroke();
  });
  lightUp(x, y, r * 1.2, col, u * 0.5, u * 0.5, false);
  c.globalAlpha = u * 0.95;
  c.fillStyle = col;
  c.beginPath();
  for (let i = 0; i < all; i++) {
    /* each comes up as the edge passes it */
    const d = z.full * 0.95 * Math.sqrt((i + 0.5) / all),
      [X, Y] = onGround(x, y, i * 2.4 + z.ph, d);
    if (d > r || Y < horizon() || Y > G.y - 30) continue;
    const g = Math.min(1, (r - d) / 14 + 0.3);
    if (sign === 'P' && z.k !== 'moss') upright('P', X, Y, (13 + (i % 3) * 5) * g, 4, 0, sway(1.7, i) * 2);
    else piece(sign, X, Y, z.k === 'nails' ? -Math.PI / 2 + ((i % 3) - 1) * 0.5 : i, 5.5 * g);
  }
  c.fill();
  c.globalAlpha = 1;
}
/* one mouth of a Moongate, a dark round with light turning at its rim */
function mouthDraw(x, y, r, col, a) {
  c.globalAlpha = a * 0.8;
  c.fillStyle = DARK;
  laid(x, y, () => {
    disc(x, y, r);
    c.fill();
  });
  c.globalAlpha = a;
  spiral(x, y, r, col, 3, 3, 3);
  c.strokeStyle = col;
  c.lineWidth = 3;
  laid(x, y, () => {
    disc(x, y, r);
    c.stroke();
  });
  c.globalAlpha = 1;
}
function gateDraw(g) {
  const { mouth, far, last } = TUNE.gate;
  if (g.to) {
    const a = Math.min(1, (last - g.t) * 2);
    mouthDraw(g.x, g.y, mouth, RUNES.M.c, a);
    mouthDraw(g.to.x, g.to.y, mouth * 0.8 * spring(Math.min(1, g.t * 2.5)), RUNES.Z.c, a);
    /* a dot for each foe it can still take */
    c.fillStyle = INK;
    for (let i = 0; i < g.n; i++) {
      disc(g.x + (i - (g.n - 1) / 2) * 9, g.y + mouth + 6, 2.6);
      c.fill();
    }
    return;
  }
  /* waiting for the second tap: how far it can lead */
  mouthDraw(g.x, g.y, mouth, RUNES.M.c, 1);
  c.strokeStyle = RUNES.Z.c;
  c.globalAlpha = 0.5 + 0.25 * Math.sin(T * 8);
  c.lineWidth = 2.5;
  c.setLineDash([9, 9]);
  c.lineDashOffset = -T * 30;
  disc(g.x, g.y, far);
  c.stroke();
  c.setLineDash([]);
  c.globalAlpha = 1;
}
/* one of Wren's snares: a loop of cord round its runes, which a ring closes as it gathers harm. The one the next spell would take the place of is faint */
function snareDraw(s, next) {
  const u = clamp(s.t / TUNE.snare.full, 0, 1),
    r = mouthOf(),
    { x, y } = s,
    n = s.list.length,
    col = RUNES[s.list[0]].c;
  c.globalAlpha = next ? 0.5 + 0.15 * Math.sin(T * 5) : 1;
  if (u === 1) glow(x, y + FOOT, r * 1.7, col, 0.35 + (calm ? 0 : 0.1 * Math.sin(T * 4)));
  laid(x, y, () => {
    c.fillStyle = DARK + '99';
    disc(x, y, r);
    c.fill();
    c.strokeStyle = '#d9b98a';
    c.lineWidth = 2;
    c.setLineDash([5, 4]);
    c.stroke();
    c.setLineDash([]);
    timeRing(x, y, r, u, u === 1 ? '#fff6df' : col);
  });
  s.list.forEach((k, i) => glyph(x + (i - (n - 1) / 2) * 13, y + FOOT, n > 2 ? 4.5 : 6, k, RUNES[k].c, 2.4));
  c.globalAlpha = 1;
}
/* the rune a tap would throw, beside the keeper: a dot for each throw left, and a ring for the time */
function inHandDraw() {
  const h = G.inHand;
  if (!h) return;
  const x = W / 2 + 50,
    y = G.y - 30 + Math.sin(T * 3) * 2,
    col = RUNES[h.r[0]].c,
    two = h.r.length > 1;
  glow(x, y, 32, col, 0.6);
  [...h.r].forEach((k, i) => stone(x + (two ? i * 15 - 7.5 : 0), y, two ? 10 : 13, k, true));
  timeRing(x, y, two ? 21 : 18, 1 - h.t / h.l, col);
  c.fillStyle = INK;
  for (let i = 0; i < h.n; i++) {
    disc(x + (i - (h.n - 1) / 2) * 7, y + 25, 2.3);
    c.fill();
  }
}
function waveDraw(w) {
  if (w.k === 'corona') {
    lightUp(w.x, w.y, (w.r || 1) + 70, RUNES.E.c, 0.9);
    /* a ring of flames, hollow, so whatever it has passed is clear again */
    const r = w.r || 1;
    laid(w.x, w.y, () =>
      MATTER.E.tones.forEach((col, i) => {
        c.fillStyle = col;
        c.beginPath();
        spikes(w.x, w.y, r + [24, 15, 8][i], (r + 3) / (r + [24, 15, 8][i]), 26, w.t * 1.5 + i * 0.06, 0.9, i);
        c.arc(w.x, w.y, Math.max(0, r - [9, 6, 2][i]), 0, TAU, true);
        c.fill();
      }),
    );
    return;
  }
  waveLight(w);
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
      [0.62, '#ffb45e'],
      [0.32, '#fff0b4'],
    ]) {
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(x0, y + 16);
      for (let x = x0; x < x1 - 2; x += 18) {
        const m = x + 9,
          h = (26 + 24 * Math.abs(Math.sin(x * 0.7 + T * 7))) * k * (0.4 + 0.8 * thin(m)),
          tip = Math.sin(T * 6 + x) * 5;
        c.quadraticCurveTo(x + 1, y + 14 - h * 0.6, m + tip, y + 16 - h);
        c.quadraticCurveTo(x + 17, y + 14 - h * 0.6, Math.min(x1, x + 18), y + 11);
      }
      c.quadraticCurveTo((x0 + x1) / 2, y + 28, x0, y + 16);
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
  if (w.k === 'stag') {
    /* the Hollow antler's stag, and the dust it leaves */
    c.fillStyle = land.p.foe;
    for (let i = 1; i < 5; i++) {
      c.globalAlpha = o * 0.32 * (1 - i / 5);
      disc(X + (i % 2 ? 1 : -1) * 13, y + 26 + i * 24, 15 - i * 2);
      c.fill();
    }
    c.save();
    c.globalAlpha = o * 0.8;
    c.translate(X, y - 6 * Math.abs(Math.sin(T * 13)));
    c.scale(30, 30);
    fine = 32 * S;
    foeArt('stag', null, foeColors(land.p, soft() ? 'soft' : 'hit'));
    c.restore();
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
function ringDraw(e, o) {
  c.strokeStyle = e.c;
  c.lineWidth = 5 * o + 0.5;
  disc(e.x, e.y, lerp(e.r, e.to, 1 - o * o * o));
  c.stroke();
  c.globalAlpha = o * 0.2;
  c.lineWidth = 14 * o;
  c.stroke();
}
/* a small explosion over a foe felled by far more than it took: jagged flat steps that pop up, hold and fade */
function boomDraw(e, u) {
  const r = e.r * (calm ? 1 : spring(u * 5));
  c.globalAlpha = Math.min(1, (1 - u) * 3);
  for (const [col, z] of [
    ['#c9604a', 1],
    ['#e08a5c', 0.76],
    ['#efb98a', 0.5],
  ]) {
    c.fillStyle = col;
    c.beginPath();
    for (let i = 0; i < 18; i++) {
      const a = (i * TAU) / 18 - Math.PI / 2,
        d = r * z * (i % 2 ? 0.62 : i % 4 ? 0.86 : 1.08);
      c.lineTo(e.x + Math.cos(a) * d, e.y + Math.sin(a) * d);
    }
    c.fill();
  }
}
function fxDraw(e) {
  const u = e.t / e.l,
    o = 1 - u;
  if (e.k === 'poof') poofDraw(e, u);
  c.globalAlpha = o;
  c.lineCap = c.lineJoin = 'round';
  if (FXLIGHT[e.k]) FXLIGHT[e.k](e, u, o);
  if (e.k === 'burst') burstOver(e);
  if (e.k === 'wide') wideDraw(e);
  if (e.k === 'ring') ringDraw(e, o);
  if (e.k === 'floor') laid(e.x, e.y, () => ringDraw(e, o));
  if (e.k === 'disc') {
    const q = e.r * (1 - o ** 4);
    /* the flash, its round of light, and petals thrown to its true edge */
    glow(e.x, e.y, q * 1.35, e.c, soft() ? 0.3 : 0.8);
    c.globalAlpha = o * (soft() ? 0.18 : 0.4);
    c.fillStyle = e.c;
    disc(e.x, e.y, q);
    c.fill();
    c.globalAlpha = o * o * (soft() ? 0.15 : 0.6);
    c.fillStyle = '#fff6df';
    disc(e.x, e.y, q * 0.5);
    c.fill();
    c.globalAlpha = o;
    c.fillStyle = blend(e.c, '#ffffff', 0.35);
    c.beginPath();
    const n = clamp(Math.round(e.r / 7), 6, 14);
    for (let i = 0; i < n; i++) {
      const a = (i * TAU) / n + e.x,
        X = e.x + Math.cos(a) * q * 0.88,
        Y = e.y + Math.sin(a) * q * 0.88,
        z = (3 + (i % 3) * 1.5) * o;
      star4(X, Y, z * 1.7);
    }
    c.fill();
  }
  if (e.k === 'bit') {
    /* stars, crumbs and slivers, by turns */
    const k = Math.floor(e.rot * 10) % 3,
      r = e.r * (1 - u * u);
    c.fillStyle = e.c;
    c.beginPath();
    if (e.g) piece(e.g, e.x, e.y, Math.atan2(e.vy, e.vx), r * 1.2);
    else if (k === 0) star4(e.x, e.y, r * 1.7);
    else if (k === 1) c.arc(e.x, e.y, r * 0.75, 0, TAU);
    else c.ellipse(e.x, e.y, r * 1.15, r * 0.5, e.rot + u * 5, 0, TAU);
    c.fill();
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
  if (e.k === 'boom') boomDraw(e, u);
  if (e.k === 'spit') {
    /* a Nightjar's shot, on its way to the lantern, or to the Lodestone that takes it */
    const [X, Y] = e.to ? [e.to.x, e.to.y - 24] : [W / 2, G.y - 40],
      at = v => [lerp(e.x, X, v), lerp(e.y, Y, v)];
    c.globalAlpha = 1;
    c.strokeStyle = '#ff7d6b';
    c.lineWidth = 7;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(...at(Math.max(0, u - 0.16)));
    c.lineTo(...at(u));
    c.stroke();
    c.fillStyle = '#fff0d8';
    disc(...at(u), 5);
    c.fill();
  }
  if (e.k === 'fang') {
    /* what is left of a blow leaps to the next foe, and two rows of teeth close on it */
    const v = Math.min(1, u * 3),
      gap = e.r * (0.25 + 0.9 * (1 - v));
    c.globalAlpha = o * 0.7;
    c.strokeStyle = c.fillStyle = '#fff6df';
    c.lineWidth = 4 * o;
    c.beginPath();
    c.moveTo(lerp(e.x0, e.x, u), lerp(e.y0, e.y, u));
    c.lineTo(lerp(e.x0, e.x, v), lerp(e.y0, e.y, v));
    c.stroke();
    c.globalAlpha = o;
    c.beginPath();
    for (const s of [-1, 1])
      for (const i of [-1, 0, 1]) {
        c.moveTo(e.x + i * 10 - 5, e.y + s * (gap + 11));
        c.lineTo(e.x + i * 10 + 5, e.y + s * (gap + 11));
        c.lineTo(e.x + i * 10, e.y + s * gap);
      }
    c.fill();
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
    c.font = `600 ${Math.round(23 * spring(u * 5))}px ${FD}`;
    c.textAlign = 'center';
    c.fillStyle = land.p.deep;
    c.fillText(e.s, e.x + 1.5, e.y - u * 22 + 2);
    c.fillStyle = e.c;
    c.fillText(e.s, e.x, e.y - u * 22);
  }
  if (e.k === 'cone') {
    const L = Math.min(e.len, H * 0.86),
      f = outward(u * 1.1);
    c.save();
    c.translate(e.x, e.y);
    c.rotate(e.a);
    c.fillStyle = e.c;
    for (const [z, a] of [
      [1, 0.12],
      [0.78, 0.1],
    ]) {
      c.globalAlpha = o * a;
      c.beginPath();
      c.moveTo(14, 0);
      c.arc(0, 0, L * f * z, -e.half, e.half);
      c.fill();
    }
    /* streams that curl over at the tip, and short pale ones between them */
    const n = clamp(Math.round(e.half * 11), 4, 6);
    for (const [col, m, w] of [
      [e.c, 0, 4],
      ['#f2fff7', 1, 2.5],
    ]) {
      c.globalAlpha = Math.min(1, o * 1.5) * (m ? 0.75 : 0.95);
      c.strokeStyle = col;
      c.lineWidth = w * (0.4 + 0.6 * o);
      c.beginPath();
      for (let i = 0; i < n - m; i++) {
        const g = ((i + 0.5 + m * 0.5) / n - 0.5) * 1.8 * e.half,
          q = Math.max(40, L * f * (0.62 + 0.3 * speck(i + m * 11))),
          l = m ? 30 + L * 0.06 : 44 + L * 0.13;
        streamer(g, Math.max(24, q - l), q, m ? 0 : 10 + 6 * speck(i + 2), g > 0 ? 1 : -1);
      }
      c.stroke();
    }
    c.restore();
  }
  if (e.k === 'suck') {
    /* slivers of moon spiral in to the middle */
    c.globalAlpha = Math.min(1, o * 2);
    c.fillStyle = e.c;
    c.beginPath();
    for (let i = 0; i < 12; i++) {
      const v = clamp(u * 1.3 - (i % 3) * 0.12, 0, 1),
        a = (i * TAU) / 12 + v * v * 2.2,
        d = e.r * (1 - v * v);
      piece('M', ...onGround(e.x, e.y, a, d), a + 1.9, 8 * (1 - v * 0.7));
    }
    c.fill();
  }
  if (e.k === 'zap') {
    boltDraw(e, e.p, 5, o);
    for (let i = 2; i < e.p.length; i += 2) strikeDraw(e.p[i], e.p[i + 1], 24, u, '#ffe88f');
  }
  if (e.k === 'bolt') {
    boltDraw(e, [e.x + 26, -5, e.x, e.y], 5, o);
    laid(e.x, e.y, () => strikeDraw(e.x, e.y, 26, u, '#ffe88f'));
  }
  if (e.k === 'pillar') {
    /* it drops, stands, and closes to a line */
    const w = e.w * (0.15 + 0.85 * o),
      y = e.y * Math.min(1, u * 9 + 0.25),
      a = soft() ? 0.5 : 1;
    for (const [z, col, v] of [
      [1.5, e.c, 0.3],
      [1, e.c, 0.75],
      [0.45, '#ffffff', 0.95],
    ]) {
      c.globalAlpha = Math.min(1, o * 1.6) * v * a;
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(e.x - w * z * 0.65, -5);
      c.lineTo(e.x + w * z * 0.65, -5);
      c.lineTo(e.x + w * z, y);
      c.quadraticCurveTo(e.x, y + w * z * 0.7, e.x - w * z, y);
      c.fill();
    }
    if (y === e.y) laid(e.x, y, () => strikeDraw(e.x, y, e.w * 1.4, u, e.c));
    c.globalAlpha = Math.min(1, o * 2);
    c.fillStyle = '#ffffff';
    c.beginPath();
    for (let i = 0; i < 7; i++)
      star4(
        e.x + (speck(i + e.x) - 0.5) * e.w * 3,
        e.y - u * (60 + 110 * speck(i)) - i * 6,
        7 * o * (0.6 + speck(i + 2)),
      );
    c.fill();
  }
  if (e.k === 'beam') {
    const L = H * 1.4,
      far = L * Math.min(1, u * 7 + 0.3),
      b = (w, col, a) => {
        c.globalAlpha = a * o;
        c.strokeStyle = col;
        c.lineWidth = w;
        c.lineCap = 'butt';
        c.beginPath();
        c.moveTo(e.x, e.y);
        c.lineTo(e.x + e.ux * far, e.y + e.uy * far);
        c.stroke();
      };
    b(e.w * 2.9, e.c, 0.2);
    b(e.w * 2, e.c, 0.5);
    b(e.w * 1.2 * o + 1, e.c2, 0.85);
    b(e.w * 0.5 * o + 1, '#fff', soft() ? 0.4 : 0.95);
    /* glints race along it, and it flares where it leaves the lantern */
    c.globalAlpha = Math.min(1, o * 1.6);
    c.fillStyle = '#ffffff';
    c.beginPath();
    for (let i = 0; i < 9; i++) {
      const d = ((i / 9 + u * 0.55) % 1) * H,
        v = (speck(i + 1) - 0.5) * e.w * 2.2;
      if (d < far)
        star4(e.x + e.ux * d - e.uy * v, e.y + e.uy * d + e.ux * v, (4 + e.w * 0.18) * (0.6 + 0.8 * speck(i)));
    }
    c.fill();
    strikeDraw(e.x, e.y, 16 + e.w * 0.9, u, e.c);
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
  if (k) showHow(k, g.t, W / 2, H * 0.57, Math.min(62, H * 0.08));
}
/* a line through these points with its corners softened */
function softLine(l) {
  const path = new Path2D(),
    n = l.length - 1;
  path.moveTo(...l[0]);
  for (let i = 1; i < n; i++)
    path.quadraticCurveTo(l[i][0], l[i][1], (l[i][0] + l[i + 1][0]) / 2, (l[i][1] + l[i + 1][1]) / 2);
  path.lineTo(...l[n]);
  return path;
}
/* a light runs along the rune, over and over, to show how it is drawn */
function showHow(k, t, x, y, r) {
  const u = (t * 0.7) % 1.5,
    p = GLYPH[k].map(q => [x + q[0] * r, y + q[1] * r]),
    n = Math.min(39, Math.floor(u * 46));
  c.lineCap = c.lineJoin = 'round';
  c.strokeStyle = RUNES[k.at(-1)].c;
  c.globalAlpha = 0.25;
  c.lineWidth = 11;
  c.stroke(softLine(p));
  c.strokeStyle = RUNES[k[0]].c;
  c.globalAlpha = 0.95;
  c.lineWidth = 6;
  c.stroke(softLine(p.slice(0, n + 1)));
  if (u < 1.05) {
    c.fillStyle = '#fff6df';
    disc(...p[n], 12);
    c.fill();
  }
  c.globalAlpha = 1;
}
function penDraw() {
  if (!pen || pen.p.length < 2) return;
  const k = pen.guess,
    known = k && [...k].every(r => G.runes.includes(r)),
    col = known ? RUNES[k[0]].c : INK,
    /* a joined stroke glows wider, in the color of its second rune */
    two = known && k.length > 1,
    halo = two ? RUNES[k[1]].c : col;
  c.lineCap = c.lineJoin = 'round';
  const l = pen.p,
    [tx, ty] = l[l.length - 1],
    path = softLine(l);
  for (const [w, q, a] of [
    [two ? 32 : 24, halo, two ? 0.2 : 0.1],
    [two ? 22 : 15, halo, two ? 0.3 : 0.22],
    [7, col, 1],
    [2.5, '#fffaf0', 0.9],
  ]) {
    c.globalAlpha = a;
    c.strokeStyle = q;
    c.lineWidth = w;
    c.stroke(path);
  }
  c.globalAlpha = 1;
  glow(tx, ty, 34, col, 0.8);
  c.fillStyle = '#fffaf0';
  c.beginPath();
  star4(tx, ty, 11 + Math.sin(T * 20) * 2);
  c.fill();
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
    darken(dt);
    sky(dt);
    darkDraw();
    air();
    titleDraw(dt);
    return;
  }
  fieldDraw(dt);
}
function fieldDraw(dt) {
  darken(dt);
  sky(dt);
  hand = chainKey();
  acts =
    hand && inPlay('tags')
      ? actsAs(
          hand,
          G.chain.map(r => r.k),
        )
      : { meets: '', leaves: '' };
  rampart(dt);
  townFront();
  darkDraw();
  townLights();
  air();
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
  for (const e of G.fx) if (e.k === 'mark') laid(e.x, e.y, () => markDraw(e));
  for (const z of G.zones) if (z.k !== 'cloud') zoneDraw(z);
  for (const w of G.walls) if (w.k === 'canyon') canyonDraw(w);
  for (const g of G.gates) gateDraw(g);
  G.snares.forEach((s, i) => snareDraw(s, !i && G.snares.length === TUNE.snare.most));
  for (const e of G.fx) if (e.k === 'burst') burstUnder(e);
  for (const d of G.falls) {
    const u = d.t / d.d;
    c.fillStyle = '#000';
    c.globalAlpha = 0.12 + 0.25 * u;
    c.beginPath();
    c.ellipse(d.x, d.y + 6, d.r * (0.3 + 0.6 * u), d.r * (0.3 + 0.6 * u) * 0.5, 0, 0, TAU);
    c.fill();
    c.globalAlpha = 1;
  }
  for (const f of G.foes) foeCast(f, dt);
  for (const s of [...G.works, ...(G.golem ? [G.golem] : [])])
    castDraw(lightOn(s, s.x, s.y, 20, dt), s.x, s.y + (s === G.golem ? 25 : 3), s === G.golem ? 26 : 15, 1);
  const items = [
    /* flyers go over everything on the ground */
    ...G.foes.map(f => [f.y + (f.air ? 2000 : 0), () => foeDraw(f, dt)]),
    ...G.walls.filter(w => w.k !== 'canyon').map(w => [w.y, () => wallDraw(w)]),
    ...(G.golem ? [[G.golem.y, () => golemDraw(G.golem)]] : []),
    ...G.works.map(s => [s.y, () => workDraw(s)]),
    ...G.fruit.map(f => [f.y, () => fruitDraw(f)]),
  ].sort((a, b) => a[0] - b[0]);
  for (const i of items) i[1]();
  for (const w of G.waves) waveDraw(w);
  for (const z of G.zones) if (z.k === 'cloud') zoneDraw(z);
  for (const d of G.falls) {
    const u = d.t / d.d,
      y = d.y - (1 - u) * (1 - u) * H * 0.7 - (1 - u) * 60,
      r = Math.max(9, d.r * 0.42);
    fallDraw(d.x + (1 - u) * 40, y, r, u, d.o.fire);
    lightUp(d.x, d.y, d.r * (0.8 + u), d.o.fire ? RUNES.E.c : RUNES.S.c, d.o.fire ? u : 0.4);
  }
  for (const d of G.darts)
    if (d.t >= 0) {
      const v = hyp(d.vx, d.vy) || 1,
        x = d.vx / v,
        y = d.vy / v;
      glow(d.x, d.y, 17, d.c, 0.6);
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
  for (const e of G.fx) if (!['page', 'mark', 'text'].includes(e.k)) fxDraw(e);
  /* words go over the rest */
  for (const e of G.fx) if (e.k === 'text') fxDraw(e);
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
  keeperDraw(
    W / 2,
    G.y,
    1.12,
    G.keeper,
    phase === 'over' ? 0 : Math.max(0.02, G.flame / G.max),
    G.cast,
    1,
    G.mood ? (G.mood.bad ? -1 : 1) : 0,
  );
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
        [x0, y0] = s.from || [W / 2 + Math.sin(a) * 92, G.y - 18 - Math.cos(a) * 92],
        x = lerp(x0, s.x, u),
        y = lerp(y0, s.y, u);
      const bx = lerp(x0, s.x, u * 0.5),
        by = lerp(y0, s.y, u * 0.5),
        v = hyp(x - bx, y - by) || 1,
        nx = (-(y - by) / v) * 8,
        ny = ((x - bx) / v) * 8;
      /* a comet: broad at the rune, nothing at the tail */
      glow(x, y, 30, RUNES[k].c, 0.8);
      c.fillStyle = RUNES[k].c;
      c.globalAlpha = 0.5;
      c.beginPath();
      c.moveTo(bx, by);
      c.lineTo(x + nx, y + ny);
      c.lineTo(x - nx, y - ny);
      c.fill();
      stone(x, y, 10, k, true);
    });
  }
  if (phase === 'play' || phase === 'pause') {
    chainDraw(dt);
    inHandDraw();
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
    const t = pg.sub || 'new in your grimoire',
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
/* how far the mage on the title leans, as a finger swipes and just after */
const lean = { x: 0, y: 0, held: false };
function titleDraw(dt) {
  if (!lean.held) {
    const k = Math.exp(-dt * 11);
    lean.x *= k;
    lean.y *= k;
  }
  /* measured from the layout, not from where a passing animation has them */
  const y = Math.min(H * 0.69, ($('#best').offsetTop / (cv.clientHeight || 760)) * H - 52),
    s = 1.75;
  /* the tower they keep watch from */
  const p = land.p,
    sh = blend(p.near, p.foe, 0.13),
    li = blend(p.near, p.foe, 0.42),
    ty = y + 21,
    bot = (($('#title .go').offsetTop + $('#bKeep').offsetHeight) / (cv.clientHeight || 760)) * H - 8;
  const deep = Math.max(1, Math.round(bot - ty));
  c.drawImage(
    kept(`title tower${p.near} ${deep}`, 184 * S, deep * S, () => {
      c.scale(S, S);
      courses(p, 0, 184, 0, deep, 3);
      c.fillStyle = p.near;
      c.globalAlpha = 0.34;
      c.fillRect(112, 0, 72, deep);
      c.fillRect(152, 0, 32, deep);
      c.globalAlpha = 1;
      ivy(p, 14, 26, 44);
      ivy(p, 168, 24, 30);
    }),
    W / 2 - 92,
    ty,
    184,
    deep,
  );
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
  keeperDraw(W / 2 + lean.x, y + lean.y, s, save.keeper, 1, 0.15 + 0.15 * Math.sin(T * 1.3));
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
    glow(x, Y, 38, RUNES[k].c, 0.4);
    stone(x, Y, l.length > 5 ? 15 : 19, k, true);
  });
}
