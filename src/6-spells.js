/* ---------- what each rune's magic is made of: fire in tongues, frost in crystals, stone in slabs and cracks, and so on ----------
   A burst is drawn in two parts. Its body goes under the foes, so they stay clear to read, and only its flying pieces go over them */
const MATTER = {
  /* tones: the body's flat steps from the outside in. piece: what flies off it */
  E: { tones: ['#ff7a4d', '#ffb45e', '#fff0b4'], piece: '#ffb45e' },
  F: { tones: ['#7cc3e8', '#bfeaff', '#ffffff'], piece: '#e4f7ff' },
  S: { tones: ['#8f7358', '#b89a74', '#e0c69c'], piece: '#e0c69c' },
  G: { tones: ['#6fc79a', '#a5e8c2', '#e9fff2'], piece: '#d3f7e2' },
  Z: { tones: ['#e0a63a', '#ffd659', '#fffbe0'], piece: '#ffe88f' },
  M: { tones: ['#7d5fc0', '#4a3483', '#2a1a4d'], piece: '#dcc8ff' },
  O: { tones: ['#ffd98a', '#fff0b4', '#ffffff'], piece: '#fff6df' },
};
/* a steady stand-in for chance, so drawing never touches the dice the night is rolled with */
const speck = n => {
  const v = Math.sin(n * 127.1) * 43758.5453;
  return v - Math.floor(v);
};
const outward = u => 1 - (1 - clamp(u, 0, 1)) ** 4;
/* a ring of n points round x, y. bend curls them over like flames, and none leaves them straight like crystals */
function spikes(x, y, r, inner, n, rot, bend = 0, seed = 0) {
  const at = (a, d) => [x + Math.cos(a) * d, y + Math.sin(a) * d],
    half = Math.PI / n;
  c.moveTo(...at(rot - half, r * inner));
  for (let i = 0; i < n; i++) {
    const a = rot + i * half * 2,
      tip = at(a + bend * half, r * (0.86 + 0.14 * speck(i + seed)));
    if (bend) {
      c.quadraticCurveTo(...at(a - half * 0.5, r * lerp(inner, 1, 0.55)), ...tip);
      c.quadraticCurveTo(...at(a + half * 0.35, r * lerp(inner, 1, 0.3)), ...at(a + half, r * inner));
    } else {
      c.lineTo(...tip);
      c.lineTo(...at(a + half, r * inner));
    }
  }
  c.closePath();
}
/* one piece of a rune's matter, added to the path being drawn. a: the way it flies, z: its size */
function piece(k, x, y, a, z) {
  const C = Math.cos(a) * z,
    N = Math.sin(a) * z,
    at = (u, v) => [x + C * u - N * v, y + N * u + C * v];
  if (k === 'O') return star4(x, y, z * 1.25);
  if (k === 'E') {
    c.moveTo(...at(1.5, 0.25));
    c.quadraticCurveTo(...at(0.2, 0.9), ...at(-0.7, 0.45));
    c.quadraticCurveTo(...at(-1.1, 0), ...at(-0.7, -0.45));
    c.quadraticCurveTo(...at(0.3, -0.75), ...at(1.5, 0.25));
  } else if (k === 'G' || k === 'M') {
    /* a curl of wind is long and thin, a sliver of moon short and fat */
    const [l, h, t] = k === 'G' ? [1.7, 0.9, 0.35] : [1, 1.5, 0.35];
    c.moveTo(...at(-l, 0));
    c.quadraticCurveTo(...at(0, h * 1.4), ...at(l, 0));
    c.quadraticCurveTo(...at(0, h * t), ...at(-l, 0));
  } else {
    const l = {
      F: [1.5, 0, 0, 0.5, -0.9, 0, 0, -0.5],
      S: [0.9, 0.2, 0.2, 0.8, -0.8, 0.5, -0.7, -0.6, 0.4, -0.8],
      Z: [1.6, 0.1, 0.1, 0.55, 0.25, 0.1, -1.4, 0.2, -0.1, -0.5, -0.1, -0.05],
    }[k];
    c.moveTo(...at(l[0], l[1]));
    for (let i = 2; i < l.length; i += 2) c.lineTo(...at(l[i], l[i + 1]));
  }
  c.closePath();
}
/* cracks run out from the middle, each a thin wedge with a kink in it */
function cracks(x, y, r, n, w, seed) {
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.6 * speck(i + seed)) * TAU) / n,
      d = r * (0.7 + 0.3 * speck(i + seed + 9)),
      b = a + (speck(i + seed + 5) - 0.5) * 0.7,
      mx = x + Math.cos(b) * d * 0.5,
      my = y + Math.sin(b) * d * 0.5,
      nx = -Math.sin(a) * w,
      ny = Math.cos(a) * w;
    c.moveTo(x + nx, y + ny);
    c.lineTo(mx + nx * 0.7, my + ny * 0.7);
    c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
    c.lineTo(mx - nx * 0.7, my - ny * 0.7);
    c.lineTo(x - nx, y - ny);
    c.closePath();
  }
}
/* the body of one rune's burst, r wide at this moment and u of the way through */
function bodyDraw(k, x, y, r, u, seed) {
  const tones = MATTER[k].tones,
    n = clamp(Math.round(r / 6), 7, 18);
  tones.forEach((col, i) => {
    /* the bright heart goes first, then each step in turn */
    const z = r * [1, 0.74, 0.46][i] * (1 - i * u * 0.75);
    if (z < 2) return;
    c.fillStyle = col;
    c.beginPath();
    if (k === 'E') spikes(x, y, z, 0.62, n, seed + i * 0.4 + u * 0.7, 0.9, seed + i);
    else if (k === 'F') spikes(x, y, z, 0.5, i ? 6 : 12, seed + i * 0.5, 0, seed);
    else if (k === 'O') spikes(x, y, z, 0.6, i ? 12 : 16, seed + u * (i ? -0.5 : 0.5), 0, seed);
    else if (k === 'Z') spikes(x, y, z, 0.34, 9 - i, seed + i, 0, seed + i * 3);
    else if (k === 'G') spikes(x, y, z, 0.72, 7, seed - u * 3 - i, 1.6, seed);
    else if (k === 'S') {
      /* dust, thick at the rim */
      for (let j = 0; j < 9; j++) {
        const a = seed + (j * TAU) / 9 + i,
          q = z * (0.22 + 0.1 * speck(j + seed));
        c.moveTo(x + Math.cos(a) * (z - q) + q, y + Math.sin(a) * (z - q));
        c.arc(x + Math.cos(a) * (z - q), y + Math.sin(a) * (z - q), q, 0, TAU);
      }
      c.arc(x, y, z * 0.72, 0, TAU);
    } else c.arc(x + i * z * 0.1, y - i * z * 0.08, z, 0, TAU);
    c.fill();
  });
}
const kindsOf = s => [...new Set(s)];
/* the part of a burst that goes under the foes */
function burstUnder(e) {
  const u = e.t / e.l,
    r = e.r * outward(u * 1.6),
    ks = kindsOf(e.s),
    seed = (e.x + e.y) % 7,
    a = (1 - u) ** 1.3 * (soft() ? 0.4 : 0.9);
  c.globalAlpha = a;
  if (e.s === 'EEFF') {
    /* half and half, with nothing between */
    for (const [k, s] of [
      ['E', -1],
      ['F', 1],
    ]) {
      c.save();
      c.beginPath();
      c.rect(s < 0 ? e.x - e.r * 1.1 : e.x + 2, e.y - e.r * 1.1, e.r * 1.1 - 2, e.r * 2.2);
      c.clip();
      bodyDraw(k, e.x, e.y, r, u, seed);
      c.restore();
    }
  } else {
    bodyDraw(ks[0], e.x, e.y, r, u, seed);
    if (ks[1]) bodyDraw(ks[1], e.x, e.y, r * 0.62, u, seed + 1);
  }
  c.globalAlpha = 1;
}
/* and the part that goes over them: a thin true edge, and pieces thrown out to it */
function burstOver(e) {
  const u = e.t / e.l,
    ks = kindsOf(e.s),
    n = clamp(Math.round(e.r / 6), 6, 16),
    z = clamp(e.r * 0.11, 4.5, 11) * (1 - u ** 3),
    /* moonlight falls inward, everything else flies out */
    q = ks[0] === 'M' ? e.r * (1 - 0.75 * u * u) : e.r * (0.35 + 0.6 * outward(u * 1.2));
  ks.forEach((k, j) => {
    c.globalAlpha = Math.min(1, (1 - u) * 2) * (soft() ? 0.6 : 1);
    c.fillStyle = MATTER[k].piece;
    c.beginPath();
    for (let i = j; i < n; i += ks.length) {
      const a = (i * TAU) / n + e.x + (k === 'M' || k === 'G' ? u * 1.4 : 0),
        d = q * (0.84 + 0.16 * speck(i + e.y)),
        /* slabs hop, flames climb */
        up = k === 'S' ? Math.sin(Math.PI * u) * e.r * 0.22 : k === 'E' ? u * 12 : 0;
      piece(
        k,
        e.x + Math.cos(a) * d,
        e.y + Math.sin(a) * d - up,
        a + (k === 'M' || k === 'G' ? 1.57 : k === 'S' ? u * 4 : 0),
        z * (0.75 + 0.5 * speck(i + 3)),
      );
    }
    c.fill();
  });
}
/* what a burst leaves on the ground for a moment. Faint and still, so it is never taken for a pool that harms */
function markDraw(e) {
  const u = e.t / e.l,
    seed = (e.x + e.y) % 7;
  c.globalAlpha = 0.34 * Math.min(1, (1 - u) * 1.6);
  c.beginPath();
  if (e.g === 'E') {
    c.fillStyle = land.p.deep;
    spikes(e.x, e.y, e.r * 0.8, 0.74, 11, seed, 0.6, seed);
  } else if (e.g === 'F') {
    c.fillStyle = '#d8f2ff';
    spikes(e.x, e.y, e.r * 0.86, 0.55, 12, seed, 0, seed);
  } else {
    c.globalAlpha *= 2;
    c.fillStyle = land.p.deep;
    cracks(e.x, e.y, e.r * 0.95, clamp(Math.round(e.r / 9), 5, 11), clamp(e.r * 0.05, 2, 5), seed);
  }
  c.fill();
  c.globalAlpha = 1;
}
/* a great spell that takes the whole field: a rim of its matter runs out over everything */
function wideDraw(e) {
  const u = e.t / e.l,
    d = lerp(20, e.to, 1 - (1 - u) ** 1.4),
    n = 26,
    o = 1 - u;
  if (e.wash) {
    c.globalAlpha = 0.42 * Math.sin(Math.PI * Math.sqrt(u)) * (soft() ? 0.5 : 1);
    c.fillStyle = e.wash;
    c.fillRect(-OX, 0, VW, H);
  }
  c.globalAlpha = o * 0.3;
  c.strokeStyle = MATTER[e.g].tones[0];
  c.lineWidth = 26 * o + 2;
  disc(e.x, e.y, d);
  c.stroke();
  c.globalAlpha = Math.min(1, o * 1.8);
  c.fillStyle = MATTER[e.g].piece;
  c.beginPath();
  for (let i = 0; i < n; i++) {
    const a = (i * TAU) / n + u * 0.5,
      q = d * (0.9 + 0.14 * speck(i));
    piece(e.g, e.x + Math.cos(a) * q, e.y + Math.sin(a) * q, a, 8 + 7 * speck(i + 4));
  }
  c.fill();
}
/* lightning along the points in p, with forks that go nowhere. It strikes again in a new shape a few times as it fades */
function boltDraw(e, p, w, o) {
  const again = soft() ? 0 : Math.floor(e.t / 0.07),
    path = new Path2D(),
    fork = new Path2D();
  path.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) {
    const a = p[i - 2],
      b = p[i - 1],
      dx = p[i] - a,
      dy = p[i + 1] - b,
      n = clamp(Math.round(hyp(dx, dy) / 26), 2, 12);
    for (let j = 1; j < n; j++) {
      const k = i * 31 + j + again * 17,
        /* at most a few steps to the side, however long the leap */
        s = ((speck(k) - 0.5) * 26) / (hyp(dx, dy) || 1),
        x = a + (dx * j) / n - dy * s,
        y = b + (dy * j) / n + dx * s;
      path.lineTo(x, y);
      if (speck(k + 7) > 0.66) {
        const v = speck(k + 2) > 0.5 ? 1 : -1,
          q = 16 / (hyp(dx, dy) || 1);
        fork.moveTo(x, y);
        fork.lineTo(x + (dx * 0.7 - dy * v) * q, y + (dy * 0.7 + dx * v) * q);
        fork.lineTo(x + (dx * 1.7 - dy * v * 1.2) * q, y + (dy * 1.7 + dx * v * 1.2) * q);
      }
    }
    path.lineTo(p[i], p[i + 1]);
  }
  for (const [l, z, col, a] of [
    [path, 3.4, e.c, 0.22],
    [fork, 0.6, e.c, 0.9],
    [path, 1.3, e.c, 1],
    [path, 0.45, '#fffbe0', 1],
  ]) {
    c.globalAlpha = o * a;
    c.strokeStyle = col;
    c.lineWidth = w * z * (0.35 + 0.65 * o);
    c.stroke(l);
  }
}
/* where lightning or light lands: a sharp little star, hollow so the foe in it shows */
function strikeDraw(x, y, r, u, col) {
  c.globalAlpha = (1 - u) * (soft() ? 0.4 : 0.95);
  c.fillStyle = col;
  c.beginPath();
  const z = r * (0.7 + 0.5 * outward(u * 2));
  spikes(x, y, z, 0.62, 9, x, 0, y);
  c.arc(x, y, z * 0.6, 0, TAU, true);
  c.fill();
}
/* a stream of wind, from r0 to r1 along the angle g, that rolls over into a curl of size z at its tip */
function streamer(g, r0, r1, z, side) {
  const at = (r, v) => [Math.cos(g) * r - Math.sin(g) * v, Math.sin(g) * r + Math.cos(g) * v],
    a = g - (side * Math.PI) / 2;
  c.moveTo(...at(r0, 0));
  c.bezierCurveTo(...at(lerp(r0, r1, 0.3), side * 12), ...at(lerp(r0, r1, 0.65), side * -12), ...at(r1, 0));
  if (!z) return;
  /* the curl tightens as it turns */
  c.arc(...at(r1, side * z), z, a, a + side * Math.PI, side < 0);
  c.arc(...at(r1, side * z * 1.4), z * 0.6, a + side * Math.PI, a + side * TAU, side < 0);
}
/* a stone on its way down, lit from the upper left. A burning one trails its fire */
function fallDraw(x, y, r, u, fire) {
  const tail = (w, l, col, a) => {
    const lean = l * 0.3;
    c.globalAlpha = a;
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(x - r * w, y);
    c.quadraticCurveTo(x - r * w * 0.8 + lean * 0.4, y - l * 0.5, x + lean + sway(23, l) * 4, y - l);
    c.quadraticCurveTo(x + r * w + lean * 0.5, y - l * 0.45, x + r * w, y);
    c.arc(x, y, r * w, 0, Math.PI);
    c.fill();
  };
  if (fire) {
    tail(1.5, r * 5.2, MATTER.E.tones[0], 0.85);
    tail(1.2, r * 3.8, MATTER.E.tones[1], 1);
    tail(0.95, r * 2.6, MATTER.E.tones[2], 1);
  } else tail(0.9, 40 + r * 2, MATTER.S.tones[2], 0.28);
  c.globalAlpha = 1;
  const base = fire ? '#7a3436' : blend(land.p.mid, '#e0c69c', 0.7),
    rim = i => {
      const a = (i * TAU) / 7 + u * 4,
        q = r * [1, 0.86, 1.05, 0.9, 1, 0.84, 0.96][i % 7];
      return [x + Math.cos(a) * q, y + Math.sin(a) * q];
    };
  /* each face takes its shade from the way it is turned */
  for (let i = 0; i < 7; i++) {
    const a = ((i + 0.5) * TAU) / 7 + u * 4,
      lit = -Math.cos(a) * 0.6 - Math.sin(a) * 0.8;
    c.fillStyle = blend(base, lit > 0 ? '#ffffff' : DARK, Math.round(Math.abs(lit) * 3) * 0.13);
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(...rim(i));
    c.lineTo(...rim(i + 1));
    c.fill();
  }
}
