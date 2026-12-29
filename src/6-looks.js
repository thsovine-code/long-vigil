/* ---------- a trial: five looks for a burst, to choose between. Only the preview has this file ---------- */
let LOOK = 'A';
const lookSeed = e => (e.x + e.y) % 7;
/* a faint line at a burst's true reach */
function reachLine(e, a) {
  const u = e.t / e.l;
  c.globalAlpha = a * (1 - u);
  c.strokeStyle = MATTER[e.s[e.s.length - 1]].piece;
  c.lineWidth = 2;
  disc(e.x, e.y, e.r * (0.4 + 0.6 * outward(u)));
  c.stroke();
  c.globalAlpha = 1;
}
const dim = () => (soft() ? 0.5 : 1);

/* B: soft light, many thin round steps */
function softBody(e, over) {
  const u = e.t / e.l,
    r = e.r * outward(u * 1.5),
    ks = kindsOf(e.s),
    seed = lookSeed(e),
    steps = over ? 3 : 7;
  for (let i = 0; i < steps; i++) {
    const k = ks[i % ks.length],
      v = i / 6,
      z = r * (1.04 - v * 0.8) * (1 - v * u * 0.6);
    if (z < 2) return;
    c.globalAlpha = (1 - u) * (over ? 0.1 : 0.3) * dim();
    c.fillStyle = blend(toneOf(k, Math.min(2, v * 2)), land.p.mid, 0.25 * (1 - v));
    c.beginPath();
    spikes(e.x, e.y, z, 0.88, 9, seed + i * 0.5 + u * (i % 2 ? 0.8 : -0.8), 0.5, seed + i);
    c.fill();
  }
  c.globalAlpha = 1;
}

/* C: it stands up out of the ground, behind some foes and before others */
function upright(k, x, y, h, w, face, lean) {
  const top = x + lean;
  if (k === 'E') {
    const q = face ? 0.5 : 1;
    c.moveTo(x - w * q, y);
    c.bezierCurveTo(x - w * 1.3 * q, y - h * 0.45 * q, top - w * 0.2, y - h * 0.5 * q, top, y - h * q);
    c.bezierCurveTo(top + w * 0.3, y - h * 0.6 * q, x + w * 1.4 * q, y - h * 0.4 * q, x + w * q, y);
    c.quadraticCurveTo(x, y + w * 0.7 * q, x - w * q, y);
  } else if (k === 'O') {
    const q = face ? 0.4 : 1;
    c.moveTo(x - w * 0.7 * q, y);
    c.lineTo(x - w * 0.35 * q, y - h * 1.2);
    c.lineTo(x + w * 0.35 * q, y - h * 1.2);
    c.lineTo(x + w * 0.7 * q, y);
    c.quadraticCurveTo(x, y + w * 0.5 * q, x - w * 0.7 * q, y);
  } else if (k === 'Z') {
    const q = face ? 0.4 : 1;
    c.moveTo(x, y);
    c.lineTo(x - w * 0.9 * q, y - h * 0.55);
    c.lineTo(x + w * 0.1 * q, y - h * 0.5);
    c.lineTo(top, y - h * 1.25);
    c.lineTo(x + w * 1.1 * q, y - h * 0.62);
    c.lineTo(x + w * 0.25 * q, y - h * 0.66);
  } else if (k === 'G') {
    const q = face ? 0.5 : 1;
    c.moveTo(x, y);
    c.bezierCurveTo(x - w * 2 * q, y - h * 0.4, x + w * 2 * q, y - h * 0.7, top, y - h);
    c.bezierCurveTo(x + w * 3 * q, y - h * 0.7, x - w * q, y - h * 0.4, x, y);
  } else {
    /* a crystal, a slab, or a dark shard: two faces with the light on the left */
    const flat = k === 'S' ? 0.45 : 0,
      right = x + w;
    if (face) c.moveTo(x - w, y);
    else c.moveTo(right, y);
    c.lineTo(top + (face ? -1 : 1) * w * flat, y - h * (k === 'S' ? 0.8 : 1.1));
    c.lineTo(top + w * flat * 0.4, y - h * (k === 'S' ? 0.72 : 1.1));
    c.lineTo(x + w * 0.15, y + w * 0.45);
  }
  c.closePath();
}
function risingDraw(e, near) {
  const u = e.t / e.l,
    ks = kindsOf(e.s),
    seed = lookSeed(e),
    n = clamp(Math.round(e.r / 3.6), 9, 26);
  ks.forEach((k, j) => {
    for (const face of [0, 1]) {
      c.globalAlpha = Math.min(1, (1 - u) * 2.5) * (near ? 0.62 : 0.92) * (k === 'O' ? 0.75 : 1) * dim();
      c.fillStyle = face ? toneOf(k, k === 'M' ? 0 : 1.5) : blend(toneOf(k, k === 'M' ? 1.4 : 0.15), land.p.mid, 0.12);
      c.beginPath();
      for (let i = 0; i < n; i++) {
        const half = e.s === 'EEFF';
        const f = Math.sqrt((i + 0.6) / n) * 0.95,
          a = i * 2.4 + seed,
          x = e.x + Math.cos(a) * f * e.r,
          y = e.y + Math.sin(a) * f * e.r + 8;
        if (half ? x < e.x !== (k === 'E') : i % ks.length !== j) continue;
        if (y > e.y + e.r * 0.3 !== near) continue;
        const up = outward((u - f * 0.22) * 2.6) * (1 - clamp((u - 0.62) / 0.38, 0, 1) ** 2),
          h = (12 + e.r * 0.26) * (1.1 - 0.45 * f) * (0.75 + 0.5 * speck(i + seed)) * up;
        if (h > 1)
          upright(
            k,
            x,
            y,
            h,
            (3.5 + e.r * 0.05) * (k === 'O' ? 0.7 : 1) * Math.min(1, 0.35 + up),
            face,
            Math.cos(a) * f * 7 + (k === 'E' ? sway(9, i) * 3 : 0),
          );
      }
      c.fill();
    }
  });
  c.globalAlpha = 1;
}
function risingGround(e) {
  const u = e.t / e.l,
    ks = kindsOf(e.s);
  c.globalAlpha = 0.4 * (1 - u) * dim();
  bodyDraw(ks, burstTones(ks), e.x, e.y, e.r * outward(u * 1.6), u, lookSeed(e), 1);
  reachLine(e, 0.35);
}

/* D: a wave that rolls outward and leaves the middle clear */
function rollDraw(e, over) {
  const u = e.t / e.l,
    q = e.r * outward(u * 0.85),
    ks = kindsOf(e.s),
    tones = burstTones(ks),
    seed = lookSeed(e),
    wide_ = clamp(e.r * 0.42, 14, 44) * (1 - u * 0.75);
  c.save();
  if (over) {
    /* only its near side passes before the foes */
    c.beginPath();
    c.rect(e.x - e.r * 1.2, e.y + e.r * 0.12, e.r * 2.4, e.r * 1.2);
    c.clip();
  }
  for (let i = 0; i < 4; i++) {
    const k = ks[i % ks.length],
      out = q - wide_ * i * 0.13,
      hole = Math.max(0, q - wide_ * (1 - i * 0.14));
    if (out < 3) continue;
    c.globalAlpha = Math.min(1, (1 - u) * 1.7) * (over ? 0.3 : 0.85) * dim();
    c.fillStyle = tones[i];
    c.beginPath();
    const n = clamp(Math.round(e.r / 4), 10, 26);
    if (k === 'F' || k === 'O' || k === 'Z') spikes(e.x, e.y, out, 0.84, n, seed + i * 0.2, 0, seed + i);
    else
      spikes(
        e.x,
        e.y,
        out,
        k === 'M' ? 0.96 : 0.84,
        k === 'S' ? 11 : n,
        seed + u * 1.2 + i * 0.2,
        k === 'S' ? 0.2 : 0.9,
        seed + i,
      );
    c.arc(e.x, e.y, hole, 0, TAU, true);
    c.fill();
  }
  c.restore();
  c.globalAlpha = 1;
}

/* E: no body at all, only a spray of small pieces */
function sprayDraw(e, near) {
  const u = e.t / e.l,
    ks = kindsOf(e.s),
    seed = lookSeed(e),
    n = clamp(Math.round(e.r / 2), 18, 54);
  for (let j = 0; j < 3; j++) {
    c.globalAlpha = Math.min(1, (1 - u) * 1.8) * dim();
    for (const [m, k] of ks.entries()) {
      c.fillStyle = [MATTER[k].piece, toneOf(k, 0.2), toneOf(k, k === 'M' ? 0 : 1.2)][j];
      c.beginPath();
      for (let i = j; i < n; i += 3) {
        if (Math.floor(i / 3) % ks.length !== m) continue;
        const a = i * 2.4 + seed + (k === 'M' || k === 'G' ? u * 2 : 0),
          far = Math.sqrt((i + 1) / n) * 0.97,
          d = k === 'M' ? e.r * far * (1 - u * u * 0.7) : e.r * far * outward(u * 1.1),
          up = (k === 'E' ? 26 * u * u : k === 'S' ? Math.sin(Math.PI * u) * 16 : 0) * (0.5 + speck(i));
        if (Math.sin(a) > 0 !== near) continue;
        piece(
          k,
          e.x + Math.cos(a) * d,
          e.y + Math.sin(a) * d - up,
          k === 'E' ? -1.57 + sway(6, i) * 0.4 : a + (k === 'M' || k === 'G' ? 1.57 : u * 2),
          (3 + e.r * 0.045) * (0.6 + 0.9 * speck(i + 5)) * (1 - u ** 3),
        );
      }
      c.fill();
    }
  }
  c.globalAlpha = 1;
}

const LOOKS = {
  A: { name: 'Bloom', under: burstUnder, over: burstOver },
  B: {
    name: 'Soft light',
    under: e => softBody(e, false),
    over: e => softBody(e, true),
  },
  C: {
    name: 'Rising',
    under: e => {
      risingGround(e);
      risingDraw(e, false);
    },
    over: e => risingDraw(e, true),
  },
  D: {
    name: 'Rolling wave',
    under: e => {
      rollDraw(e, false);
    },
    over: e => rollDraw(e, true),
  },
  E: {
    name: 'Spray',
    under: e => {
      reachLine(e, 0.45);
      sprayDraw(e, false);
    },
    over: e => sprayDraw(e, true),
  },
};
{
  const b = document.createElement('button'),
    show = () => (b.textContent = `Look ${LOOK}: ${LOOKS[LOOK].name}`);
  b.id = 'lookPick';
  b.style.cssText =
    'position:fixed;z-index:99;right:8px;top:92px;min-height:44px;padding:0 12px;border:0;border-radius:22px;background:#1b0f1cd9;color:#fbf1de;font:600 14px sans-serif';
  b.addEventListener('click', e => {
    const l = Object.keys(LOOKS);
    LOOK = l[(l.indexOf(LOOK) + 1) % l.length];
    show();
    e.stopPropagation();
  });
  show();
  document.body?.append(b);
}
