/* ---------- outfits: the pieces of OUTFIT that are more than a color ----------
   All are drawn in the keeper's own space: the face is at 0,-36, the hem at 14, and the lantern at 17,-64, which no piece may cover.
   k: the keeper's colors as worn. fold fills a run of curves.
   What holds still is drawn into a kept picture. What moves is drawn each frame, so it stays small and plain */
const HAT_UP = 22; /* how much higher the picture of a head reaches than that of a robe */
/* a keeper's colors, with what they wear in place of their own */
const dressed = (id, look) => {
  const k = KEEPERS[id] || KEEPERS.hazel,
    of = s => OUTFIT[s].l[look[s]]?.c,
    [a, b] = of('dye') || [k.a, k.b];
  return { a, b, trim: of('trim') || k.trim, lamp: of('lamp') };
};
const WOOL = '#fbf0dc',
  WOOL_LOW = '#dccbb2',
  blot = (col, x, y, rx, ry = rx, turn = 0) => {
    c.fillStyle = col;
    c.beginPath();
    c.ellipse(x, y, rx, ry, turn, 0, TAU);
    c.fill();
  },
  /* keeps what fn draws to the cloth of the robe */
  onCloak = fn => {
    c.save();
    c.beginPath();
    c.moveTo(0, -42);
    c.quadraticCurveTo(-15, -28, -23, 14);
    c.quadraticCurveTo(-10, 18, 0, 15);
    c.quadraticCurveTo(11, 18, 24, 14);
    c.quadraticCurveTo(16, -28, 0, -42);
    c.clip();
    fn();
    c.restore();
  };
/* robes with cloth of their own, in place of the keeper's: light side, dark side */
const CLOTH = { stars: ['#453b80', '#2f2860'], leaves: ['#6fae5a', '#47803f'] };
/* the runes on the Rune stole, and where each is. The sleeve hides where a sixth would be */
const STOLE = [
  ['E', -6.5, -9.5],
  ['F', -7.6, -1.7],
  ['S', -8.7, 6.1],
  ['Z', 7.6, -1.7],
  ['M', 8.7, 6.1],
];
/* robes, drawn over the plain one */
const CUTS = {
  wool() {
    for (const [col, dy] of [
      [WOOL_LOW, 1.6],
      [WOOL, 0],
    ]) {
      for (let i = -4; i <= 4; i++) blot(col, i * 3.9, -17 - i * i * 0.42 + dy, 4.3);
      for (let i = -5; i <= 5; i++) blot(col, i * 4.3 + 0.4, 14.4 - Math.abs(i) * 0.35 + dy, 3);
    }
  },
  cape(k, fold) {
    const col = blend(k.trim, k.b, 0.35);
    fold(k.trim, 0, -34, -16, -26, -20.5, -5, -9, 1.5, 0, -2, 10, 1.5, 21, -5, 16, -26, 0, -34);
    fold(col, 0, -34, -15, -26, -19, -7, -9, -1.5, 0, -5, 0, -20, 0, -34);
    fold(blend(col, DARK, 0.2), 0, -34, 15, -26, 19.5, -7, 10, -1.5, 0, -5, 0, -20, 0, -34);
  },
  tiers(k, fold) {
    onCloak(() => {
      for (const [y, t] of [
        [7, 0.55],
        [-3, 0.25],
        [-13, 0],
      ]) {
        for (const [col, dy] of [
          [blend(k.b, DARK, 0.25), 2],
          [blend(k.a, k.trim, t), 0],
        ])
          fold(
            col,
            ...[
              -26,
              y - 12,
              -26,
              y - 6,
              -26,
              y + dy,
              -19.5,
              y + 6 + dy,
              -13,
              y + 1 + dy,
              -6.5,
              y + 7 + dy,
              0,
              y + 2 + dy,
            ],
            ...[
              6.5,
              y + 7 + dy,
              13,
              y + 1 + dy,
              19.5,
              y + 6 + dy,
              26,
              y + dy,
              26,
              y - 6,
              26,
              y - 12,
              0,
              y - 12,
              -26,
              y - 12,
            ],
          );
      }
    });
  },
  patch(k) {
    onCloak(() => {
      c.lineWidth = 1.1;
      for (const [x, y, w, turn, col] of [
        [-14, 3, 11, 0.12, k.trim],
        [-6, -9, 10, -0.2, '#e58a78'],
        [3, 5, 11, 0.08, '#7fb0c9'],
        [13, -6, 10, -0.1, '#e7c46a'],
        [16, 9, 10, 0.2, '#93b872'],
      ]) {
        c.save();
        c.translate(x, y);
        c.rotate(turn);
        c.fillStyle = blend(col, k.b, x > 0 ? 0.35 : 0.12);
        c.beginPath();
        c.roundRect(-w / 2, -w / 2, w, w, 1.5);
        c.fill();
        c.setLineDash([2, 1.6]);
        c.strokeStyle = '#fff6df';
        c.beginPath();
        c.roundRect(-w / 2 + 1.4, -w / 2 + 1.4, w - 2.8, w - 2.8, 1);
        c.stroke();
        c.restore();
      }
    });
  },
  plate(k) {
    onCloak(() => {
      c.fillStyle = '#5d4334';
      c.fillRect(-26, -6, 52, 4.6);
    });
    blot('#ffd25e', 0, -3.7, 3.4);
    blot('#a9762f', 0, -3.7, 1.5);
    for (const d of [-1, 1])
      for (const [i, col] of [
        [1, '#66718a'],
        [0, d < 0 ? '#c3ccda' : '#97a3b8'],
      ]) {
        blot(col, d * (15 + i * 1.6), -18.5 + i * 5, 8.6, 6.2, d * 0.5);
        if (!i) blot(k.trim, d * 16.5, -18, 1.7);
      }
  },
  stars() {
    onCloak(() => {
      c.fillStyle = '#fff0b4';
      c.beginPath();
      for (const [x, y, r] of [
        [-12, -8, 3.6],
        [-16, 6, 2.6],
        [-6, 3, 2.2],
        [-5, -14, 2],
        [4, 10, 3],
        [16, 7, 2.4],
        [13, -9, 2.2],
        [8, -1, 1.7],
      ])
        star4(x, y, r);
      c.fill();
    });
  },
  leaves() {
    /* rows of leaves from the hem up, each over the tips of the one above */
    onCloak(() => {
      for (let r = 0; r < 6; r++)
        for (let i = -4; i <= 4; i++) {
          const x = (i + (r % 2) / 2) * 7,
            y = -25 + r * 7.5,
            [a, b] =
              (i * 3 + r * 5) % 11 === 1
                ? ['#e8a04a', '#b9672f']
                : r % 2
                  ? ['#7dbb62', '#4d8844']
                  : ['#93cc74', '#5a9850'];
          c.fillStyle = x < 0 ? a : b;
          c.beginPath();
          c.moveTo(x, y - 5);
          c.quadraticCurveTo(x - 6, y + 1, x, y + 9);
          c.quadraticCurveTo(x + 6, y + 1, x, y - 5);
          c.fill();
          c.strokeStyle = blend(x < 0 ? a : b, DARK, 0.22);
          c.lineWidth = 0.9;
          c.beginPath();
          c.moveTo(x, y - 3);
          c.lineTo(x, y + 6);
          c.stroke();
        }
    });
  },
  coat(k, fold) {
    onCloak(() => {
      c.strokeStyle = blend(k.b, DARK, 0.4);
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(1, -20);
      c.lineTo(1, 18);
      c.moveTo(-15, 1);
      c.lineTo(-8, 2.5);
      c.moveTo(9.5, 2.5);
      c.lineTo(17, 1);
      c.stroke();
      c.fillStyle = blend(k.b, DARK, 0.4);
      c.fillRect(-26, -7, 52, 3.6);
    });
    /* lapels, then two rows of buttons and a buckle */
    fold(k.trim, 0, -24, -9, -24, -13, -19, -8, -14, -1, -10, 0, -16, 0, -24);
    fold(blend(k.trim, DARK, 0.18), 1, -24, 7, -24, 11, -20, 8, -14, 3, -10, 1, -16, 1, -24);
    for (const x of [-4, 6]) for (const y of [0, 5.5, 11]) blot('#ffd25e', x, y, 1.6);
    c.fillStyle = '#ffd25e';
    c.beginPath();
    c.roundRect(-2.5, -8, 7, 5.6, 1.2);
    c.fill();
    c.fillStyle = '#a9762f';
    c.fillRect(-0.8, -6.3, 3.6, 2.2);
  },
  runes(k) {
    for (const d of [-1, 1]) {
      const col = d < 0 ? '#54406e' : '#402f58';
      c.strokeStyle = k.trim;
      c.lineWidth = 9.6;
      c.lineCap = 'butt';
      for (const [w, q] of [
        [9.6, k.trim],
        [7.2, col],
      ]) {
        c.strokeStyle = q;
        c.lineWidth = w;
        c.beginPath();
        c.moveTo(d * 5.5, -25);
        c.quadraticCurveTo(d * 7, -10, d * 9, w > 8 ? 12.5 : 11);
        c.stroke();
      }
    }
    for (const [r, x, y] of STOLE) glyph(x, y, 2.3, r, RUNES[r].c, 1.3);
  },
};
/* robes that hang free of the one beneath, and how far they swing */
const LOOSE = { cape: 0.06 };
/* what moves on a robe, over its picture */
const CUT_MOVES = {
  stars() {
    c.fillStyle = '#fffbe6';
    c.beginPath();
    for (const [i, [x, y, r]] of [
      [-12, -8, 3.6],
      [-16, 6, 2.6],
      [4, 10, 3],
      [16, 7, 2.4],
      [-6, 3, 2.2],
    ].entries())
      star4(x, y, r * (1 + 0.45 * Math.max(0, sway(1.9, i * 1.7))));
    c.fill();
  },
  leaves() {
    /* now and then one lets go */
    const u = moment(6, 2.4, 1);
    if (u) driftingLeaf('#e8a04a', -13 - u * 16 + Math.sin(u * 9) * 3, -4 + u * 17, u);
  },
  runes() {
    /* the runes light up one after another */
    for (const [i, [r, x, y]] of STOLE.entries()) {
      const a = Math.max(0, sway(1.6, -i * 1.05)) ** 3;
      if (a < 0.05) continue;
      glow(x, y, 7, RUNES[r].c, 0.7 * a);
      c.globalAlpha = a;
      glyph(x, y, 2.3, r, '#fff6df', 1.3);
      c.globalAlpha = 1;
    }
  },
};
const driftingLeaf = (col, x, y, u) => {
  c.globalAlpha = Math.min(1, 5 * u, 4 * (1 - u));
  blot(col, x, y, 3, 1.7, Math.sin(u * 11) * 0.9);
  c.globalAlpha = 1;
};
/* a strip of cloth on the wind: from x, y it runs len to the left, w wide, and ph puts it out of step with others */
function ribbonTail(col, x, y, len, w, wave, ph, lift = 0) {
  const n = 9,
    t = calm ? 0 : T * 3.2,
    at = i => {
      const u = i / n;
      return [x - u * len, y + u * 3 - lift * u + Math.sin(t - u * 4.8 + ph) * wave * u, w * (0.5 - 0.1 * u)];
    };
  c.fillStyle = col;
  c.beginPath();
  for (let i = 0; i <= n; i++) {
    const [X, Y, h] = at(i);
    c.lineTo(X, Y - h);
  }
  /* a notch cut in the end */
  const [X, Y] = at(n);
  c.lineTo(X + w * 0.45, Y);
  for (let i = n; i >= 0; i--) {
    const [X, Y, h] = at(i);
    c.lineTo(X, Y + h);
  }
  c.fill();
}
/* the two ends of the scarf stream out flat as a spell leaves */
function scarfTail(k, b, cast) {
  ribbonTail(blend(k.trim, DARK, 0.3), -5, -22 + b, 20 + cast * 8, 4.6, 3.6, 1.3, cast * 5);
  ribbonTail(blend(k.trim, DARK, 0.14), -5, -23.5 + b, 27 + cast * 6, 5.2, 4.4, 0, cast * 9);
}
/* the head, with whatever is on it. A hat may have:
   hood: 'round' for one with no peak, so that ears and crowns sit on the head, or 'down' when the hat takes its place
   c: colors of its own for the hood. back and front: what is drawn behind the head, and over it, and holds still
   top: a hat that leans, and soft: how far. behind and over: what moves, behind the head and before it */
function headArt(k, { hood = 'peak', c: own, back, front }, run, fold) {
  const [a, b] = own || [k.a, k.b],
    down = hood === 'down',
    lit = blend(a, '#ffffff', 0.55),
    shade = blend(b, DARK, 0.17),
    scarf = () => {
      for (const [y, col, w] of [
        [-25, blend(k.trim, DARK, 0.18), 6.4],
        [-26.5, k.trim, 4.6],
      ]) {
        run(-11, y, 0, y + 10, 11, y);
        c.strokeStyle = col;
        c.lineWidth = w;
        c.stroke();
      }
    };
  if (down) {
    /* the hood lies folded behind the neck */
    fold(b, 0, -36, 17, -37, 17.5, -27, 15, -19, 0, -20, 0, -28, 0, -36);
    fold(a, 0, -36, -18, -37, -18.5, -27, -15, -19, 0, -20, 0, -28, 0, -36);
    fold(lit, -9, -34.5, -17.5, -35, -18.5, -27, -15.5, -21, -12, -21, -16, -28, -9, -34.5);
    back?.(k, fold);
    blot('#4a3350', 0, -36.5, 11.6, 12.2);
    blot(DARK, 0.6, -36, 10.4, 11.3);
  } else {
    scarf();
    back?.(k, fold);
    if (hood === 'round') {
      fold(a, 0, -57, -12.5, -57, -14.5, -43, -15.5, -34, -13, -29, -6, -23, 0, -25, 0, -42, 0, -57);
      fold(b, 0, -57, 11.5, -57, 13.5, -43, 14.5, -34, 13, -29, 6, -23, 0, -25, 0, -42, 0, -57);
      fold(lit, -3, -56.7, -12.5, -56, -14.5, -43, -15.5, -34, -13, -29, -11, -26, -9.5, -26, -14, -47, -3, -56.7);
      fold(shade, 4, -56.3, 11.5, -55, 13.5, -43, 14.5, -34, 13, -29, 11, -26, 9, -25, 12.5, -46, 4, -56.3);
    } else {
      fold(a, 2, -62, -18, -52, -13, -29, -6, -23, 0, -25, 0, -42, 2, -62);
      fold(b, 2, -62, 14, -50, 13, -29, 6, -23, 0, -25, 0, -42, 2, -62);
      fold(lit, 2, -62, -18, -52, -13, -29, -11, -26, -9.5, -26, -13, -48, 2, -62);
      fold(shade, 2, -62, 14, -50, 13, -29, 11, -26, 9, -25, 11, -46, 2, -62);
    }
    blot(blend(k.trim, a, 0.25), 0, -36, 9.8, 10.8);
    blot(DARK, 0, -36, 8.4, 9.4);
  }
  c.globalAlpha = 0.4;
  for (const d of [-1, 1]) blot('#ff9d8a', d * 5.2, -32.6, 1.7, 1);
  c.globalAlpha = 1;
  if (down) scarf();
  front?.(k, fold);
}
/* a brim seen a little from above, dark beneath, low enough to shade the brow */
const brim = (col, rx) => {
  blot(blend(col, DARK, 0.45), 0, -45.6, rx, 5);
  blot(col, 0, -47.2, rx, 4.7);
};
/* a band round a head or a crown: from one side to the other, w tall, bowing toward us */
const band = (fold, col, y, w, l = -14.3, r = 13.3) => {
  const m = (l + r) / 2;
  fold(col, l, y - w, m, y - w + 6, r, y - w, r + 0.3, y - w / 2, r, y, m, y + 6, l, y, l - 0.3, y - w / 2, l, y - w);
};
const candleArt = (x, y, h) => {
  c.fillStyle = '#fff6e6';
  c.beginPath();
  c.roundRect(x - 2.2, y - h, 4.4, h, 1.4);
  c.fill();
  c.fillStyle = '#e6d3b8';
  c.fillRect(x + 0.7, y - h + 1, 1.5, h - 1);
};
/* a small flame on a wick at x, y */
const candleFlame = (x, y) => {
  const q = 1 + 0.16 * sway(9, x) + 0.08 * sway(17, x * 2);
  blot('#ff9670', x + sway(5, x) * 0.4, y - 3.4 * q + 0.2, 1.9, 3.4 * q);
  blot('#fff0b4', x, y - 2.5, 1, 2 * q);
};
const flowerArt = (x, y, r, col) => {
  for (let i = 0; i < 5; i++) {
    const g = (i * TAU) / 5 - 1.57;
    blot(col, x + Math.cos(g) * r, y + Math.sin(g) * r, r * 0.8);
  }
  blot(col === '#ffd25e' ? '#b9672f' : '#ffd25e', x, y, r * 0.62);
};
const HATS = {
  straw: {
    hood: 'down',
    soft: 0.02,
    top(k, fold) {
      brim('#eac878', 20.5);
      c.strokeStyle = '#cda356';
      c.lineWidth = 0.9;
      c.beginPath();
      c.ellipse(0, -47.2, 16, 3.3, 0, 0, TAU);
      c.stroke();
      fold('#eac878', -12, -48, -13, -64, -1, -64, 11, -64, 11.5, -48, 0, -43.5, -12, -48);
      fold('#cda356', 2, -63.9, 11, -63.5, 11.5, -48, 9, -46.5, 6, -46, 8, -57, 2, -63.9);
      band(fold, k.trim, -48, 4, -12.2, 11.6);
    },
    over(k) {
      ribbonTail(blend(k.trim, DARK, 0.18), -10, -46.5, 13, 3, 2.6, 2);
    },
  },
  point: {
    hood: 'down',
    soft: 0.075,
    top(k, fold) {
      const col = blend(k.b, DARK, 0.42);
      brim(col, 21);
      fold(
        col,
        -12.5,
        -48,
        -11,
        -64,
        -7,
        -71,
        -11,
        -80,
        -20,
        -77,
        -11,
        -90,
        0,
        -78,
        9,
        -65,
        12,
        -48,
        0,
        -43.5,
        -12.5,
        -48,
      );
      fold(blend(col, DARK, 0.25), 0, -78, 9, -65, 12, -48, 9, -46.5, 6, -46, 6, -63, 0, -78);
      /* where the cloth creases */
      fold(blend(col, DARK, 0.25), -9.5, -66, -3, -66, 1, -70, -3, -68, -9, -68.5, -9.5, -67, -9.5, -66);
      band(fold, k.trim, -48, 4.4, -12.6, 12);
      c.strokeStyle = '#ffd25e';
      c.lineWidth = 1.3;
      c.strokeRect(-3, -48.7, 5, 4.4);
    },
  },
  flower: {
    hood: 'round',
    front() {
      c.strokeStyle = '#5f8f4c';
      c.lineWidth = 2.6;
      c.beginPath();
      c.moveTo(-14.2, -50);
      c.quadraticCurveTo(-0.5, -44, 13, -50);
      c.stroke();
      for (const [x, y, t] of [
        [-11, -51.5, -0.6],
        [-4.5, -50, 0.5],
        [3.5, -50, -0.5],
        [10, -51.5, 0.6],
      ])
        blot('#86c46a', x, y, 2.6, 1.5, t);
      for (const [x, y, r, col] of [
        [-13.5, -49.7, 2.1, '#ff9d8a'],
        [12.4, -49.7, 2, '#b79af0'],
        [-7.7, -48, 2.4, '#fff6e6'],
        [6.8, -48, 2.4, '#ffd25e'],
        [-0.5, -47.5, 2.8, '#f58fb5'],
      ])
        flowerArt(x, y, r, col);
    },
    over() {
      const u = moment(7, 2.6, 2);
      if (u) driftingLeaf('#f58fb5', -11 - u * 14 + Math.sin(u * 8) * 3, -46 + u * 40, u);
    },
  },
  puff: {
    hood: 'down',
    soft: 0.025,
    top(k, fold) {
      blot('#e9cfae', -1, -45.5, 17.5, 4.8);
      c.strokeStyle = '#c9a582';
      c.lineWidth = 0.9;
      c.beginPath();
      for (let i = -4; i <= 4; i++) {
        c.moveTo(i * 2.2 - 1, -45);
        c.lineTo(i * 3.9 - 1, -41.2 - i * i * 0.1);
      }
      c.stroke();
      fold('#b8463f', -20, -46.5, -21.5, -67, -4, -67.5, 8, -67.5, 11.5, -57, 17, -53, 17, -46.5, -1, -43, -20, -46.5);
      fold('#d9614f', -20, -46.5, -21.5, -67, -4, -67.5, 4, -67, 6, -57, 8, -50, 4, -45, -8, -44, -20, -46.5);
      for (const [x, y, r] of [
        [-12, -54, 3.5],
        [-3, -62, 3],
        [-1.5, -50.5, 2.5],
        [8.5, -55, 2.2],
        [12, -49.5, 1.6],
      ])
        blot('#fff0dc', x, y, r, r * 0.85);
    },
  },
  ears: {
    hood: 'round',
    /* the roots of the ears are tucked behind the hood. Each twitches in its own time */
    behind(k, fold) {
      for (const [col, d, u] of [
        [k.a, -1, moment(4.3, 0.5, 1)],
        [k.b, 1, moment(6.1, 0.5, 3)],
      ])
        turned(d * 7.5, -48, -flick(u) * 0.24 * d + sway(0.9, d) * 0.03, () => {
          fold(col, d * 13.8, -46, d * 13.5, -58, d * 11, -66.5, d * 5, -63, d * 1, -55, d * 7, -46, d * 13.8, -46);
          fold(
            '#ff9d8a',
            d * 11.6,
            -50,
            d * 11.6,
            -57,
            d * 10.2,
            -62.5,
            d * 6.5,
            -60,
            d * 4.2,
            -55,
            d * 8,
            -48,
            d * 11.6,
            -50,
          );
        });
    },
  },
  root: {
    hood: 'round',
    back() {
      for (const [col, w, dx] of [
        ['#5f4130', 3.8, 0],
        ['#8f6749', 1.3, -0.9],
      ]) {
        c.strokeStyle = col;
        c.lineWidth = w;
        c.beginPath();
        for (const l of [
          [-9, -48, -12, -62, -20, -71],
          [-12.5, -61, -19, -60, -23, -63],
          [-15, -65, -12.5, -71, -13.5, -77],
          [6.5, -48, 9, -61, 6.5, -75],
          [8, -62, 3, -66, 0.5, -72],
        ]) {
          c.moveTo(l[0] + dx, l[1]);
          c.quadraticCurveTo(l[2] + dx, l[3], l[4] + dx, l[5]);
        }
        c.stroke();
      }
    },
    front(k, fold) {
      band(fold, '#5f4130', -48.5, 3.2);
      c.strokeStyle = '#8f6749';
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(-14, -50.5);
      c.bezierCurveTo(-8, -45, 4, -49.5, 13, -50.5);
      c.stroke();
      blot('#86c46a', -8, -48.2, 3, 1.7, 0.5);
      blot('#86c46a', 7.5, -48.4, 3, 1.7, -0.5);
    },
    /* the leaves shiver */
    behind() {
      for (const [x, y, t] of [
        [-23, -64, -0.6],
        [-20.5, -72, -0.3],
        [-13.5, -78, 0.4],
        [0.5, -73, -0.5],
        [6.5, -76, 0.5],
      ])
        blot('#86c46a', x, y, 3.2, 1.9, t + sway(3.1, x) * 0.3);
    },
  },
  candle: {
    hood: 'round',
    back() {
      candleArt(-6.2, -53, 8);
      candleArt(4.6, -53, 8);
    },
    front(k, fold) {
      for (const [x, y, h] of [
        [-12, -49.5, 8],
        [9.3, -49.5, 7],
        [-0.5, -47.5, 11],
      ])
        candleArt(x, y, h);
      band(fold, '#e0a63f', -47.8, 3.6);
      for (const x of [-9, -0.5, 8]) blot('#fff0b4', x, -46.7 - Math.abs(x + 0.5) * 0.16, 1.1);
    },
    behind() {
      candleFlame(-6.2, -61);
      candleFlame(4.6, -61);
    },
    over() {
      candleFlame(-12, -57.5);
      candleFlame(9.3, -56.5);
      candleFlame(-0.5, -58.5);
    },
  },
  knit: {
    hood: 'down',
    soft: 0.05,
    top(k, fold) {
      const low = blend(k.trim, DARK, 0.2);
      blot('#fff6e6', -2, -63, 4.6);
      blot('#e6d3b8', -0.5, -61.8, 3);
      fold(k.trim, -12.5, -46, -14, -61, -1, -61, 0, -52, -1, -43, -7, -43, -12.5, -46);
      fold(low, -1, -61, 12, -61, 11.5, -46, 6, -43, -1, -43, -2, -52, -1, -61);
      c.strokeStyle = '#fff6e6';
      c.lineWidth = 1.5;
      c.setLineDash([2.2, 2]);
      c.beginPath();
      c.moveTo(-12, -53);
      c.quadraticCurveTo(-0.5, -48.5, 11, -53);
      c.stroke();
      c.setLineDash([]);
      band(fold, blend(k.trim, '#ffffff', 0.35), -44.5, 5, -13, 12.4);
      c.strokeStyle = low;
      c.lineWidth = 0.9;
      c.beginPath();
      for (let i = -4; i <= 4; i++) {
        const y = -46.4 - i * i * 0.17;
        c.moveTo(i * 2.9 - 0.3, y);
        c.lineTo(i * 2.9 - 0.3, y + 4.3);
      }
      c.stroke();
    },
  },
  hare: {
    hood: 'round',
    /* long ears sway, twitch, and fold back as a spell leaves */
    behind(k, fold, cast) {
      for (const [col, x, tip, u] of [
        [k.a, -9, -15, moment(5.2, 0.6, 1)],
        [k.b, 4.5, 5, moment(3.9, 0.6, 2)],
      ])
        turned(x, -48, sway(1.2, x) * 0.05 + flick(u) * 0.16 - cast * 0.3, () => {
          fold(col, x - 4.5, -50, tip - 5, -68, tip, -82, tip + 7, -70, x + 4.5, -50, x, -46, x - 4.5, -50);
          fold('#ff9d8a', x - 2, -52, tip - 1.5, -68, tip + 0.3, -76.5, tip + 3.6, -68, x + 2, -52, x, -50, x - 2, -52);
        });
    },
  },
  frog: {
    hood: 'round',
    c: ['#93cc74', '#5f9f55'],
    back() {
      blot('#93cc74', -8, -56, 5.2);
      blot('#5f9f55', 7, -56, 5.2);
    },
    /* the eyes look about, and blink one after the other */
    over() {
      for (const [x, col, u] of [
        [-8, '#7dbb62', moment(4.1, 0.28, 1)],
        [7, '#548f4b', moment(4.1, 0.28, 0.85)],
      ]) {
        blot('#fff6df', x, -57, 3.5);
        const see = x + clamp(sway(0.7) * 2.4, -1, 1);
        blot(DARK, see, -56.7, 1.9);
        blot('#fff6df', see - 0.8, -57.7, 0.7);
        if (u) blot(col, x, -57, 3.8, 3.8 * Math.sin(u * Math.PI));
      }
    },
  },
  helm: {
    hood: 'down',
    /* the plume */
    behind(k, fold, cast) {
      turned(1, -55, sway(2.1) * 0.06 + cast * 0.12, () => {
        fold(k.trim, 1, -55, -2, -72, -17, -70, -27, -67, -25, -55, -21, -62, -12, -58, -5, -56, 1, -55);
        fold(
          blend(k.trim, DARK, 0.2),
          1,
          -55,
          -4,
          -65,
          -16,
          -65,
          -23,
          -64,
          -25,
          -55,
          -21,
          -62,
          -12,
          -58,
          -5,
          -56,
          1,
          -55,
        );
      });
    },
    front(k, fold) {
      fold('#c3ccda', 0, -59, -14, -59, -14, -42, -14.5, -31, -10, -25, -5, -24, 0, -24, 0, -42, 0, -59);
      fold('#8f9bb1', 0, -59, 13, -59, 13.5, -42, 14, -31, 10, -25, 5, -24, 0, -24, 0, -42, 0, -59);
      fold('#e6ebf2', -5, -57.6, -13.5, -56, -13.5, -42, -13, -48, -5, -57.6);
      c.fillStyle = DARK;
      c.beginPath();
      c.roundRect(-8.8, -41.5, 17.6, 10.5, 4);
      c.roundRect(-1.6, -34, 3.2, 9, 1.2);
      c.fill();
      band(fold, '#66718a', -44, 2.6, -13.8, 13.3);
      for (const x of [-10.5, 10]) blot('#ffd25e', x, -29, 1.2);
      fold('#66718a', -1.5, -60, 0, -61.5, 1.5, -60, 1.8, -50, 1.5, -42, 0, -40.5, -1.5, -42, -1.8, -50, -1.5, -60);
    },
  },
};
/* a face of two bright eyes, for the small friends */
const peep = (x, y, gap, r = 0.9, col = DARK) => {
  const shut = Math.sin(T * 1.7 + 2) > 0.985 ? 0.2 : 1;
  for (const d of [-1, 1]) blot(col, x + d * gap, y, r, r * shut);
};
/* what a friend can wear. Hats sit on 0, 0 and rise from there, and the rest hangs from there. About ten across, for the largest of them */
const PET_WEAR = {
  wizard(fold) {
    blot('#5b4a86', 0, 0, 6.4, 1.7);
    fold('#7561ab', -4.2, -0.4, -1.6, -5, 1.6, -11.5, 3, -5, 4.2, -0.4, 0, 1, -4.2, -0.4);
    fold('#ffd25e', -3.8, -1.6, 0, -0.4, 3.8, -1.6, 3.9, -2.4, 3.3, -3.2, 0, -2, -3.3, -3.2, -3.9, -2.4, -3.8, -1.6);
  },
  daisies() {
    for (let i = -2; i <= 2; i++) {
      const x = i * 2.5,
        y = -0.6 + i * i * 0.3;
      for (let p = 0; p < 5; p++) blot('#fff6df', x + Math.cos(p * 1.257) * 1.15, y + Math.sin(p * 1.257) * 1.15, 0.85);
      blot('#ffb45e', x, y, 0.75);
    }
  },
  bobble(fold) {
    fold('#d9614f', -5, 0, -5.2, -6.6, 0, -6.6, 5.2, -6.6, 5, 0, 0, 1, -5, 0);
    fold('#fff0d6', -5.4, 0.8, 0, 2, 5.4, 0.8, 5.8, -0.6, 5.2, -1.4, 0, -0.4, -5.2, -1.4, -5.8, -0.6, -5.4, 0.8);
    blot('#fff0d6', 0, -7, 2);
  },
  party(fold) {
    fold('#59b8a8', -3.6, 0.4, -1.8, -4, 0, -10, 1.8, -4, 3.6, 0.4, 0, 1.6, -3.6, 0.4);
    fold('#ffe08a', -2.7, -2.4, 0, -1.2, 2.7, -2.4, 2.5, -3.2, 2.1, -4, 0, -2.8, -2.1, -4, -2.5, -3.2, -2.7, -2.4);
    blot('#ff8f7a', 0, -10, 1.7);
  },
  bow(fold) {
    for (const d of [-1, 1])
      fold('#e0566b', 0, 0, d * 3, -3.6, d * 5.4, -2.4, d * 6, 0, d * 5.4, 2.4, d * 3, 3.4, 0, 0);
    blot('#a83a52', 0, 0, 1.5);
  },
  shawl(fold) {
    fold('#4f8fc9', 1.6, 0.6, 3, 4, 2.6, 7.5, 4.6, 7.6, 6, 6.8, 5.4, 3, 4, 0, 2.6, 0, 1.6, 0.6);
    fold('#6fb0e6', -5.4, -1.4, 0, 1.4, 5.4, -1.4, 6, 0.4, 5, 1.6, 0, 4, -5, 1.6, -6, 0.4, -5.4, -1.4);
  },
  bell(fold) {
    fold('#a8567a', -5, -1.6, 0, 1.4, 5, -1.6, 5.2, -0.6, 4.6, 0, 0, 2.6, -4.6, 0, -5.2, -0.6, -5, -1.6);
    blot('#ffd25e', 0, 2.8, 2.1);
    blot('#8a5a2c', 0, 3.6, 0.7);
  },
};
/* friends. ground: stands on the wall, not on the keeper's shoulder. mid: the middle of one that does not. hop: how high, gap: how often in seconds, len: how long.
   once: one long rise in place of two short hops. They also hop when a spell leaves and when a reaction helps.
   draw: h is how far off the ground they are, from 0 to 1. put: dresses them there, with what they have on for a slot, at a size. On the wall their feet are at 14 */
const PALS = {
  owl: {
    mid: [-15, -35],
    hop: 3.5,
    gap: 7,
    len: 1.3,
    once: 1,
    draw(fold, h, put) {
      /* wings open to flap, and lie folded otherwise */
      const f = h ? 0.5 + 0.5 * Math.sin(T * 24) : 0;
      if (h)
        for (const d of [-1, 1])
          turned(-15 + d * 4, -31, d * (0.5 - f * 1.3), () =>
            fold(
              '#8f6749',
              -15 + d * 3,
              -34,
              -15 + d * 10,
              -35,
              -15 + d * 13,
              -30,
              -15 + d * 10,
              -27,
              -15 + d * 4,
              -26,
              -15 + d * 2,
              -30,
              -15 + d * 3,
              -34,
            ),
          );
      blot('#7a553d', -15, -29.5, 6, 8);
      blot('#a87b55', -16, -29, 4, 6);
      put('petNeck', -15, -28, 0.8);
      /* the head tips to one side, as if to hear better */
      turned(-15, -31, Math.sin(moment(5.3, 1.4, 2) * Math.PI) * 0.4, () => {
        blot('#7a553d', -15, -34, 5.8, 4.6);
        for (const d of [-1, 1]) {
          fold(
            '#7a553d',
            -15 + d * 1.5,
            -36,
            -15 + d * 5,
            -37,
            -15 + d * 5.5,
            -41,
            -15 + d * 6,
            -36,
            -15 + d * 5,
            -33,
            -15 + d * 3,
            -34,
            -15 + d * 1.5,
            -36,
          );
          blot('#fff0b4', -15 + d * 2.5, -33, 2.5);
        }
        peep(-15, -33, 2.5, 1.2);
        fold('#ffb45e', -16, -31.5, -15, -31.9, -14, -31.5, -14.5, -30, -15, -29, -15.5, -30, -16, -31.5);
        put('petHat', -15, -37.6, 0.9);
      });
    },
  },
  bees: {
    mid: [-27, -42],
    draw(fold, h, put) {
      for (const i of [0, 1]) {
        const u = (calm ? 1 : T * (1.1 + i * 0.35)) + i * 2.6,
          x = -27 + Math.cos(u) * 6 + i * 3,
          y = -34 + Math.sin(u * 2) * 4 - i * 14,
          f = sway(38, i) * 0.5;
        blot('#ffffffb0', x - 1, y - 3, 1.6, 2.8, -0.5 - f);
        blot('#ffffffb0', x + 1.6, y - 3, 1.6, 2.8, 0.5 + f);
        blot('#ffd25e', x, y, 3.8, 2.7);
        c.fillStyle = DARK;
        c.fillRect(x - 1.5, y - 2.4, 1.2, 4.8);
        c.fillRect(x + 0.8, y - 2.2, 1.2, 4.4);
        put('petHat', x - 2.2, y - 2, 0.5);
        put('petNeck', x - 1.6, y + 1.8, 0.45);
      }
    },
  },
  lamb: {
    ground: 1,
    hop: 5,
    gap: 5,
    len: 0.95,
    draw(fold, h, put) {
      const y = 8;
      c.fillStyle = '#4b3a3a';
      /* legs tuck out as it leaps */
      for (const d of [-1, 1])
        turned(-24.4 + d * 4.5, y + 3, d * -0.5 * h, () => c.fillRect(-25.5 + d * 4.5, y + 3, 2.2, 6));
      blot(WOOL_LOW, -16.8 + sway(11) * moment(3.1, 0.7, 1), y - 0.5, 2, 1.6);
      for (const [col, dy] of [
        [WOOL_LOW, 1.4],
        [WOOL, 0],
      ])
        for (const [dx, k, r] of [
          [-4.5, 1, 4],
          [0, 2, 4.4],
          [4.5, 1, 4],
          [-2.5, -2.5, 4],
          [2.5, -2.5, 4],
        ])
          blot(col, -24.5 + dx, y + k + dy, r);
      const n = y - 4 + sway(1.1) * 0.6,
        ear = 0.4 + h * 0.7 + flick(moment(3.7, 0.5, 2)) * 0.5;
      blot('#4b3a3a', -36, n - 0.5, 2.4, 1.3, -ear + 0.8);
      blot('#4b3a3a', -27.5, n - 0.5, 2.4, 1.3, ear - 0.8);
      put('petNeck', -30.6, n + 5.4, 0.75);
      blot('#5f4a48', -31.8, n + 1, 3.6, 4.4);
      blot(WOOL, -31.8, n - 3, 3.2, 2.2);
      peep(-31.8, n + 0.8, 1.5, 0.9, '#fff6df');
      put('petHat', -31.8, n - 4, 0.75);
    },
  },
  cat: {
    ground: 1,
    hop: 4,
    gap: 8,
    len: 0.9,
    draw(fold, h, put) {
      const y = 14,
        w = sway(1.5) * 3.5,
        tip = sway(3.1, 1) * 1.6;
      c.strokeStyle = '#c9743f';
      c.lineWidth = 2.6;
      c.beginPath();
      c.moveTo(-22, y - 1);
      c.bezierCurveTo(-15, y + 1, -17 + w * 0.6, y - 5, -14 + w + tip, y - 10);
      c.stroke();
      fold('#e8955a', -27, y - 13, -34, y - 4, -32, y + 1.5, -26, y + 3, -20.5, y + 1.5, -20, y - 6, -27, y - 13);
      blot('#ffe3c4', -27.5, y - 3.5, 2.6, 4);
      put('petNeck', -27.5, y - 8, 0.85);
      turned(-27.5, y - 11, Math.sin(moment(6.3, 1.6, 2.5) * Math.PI) * -0.22, () => {
        for (const [d, u] of [
          [-1, moment(3.3, 0.45, 1)],
          [1, moment(4.7, 0.45, 2)],
        ])
          turned(-27.5 + d * 4, y - 16, flick(u) * 0.4, () =>
            fold(
              '#c9743f',
              -27.5 + d * 1.5,
              y - 17,
              -27.5 + d * 5,
              y - 20,
              -27.5 + d * 5.3,
              y - 22.5,
              -27.5 + d * 6.5,
              y - 17,
              -27.5 + d * 5,
              y - 14,
              -27.5 + d * 3,
              y - 16,
              -27.5 + d * 1.5,
              y - 17,
            ),
          );
        blot('#e8955a', -27.5, y - 14, 6, 5);
        blot('#ffe3c4', -27.5, y - 11.8, 2.8, 1.9);
        peep(-27.5, y - 14.5, 2.6);
        blot('#d9614f', -27.5, y - 12.6, 0.8, 0.6);
        put('petHat', -27.5, y - 17.8, 0.85);
      });
    },
  },
  garg: {
    ground: 1,
    hop: 8,
    gap: 6,
    len: 1.8,
    once: 1,
    draw(fold, h, put) {
      const y = 14,
        f = h ? Math.sin(T * 21) * 6 + 1 : sway(2) * 1.5;
      for (const d of [-1, 1]) {
        const x = -27 + d * 3;
        fold(
          '#62607a',
          x,
          y - 9,
          x + d * 6,
          y - 18 - f,
          x + d * 9,
          y - 15 - f,
          x + d * 8,
          y - 9,
          x + d * 6,
          y - 5,
          x + d * 3,
          y - 6,
          x,
          y - 5,
          x,
          y - 7,
          x,
          y - 9,
        );
      }
      blot('#8d8aa3', -27, y - 4, 5.6, 6);
      blot('#a9a6bd', -28, y - 3.5, 3.2, 4);
      for (const d of [-1, 1])
        fold(
          '#62607a',
          -27 + d * 1.5,
          y - 16,
          -27 + d * 4,
          y - 18,
          -27 + d * 5.5,
          y - 21.5,
          -27 + d * 6,
          y - 17,
          -27 + d * 4.5,
          y - 13,
          -27 + d * 3,
          y - 14,
          -27 + d * 1.5,
          y - 16,
        );
      blot('#8d8aa3', -27, y - 12.5, 5.6, 4.8);
      peep(-27, y - 13, 2.4, 1.2, '#ffd25e');
      c.fillStyle = '#fff6df';
      c.fillRect(-29.2, y - 10.2, 1.2, 1.8);
      c.fillRect(-26, y - 10.2, 1.2, 1.8);
      put('petHat', -27, y - 16.2, 0.85);
      put('petNeck', -27, y - 6.8, 0.8);
    },
  },
  hog: {
    ground: 1,
    hop: 2.5,
    gap: 7,
    len: 0.8,
    draw(fold, h, put) {
      const y = 14,
        sniff = sway(13) * 0.6 * (moment(3.4, 1, 1) ? 1 : 0),
        n = sway(1.3) * 0.5 + sniff,
        bristle = 1 + 0.16 * h + 0.03 * sway(2.2);
      for (const [col, r] of [
        ['#5f4130', 8.6],
        ['#8f6749', 6.6],
      ]) {
        /* spines fan out from the back, and bristle as it hops */
        c.fillStyle = col;
        c.beginPath();
        for (let i = 0; i <= 16; i++) {
          const g = Math.PI * (1 + i / 16),
            q = i % 2 ? r * bristle : r * 0.78;
          c.lineTo(-25 + Math.cos(g) * q * 1.05, y - 1 + Math.sin(g) * q);
        }
        c.fill();
      }
      fold('#ffe3c4', -29, y - 7, -34, y - 6, -37 + n, y - 1.5, -35, y + 0.8, -26, y + 0.5, -26, y - 5, -29, y - 7);
      blot('#e6bf98', -28, y - 6.2, 1.7);
      blot(DARK, -37 + n, y - 1.7 - sniff * 0.6, 1.2);
      peep(-32.5, y - 3.6, 0);
      put('petHat', -30.6, y - 6.6, 0.7, -0.35);
      put('petNeck', -30.4, y - 0.4, 0.6);
      for (const x of [-31, -21]) blot('#e6bf98', x, y + 0.8, 1.8, 1);
    },
  },
  duck: {
    ground: 1,
    hop: 4.5,
    gap: 5,
    len: 1,
    draw(fold, h, put) {
      const y = 14,
        n = sway(1.8) * 0.7,
        quack = Math.max(0, Math.sin(moment(4.1, 0.7, 2) * TAU * 2)) * 1.6,
        f = h ? Math.sin(T * 26) * 0.6 + 0.5 : 0;
      for (const x of [-28, -24]) blot('#ff9d4a', x, y + 0.8 + h, 2.2, 1);
      /* it waddles from foot to foot */
      turned(-26, y, sway(3.4) * 0.06, () => {
        fold(
          '#ffd25e',
          -32,
          y - 6,
          -32,
          y + 1,
          -25,
          y + 0.5,
          -18,
          y,
          -17.5,
          y - 9 + sway(9) * 0.8 * (moment(3.7, 0.6, 1) ? 1 : 0),
          -21,
          y - 6,
          -26,
          y - 8,
          -30,
          y - 9,
          -32,
          y - 6,
        );
        turned(-27, y - 5, -f, () =>
          fold('#e6a93f', -27, y - 5.5, -22, y - 7, -19.5, y - 5, -22, y - 1, -26, y - 2, -28, y - 3.5, -27, y - 5.5),
        );
        if (quack)
          fold(
            '#e07f35',
            -33,
            y - 9.5 + n,
            -36,
            y - 9 + n + quack,
            -37,
            y - 8.5 + n + quack,
            -35,
            y - 7.5 + n + quack,
            -32.5,
            y - 8.5 + n,
          );
        put('petNeck', -28.6, y - 6.4 + n, 0.75);
        blot('#ffd25e', -29.5, y - 11 + n, 5);
        fold(
          '#ff9d4a',
          -33.5,
          y - 11.5 + n,
          -38.5,
          y - 11 + n,
          -38,
          y - 9.5 + n,
          -36,
          y - 8.5 + n,
          -33.5,
          y - 9 + n,
          -33,
          y - 10 + n,
          -33.5,
          y - 11.5 + n,
        );
        peep(-31.5, y - 12.3 + n, 0);
        put('petHat', -29.3, y - 15.2 + n, 0.8);
      });
    },
  },
  snail: {
    ground: 1,
    draw(fold, h, put) {
      const y = 15,
        /* it stretches out and draws in as it creeps, and now and then pulls in its eyes */
        n = sway(0.9) * 1.2,
        up = 13 - Math.sin(moment(5.7, 1.3, 2) * Math.PI) * 4.5;
      c.strokeStyle = '#e6bf98';
      c.lineWidth = 1.2;
      c.beginPath();
      for (const x of [-35.5, -32.5]) {
        c.moveTo(-33.5 - n * 0.5, y - 7);
        c.lineTo(x - 0.6 - n + sway(1.7, x) * 0.6, y - up);
      }
      c.stroke();
      for (const x of [-35.5, -32.5]) blot(DARK, x - 0.6 - n + sway(1.7, x) * 0.6, y - up - 0.3, 1.1);
      fold(
        '#ffe3c4',
        -36.5 - n,
        y - 7,
        -34 - n,
        y - 10,
        -31.5,
        y - 6,
        -30,
        y - 3,
        -18,
        y - 2,
        -15 + n * 0.6,
        y,
        -17,
        y + 0.5,
        -37 - n,
        y + 1.5,
        -36.5 - n,
        y - 7,
      );
      turned(-24, y - 1, sway(0.9) * 0.06, () => {
        blot('#a8567a', -24, y - 7.5, 7);
        blot('#d987a8', -24.8, y - 8, 5.6);
        c.strokeStyle = '#a8567a';
        c.lineWidth = 1.5;
        c.beginPath();
        for (let i = 0; i <= 22; i++) {
          const g = i * 0.48,
            r = 0.3 + i * 0.21;
          c.lineTo(-24.6 + Math.cos(g) * r, y - 7.8 + Math.sin(g) * r);
        }
        c.stroke();
        put('petHat', -24.5, y - 14, 0.85);
      });
      put('petNeck', -32 - n * 0.7, y - 3, 0.6);
    },
  },
};
/* bob: how far the keeper's shoulders have moved, which a friend on the wall does not follow. cheer: a hop for a spell or a good reaction, from 0 to 1.
   worn: what it wears, by slot */
function palDraw(p, bob, fold, cheer, worn) {
  const u = p.hop ? moment(p.gap, p.len, 1.5) : 0,
    h = p.hop ? Math.max(cheer, p.once ? Math.sin(u * Math.PI) : Math.abs(Math.sin(u * TAU)) * (1 - 0.4 * u)) : 0;
  c.save();
  if (p.ground) {
    c.translate(0, -bob);
    blot('#00000038', -26, 15.5, 9.5 - 3 * h, 2.4 - 0.8 * h);
  }
  if (h > 0.01) {
    /* a little taller in the air, and a little flatter as it lands */
    const y = p.ground ? 15 : -22,
      q = 0.94 + 0.12 * h;
    c.translate(-26, y - h * p.hop);
    c.scale(2 - q, q);
    c.translate(26, -y);
  }
  p.draw(fold, h > 0.01 ? h : 0, (slot, x, y, k, a = 0) => {
    if (!worn[slot]) return;
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.scale(k, k);
    PET_WEAR[worn[slot]](fold);
    c.restore();
  });
  c.restore();
}
