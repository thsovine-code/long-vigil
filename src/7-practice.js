/* ---------- practice: one rune at a time, with nothing to lose. It reads a stroke just as a vigil does ---------- */
const DRILL = {
  keep: 10 /* strokes remembered for each rune */,
  near: 0.32 /* the rune's size, by the pad's shorter side */,
};
/* k: the rune asked for. mix: ask for another after each. pen: the stroke being drawn. last: the one before, over the rune it was meant to be */
const drill = { k: 'E', mix: false, t: 0, pen: null, last: null };
const drP = $('#drP'),
  drC = drP.getContext('2d');
const drilled = k => (Array.isArray(save.drill?.[k]) ? save.drill[k] : []),
  average = l => Math.round(l.reduce((s, v) => s + v, 0) / l.length);
function openDrill() {
  drill.pen = drill.last = null;
  drill.t = 0;
  $('#drN').textContent =
    `Draw as slowly as you like. A rune drawn to ${TUNE.cleanAt * 100}% or better is clean, and hits harder in a vigil.`;
  drillRow();
  drillAsk();
}
function drillRow() {
  $('#drK').innerHTML =
    [...ORDER]
      .map(k => {
        const l = drilled(k);
        return `<button data-k="${k}" class="${!drill.mix && drill.k === k ? 'sel' : ''}" aria-label="${RUNES[k].name}${l.length ? `, ${average(l)}%` : ''}">${glyphSvg(k)}<span class="num">${l.length ? average(l) + '%' : ''}</span></button>`;
      })
      .join('') + `<button data-k="mix" class="${drill.mix ? 'sel' : ''}">Mixed</button>`;
}
const shapeOf = k => `${RUNES[k].name}, ${RUNES[k].how}`;
function drillAsk() {
  const l = drilled(drill.k);
  $('#drT').innerHTML =
    `<b>${shapeOf(drill.k)}</b>` +
    (drill.mix
      ? 'A different rune each time, with no light to follow.'
      : l.length
        ? `Your last ${l.length === 1 ? 'stroke' : l.length + ' strokes'}: ${average(l)}%, ${l.filter(v => v >= TUNE.cleanAt * 100).length} clean.`
        : 'Follow the light, in either direction and at any size.');
}
function drillLift() {
  const p = drill.pen.p,
    r = readRune(p),
    k = drill.k;
  drill.pen = null;
  scratch(false);
  if (!r) return;
  const hit = r.k === k,
    clean = hit && r.q > TUNE.cleanAt,
    /* rounded down, so a stroke just short of clean never shows as clean */
    n = hit ? Math.floor(r.q * 100) : 0;
  save.drill = { ...save.drill, [k]: [...drilled(k), n].slice(-DRILL.keep) };
  keep();
  const even = resample(p, 40),
    xs = even.map(q => q[0]),
    ys = even.map(q => q[1]),
    g = matchWay(even, k);
  drill.last = {
    p,
    k,
    hit,
    g,
    x: (Math.max(...xs) + Math.min(...xs)) / 2,
    y: (Math.max(...ys) + Math.min(...ys)) / 2,
    s:
      Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) /
      2 /
      Math.max(...g.flat().map(Math.abs)),
  };
  if (hit) runeNote(k, clean);
  else tone(196, 0.03, 0.25, 'triangle');
  const said = hit
    ? `<b class="${clean ? 'clean' : ''}">${RUNES[k].name} ${n}%${clean ? ', clean' : ''}</b>${clean ? '' : RUNES[k].fix[r.why]}`
    : `<b>That reads as ${RUNES[r.k].name}</b>${RUNES[r.k].name} is ${RUNES[r.k].how}. ${RUNES[k].name} is ${RUNES[k].how}.`;
  if (drill.mix && hit) drill.k = pick([...ORDER].filter(q => q !== k));
  $('#drT').innerHTML = said + (drill.mix && hit ? ` Next: ${shapeOf(drill.k)}.` : '');
  drillRow();
}
$('#drK').onclick = e => {
  const k = e.target.closest('[data-k]')?.dataset.k;
  if (!k) return;
  drill.mix = k === 'mix';
  drill.k = drill.mix ? pick([...ORDER]) : k;
  drill.last = null;
  drill.t = 0;
  drillRow();
  drillAsk();
};
const drillSpot = e => {
  const b = drP.getBoundingClientRect();
  return [e.clientX - b.left, e.clientY - b.top];
};
drP.addEventListener('pointerdown', e => {
  if (!e.isPrimary) return;
  wake();
  drill.last = null;
  drill.pen = { id: e.pointerId, p: [drillSpot(e)] };
  try {
    drP.setPointerCapture(e.pointerId);
  } catch {}
  scratch(true);
});
drP.addEventListener('pointermove', e => {
  if (drill.pen?.id === e.pointerId) follow(drill.pen.p, e, drillSpot);
});
drP.addEventListener('pointerup', e => {
  if (drill.pen?.id === e.pointerId) drillLift();
});
drP.addEventListener('pointercancel', e => {
  if (drill.pen?.id !== e.pointerId) return;
  drill.pen = null;
  scratch(false);
});
function drillLine(p, col, w, a) {
  c.globalAlpha = a;
  c.strokeStyle = col;
  c.lineWidth = w;
  c.beginPath();
  for (const [x, y] of p) c.lineTo(x, y);
  c.stroke();
}
function drillDraw(dt) {
  const w = drP.clientWidth,
    h = drP.clientHeight,
    d = Math.min(devicePixelRatio || 1, 2);
  if (drP.width !== Math.round(w * d) || drP.height !== Math.round(h * d)) {
    drP.width = Math.round(w * d);
    drP.height = Math.round(h * d);
  }
  drill.t += dt;
  const was = c,
    q = drill.last;
  c = drC;
  c.setTransform(d, 0, 0, d, 0, 0);
  c.clearRect(0, 0, w, h);
  c.lineCap = c.lineJoin = 'round';
  if (drill.pen) drillLine(drill.pen.p, INK, 7, 1);
  else if (q) {
    /* the rune as it should be, wide and faint, under the stroke as it was */
    drillLine(
      q.g.map(([x, y]) => [q.x + x * q.s, q.y + y * q.s]),
      RUNES[q.k].c,
      16,
      0.35,
    );
    drillLine(q.p, q.hit ? RUNES[q.k].c : INK, 5, 1);
  } else if (!drill.mix) showHow(drill.k, calm ? 1 : drill.t, w / 2, h / 2, Math.min(w, h) * DRILL.near);
  c.globalAlpha = 1;
  c = was;
}
