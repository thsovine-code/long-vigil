/* ---------- outfits: the pieces of OUTFIT that are more than a color ----------
   All are drawn in the keeper's own space: the face is at 0,-36, the hem at 14, and the lantern at 17,-64, which no piece may cover.
   k: the keeper's colors as worn. fold fills a run of curves */
const HAT_UP = 22; /* how much taller the picture of a hat is than that of a hood */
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
      c.fillStyle = '#453b80';
      c.fillRect(-26, -44, 26, 64);
      c.fillStyle = '#2f2860';
      c.fillRect(0, -44, 26, 64);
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
};
/* a brim seen a little from above, dark beneath */
const brim = (col, y, rx) => {
  blot(blend(col, DARK, 0.35), 0, y + 1.4, rx, 4.6);
  blot(col, 0, y, rx, 4.2);
};
const HATS = {
  straw(k, fold) {
    brim('#eac878', -48.5, 18);
    fold('#eac878', -10.5, -49, -11, -66, 1, -66, 12, -66, 10.5, -49, 0, -45.5, -10.5, -49);
    fold('#cda356', 3, -65.8, 12, -65, 10.5, -49, 8, -47.5, 5, -47, 7, -58, 3, -65.8);
    fold(k.trim, -10.7, -53, 0, -49, 10.7, -53, 10.8, -51, 10.5, -49, 0, -45.5, -10.5, -49, -10.8, -51, -10.7, -53);
  },
  point(k, fold) {
    const col = blend(k.b, DARK, 0.42);
    brim(col, -48.5, 18.5);
    fold(col, -11, -49, -9, -66, -5, -73, -10, -81, -18, -80, -9, -89, 1, -78, 8, -66, 11, -49, 0, -45.5, -11, -49);
    fold(blend(col, DARK, 0.25), 1, -78, 8, -66, 11, -49, 8, -47.5, 5, -47, 5, -64, 1, -78);
    fold(k.trim, -11, -53.5, 0, -49.5, 10.6, -53.5, 11, -51, 11, -49, 0, -45.5, -11, -49, -11.2, -51, -11, -53.5);
  },
  flower() {
    c.strokeStyle = '#5f8f4c';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(-14.5, -47);
    c.quadraticCurveTo(0, -55, 12.5, -47);
    c.stroke();
    for (const [x, y, col] of [
      [-13.5, -47, '#ff9d8a'],
      [-7.5, -50.5, '#fff6e6'],
      [-0.8, -52, '#f58fb5'],
      [6, -50.5, '#ffd25e'],
      [11.8, -47, '#b79af0'],
    ]) {
      for (let i = 0; i < 5; i++)
        blot(col, x + Math.cos((i * TAU) / 5 - 1.57) * 2.4, y + Math.sin((i * TAU) / 5 - 1.57) * 2.4, 1.9);
      blot(col === '#ffd25e' ? '#b9672f' : '#ffd25e', x, y, 1.5);
    }
  },
  puff(k, fold) {
    fold('#b8463f', -20, -48, -21, -70, -2, -70, 12, -70, 13, -48, 0, -43, -20, -48);
    fold('#d9614f', -20, -48, -21, -70, -2, -70, 6, -69, 8, -60, 4, -48, -8, -46, -15, -46, -20, -48);
    for (const [x, y, r] of [
      [-10, -55, 3.4],
      [-1, -63, 3],
      [2.5, -52.5, 2.3],
      [7.5, -58, 2.2],
    ])
      blot('#fff0dc', x, y, r, r * 0.85);
  },
  ears(k, fold) {
    for (const d of [-1, 1]) {
      const x = d < 0 ? -9 : 8.5;
      fold(d < 0 ? k.a : k.b, x - 6, -50, x - 4, -58, x + d * 3, -67, x + 5, -60, x + 6, -51, x, -54, x - 6, -50);
      fold('#ff9d8a', x - 2.6, -54, x - 1.5, -59, x + d * 2, -62.5, x + 2.6, -58, x + 3, -54.5, x, -56, x - 2.6, -54);
    }
  },
  root() {
    for (const [col, w, dx] of [
      ['#5f4130', 3.6, 0],
      ['#8f6749', 1.3, -0.8],
    ]) {
      c.strokeStyle = col;
      c.lineWidth = w;
      c.beginPath();
      for (const l of [
        [-8, -54, -12, -64, -20, -72],
        [-13, -64, -19, -63, -23, -65],
        [-14.5, -67, -12, -73, -13, -78],
        [6, -55, 8, -63, 7, -76],
        [7.6, -65, 3, -69, 1, -74],
      ]) {
        c.moveTo(l[0] + dx, l[1]);
        c.quadraticCurveTo(l[2] + dx, l[3], l[4] + dx, l[5]);
      }
      c.stroke();
    }
    for (const [x, y, t] of [
      [-23, -66, -0.6],
      [-14, -79, 0.4],
      [1, -75, -0.5],
      [7, -77, 0.5],
    ])
      blot('#86c46a', x, y, 3.2, 1.9, t);
  },
  candle(k, fold) {
    fold('#d69a3a', -13.5, -53, 0, -48, 11.5, -53, 12, -50, 11.5, -47.5, 0, -43, -13.5, -47.5, -14, -50, -13.5, -53);
    for (const [x, y, h] of [
      [-10, -50.5, 9],
      [-1, -48.5, 13],
      [8, -50.5, 9],
    ]) {
      c.fillStyle = '#fff6e6';
      c.beginPath();
      c.roundRect(x - 2.2, y - h, 4.4, h, 1.4);
      c.fill();
      blot('#ff9670', x, y - h - 3.4, 2, 3.6);
      blot('#fff0b4', x, y - h - 2.6, 1.1, 2.1);
    }
  },
};
/* a face of two bright eyes, for the small friends */
const peep = (x, y, gap, r = 0.9, col = DARK) => {
  const shut = Math.sin(T * 1.7 + 2) > 0.985 ? 0.2 : 1;
  for (const d of [-1, 1]) blot(col, x + d * gap, y, r, r * shut);
};
/* friends. bob: how far the keeper's shoulders have moved, which those on the ground do not follow */
const PALS = {
  owl(bob, fold) {
    blot('#7a553d', -15, -29.5, 6, 8);
    blot('#a87b55', -16, -29, 4, 6);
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
  },
  bees() {
    for (const i of [0, 1]) {
      const u = (calm ? 1 : T * (1.1 + i * 0.35)) + i * 2.6,
        x = -27 + Math.cos(u) * 6 + i * 3,
        y = -34 + Math.sin(u * 2) * 4 - i * 14;
      blot('#ffffffb0', x - 1, y - 3, 1.6, 2.6 + sway(30, i) * 0.6, -0.4);
      blot('#ffffffb0', x + 1.6, y - 3, 1.6, 2.6 - sway(30, i) * 0.6, 0.4);
      blot('#ffd25e', x, y, 3.8, 2.7);
      c.fillStyle = DARK;
      c.fillRect(x - 1.5, y - 2.4, 1.2, 4.8);
      c.fillRect(x + 0.8, y - 2.2, 1.2, 4.4);
    }
  },
  lamb(bob) {
    const y = 8 - bob;
    c.fillStyle = '#4b3a3a';
    for (const x of [-30, -21]) c.fillRect(x, y + 3, 2.2, 6);
    for (const [col, dy] of [
      [WOOL_LOW, 1.4],
      [WOOL, 0],
    ])
      for (const [dx, h, r] of [
        [-4.5, 1, 4],
        [0, 2, 4.4],
        [4.5, 1, 4],
        [-2.5, -2.5, 4],
        [2.5, -2.5, 4],
      ])
        blot(col, -24.5 + dx, y + h + dy, r);
    const n = y - 4 + sway(1.1) * 0.6;
    blot('#4b3a3a', -36, n - 0.5, 2.4, 1.3, 0.4);
    blot('#4b3a3a', -27.5, n - 0.5, 2.4, 1.3, -0.4);
    blot('#5f4a48', -31.8, n + 1, 3.6, 4.4);
    blot(WOOL, -31.8, n - 3, 3.2, 2.2);
    peep(-31.8, n + 0.8, 1.5, 0.9, '#fff6df');
  },
  cat(bob, fold) {
    const y = 14 - bob,
      w = sway(1.5) * 3;
    c.strokeStyle = '#c9743f';
    c.lineWidth = 2.6;
    c.beginPath();
    c.moveTo(-22, y - 1);
    c.quadraticCurveTo(-15 + w * 0.4, y, -15 + w, y - 9);
    c.stroke();
    fold('#e8955a', -27, y - 13, -34, y - 4, -32, y + 1.5, -26, y + 3, -20.5, y + 1.5, -20, y - 6, -27, y - 13);
    blot('#ffe3c4', -27.5, y - 3.5, 2.6, 4);
    for (const d of [-1, 1])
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
      );
    blot('#e8955a', -27.5, y - 14, 6, 5);
    blot('#ffe3c4', -27.5, y - 11.8, 2.8, 1.9);
    peep(-27.5, y - 14.5, 2.6);
    blot('#d9614f', -27.5, y - 12.6, 0.8, 0.6);
  },
  garg(bob, fold) {
    const y = 14 - bob,
      f = sway(2) * 1.5;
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
  },
};
