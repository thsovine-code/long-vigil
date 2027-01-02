/* ---------- numbers on screen ---------- */
let sayT = 0,
  told = null;
function say(a, b = '', t = 2.4, top = 40) {
  told = [a, b, t, top];
  const e = $('#say');
  e.style.top = top + '%';
  e.children[0].textContent = a;
  e.children[1].textContent = b;
  e.classList.add('on');
  sayT = t;
}
const hush = () => {
  $('#say').classList.remove('on');
  sayT = 0;
};
const seen = {};
/* writes to the page only when what it says has changed, since even the same words again cost a phone some work */
const changed = (key, v, write) => {
  if (seen[key] === v) return;
  seen[key] = v;
  write(v);
};
const put = (id, v) => changed(id, v, () => ($(id).textContent = v));
let harWas = 1;
function hud() {
  put('#lightN', fmt(G.light));
  put(
    '#sub',
    G.lesson
      ? 'First night'
      : (G.test?.solo ? 'Practice' : `${G.test ? 'Test, night' : G.daily ? 'Daily, night' : 'Night'} ${G.night}`) +
          (G.winter > 1 ? `, ${winterName(G.winter + G.past).toLowerCase()}` : '') +
          (zen() ? ', zen' : `, wall ${Math.max(0, Math.ceil(G.flame))}${G.cover ? ` + ${Math.ceil(G.cover)}` : ''}`),
  );
  put('#harN', '×' + G.harmony.toFixed(1));
  if (G.harmony > harWas + 0.09) {
    const h = $('#har');
    h.classList.remove('up');
    void h.offsetWidth;
    h.classList.add('up');
    harWas = G.harmony;
  }
  if (G.harmony < harWas) harWas = G.harmony;
  const g = G.lesson ? null : G.goal,
    past = g?.at !== undefined ? T - g.at : 0;
  changed('goalGone', !g || past > 4.5, v => $('#goal').classList.toggle('gone', v));
  if (g)
    put(
      '#goal',
      g.done
        ? `Goal met, ${goalPay(g)}`
        : g.fail
          ? 'Goal missed, the wall was touched'
          : `${GOALS[g.id].text(g)}${g.need > 1 ? `, ${g.n} of ${g.need}` : ''}`,
    );
  changed('goalDone', !!g?.done, v => $('#goal').classList.toggle('done', v));
  const u = G.flame / G.max;
  changed('wall', u, () => ($('#flame i').style.transform = `scaleX(${u})`));
  const over = G.cover / G.max;
  changed(
    'cover',
    `translateX(${Math.min(u, 1 - over) * 100}%) scaleX(${over})`,
    v => ($('#flame b').style.transform = v),
  );
  changed('low', u < 0.3, low => ($('#flame i').style.background = low ? '#ff8a62' : '#f0dcc0'));
  changed(
    'wallText',
    `Town wall ${Math.ceil(G.flame)} of ${G.max}${G.cover ? `, and ${Math.ceil(G.cover)} until dawn` : ''}`,
    t => $('#flame').setAttribute('aria-label', t),
  );
}

/* ---------- small pictures for the sheets, drawn by the same code as the game ---------- */
const pics = {};
function picture(key, w, h, fn) {
  if (pics[key]) return pics[key];
  const q = document.createElement('canvas');
  q.width = w * 2;
  q.height = h * 2;
  const was = c;
  c = q.getContext('2d');
  c.scale(2, 2);
  try {
    fn();
  } finally {
    c = was;
  }
  return (pics[key] = q.toDataURL());
}
const keeperPic = (id, look = wornBy(id)) =>
  picture('k' + id + Object.values(look).join(), 64, 76, () => {
    /* taken at rest, not halfway through a hop */
    const was = T;
    T = 0;
    keeperDraw(33, 62, 0.8, id, 0.6, 0, 0, 0, look);
    T = was;
  });
/* where to draw a keeper k times as large for their friend to be in the middle, at x, y */
const nearPal = (id, x, y, k) => {
  const [a, b] = PALS[id].mid || [-26, -1];
  return [x - a * k, y - b * k, k];
};
/* a friend alone, near enough to see what it wears */
const petPic = (id, look = wornBy(id)) =>
  picture('p' + id + Object.values(look).join(), 64, 76, () => {
    const was = T;
    T = 0;
    const [x, y, k] = nearPal(id, 33, 38, 2.1);
    c.translate(x, y);
    c.scale(k, k);
    palDraw(PALS[id], 0, filled, 0, look);
    T = was;
  });
/* how large a foe is drawn there, where it is not the usual 19 */
const FOE_PIC = {
  elder: 15,
  stag: 14,
  wyrm: 13,
  hexer: 16,
  mask: 17,
  weaver: 17,
  owl: 14,
  garg: 14,
  moonless: 20,
  sunless: 20,
};
const foePic = t =>
  picture('f' + t, 64, 64, () => {
    c.translate(32, t === 'elder' || t === 'stag' ? 44 : 35);
    const s = FOE_PIC[t] ?? 19;
    c.scale(s, s);
    fine = s * 2;
    foeArt(t, null, foeColors(PAL[0]), 1);
  });
const icon = d =>
  `<svg viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd" aria-hidden="true"><path d="${d}"/></svg>`;
/* a part of a sheet that opens when its heading is tapped */
const folded = (title, html) => `<details><summary>${title}</summary>${html}</details>`;
const runesRow = k => `<div class="gl">${[...k].map(x => `<i>${x === '?' ? '?' : glyphSvg(x)}</i>`).join('')}</div>`;

/* what a night's goal brings. A test brings no ribbon */
const goalPay = g => `${fmt(g.pay)} light${G.test || !opened('asks') ? '' : ' and a ribbon'}`;

/* ---------- moving between screens ---------- */
const SHEETS = [
  'day',
  'won',
  'hearth',
  'pause',
  'over',
  'runs',
  'keepers',
  'looks',
  'made',
  'lab',
  'book',
  'asks',
  'keep',
  'relics',
  'how',
  'drill',
  'opts',
  'move',
  'install',
  'tree',
];
let stackS = [],
  sheetNow = null; /* the one that is open */
const open = () => sheetNow;
/* shows this sheet and no other, or none */
function only(id) {
  sheetNow = id || null;
  for (const s of SHEETS) $('#' + s).hidden = s !== sheetNow;
}
function show(id, back) {
  if (back && stackS[stackS.length - 1] !== back) stackS.push(back);
  if (!back) stackS = [];
  only(id);
  if (id) {
    const e = $('#' + id + ' .sheet');
    e.scrollTop = 0;
    e.focus({ preventScroll: true });
  }
}
function shut() {
  const b = stackS.pop();
  only(b);
  if (!b && phase === 'title') showTitle();
  if (b === 'keepers') openKeepers();
  if (b === 'hearth') hearth();
}
/* the button in the corner of a sheet, and Escape. The hearth has neither: a way has to be chosen there */
function leave() {
  const s = open();
  if (!s || s === 'hearth') return;
  if (s === 'pause') unpause();
  else if (s === 'won') leaveWon();
  else if (s === 'over') home();
  else if (s === 'tree') leaveTown();
  else shut();
}
for (const s of SHEETS)
  if (s !== 'hearth') {
    const b = document.createElement('button');
    b.className = 'round shut';
    b.dataset.close = '';
    b.setAttribute('aria-label', 'Close');
    b.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    $('#' + s + ' .sheet').prepend(b);
  }
/* a long name makes the title smaller, so it stays on the screen, and clear of the mage in the middle when the phone is held sideways */
function fitTitle() {
  const h = $('#title h1'),
    room = innerHeight < 480 ? innerWidth / 2 - h.getBoundingClientRect().left - 48 : innerWidth - h.offsetLeft * 2;
  h.style.fontSize = '';
  if (h.scrollWidth > room) h.style.fontSize = (parseFloat(getComputedStyle(h).fontSize) * room) / h.scrollWidth + 'px';
}
/* the lettering arrives after the page, and is narrower than what stands in for it */
document.fonts?.addEventListener('loadingdone', fitTitle);
function showTitle() {
  const k = KEEPERS[save.keeper],
    b = save.runs[0];
  $('#bKeep').innerHTML =
    `<img src="${keeperPic(save.keeper)}" alt=""><b style="font:600 23px/1 var(--head)">${k.name}</b><span>${winterName(save.winter)}${save.winter ? '' : ', zen'}</span>`;
  $('#bKeep').classList.toggle('long', k.name.length > 6);
  $('#title h1').innerHTML = `${save.seen.mage || save.keeper !== 'hazel' ? k.name + '\u2019s' : 'Kindled'}<br>Vigil`;
  fitTitle();
  $('#best').textContent = b
    ? `Best ${fmt(b.d)} light, ${b.n} ${b.n === 1 ? 'night' : 'nights'}`
    : 'Draw runes. Hold the wall.';
  if (newer) showNewer();
  else if (movedIn()) showFetch();
  $('#bResume').hidden = !save.cp;
  $('#bResume').textContent = save.cp?.at === 'won' ? 'Endless' : 'Resume';
  $('#bPlay').textContent = save.cp ? 'Begin anew' : 'Begin the vigil';
  const n = purse();
  $('#bTree').textContent = n > 0 ? `Town (${n})` : 'Town';
  if (phase === 'title') {
    land.now = null;
    land.was = null;
  }
  $('#bTree').classList.toggle('due', n > 0);
  $('#bAsks3').textContent = askCall();
  $('#bDay').hidden = !opened('daily') && !save.cpD;
}
/* A tab left open keeps the game it was loaded with. On its own site the page asks now and then whether a newer one is out */
let newer = false,
  askedAt = 0;
function showNewer() {
  $('#pNew').hidden = !newer;
  $('#best').innerHTML = '<button class="text" id="bNew">A new version is ready. Load it</button>';
  $('#bNew').onclick = () => location.reload();
}
async function askNewer() {
  if (newer || window.claude || !location.protocol.startsWith('http') || Date.now() - askedAt < 60000) return;
  askedAt = Date.now();
  try {
    const r = await fetch('version.txt?' + askedAt, { cache: 'no-store' });
    if (r.ok && parseInt(await r.text(), 10) > EDITION) {
      newer = true;
      showNewer();
    }
  } catch {}
}
$('#bNew2').onclick = () => location.reload();
$('#edN').textContent = EDITION;
function home() {
  askNewer();
  phase = 'title';
  show(null);
  hush();
  $('#title').hidden = false;
  $('#hud').hidden = true;
  land.now = null;
  setLand(true);
  land.f = 1;
  showTitle();
}
/* a vigil left behind still counts: its light comes home, and an unfinished daily sets that day's mark */
function bank(q) {
  if (q && q.at !== 'won') tellEnd(endOf(q, 'left', q.at === 'hearth' ? q.night + 1 : q.night));
  const d = Math.floor(q?.light || 0),
    had = q?.banked || 0;
  if (d <= had) return;
  const n = q.at === 'hearth' || q.at === 'won' ? q.night : q.night - 1;
  save.total = (save.total || 0) + d - had;
  if (q.daily) scoreDaily(q.daily, d, n, q.time);
  else if (n > 0 && q.winter > 0)
    save.runs = topRuns([
      ...save.runs,
      {
        id: q.rid || Date.now().toString(36) + 'x',
        d,
        n,
        k: q.keeper,
        w: q.first || q.winter,
        at: Date.now(),
        t: Math.round(q.time || 0),
      },
    ]);
}
/* write this vigil down as it stands. It runs at each victory and again at the end, so only light not counted yet is added */
function settle(n) {
  const run = { id: G.rid, d: Math.floor(G.light), n, k: G.keeper, w: G.first, at: Date.now(), t: Math.round(G.time) };
  /* winter 0 is not for marks, so it stays off the list of best vigils */
  if (!G.daily && !zen()) {
    save.runs = topRuns([...save.runs, run]);
    save.wins = winsOf(save.wins, winsIn(run));
  }
  save.total = (save.total || 0) + run.d - G.banked;
  G.banked = run.d;
  /* a short private note on each vigil, for tuning from real play */
  if (G.casts > 3)
    save.log = lastRuns([
      ...(save.log || []),
      {
        ...run,
        s: G.casts,
        hurt: Object.fromEntries(Object.entries(G.hurt).map(([k, v]) => [k, Math.round(v)])),
        top: Object.entries(G.used)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 8),
        rim: rimsOf(G.nodes),
        pts: priceOf(G.nodes),
        trace: G.trace.slice(-24),
        ...(G.daily ? { dy: G.daily } : {}),
      },
    ]);
  return run;
}
/* fly: open with the flight over the town */
function begin(cp, test, fly, daily) {
  wake();
  show(null);
  pen = null;
  scratch(false);
  $('#title').hidden = true;
  $('#hud').hidden = false;
  harWas = 1;
  if (!cp && !test) {
    const slot = daily ? 'cpD' : 'cp';
    bank(save[slot]);
    /* a relic still to be taken from a vigil that ends here */
    if (save[slot]?.trophy?.pick && save[slot].at !== 'night') keepRelic(save[slot].trophy);
    save[slot] = null;
    push();
  }
  fresh(cp, test && { ...test, seen: {} }, cp?.daily || daily);
  G.opened = 0;
  if (cp?.at === 'won') {
    setLand();
    victory(true);
    return;
  }
  if (cp && owedWin()) {
    setLand();
    lateWin(cp.at);
    return;
  }
  goOn(cp, fly);
}
/* pick a vigil up where it was left, or start it */
function goOn(cp, fly) {
  if (cp?.at === 'hearth') {
    setLand();
    phase = 'hearth';
    openHearth(cp.offers);
    return;
  }
  startNight();
  checkpoint('night');
  hud();
  if (fly) takeOff();
}
/* the chain a test can switch to next */
const nextCap = () => (G.cap >= chainMost(keeper()) ? 2 : G.cap + 1);
function pauseRun() {
  if (phase !== 'play') return;
  phase = 'pause';
  pen = null;
  scratch(false);
  const l = [
    ...rimsOf(G.nodes).map(k => `<span style="color:var(--gold)">${NODE[k].name}</span>`),
    ...Object.entries(G.relics).map(([k, n]) => `<span>${relicIcon(k)}${RELICS[k].name} ${n}</span>`),
    ...G.runes.map(k => `<span>${glyphSvg(k)}${RUNES[k].name}${G.lv[k] ? ' ' + (G.lv[k] + 1) : ''}</span>`),
    ...Object.entries(G.gifts).map(([k, n]) => `<span>${GIFTS[k].name}${n > 1 ? ' ×' + n : ''}</span>`),
    ...Object.entries(G.etch).map(([k, n]) => `<span>${spellOf(k)[0]}, etched${n > 1 ? ' ×' + n : ''}</span>`),
  ];
  $('#pL').innerHTML = l.join('');
  $('#bSkip').hidden = !G.lesson;
  $('#labT').hidden = !G.test || !!G.test.solo;
  $('#bQuit').textContent = G.test?.solo ? 'End this practice' : G.test ? 'End this test' : 'End this vigil';
  if (G.test) {
    $('#labT [data-t=stop]').textContent = G.test.still ? 'Let foes walk' : 'Hold foes still';
    $('#labT [data-t=cap]').textContent = `Chain of ${nextCap()}`;
  }
  $('#bAsks2').textContent = askCall();
  show('pause');
}
function unpause() {
  show(null);
  phase = 'play';
  G.slow = 0.35;
  last = 0;
}

/* ---------- the hearth: one gift, then the way on ---------- */
const offerKey = o => o.t + (o.k || o.id);
const makeOffers = () => fair(`gifts ${G.night} ${G.rolls}`, drawOffers),
  makeTeach = () => fair('runes ' + G.night, drawTeach),
  makeWays = () => fair('ways ' + G.night, drawWays);
const WALL_GIFTS = new Set(['wick', 'mending', 'save', 'rush']);
/* two runes to learn one of, or to raise one of for a keeper who knows them all */
function drawTeach() {
  const { every, raise } = TUNE.teach;
  if (G.night % every !== 1) return [];
  const two = (t, l) =>
    mix(l)
      .slice(0, 2)
      .map(k => ({ t, k }));
  if (!runesFull())
    return two(
      'rune',
      openRunes().filter(k => !G.runes.includes(k)),
    );
  return keeper().packs && G.night < every * raise
    ? two(
        'master',
        G.runes.filter(k => (G.lv[k] || 0) < 5),
      )
    : [];
}
function drawOffers() {
  const out = [],
    put = o => {
      if (o && ![...out, ...learns].some(p => offerKey(p) === offerKey(o))) out.push(o);
    };
  /* the wall never falls in winter 0, so nothing that leans on it is offered */
  const ok = k =>
      helps(k, keeper()) &&
      !(zen() && WALL_GIFTS.has(k)) &&
      (G.gifts[k] || 0) < GIFTS[k].max &&
      (!GIFTS[k].ok || GIFTS[k].ok()),
    gifts = mix(Object.keys(GIFTS).filter(k => ok(k) && !GIFTS[k].rare)),
    rares = mix(Object.keys(GIFTS).filter(k => ok(k) && GIFTS[k].rare));
  if ((G.rare || R() < pp('lucky')) && rares.length) put({ t: 'gift', id: rares[0] });
  const top = Object.entries(G.used)
    .filter(([k]) => k.length > 1 && (G.etch[k] || 0) < 3)
    .sort((a, b) => b[1] * b[0].length - a[1] * a[0].length)
    .slice(0, 3)
    .map(q => q[0]);
  const rest = [
    () => {
      const k = pick(G.runes);
      return (G.lv[k] || 0) < 5 ? { t: 'master', k } : null;
    },
    () => (gifts.length ? { t: 'gift', id: gifts.pop() } : null),
    () => (gifts.length ? { t: 'gift', id: gifts.pop() } : null),
    () => (top.length && R() < 0.6 ? { t: 'etch', k: pick(top) } : null),
  ];
  let i = (R() * 4) | 0,
    g = 0;
  const want = pk.fourth ? 4 : 3;
  while (out.length < want && g++ < 40) put(rest[i++ % 4]());
  return out;
}
function drawWays() {
  const l = mix(
    Object.keys(PATHS).filter(
      k => k !== 'moor' && k !== G.path && !(zen() && k === 'glade') && (k !== 'ruins' || G.runes.length > 2),
    ),
  );
  if (!zen() && G.flame < G.max * 0.45 && !l.slice(0, 2).includes('glade')) l[0] = 'glade';
  return ['moor', ...l.filter((k, i) => l.indexOf(k) === i).slice(0, 2)];
}
/* learns: the runes to choose from, and learned: which one is chosen, or -1 */
let offers = [],
  learns = [],
  learned = -1,
  ways = [],
  chosen = [],
  picks = 1,
  see = null;
/* what the night ahead has to do with a rune: how many foes it bites, and whether tomorrow's event lifts it */
const ahead = k => {
  const b = see?.bitten(k) || 0;
  return (
    (b >= Math.max(4, see?.n * 0.3) ? `<em class="b">Bites ${b} of the ${see.n} foes ahead</em>` : '') +
    (EVENTS[eventOf(G.night + 1)]?.runes.includes(k) ? '<em class="b">Stronger tomorrow night</em>' : '')
  );
};
const masterText = k => {
  const lv = G.lv[k] || 0;
  return [
    `${RUNES[k].name} ${lv + 2}`,
    `Every ${RUNES[k].name} in a spell makes it 16% stronger${lv ? `, on top of ${lv * 16}%` : ''}`,
  ];
};
function teachCard(o, i) {
  const on = learned === i,
    w = G.runes.map(k => spellOf(keyOf([k, o.k]))[0]),
    [name, text, more] =
      o.t === 'rune'
        ? [
            RUNES[o.k].name,
            RUNES[o.k].text,
            `<em>Opens ${w.slice(0, 2).join(' and ')}${w.length > 2 ? ', and more' : ''}</em>`,
          ]
        : [...masterText(o.k), ''];
  return `<button class="card${on ? ' sel' : ''}" data-r="${i}" aria-pressed="${on}"><i class="ic">${glyphSvg(o.k)}</i><b>${name}</b><span>${text}</span>${more}${ahead(o.k)}</button>`;
}
function offerCard(o, i) {
  const n = chosen.includes(i) ? ' sel' : '';
  if (o.t === 'master') {
    const [name, text] = masterText(o.k);
    return `<button class="card${n}" data-i="${i}"><i class="ic">${glyphSvg(o.k)}</i><div><b>${name}</b><span>${text}</span>${ahead(o.k)}</div></button>`;
  }
  if (o.t === 'etch') {
    const s = spellOf(o.k),
      lv = G.etch[o.k] || 0;
    return `<button class="card${n}" data-i="${i}"><i class="ic" style="font:600 25px var(--head);font-style:normal">${o.k.length}</i><div><b>${lv ? 'Etch ' + s[0] + ' deeper' : 'Etch ' + s[0]}</b><span>${s[0]} is 50% stronger for this vigil</span><em>${[...o.k].map(k => RUNES[k].name).join(' + ')}</em></div></button>`;
  }
  const g = GIFTS[o.id],
    lv = has(o.id);
  return `<button class="card${n}" data-i="${i}"><i class="ic">${icon(g.d)}</i><div><b>${g.name}${lv ? ' ' + (lv + 1) : ''}</b><span>${g.text}</span>${g.rare ? '<em>Rare</em>' : ''}</div></button>`;
}
function openHearth(kept) {
  phase = 'hearth';
  hush();
  /* a vigil left here before runes came on top of the gifts has them among the gifts */
  const had = kept && !kept.learns ? kept.offers.filter(o => o.t === 'rune') : [];
  learns = kept ? kept.learns || had : makeTeach();
  offers = kept ? kept.offers.filter(o => !had.includes(o)) : makeOffers();
  ways = kept?.ways || makeWays();
  picks =
    kept?.picks ?? (relicNight() ? 0 : 1) + (G.path === 'road' ? 1 : 0) + (G.elderDown ? 1 : 0) + (pk.tinker ? 1 : 0);
  chosen = [];
  learned = -1;
  G.next = kept?.next || 'moor';
  if (G.goal?.night !== G.night + 1) G.goal = makeGoal(G.night + 1, bossNight(G.night + 1) ? ['moor'] : ways);
  G.offers = { offers, learns, ways, picks };
  checkpoint('hearth');
  hearth();
  show('hearth');
}
/* foes that a night only brings for a reason, so the look ahead always shows them */
const ODD = ['mole', 'sunless', 'pot', 'snail'];
/* names in a row: a, b and c */
const listed = l => (l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}` : l[0]);
/* Spells cast too much draw foes that answer them, and only the Sunless are told of, since no spell with Sun in it does anything to them */
const sunlessNote = (n, see) =>
  see.kinds.sunless
    ? `<p class="event"><b>The Sunless are coming</b>No spell with Sun in it can touch them. You cast ${listed(
        overused(n)
          .filter(q => barred('sunless', q[0]))
          .map(q => nameOf(q[0])),
      )} so often that it draws them. Cast other spells to lose them.</p>`
    : '';
function hearth() {
  const nx = G.night + 1,
    boss = bossNight(nx);
  $('#heH').textContent = `Night ${G.night} is kept`;
  const fix = G.mended > 0 ? `The masons mend ${G.mended} of the wall.` : 'The town sleeps.';
  $('#heP').textContent =
    fix + (picks > 1 ? ` Take up to ${picks} gifts, or none.` : picks ? ' Take a gift, or walk on without one.' : '');
  const gr = $('#grew');
  gr.hidden = !(bossNight(G.night) && G.grew);
  if (!gr.hidden)
    gr.innerHTML = G.brim
      ? `<b>Your chain stays at ${G.cap}</b>Spells that fill it now hit ${pct(keeper().brim * G.brim)} harder.`
      : G.night <= 8 && G.cap <= 5
        ? `<b>Your chain now holds ${G.cap}</b>${G.cap === 4 ? 'Eight spells of four runes are waiting. Any other four still cast what is inside them.' : G.cap === 5 ? 'Three spells of five runes are waiting.' : 'Three runes in one spell.'}`
        : '';
  if (G.night > 8) gr.hidden = true;
  $('#heF').innerHTML = relicNote() + tonightNote();
  $('#giH').hidden = $('#offers').hidden = $('#bRoll').hidden = !picks;
  see = foresee(nx, boss ? 'moor' : G.next);
  $('#teach').innerHTML = learns.length
    ? `<h3>${learns[0].t === 'rune' ? 'Learn a rune' : 'Raise a rune'}</h3><div class="duo"><p>${
        learns[0].t === 'rune'
          ? `It comes on top of the night\u2019s reward, and makes every spell ${pct(TUNE.learn)} stronger.${G.runes.length === TUNE.runes - 1 ? ' It is the last rune of this vigil.' : ''}`
          : `You know all ${TUNE.runes} already, so one grows stronger on top of the night\u2019s reward.`
      }</p>${learns.map(teachCard).join('')}</div>`
    : '';
  $('#offers').innerHTML = offers.map(offerCard).join('');
  $('#wayH').hidden = $('#ways').hidden = boss;
  const b = boss ? FOES[bossAt(nx)] : null,
    who = Object.entries(see.kinds).sort((a, b) => b[1] - a[1]),
    sum =
      see.fly > see.walk * 1.6 ? 'Mostly flyers' : see.walk > see.fly * 1.6 ? 'Mostly on foot' : 'Some fly, some walk',
    event = eventOf(nx),
    host = hostOf(nx);
  $('#ahead').innerHTML =
    `<b>${b ? `Ahead: ${b.name}` : `Night ${nx}: ${sum.toLowerCase()}`}</b><p>${b ? b.hint + '. First' : PATHS[G.next].text.replace(/\.$/, '') + '.'} ${see.fly} fly, ${see.walk} walk${see.sealed ? `, ${see.sealed} wear seals` : ''}${see.kinds.mole ? `, ${see.kinds.mole} tunnel${see.kinds.mole > 1 ? '' : 's'}` : ''}.</p>${event ? `<p class="event"><b>${EVENTS[event].name}</b>${eventText(event)}.</p>` : ''}${host ? `<p class="event"><b>${HOSTS[host].name}</b>${hostText(host)}.${unmarked() ? ' They wear no marks, and mind varied spells most.' : ''}</p>` : ''}${sunlessNote(nx, see)}<div class="who">${(boss
      ? [[bossAt(nx), 0], ...who]
      : who
    )
      .filter(([k], i) => i < 5 - ODD.filter(q => see.kinds[q]).length || ODD.includes(k))
      .map(([k, n]) => `<span><img src="${foePic(k)}" alt="${FOES[k].name}">${n || ''}</span>`)
      .join('')}</div><p class="goal">${GOALS[G.goal.id].text(G.goal)}: <i>${goalPay(G.goal)}</i></p>${askAhead(see)}`;
  if (!boss) {
    $('#ways').innerHTML = ways
      .map(
        k =>
          `<button class="way${G.next === k ? ' sel' : ''}" data-k="${k}">${icon(PATHS[k].d)}${PATHS[k].name}</button>`,
      )
      .join('');
  }
  $('#bRoll').textContent = `Redraw, ${G.rolls} left`;
  $('#bRoll').disabled = !G.rolls;
  const go = $('#bGo');
  const left = [learns.length && learned < 0 && 'a rune', picks && !chosen.length && 'a gift'].filter(Boolean);
  go.textContent = left.length ? `Walk on without${left.length > 1 ? '' : ' ' + left[0]}` : 'Walk on';
  go.className = left.length ? 'pill tonal' : 'pill';
}
$('#offers').onclick = e => {
  const b = e.target.closest('[data-i]');
  if (!b) return;
  const i = +b.dataset.i;
  if (chosen.includes(i)) chosen = chosen.filter(q => q !== i);
  else {
    chosen.push(i);
    if (chosen.length > picks) chosen.shift();
  }
  tone(SCALE[3 + i], 0.07, 0.7, 'triangle');
  hearth();
};
$('#teach').onclick = e => {
  const b = e.target.closest('[data-r]');
  if (!b) return;
  learned = learned === +b.dataset.r ? -1 : +b.dataset.r;
  tone(SCALE[3], 0.07, 0.7, 'triangle');
  hearth();
};
$('#ways').onclick = e => {
  const b = e.target.closest('[data-k]');
  if (!b) return;
  G.next = b.dataset.k;
  tone(SCALE[2], 0.05, 0.5, 'triangle');
  hearth();
};
$('#bRoll').onclick = () => {
  if (!G.rolls) return;
  G.rolls--;
  offers = makeOffers();
  chosen = [];
  G.offers = { offers, learns, ways, picks };
  checkpoint('hearth');
  hearth();
  chime(5, 3);
};
function take(o) {
  if (o.t === 'rune') {
    G.runes.push(o.k);
    G.fresh = o.k;
  }
  if (o.t === 'master') G.lv[o.k] = (G.lv[o.k] || 0) + 1;
  if (o.t === 'etch') G.etch[o.k] = (G.etch[o.k] || 0) + 1;
  if (o.t === 'gift') {
    G.gifts[o.id] = has(o.id) + 1;
    if (o.id === 'wick') {
      G.max = maxFlame();
      G.flame = Math.min(G.max, G.flame + 20);
    }
  }
}
$('#bGo').onclick = () => {
  takeRelic();
  if (learns[learned]) take(learns[learned]);
  for (const i of chosen) take(offers[i]);
  G.taken += chosen.length;
  /* a rare gift comes before a boss, and after one that left a relic in place of it */
  G.rare = relicNight() ? 1 : 0;
  G.trace.push([G.night, Math.round(G.flame), Math.round(G.light), G.path]);
  G.night++;
  if (G.night % 8 === 1) deepen();
  show(null);
  chime(2, 4, 7);
  if (bossNight(G.night)) G.next = 'moor';
  if (G.next === 'fog') G.rare = 1;
  if (bossNight(G.night)) G.rare = 1;
  startNight();
  checkpoint('night');
  hud();
};

/* ---------- night 8 is a victory. After it you can build, go on into endless, or begin the next winter ---------- */
const wonNames = () => {
  const a = G.first,
    b = G.first + G.won - 1;
  return a === b
    ? winterName(a)
    : b <= 10
      ? `Winters ${a} to ${b}`
      : `${winterName(a)} to ${winterName(b).toLowerCase()}`;
};
const NUM = ['', 'Eight', 'Sixteen', 'Twenty-four', 'Thirty-two'];
const barTo = () => {
  const n = points(save.total),
    a = pointAt(n),
    b = pointAt(n + 1);
  return `<div class="bar"><i style="width:${(((save.total - a) / (b - a)) * 100).toFixed(1)}%"></i></div><p>${fmt(b - save.total)} light until the next settler comes to town</p>`;
};
/* A vigil from before night 8 was a victory may be past it with nothing said. It gets its win when it is picked up,
   then goes on from the night it had reached. 'late' is where that was */
const nightsKept = () => (G.at === 'hearth' ? G.night : G.night - 1);
const owedWin = () => !zen() && !G.daily && !G.test && Math.floor(nightsKept() / 8) > G.won;
function lateWin(at) {
  const n = nightsKept();
  G.won = Math.floor(n / 8);
  G.late = 1;
  G.flame = G.max;
  const w = Math.min(TOP, G.first + G.won - 1);
  if (w > save.beat) save.beat = w;
  save.winter = Math.max(save.winter, Math.min(topWinter(), w + 1));
  settle(n);
  checkpoint(at);
  push();
  strum(['O', 'E', 'G', 'M', 'O'], 0.12, 0.12);
  victory(true);
}
/* kept: coming back to this screen, from the town or from a saved vigil */
function victory(kept) {
  const T0 = !!G.test;
  phase = 'won';
  hush();
  if (!kept) {
    G.won = G.night / 8;
    G.flame = G.max;
    G.trace.push([G.night, Math.round(G.flame), Math.round(G.light), G.path]);
    if (!T0) {
      settle(G.night);
      if (G.opened) save.winter = topWinter();
      tellEnd(endOf(G, 'won', G.night));
      checkpoint('won');
      push();
    }
    strum(['O', 'E', 'G', 'M', 'O'], 0.12, 0.12);
  }
  const w = G.first + G.won - 1,
    on = G.late && G.at !== 'hearth' ? G.night : G.night + 1,
    mid = G.late && on % 8 !== 1;
  const open = G.opened && save.beat < TOP,
    friend = G.opened && Object.entries(KEEPERS).find(([id, k]) => k.need === save.beat && !save.seen[id])?.[1],
    /* a rune that can be learned from now on */
    rune = G.opened && Object.values(RUNES).find(r => r.after === save.beat),
    /* and what else joins the game */
    news = G.opened && !save.seen.all ? Object.values(OPENS).filter(o => o.after === save.beat) : [],
    n = purse();
  $('#wH').textContent = `${winterName(w)} is won`;
  $('#wD').innerHTML = `${fmt(G.light)}<small>light</small>`;
  $('#wP').textContent =
    `${NUM[G.won] || G.won * 8} nights kept, and the town still stands.` +
    (T0 ? ' This is a test, so nothing is saved.' : '');
  $('#wN').innerHTML =
    open || friend || rune || news.length
      ? `<div class="note">${
          open
            ? `<b>${winterName(save.beat + 1)} is open</b>${winterRule(save.beat + 1)
                .slice(1)
                .join(' ')}`
            : ''
        }${friend ? `<b${open ? ' style="margin-top:8px"' : ''}>${friend.name} joins you</b>${friend.text}` : ''}${rune ? `<b style="margin-top:8px">${rune.name} can be learned</b>You can learn it on the way from now on. Drawn as ${rune.how}. ${rune.text}` : ''}${news.map(o => `<b style="margin-top:8px">${o.name}</b>${o.text}`).join('')}</div>`
      : '';
  $('#wF').innerHTML = relicNote() + tonightNote();
  $('#wT0').hidden = T0;
  $('#wT0').innerHTML = barTo() + `<button class="pill${n > 0 ? '' : ' tonal'}" data-tree>${townCall()}</button>`;
  const nx = winterName(w + 1).toLowerCase(),
    opens = w + 1 >= topWinter() && w + 1 < TOP && !T0;
  $('#wE').innerHTML =
    `<b>Endless</b><span>${mid ? `Go on from night ${on}` : `Night ${on} on`}, with your runes, gifts and a whole wall. It is ${mid ? `${nx} now` : `${nx} at once, a little harder than begun fresh`}. ${opens ? `${mid ? `Hold through night ${G.won * 8 + 8} to` : 'Eight more nights'} open ${winterName(w + 2).toLowerCase()}.` : `Every eight nights is another ${w >= 10 ? 'deep winter' : 'winter'}.`}${T0 ? '' : ' The light you have is safe.'}</span>`;
  $('#bEnd').className = n > 0 && !T0 ? 'pill tonal' : 'pill';
  $('#bNext').hidden = T0;
  $('#bNext').textContent =
    save.winter !== G.first ? `Begin ${winterName(save.winter).toLowerCase()}` : 'Stand watch again';
  $('#bWonHome').textContent = T0 ? 'End this test' : 'Title screen';
  $('#wL2').hidden = T0;
  show('won');
}
$('#bEnd').onclick = () => {
  wake();
  takeRelic();
  retown();
  G.flame = G.max;
  G.opened = 0;
  if (G.late) {
    G.late = 0;
    show(null);
    checkpoint(G.at);
    return goOn(save.cp, true);
  }
  openHearth();
};
$('#bNext').onclick = () => begin(null, null, true);
function leaveWon() {
  if (G.trophy?.pick) {
    takeRelic();
    checkpoint('won');
  }
  if (G.test) {
    show(null);
    return finish();
  }
  home();
}
$('#bWonHome').onclick = leaveWon;

/* ---------- the end of a vigil ---------- */
const townCall = () => (purse() > 0 ? `Build with ${folk(purse())}` : 'See your town');
const runRow = (r, me) =>
  `<div class="${me ? 'me' : ''}"><b>${fmt(r.d)}</b><span>${KEEPERS[r.k]?.name || ''}${r.w > 1 ? ', ' + winterName(r.w).toLowerCase() : ''}</span><span${r.n >= 8 ? ' class="w"' : ''}>${r.n >= 8 ? 'won, ' : ''}${r.n} ${r.n === 1 ? 'night' : 'nights'}</span></div>`;
/* why the wall fell: tonight's worst foes, and the runes that would have answered each. Empty for a vigil ended by hand */
const mostHarm = h => Object.entries(h).sort((a, b) => b[1] - a[1])[0];
function whyRow(k, blows) {
  const a = answerTo(blows),
    n = blows.length,
    all = a.pure ? 'these and nothing more' : 'all of these',
    text = {
      deep: `It was underground. ${a.learn ? 'Learn one of these to bring it up:' : 'Brought up by:'}`,
      seal: `Its seal held. ${k === 'weaver' && a.lock > 1 ? `Open it with one joined stroke, or ${a.lock} spells, each` : a.lock > 1 ? `Open it with ${a.lock} spells, each` : 'Open it with one spell'} holding ${all}:`,
      mark: a.runes.length ? 'Hurt most by:' : FOES[k].text || FOES[k].hint + '.',
    }[a.how];
  return `<div class="g"><img src="${foePic(k)}" alt=""><div><b>${FOES[k].name}</b><span>Struck the wall ${['once', 'twice'][n - 1] || n + ' times'}, for ${Math.round(harmOf(blows))}. ${k === 'wraith' || FOES[k].tip ? FOES[k].text + ' ' : ''}${text}</span><span class="bite">${a.runes.map(q => `<i class="up">${glyphSvg(q)}${RUNES[q].name}</i>`).join('')}</span></div></div>`;
}
/* tonight's worst foes, up to three */
function whyRows() {
  const by = {};
  for (const b of G.blows) (by[b.k] ||= []).push(b);
  return Object.entries(by)
    .sort((a, b) => harmOf(b[1]) - harmOf(a[1]))
    .slice(0, 3)
    .map(([k, l]) => whyRow(k, l))
    .join('');
}
function whyFell() {
  if (G.flame > 0) return '';
  const before = { ...G.hurt };
  for (const b of G.blows) before[b.k] -= b.n;
  const [early, n] = mostHarm(before),
    dusk = G.stood < G.max ? `at ${Math.ceil(G.stood)} of ${G.max}` : 'whole';
  return (
    `<h3>Why you fell</h3><p class="tiny">The wall began night ${G.night} ${dusk}.${G.stood < G.max * 0.6 && n >= 1 ? ` Most harm before that: ${FOES[early].name}.` : ''} Last blow: ${FOES[G.blows.at(-1).k].name}.</p>` +
    whyRows()
  );
}
function finish() {
  goalRibbon();
  const T0 = G.test,
    solo = T0?.solo,
    stat = l => ($('#oS').innerHTML = l.map(([n, t]) => `<div><b class="num">${n}</b>${t}</div>`).join(''));
  $('#bAgain').textContent = solo
    ? 'Face it again'
    : T0
      ? 'Test again'
      : G.daily
        ? 'Practice it again'
        : 'Stand watch again';
  $('#bKeep2').textContent = solo ? 'Choose a boss' : T0 ? 'Change the test' : 'Change keeper or winter';
  $('#oRh').hidden = $('#oR').hidden = !!T0;
  $('#oQ').hidden = true;
  if (solo) return boutOver(stat);
  $('#oW').innerHTML = whyFell();
  if (T0) {
    phase = 'over';
    $('#oH').textContent = 'The test is over';
    $('#oD').innerHTML = `${fmt(G.light)}<small>light</small>`;
    stat([
      [G.night, 'night reached'],
      [G.casts, 'spells cast'],
      [G.kills, 'foes felled'],
      [G.seals, 'seals broken'],
    ]);
    const l = Object.entries(G.hurt)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 4),
      u = Object.entries(G.used)
        .filter(q => SPELLS[q[0]])
        .sort((a, b) => b[1] - a[1])
        .slice(0, 4);
    $('#oT').innerHTML = $('#oK').innerHTML = '';
    $('#oN').innerHTML =
      '<div class="note"><b>Nothing was saved</b>Your vigils, light, town and grimoire are as you left them.</div>' +
      (l.length
        ? `<h3>Harm to the wall</h3><div class="chips">${l.map(([k, n]) => `<span>${FOES[k].name} ${Math.round(n)}</span>`).join('')}</div>`
        : '') +
      (G.casts && u.length
        ? `<h3>Most cast</h3><div class="chips">${u.map(([k, n]) => `<span>${spellOf(k)[0]} ${n}</span>`).join('')}</div>`
        : '');
    return show('over');
  }
  phase = 'over';
  const date = G.daily,
    first = date ? scoreDaily(date, G.light, G.night - 1, G.time) : false,
    best =
      !date &&
      !zen() &&
      (!save.runs.length || Math.floor(G.light) > (save.runs.filter(r => r.id !== G.rid)[0]?.d ?? -1));
  save[date ? 'cpD' : 'cp'] = null;
  const kept = G.night - 1,
    run = settle(kept),
    end = endOf(G, G.flame > 0 ? 'left' : 'fell', G.night);
  push();
  tellEnd(end);
  if (end && save.opt.share === null) askShare(end);
  $('#oH').textContent = date
    ? first
      ? 'Today\u2019s mark is set'
      : 'Daily practice'
    : G.won
      ? `You held to night ${G.night}`
      : best && kept
        ? 'Your brightest vigil'
        : zen()
          ? 'A quiet watch ends'
          : 'The wall has fallen';
  $('#oD').innerHTML = `${fmt(run.d)}<small>light</small>`;
  $('#oS').innerHTML = [
    [kept, kept === 1 ? 'night kept' : 'nights kept'],
    [G.casts, 'spells cast'],
    [G.seals, 'seals broken'],
    [G.drawn ? Math.round((G.clean / G.drawn) * 100) + '%' : '0%', 'clean runes'],
  ]
    .map(([n, t]) => `<div><b class="num">${n}</b>${t}</div>`)
    .join('');
  const nw = G.found.filter(k => k.length > 1),
    by = G.flame > 0 && mostHarm(G.hurt);
  $('#oN').innerHTML =
    (G.won
      ? `<div class="note"><b>${wonNames()} won</b>Endless ends when the wall does. What you won stays won.</div>`
      : '') +
    featNote(G.feats) +
    askNote(G.asks) +
    ribbonNote(G.asks, G.met.length) +
    (nw.length
      ? `<h3>${nw.length} new in your grimoire</h3><div class="chips">${nw.map(k => `<span>${[...k].map(x => glyphSvg(x)).join('')}${pageText(k)[0]}</span>`).join('')}</div>`
      : '') +
    (by ? `<p style="padding:10px 4px 0;color:var(--dim)">Most harm to the wall: ${FOES[by[0]].name}.</p>` : '');
  $('#oT').innerHTML = barTo() + `<button class="pill tonal" data-tree>${townCall()}</button>`;
  $('#oRh').textContent = date ? dayName(date) : 'Best vigils';
  if (date) board($('#oR'), date);
  else
    $('#oR').innerHTML = save.runs
      .slice(0, 5)
      .map(r => runRow(r, r.id === run.id))
      .join('');
  /* one thing asked at a time: the backup can wait for the next vigil */
  $('#oK').innerHTML = $('#oQ').hidden ? safeNote() : '';
  show('over');
}

/* asked once, after a vigil the answer can start with */
function askShare(end) {
  const answer = yes => {
    shareEnds(yes);
    tellEnd(end);
    $('#oQa').hidden = true;
    $('#oQt').textContent = `${yes ? 'Thank you.' : 'Nothing will be sent.'} You can change this in Settings.`;
  };
  $('#oQt').textContent =
    'May the game send where your vigils end? It helps make the nights fair. It sends how and on which night each one ended, the winter, keeper, town size, minutes, the foe that did the most harm, whether it was the daily, and the game\u2019s version. No name, and nothing that says who you are.';
  $('#oQa').hidden = $('#oQ').hidden = false;
  $('#bShareY').onclick = () => answer(true);
  $('#bShareN').onclick = () => answer(false);
}

/* ---------- the daily: the first vigil of a day sets its mark ---------- */
function scoreDaily(date, d, n, t) {
  if (!date || save.daily[date]) return false;
  save.daily[date] = { d: Math.floor(d), n, t: Math.round(t || 0) };
  for (const k of Object.keys(save.daily).sort().slice(0, -30)) delete save.daily[k];
  postDaily(date);
  return true;
}
function postDaily(day = today()) {
  if (away()) {
    if (save.daily[day]) {
      save.unsent = [...new Set([...(save.unsent || []), day])].slice(-3);
      keep();
      sendMarks();
    }
    return;
  }
  if (!store0 || !me) return;
  const days = Object.fromEntries(Object.entries(save.daily).sort().slice(-14));
  store0
    .doc('daily/' + me)
    .set({ name: (save.nick || 'Guest').slice(0, 16), days })
    .catch(() => {});
}
async function board(el, date) {
  const own = save.daily[date],
    turn = (el.turn = (el.turn || 0) + 1),
    mine = own ? [{ me: 1, who: save.nick || 'Guest', ...own }] : [],
    none = '<p style="padding:4px;color:var(--dim)">No one has kept watch today yet.</p>';
  const line = (r, i) =>
      `<div class="d ${r.me ? 'me' : ''}"><span>${i}</span><b>${esc(r.who)}</b><span>${+r.n || 0} ${+r.n === 1 ? 'night' : 'nights'}</span><span>${fmt(+r.d || 0)}</span></div>`,
    tail = t => `<p style="padding:6px 4px 0;font-size:16px;color:var(--dim)">${t}</p>`;
  const show = (rows, more = '') => {
    if (el.turn === turn)
      el.innerHTML =
        (rows.length
          ? rows
              .sort((a, b) => b.d - a.d)
              .slice(0, 20)
              .map((r, i) => line(r, i + 1))
              .join('')
          : none) + more;
  };
  show(mine);
  if (away())
    try {
      await sendMarks();
      const q = await tell2('/board', { day: date, id: boardKey() }),
        rows = (Array.isArray(q.rows) ? q.rows : []).slice(0, 50).map(r => ({
          me: r.me ? 1 : 0,
          who: String(r.name || 'Guest').slice(0, 16),
          d: +r.light || 0,
          n: +r.nights || 0,
        }));
      /* a mark brought from elsewhere is yours to see, but it was never sent from here */
      if (own && !rows.some(r => r.me) && !q.you)
        return show(
          [...rows],
          tail('Today\u2019s mark was set in another copy of the game, so it isn\u2019t on this board.'),
        );
      const low = q.you > 20 && mine[0] ? line(mine[0], +q.you) : '';
      show(rows, low + (q.total > 1 ? tail(`${fmt(+q.total)} have kept watch today.`) : ''));
      return;
    } catch {
      show(
        mine,
        tail(
          own
            ? 'The board can\u2019t be reached just now. Your mark goes up when it can.'
            : 'The board can\u2019t be reached just now.',
        ),
      );
      return;
    }
  if (!store0) return;
  try {
    const q = await Promise.race([
        store0.collection('daily').limit(300).get(),
        new Promise((_, no) => setTimeout(no, 8000)),
      ]),
      rows = [...mine];
    for (const x of q.docs) {
      if (x.id === me) continue;
      const v = x.data(),
        e = v?.days?.[date];
      if (e && Number.isFinite(e.d))
        rows.push({ who: typeof v.name === 'string' && v.name ? v.name.slice(0, 16) : 'Guest', d: e.d, n: e.n });
    }
    show(rows);
  } catch {}
}
function openDay() {
  const d = today();
  if (save.cpD && save.cpD.daily !== d) {
    bank(save.cpD);
    save.cpD = null;
    push();
  }
  const k = dayKit(d),
    own = save.daily[d],
    on = save.cpD,
    q = KEEPERS[k.keeper],
    end = NODE[k.end];
  $('#dP').textContent = dayName(d);
  $('#dK').innerHTML =
    `<img src="${keeperPic(k.keeper)}" alt=""><div><b>${q.name}, winter ${k.winter}</b><span>${q.text} Begins with ${GIFTS[k.gift].name}.</span></div>` +
    `<img src="${endPic(k.end)}" alt=""><div><b>${end.name}</b><span>${tell(end, end.max).replace(/<.?b>/g, '')}. The day\u2019s town has this landmark and all of ${BRANCH[end.b].name}, fully built. The same town, foes, gifts and bosses for everyone, so your own town sits out.</span></div>`;
  /* with no shared board there is no name to show on it */
  for (const e of ['#nickL', '#nickT']) $(e).hidden = !hasBoard();
  $('#nick').value = save.nick || '';
  $('#bDaily').textContent = on
    ? `Resume at night ${on.at === 'hearth' ? on.night + 1 : on.night}`
    : own
      ? 'Practice it again'
      : 'Begin today\u2019s vigil';
  const past = Object.entries(save.daily)
    .filter(([q]) => q !== d)
    .sort()
    .reverse()
    .slice(0, 6);
  $('#dW').innerHTML = past.length
    ? '<h3>Your past days</h3><div class="runs num">' +
      past
        .map(
          ([q, e]) =>
            `<div><b>${dayName(q).replace(/^\w+, /, '')}</b><span>${+e.n || 0} ${+e.n === 1 ? 'night' : 'nights'}</span><span>${fmt(+e.d || 0)}</span></div>`,
        )
        .join('') +
      '</div>'
    : '';
  board($('#dB'), d);
}

/* ---------- grimoire, help, keepers ---------- */
/* the foes a spell is best and worst against */
const suits = k => {
  const n = NICHE[k],
    say = g => ({ air: 'flyers', land: 'walkers', spirit: 'spirits', beast: 'beasts' })[g] || g;
  return n
    ? `<span class="bite"><i class="up">Strong on ${say(n.up)}</i><i class="no">Weak on ${say(n.down)}</i></span>`
    : '';
};
function openBook() {
  const pages = SPELL_KEYS.filter(k => opened('order') || !ORDERED[k]),
    n = pages.filter(k => save.book[k]).length,
    tot = pages.length,
    mine = G && phase !== 'title' ? G.runes : null,
    inHand = k => mine && [...k].every(x => mine.includes(x)) && k.length <= G.cap;
  $('#bkT').textContent =
    `${n} of ${tot} spells found.${mine ? ' Gold rings mark ones you could cast on this vigil.' : ' Cast a spell once to write it here.'}`;
  $('#bkP i').style.width = (n / tot) * 100 + '%';
  $('#bkL').innerHTML = [1, 2, 3, 4, 5, ...(opened('order') ? ['In order'] : [])]
    .map(z => {
      const all = pages.filter(k => (ORDERED[k] ? z === 'In order' : k.length === z)),
        have = all.filter(k => save.book[k]),
        lost = all.filter(k => !save.book[k]);
      return (
        `<h3>${['', 'One rune', 'Two runes', 'Three runes', 'Four runes', 'Five runes'][z] || z}, ${have.length} of ${all.length}</h3>` +
        (ORDERED[all[0]]
          ? '<p class="tiny">Draw these runes from left to right. In any other order they cast something else.</p>'
          : '') +
        have
          .map(
            k =>
              `<div class="sp">${runesRow(k)}<div><b>${pageText(k)[0]}</b><span>${pageText(k)[1]}</span>${suits(k)}${!PAGES[k] && tagText(k) ? `<span class="join">${tagText(k)}</span>` : ''}${hourText(k) ? `<span class="join">${hourText(k)}</span>` : ''}${JOINS[k] ? `<span class="join">${glyphSvg(k)}In one stroke, ${JOINS[k].how}</span>` : ''}${mine && G.slots.includes(k) ? `<span class="join">You cast it as ${VARIANTS[k][0]}. ${VARIANTS[k][1]}</span>` : ''}</div></div>`,
          )
          .join('') +
        (lost.length
          ? `<div class="lost">${lost
              .map(k => {
                const h = ORDERED[k] ? 0 : (k.charCodeAt(0) + k.charCodeAt(k.length - 1) * 3) % k.length;
                return `<div class="gl${inHand(k) ? ' near' : ''}">${[...k].map((x, i) => `<i>${k.length > 1 && i === h ? glyphSvg(x) : '?'}</i>`).join('')}</div>`;
              })
              .join('')}</div>`
          : '')
      );
    })
    .join('');
}
/* ---------- feats ---------- */
const featIcon = id => `<i class="badge">${icon(FEATS[id].d)}</i>`;
/* feats earned on this vigil, as a row of badges under a heading, or nothing */
const featNote = l =>
  l.length
    ? `<h3>${l.length > 1 ? 'Feats' : 'Feat'} earned</h3><div class="chips">${l.map(q => `<span class="feat">${featIcon(q.id)}${FEATS[q.id].name}</span>`).join('')}</div>`
    : '';
const featCount = () => `${Object.keys(save.feats).length} of ${Object.keys(FEATS).length}`;
const featList = () =>
  '<p class="tiny">Lasting badges for playing well. Each keeps the highest winter you have done it in. Winter 0, boss practice and tests do not count.</p>' +
  Object.entries({ night: 'In one night', boss: 'Against a boss', winter: 'Over a whole winter' })
    .map(
      ([when, title]) =>
        `<h3>${title}</h3>` +
        Object.keys(FEATS)
          .filter(id => FEATS[id].when === when)
          .map(id => {
            const w = save.feats[id];
            return `<div class="g${w ? ' feat' : ''}">${featIcon(id)}<div><b>${FEATS[id].name}</b><span>${FEATS[id].text()}</span>${w ? `<em>${winterName(w)}</em>` : ''}</div></div>`;
          })
          .join(''),
    )
    .join('');
/* ---------- requests ---------- */
const villagerPic = id => picture('v' + id, 52, 52, () => person(c, 26, 49, 3.9, ASKS[id].b, 1, 0, false));
const keepsakePic = id =>
  picture('g' + id, 52, 52, () => {
    c.translate(26, 45);
    c.scale(1.5, 1.5);
    paint(c, keepsakeArt(id), paints(BRANCH[ASKS[id].b].c));
  });
const endPic = id =>
  picture('e' + id, 64, 76, () => {
    c.translate(32, 60);
    c.scale(0.8, 0.8);
    paint(c, art(id, NODE[id].max), paints(NODE[id].c));
  });
const manyRibbons = n => `${fmt(n)} ${n === 1 ? 'ribbon' : 'ribbons'}`,
  ribbonPic = icon(
    'M12 9.500 4 4.500v10l8-3.500 8 3.500v-10zM10.500 12.800 7 21.500l3.200-1.200L12 16l1.800 4.300 3.200 1.200-3.500-8.700z',
  );
const askCall = () => (opened('asks') ? 'Requests and feats' : 'Feats');
const askCount = () => `${keepsakes().length} of ${Object.keys(ASKS).length}`;
/* requests met on this vigil, each with its keepsake, or nothing */
const askNote = l =>
  l.length
    ? `<h3>Thanks from the town</h3><div class="chips">${l.map(q => `<span><img src="${keepsakePic(q.id)}" alt="">${ASKS[q.id].gift}, ${q.level > 1 ? `level ${q.level}` : `from ${ASKS[q.id].who}`}</span>`).join('')}</div>`
    : '';
/* ribbons brought in by the requests in l and by n goals */
const ribbonNote = (l, n) => {
  const got = l.reduce((t, q) => t + askPay(q.level), n * TUNE.ribbon.goal);
  return got
    ? `<h3>For outfits, in Town</h3><div class="chips"><span>${ribbonPic}${manyRibbons(got)}</span></div>`
    : '';
};
const tonightNote = () => {
  const now = l => l.filter(q => q.night === G.night);
  return (
    featNote(now(G.feats)) + askNote(now(G.asks)) + ribbonNote(now(G.asks), G.met.filter(n => n === G.night).length)
  );
};
/* the open requests that the night ahead could move along: first those about a foe that is coming, and two at most */
const askAhead = see =>
  openAsks()
    .filter(id => !ASKS[id].kind || see.kinds[ASKS[id].kind])
    .sort((a, b) => !ASKS[a].kind - !ASKS[b].kind)
    .slice(0, 2)
    .map(id => {
      const { k, n, need } = askAt(id);
      return `<p class="ask"><img src="${villagerPic(id)}" alt=""><span>${ASKS[id].who} asks: ${askText(id, k + 1)}, <i>${n} of ${need}</i></span></p>`;
    })
    .join('');
/* those that strengthen speak in percent, the others in plain numbers */
const aidText = id => aidBy(id).text(+(powerOfAid(id) * (aidBy(id).on ? 100 : 1)).toFixed(4));
/* all there is to work toward: the open requests, then the keepsakes and feats they and good play have brought, folded */
function openAskList() {
  const met = keepsakes();
  const asks = opened('asks');
  $('#asH').textContent = askCall();
  $('#asT').hidden = !asks;
  $('#asT').textContent =
    'Small favors for the people you guard. There is no hurry, and they count in every vigil. Each comes back asking a little more.';
  $('#asL').innerHTML =
    openAsks()
      .map(id => {
        const a = ASKS[id],
          { k, n, need } = askAt(id);
        return `<div class="g"><img src="${villagerPic(id)}" alt=""><div><b>${a.who}${k ? `, level ${k + 1}` : ''}</b><span>\u201c${a.says}\u201d</span><em>${askText(id, k + 1)}</em><div class="bar"><i style="width:${(n / need) * 100}%"></i></div><span class="num">${n} of ${need}, for ${manyRibbons(askPay(k + 1))}</span></div></div>`;
      })
      .join('') +
    (asks
      ? folded(
          `Keepsakes, ${askCount()}`,
          met.length
            ? `<p class="tiny">In Town, choose a building and set one beside it. Each keepsake has a power of its own, and only suits some buildings. Each town has room for ${TUNE.aid.out} beside its buildings. A higher level helps more, up to level ${TUNE.aid.top}.</p>${met.map(id => `<div class="g"><img src="${keepsakePic(id)}" alt=""><div><b>${ASKS[id].gift}, level ${askLevel(id)}</b><span>${aidText(id)}.</span></div></div>`).join('')}`
            : '<p class="tiny">Each request met leaves a keepsake with a power that helps your buildings.</p>',
        )
      : '') +
    folded(`Feats, ${featCount()}`, featList());
}
/* ---------- relics ---------- */
const relicText = (k, lv) => RELICS[k].text(TUNE.relic[k].by[lv - 1]),
  relicWhen = b => RELIC_OF[b].when(TUNE.relic[b]),
  relicIcon = k => icon(RELIC_OF[RELICS[k].of].d);
/* how far a relic is toward its next level */
const relicWay = at => {
  const { need, top } = TUNE.relic,
    lv = Math.floor(at);
  return lv < top
    ? `${Math.round((at - lv) * need[lv - 1])} of ${need[lv - 1]} toward level ${lv + 1}`
    : 'As strong as it gets';
};
/* after a boss: the three versions of its relic, to pick one, or once that is done the only time in a vigil that those in hand can be changed */
const relicNote = () => {
  const t = G.trophy,
    other = Object.keys(G.hoard).length
      ? `<button class="text" data-relics>${t?.pick ? 'See the relics you have' : 'Choose relics'}</button>`
      : '';
  if (!bossNight(G.night)) return '';
  if (!t?.pick)
    return other && `<div class="note"><b>Relics</b>You can change what you wear before the next night.${other}</div>`;
  return `<div class="trio"><p><b>${FOES[t.of].name} left a relic</b>Take one in place of a gift. All three wait for the same thing: ${relicWhen(t.of)}${Object.keys(G.relics).length >= TUNE.relic.slots && !versions(t.of).some(k => G.relics[k]) ? ' Your slots are full, so take one off to wear it.' : ''}</p>${versions(
    t.of,
  )
    .map(k => {
      const at = raised(k, t.n),
        lv = Math.floor(at),
        was = levelOf(k);
      return `<button class="card${t.pick === k ? ' sel' : ''}" data-v="${k}" aria-pressed="${t.pick === k}"><i class="ic">${relicIcon(k)}</i><div><b>${RELICS[k].name}</b><span>${relicText(k, lv)}</span><em>${was ? (lv > was ? `Level ${was} to ${lv}` : `Level ${lv}`) : 'New'}. ${relicWay(at)}</em></div></button>`;
    })
    .join('')}${other}</div>`;
};
/* whether relics are being chosen in a vigil, from those in hand, or for the next one, from all ever won */
const midVigil = () => phase === 'hearth' || phase === 'won';
function openRelics() {
  const { slots } = TUNE.relic,
    mid = midVigil(),
    on = k => (mid ? !!G.relics[k] : save.relic === k),
    n = Object.keys(G?.relics || {}).length,
    full = mid && n >= slots;
  $('#rlT').textContent = mid
    ? `You wear ${n} of ${slots}, and one version of each. ${full ? 'Take one off to make room for another.' : 'Tap one to wear it.'} You can change them again after the next boss.`
    : `Choose one to begin with. Each boss you fell lets you take one of three versions of its relic, or make one you have stronger, and you can wear ${slots} at once. The daily is played without relics, and neither it nor winter 0 brings any.`;
  $('#rlL').innerHTML = Object.keys(RELIC_OF)
    .map(b => {
      const l = versions(b).filter(k => !mid || G.hoard[k]);
      if (!l.length) return '';
      if (!met(b) && !l.some(levelOf))
        return `<div class="g"><img src="${foePic(b)}" alt=""><div><b>Not met yet</b><span>Fell this boss to win its relic${FOES[b].winter ? `. It comes from winter ${FOES[b].winter}` : ''}.</span></div></div>`;
      return `<h3>${RELIC_OF[b].name}</h3><p>${relicWhen(b)}</p>${l
        .map(k => {
          const lv = mid ? G.hoard[k] : levelOf(k),
            text = `<span><b>${RELICS[k].name}${lv ? `, level ${lv}` : ''}</b><span>${relicText(k, lv || 1)}</span>`;
          return lv
            ? `<button class="g" data-k="${k}" aria-pressed="${on(k)}" ${full && !l.some(on) ? 'disabled' : ''}>${relicIcon(k)}${text}<em>${on(k) ? (mid ? 'Worn. ' : 'You begin with this. ') : ''}${relicWay(save.relics[k] || lv)}</em></span></button>`
            : `<div class="g off">${relicIcon(k)}${text}<em>${FOES[b].name} can leave it</em></span></div>`;
        })
        .join('')}`;
    })
    .join('');
}
$('#rlL').onclick = e => {
  const k = e.target.closest('[data-k]')?.dataset.k;
  if (!k) return;
  if (midVigil()) {
    if (G.relics[k]) delete G.relics[k];
    else putOn(k);
    checkpoint(phase);
  } else {
    save.relic = save.relic === k ? '' : k;
    push();
  }
  tone(SCALE[4], 0.07, 0.7, 'triangle');
  openRelics();
};
for (const id of ['#heF', '#wF'])
  $(id).onclick = e => {
    const k = e.target.closest('[data-v]')?.dataset.v;
    if (k) {
      G.trophy.pick = k;
      checkpoint(phase);
      tone(SCALE[4], 0.07, 0.7, 'triangle');
      $(id).innerHTML = relicNote() + tonightNote();
      return;
    }
    if (!e.target.closest('[data-relics]')) return;
    openRelics();
    show('relics', open());
  };
/* the slots on the sheet where a mage is chosen: the relic to begin with, and those still to be won */
const slotRow = () => {
  const k = save.relic;
  return (
    (k ? `<span>${relicIcon(k)}${RELICS[k].name}</span>` : '<span class="off">Choose one</span>') +
    '<span class="off">From a boss</span>'.repeat(TUNE.relic.slots - 1)
  );
};
/* the keepsakes that could stand beside the chosen building, and what each would do there */
function openKeep() {
  const b = build(),
    here = b.by[star],
    back = purse(moved(b, star)),
    fit = keepsakes().filter(id => fitsAt(id, star, b.r)),
    rest = keepsakes().length - fit.length,
    out = Object.keys(b.by).filter(q => b.r[q]),
    at = id => out.find(q => b.by[q] === id),
    full = !here && out.length >= TUNE.aid.out;
  $('#kpH').textContent = `Beside the ${NODE[star].name}`;
  $('#kpT').textContent =
    `${out.length} of ${TUNE.aid.out} are set beside buildings in this town. ` +
    (full ? 'Move one of them here, or take one back to the square first.' : 'Move them as often as you like.') +
    (rest ? ` ${rest} more ${rest > 1 ? 'do' : 'does'} not suit this building.` : '');
  $('#kpL').innerHTML =
    (here
      ? `<button class="pill tonal" data-k="" ${back < 0 ? 'disabled' : ''}>${back < 0 ? `Taking it back needs ${folk(-back)} free` : 'Take it back to the square'}</button>`
      : '') +
    fit
      .sort((p, q) => !at(p) - !at(q))
      .map(id => {
        const { here: say, on } = aidBy(id),
          short = Math.max(0, -purse(moved(b, star, id))),
          l = on
            ? aided(id, star, b.r)
                .map(q => NODE[q].name)
                .join(', ')
            : say(star, powerOfAid(id));
        return `<button class="g" data-k="${id}" aria-pressed="${id === here}" ${short || (full && !at(id)) ? 'disabled' : ''}><img src="${keepsakePic(id)}" alt=""><span><b>${ASKS[id].gift}, level ${askLevel(id)}</b><span>${aidText(id)}.</span><em>Here: ${l}</em>${at(id) && id !== here ? `<span>Now beside the ${NODE[at(id)].name}</span>` : ''}${short ? `<span>Moving it needs ${folk(short)} free</span>` : ''}</span></button>`;
      })
      .join('');
}
$('#kpL').onclick = e => {
  const q = e.target.closest('[data-k]');
  if (!q || q.disabled) return;
  save.builds[save.build] = moved(build(), star, q.dataset.k);
  saveTree();
  wake();
  chime(2, 5);
  shut();
  tree();
};
const FOE_LIST = [
  'wisp',
  'moth',
  'owl',
  'wraith',
  'garg',
  'thistle',
  'nightjar',
  'mote',
  'root',
  'husk',
  'puff',
  'hexer',
  'hound',
  'door',
  'toad',
  'badger',
  'boulder',
  'pot',
  'snail',
  'mole',
  'elder',
  'moonless',
  'sunless',
];
const bites = (up, no, never) =>
  `<span class="bite">${up ? `<i class="up">${[...up].map(x => glyphSvg(x)).join('')} bite${up.length > 1 ? '' : 's'}</i>` : ''}${no ? `<i class="no">${[...no].map(x => glyphSvg(x)).join('')} ${never ? 'never' : 'barely'}</i>` : ''}</span>`;
const foeRow = k => {
  const f = FOES[k],
    b = BODIES[f.body];
  return `<div class="g"><img src="${foePic(k)}" alt=""><div><b>${f.name}</b><span>${f.text || f.hint + (f.air ? '. Flies' : '') + '.'}${f.winter ? ` Comes from winter ${f.winter}.` : ''}</span>${b ? `<span>${b.name}${f.build ? ', ' + f.build : ''}</span>` + bites(b.up, b.down || b.none, b.none) : ''}</div></div>`;
};
const strokeRow = (k, text) => {
  const { name, how } = formOf(k);
  return `<div class="g">${glyphSvg(k)}<div><b>${name}</b><span>${how[0].toUpperCase() + how.slice(1)}. ${text}</span></div></div>`;
};
/* what a spell does with tags, in words */
const tagText = k => {
  if (!opened('tags')) return '';
  const { meets, leaves } = actsAs(k),
    tags = [...leaves].filter(r => TAGS[r]);
  if (tags.length) return `${tags.map(tagSvg).join('')}Leaves foes ${tags.map(r => TAGS[r].name).join(' and ')}`;
  return !meets ? '' : meets === 'G' ? 'Spreads Burning, Wet and Seeded' : 'Sets off the tag on any foe';
};
/* every tag, and then every reaction, by the tag and the element that meets it */
const tagList = () =>
  Object.entries(TAGS)
    .map(
      ([k, t]) =>
        `<div class="g">${tagSvg(k)}<div><b>${t.name}, from ${RUNES[k].name}</b><span>${t.text}. With ${TUNE.tag.most} stacks, ${t.full[0]}: ${t.full[1]}.</span></div></div>`,
    )
    .join('') +
  Object.values(REACTIONS)
    .map(
      r =>
        `<div class="g pair">${tagSvg(r.on[0][0])}${glyphSvg(r.on[0][1])}<div><b>${r.name}${r.bad ? ', costs you' : ''}</b><span>${r.on.map(([a, b]) => `${RUNES[b].name} on ${TAGS[a].name}`).join(', or ')}. ${r.text}.</span></div></div>`,
    )
    .join('');
/* the foes a winter brings, bosses aside */
const newFoes = w =>
  Object.values(FOES)
    .filter(f => (f.w || f.shy) && f.winter === w)
    .map(f => `New foe: ${f.name}.`);
function openHow() {
  const s = p =>
    `<svg viewBox="0 0 48 48" fill="none" stroke="#fbf1de" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  /* needs: the part of the game it tells of, in OPENS, if that is not there from the start */
  const list = l =>
    l
      .filter(([, , , needs]) => !needs || opened(needs))
      .map(([i, b, t]) => `<div class="g">${i}<div><b>${b}</b><span>${t}</span></div></div>`)
      .join('');
  const basics = [
    [
      s('<path d="M8 36 24 10l16 26"/><circle cx="40" cy="36" r="4" fill="#ffe08a" stroke="none"/>'),
      'Draw a rune',
      'One stroke, any size, anywhere. Time slows while you draw. It joins the chain above your keeper. Tap a rune in the chain, or your keeper, to take it back, and one in the bottom row to see how it is drawn.',
    ],
    [
      s('<circle cx="24" cy="24" r="5" fill="#ffe08a" stroke="none"/><circle cx="24" cy="24" r="16"/>'),
      'Tap to cast',
      'The whole chain goes at once, where you tap. Any mix works, and more runes make much bigger spells. Most spells are small, and bursts and stones hit twice as hard at the middle. A tap with no rune is a spark, a little harm to one foe. Let it gather for a moment between taps.',
    ],
    [
      s('<circle cx="24" cy="24" r="17"/><path d="M16 31l8-14 8 14" stroke="#ff9670"/>'),
      'Match the mark',
      'The rune on a foe is what hurts it: twice as much. It lights up when your chain holds it. Some waves wear no mark and have less health. Go by what their kind minds most.',
    ],
    [
      s(
        '<rect x="5" y="14" width="38" height="20" rx="10"/><path d="M12 27l4-7 4 7" stroke="#ff9670"/><path d="M28 20l4 7 4-7" stroke="#8fd8f7"/>',
      ),
      'Break the seal',
      'A row of runes is a seal. Only one spell that holds all of them opens it. Plates stacked behind it each take a spell of their own. A square gold frame wants those runes and nothing more.',
    ],
    [
      s('<circle cx="24" cy="24" r="16" stroke-dasharray="18 7"/><path d="M24 15v9l6 5"/>'),
      'Mix your runes',
      'Different runes in one spell make it stronger. Changing spells from cast to cast helps too. The same one again and again wears out, and each repeat takes about two casts of other spells to make up for. Each change also builds harmony, which multiplies your light until the wall is hurt.',
    ],
    [
      s('<path d="M10 40V14l5 4 4-6 5 6 5-6 4 6 5-4v26z"/><path d="M10 33h28"/>'),
      'Win at night 8',
      'Every fourth night brings a boss. Fell the one of night 8 and the winter is won. Then go on into endless, where every eight nights is another winter, or begin the next one.',
    ],
  ];
  const fight = [
    [
      s('<path d="M24 8v32M12 40h24M10 14h28"/><path d="M10 14 4 28h12zM38 14l-6 14h12z"/>'),
      'Pick the right spell',
      `Nearly every spell is ${pct(TUNE.niche.up - 1)} stronger on one kind of foe and ${pct(1 - TUNE.niche.down)} weaker on another. Spells of the sky suit flyers, and spells of the earth suit walkers. Others suit what a foe is made of. The grimoire shows both for each spell you know, and the lists below say what each foe is.`,
    ],
    [
      s('<circle cx="11" cy="30" r="5"/><circle cx="33" cy="22" r="11"/><path d="M11 18c3-6 7-9 12-9"/>'),
      'Short or large',
      `Quick foes, such as moths and hounds, slip most of a large spell, but one or two runes hit them ${TUNE.build.quick[0]} times as hard. Chill or freeze them and they slip nothing. Heavy foes, such as Husks and Gargoyles, shrug off half of a short spell and take ${pct(TUNE.build.heavy[1] - 1)} more from three runes or more. Against a crowd, large spells reach the most. A sturdy foe larger than its kind has more health, goes slower and leaves more light.`,
    ],
    [
      s(
        '<circle cx="24" cy="24" r="17" stroke="#ff9a8c"/><path d="M16 31l8-14 8 14"/><path d="M12 36 36 12" stroke="#ff9a8c"/>',
      ),
      'Keep off the crossed rune',
      'From winter 6 a few foes wear runes struck through. Leave those out of the spell: they shake motes out of a Soot pot, and a Rune snail shrugs the whole spell off. They turn red while your chain holds one.',
    ],
    [
      s('<path d="M6 18h26a6 6 0 1 0-6-6M6 26h34M6 34h20a5 5 0 1 1-5 5"/>'),
      'Push back once',
      'Spells that throw foes back share one strength. The second in a row throws half as far, the third not at all, until you cast something else or wait a few seconds. A foe thrown far enough digs in for good. Foes that walk ignore spells made only of Gale.',
    ],
    [
      s(
        '<path d="M14 40l3-24 7-6 7 6 3 24z"/><path d="M20 30l4-8 4 8" stroke="#ff9670"/><path d="M39 10l4 4M42 22h5M5 10l4 4"/>',
      ),
      'Draw some in order',
      `A few spells of three or four runes need them drawn in one order, and the same runes in another order cast something else. A rune on both sides of Moon, such as Ember, Moon, Ember, stays in your hand: the next ${TUNE.hold.shots} taps with no rune drawn throw it. A rune on both sides of Metal raises a turret that throws it at what comes near, so mind where it stands. Add a fourth rune, such as Ember, Moon, Ember, Frost, and both are thrown together, which breaks seals of two runes. Gale, Stone, Moon makes flyers walk, and Moon, Stone, Gale makes walkers fly, for ${TUNE.flip.last} seconds. A Moongate, Moon, Storm, Storm, Moon, takes a second tap to say where it leads, and carries ${TUNE.gate.most} foes. Bosses and elders are too heavy to be moved so. The name above your keeper shows what the chain will cast.`,
      'order',
    ],
    [
      s('<path d="M14 42l3-26h14l3 26zM10 16h28M19 16l5-9 5 9"/>'),
      'Build with Metal',
      `Most spells of Metal and another rune raise a construct that works by itself: turrets, fans, pylons and more. ${['', 'One', 'Two', 'Three', 'Four'][TUNE.works.most]} can stand at once, and only one turret of each rune, so a new one takes the place of the oldest. Heavy foes, elders and bosses that walk into one knock it down. An Anvil makes the next one last, a Trellis makes those beside it reach farther, and a Dynamo makes all of them work twice as fast.`,
    ],
    [
      s('<path d="M24 42V22C12 22 8 14 8 6c10 0 16 5 16 14 0-7 5-12 16-12 0 9-5 16-16 16"/>'),
      'Prepare with Plant',
      `Plant does little harm. It holds foes that walk, or readies the ground: what it grows spreads for a few seconds, so cast it early. Light Tinder with Ember, or cast a great spell on a Bloom. On a foe with a Plant mark, Plant opens the mark, and your next spell of any rune hits twice as hard. Flyers ignore most of it, and bosses shake it off sooner.`,
    ],
    [
      s('<path d="M31 9a17 17 0 1 0 8 23A14 14 0 0 1 31 9z"/><path d="M38 8v8M34 12h8"/>'),
      'Watch the sky',
      (opened('events')
        ? 'Now and then a night brings an event, such as a blizzard or a full moon. It makes spells that hold either of two runes stronger, and those runes glow in the bottom row. The gift screen tells you the day before. '
        : '') +
        'The hour matters: a spell of Sun alone is strongest as the moon rises and sets and weakest when it is highest, and a spell of Moon alone is the other way round. On a boss night the moon stands still and neither changes.',
    ],
  ];
  const tags = [
    [
      tagSvg('F'),
      'Read the tags',
      `A spell leaves a tag on each foe it does not fell: the sign beside the foe, with a dot for each stack. Each different spell of the same element adds a stack, up to ${TUNE.tag.most}, and the last one sets off something stronger. The same spell again adds none. A tag fades after ${TUNE.tag.last} seconds.`,
    ],
    [
      s('<circle cx="24" cy="24" r="10"/><path d="M24 4v6M24 38v6M4 24h6M38 24h6"/>'),
      'Set them off',
      'When another element meets the right tag, the two react. A tag glows when the runes in your hand would set it off. More stacks make a reaction reach farther or last longer. If the two do not react, the new tag takes the place of the old. A foe that was just held shrugs off the next hold for a few seconds.',
    ],
    [
      s('<path d="M6 18h26a6 6 0 1 0-6-6M6 26h34M6 34h20a5 5 0 1 1-5 5"/>'),
      'Know what a spell leaves',
      'The sign before the name of a spell shows the tag it leaves. A spell with a name follows its theme. Any other mix goes by the rune it holds most of, and in a tie by either of them. Gale leaves no tag.',
    ],
  ];
  const town = [
    [
      s('<path d="M24 6v36M18 12l6-6 6 6M18 36l6 6 6-6M6 24h36M12 18l-6 6 6 6M36 18l6 6-6 6"/>'),
      'Choose by swiping',
      'On the title screen, swipe left or right to change your mage, and up or down for a harder or calmer winter. Tap the mage\u2019s name to see them all.',
    ],
    [
      s('<path d="M8 38V24l10-9 10 9v14zM28 38V28l7-6 7 6v10zM16 38v-7h4v7"/>'),
      'Build the town',
      'The light you keep draws settlers. They build, and every building helps each vigil after. A cross street joins each two neighboring districts, with a building where the ways meet. The wall you hold in a vigil is the town\u2019s own. Nothing mends it during a night. The masons work between nights.',
    ],
    [
      s('<path d="M12 42V8M12 10h22l-6 8 6 8H12"/>'),
      'Meet the goal',
      'Each night has one small goal, under the wall\u2019s bar. Meeting it brings extra light' +
        (opened('asks') ? ' and a ribbon' : '') +
        ', missing it costs nothing. The gift screen shows the next one, and who is coming.',
    ],
    [
      s('<path d="M7 10h34v22H24l-9 8v-8H7z"/><path d="M15 18h18M15 25h11"/>'),
      'Requests',
      'Three people in the town each have a small favor to ask. Each thanks you with a keepsake and ribbons, then asks for a little more. In Town, set a keepsake beside a building to help it. Find them in Town, under Runs, or when paused.',
      'asks',
    ],
    [
      s('<circle cx="24" cy="18" r="11"/><path d="M17 27l-4 15 11-6 11 6-4-15"/>'),
      'Feats',
      'Lasting badges for playing well. Find them under Runs, or when paused.',
    ],
    [
      s('<path d="M24 6 38 20 24 42 10 20z"/><path d="M10 20h28M18 20l6 22 6-22"/>'),
      'Wear relics',
      `Every boss you fell leaves a relic in place of that night\u2019s gift, and you pick one of its three versions. They all wait for the same thing and answer it differently. Picking one you have makes it stronger, up to level ${TUNE.relic.top}, and faster the further it is behind your best. A vigil begins with one relic of all you have ever won, chosen where you choose your mage. You can wear ${TUNE.relic.slots} at once, one version of each, and change them right after a boss.`,
      'relics',
    ],
    [
      s('<path d="M6 20 24 8l18 12v22H6z"/><path d="M15 42V26h18v16M15 33h18"/>'),
      'Choose a loadout',
      `The Storehouse in ${BRANCH[MENUS.depot.b].name} holds six things, such as a raised rune or two wards. Every vigil from that town begins with the one you choose.`,
    ],
    [
      s('<path d="M24 20 9 11v20l15-8 15 8V11z"/><path d="M22 25l-7 17M26 25l7 17"/>'),
      'Dress your mage',
      `Nightly goals and town requests bring ribbons. Spend them on robes, scarves, hats and lights at the Tailor in ${BRANCH[MENUS.tailor.b].name}, and on small friends and their clothes at the Pet house in ${BRANCH[MENUS.pets.b].name}. Once one has opened, Customize, where you choose your mage, leads there too. They change only looks.`,
      'asks',
    ],
  ];
  const foes = l => l.map(foeRow).join('');
  $('#hL').innerHTML =
    list(basics) +
    folded(
      'Runes',
      [...ORDER]
        .map(k =>
          strokeRow(k, RUNES[k].text + (isOpen(k) ? '' : ` Can be learned once winter ${RUNES[k].after} is won.`)),
        )
        .join('') +
        `<p class="tiny">A vigil holds ${TUNE.runes} of them, and learns one of two after every other night until then.</p>`,
    ) +
    folded('Fight better', list(fight)) +
    (opened('tags') ? folded('Tags and reactions', list(tags) + tagList()) : '') +
    folded(
      'Two runes in one stroke',
      '<p class="tiny">Quicker once practiced, and just as strong. Draw a rune twice without lifting, or add a loop for Sun. You need to know both runes.</p>' +
        Object.keys(JOINS)
          .map(k => strokeRow(k, `${[...k].map(x => RUNES[x].name).join(' and ')}.`))
          .join(''),
    ) +
    folded('Town and rewards', list(town)) +
    folded(
      'Foes that fly',
      `<p class="tiny">They pass over walls, pools and quakes. Only a wall of light stops them. ${bites('GZ', 'S')}</p>` +
        foes(FOE_LIST.filter(k => FOES[k].air)),
    ) +
    folded(
      'Foes that walk',
      '<p class="tiny">Walls hold them, and pools and quakes hurt them. Cast a wall again while it stands and it moves to where you tap, with the time it has left. Once it fades, the spell raises a new one. A Canyon only holds them until they leap, but it stops Delvers, and a spell of one rune alone cast into it fills it with that element.</p>' +
        foes(FOE_LIST.filter(k => !FOES[k].air)),
    ) +
    folded('Bosses', foes(Object.keys(FOES).filter(k => FOES[k].boss === 1)));
}
/* the title carries the name of whoever was chosen */
function choose(id) {
  save.keeper = id;
  save.seen.mage = 1;
}
/* three quick taps on the title bring the secret keeper */
let knocks = 0,
  knockT = 0;
$('#title h1').onclick = () => {
  const now = performance.now();
  knocks = now - knockT < 900 ? knocks + 1 : 1;
  knockT = now;
  if (knocks < 3) return;
  knocks = 0;
  const met = save.seen.trae;
  save.seen.trae = 1;
  choose('trae');
  push();
  wake();
  showTitle();
  if (!met) $('#best').textContent = 'Trae the Salvator joins you';
  chime(2, 4, 6, 8);
};
/* what the player's own mage knows and varies */
const madeText = () => {
  const { runes, slots } = save.made;
  return `Knows ${listed([...runes].map(r => RUNES[r].name))}.${slots.length ? ` Casts ${listed(slots.map(k => `${VARIANTS[k][0]} for ${SPELLS[k][0]}`))}.` : ''}`;
};
function openKeepers() {
  $('#kL').innerHTML = keepersKnown()
    .map(([id, k]) => {
      const off = locked(id);
      return `<button data-k="${id}" class="${save.keeper === id ? 'sel' : ''}${off ? ' off' : ''}"><img src="${keeperPic(id)}" alt="">${k.name}</button>`;
    })
    .join('');
  const k = KEEPERS[save.keeper];
  $('#kT').innerHTML = `<b>${k.name}</b>${k.made ? madeText() : k.text}`;
  $('#bMade').hidden = !k.made;
  $('#bLooks').hidden = !Object.keys(MENUS).some(menuOpen);
  $('#kA').hidden = !k.packs;
  $('#kAL').innerHTML = [...ORDER]
    .map(
      r =>
        `<button data-r="${r}" aria-pressed="${k.runes.includes(r)}" ${isOpen(r) ? '' : 'disabled'}>${glyphSvg(r)}${RUNES[r].name}</button>`,
    )
    .join('');
  /* with no other plan to change to, there is nothing to choose */
  $('#kP').hidden = !save.builds.some((b, i) => i !== save.build && idsOf(b.r).length);
  $('#kB').innerHTML = buildRow();
  $('#kR').hidden = !Object.keys(save.relics).length;
  $('#bRelics').innerHTML = slotRow();
  /* deep winters stay out of sight until winter 10 is won, then take the place of the ten while the switch is on */
  const deep = save.winter > 10;
  $('#dpL').hidden = save.beat < 10;
  $('#dpI').checked = deep;
  $('#wL').classList.toggle('deep', deep);
  $('#wL').innerHTML = Array.from({ length: deep ? TOP - 10 : 11 }, (_, i) => (deep ? i + 11 : i))
    .map(
      w =>
        `<button data-w="${w}" class="${save.winter === w ? 'sel' : ''}${w > topWinter() ? ' off' : ''}" aria-pressed="${save.winter === w}" aria-label="${winterName(w)}${w > topWinter() ? ', not open yet' : ''}">${deep ? w - 10 : w}</button>`,
    )
    .join('');
  tellW(save.winter);
}
/* a rune tapped is left behind, and the one left behind longest comes along again */
$('#kAL').onclick = e => {
  const r = e.target.closest('[data-r]')?.dataset.r;
  if (!r || save.aside.includes(r)) return;
  save.aside = asideOf(r + save.aside).join('');
  tone(RUNES[r].note, 0.05, 0.4, 'triangle');
  push();
  openKeepers();
};
/* ---------- the player's own mage ---------- */
let inMaking = []; /* the runes chosen so far. They are kept once there are enough */
/* changes the player's own mage */
function make(part) {
  save.made = madeOf({ ...save.made, ...part, t: Date.now() });
  push();
}
function openMade() {
  inMaking = [...save.made.runes];
  $('#mdN').value = save.made.name;
  tellMade();
}
function tellMade() {
  const { runes: most, slots } = TUNE.made,
    left = most - inMaking.length,
    on = k => save.made.slots.includes(k),
    n = save.made.slots.length;
  $('#mdR').innerHTML = [...ORDER]
    .filter(r => isOpen(r) || inMaking.includes(r))
    .map(
      r =>
        `<button data-r="${r}" aria-pressed="${inMaking.includes(r)}" ${!left && !inMaking.includes(r) ? 'disabled' : ''}>${glyphSvg(r)}${RUNES[r].name}</button>`,
    )
    .join('');
  $('#mdT').textContent = left
    ? `Choose ${left === 1 ? 'one more' : `${left} more`}.`
    : 'Tap one to take it off and choose another. More can be learned in a vigil, as ever.';
  $('#mdH').textContent = `Variations, ${n} of ${slots}`;
  $('#mdL').innerHTML = left
    ? ''
    : variable(inMaking)
        .map(k =>
          save.book[k]
            ? `<button class="g" data-k="${k}" aria-pressed="${on(k)}" ${n >= slots && !on(k) ? 'disabled' : ''}>${runesRow(k)}<span><b>${VARIANTS[k][0]}</b><span>${VARIANTS[k][1]}</span><em>${on(k) ? 'Cast in' : 'In'} place of ${SPELLS[k][0]}</em></span></button>`
            : `<div class="g">${runesRow(k)}<div><b>Not found yet</b><span>Cast the spell of these runes once to vary it.</span></div></div>`,
        )
        .join('');
}
$('#mdN').oninput = e => {
  const name = nameFrom(e.target.value);
  if (e.target.value !== name) e.target.value = name;
  save.made = { ...save.made, name, t: Date.now() };
  keep();
};
$('#mdN').onchange = push;
$('#mdR').onclick = e => {
  const r = e.target.closest('[data-r]')?.dataset.r;
  if (!r) return;
  inMaking = inMaking.includes(r) ? inMaking.filter(q => q !== r) : [...inMaking, r];
  if (inMaking.length === TUNE.made.runes) make({ runes: inMaking.join('') });
  tone(RUNES[r].note, 0.05, 0.4, 'triangle');
  tellMade();
};
$('#mdL').onclick = e => {
  const k = e.target.closest('[data-k]')?.dataset.k;
  if (!k) return;
  const l = save.made.slots;
  make({ slots: l.includes(k) ? l.filter(q => q !== k) : [...l, k] });
  tone(SCALE[4], 0.07, 0.7, 'triangle');
  tellMade();
};
/* ---------- customization: outfits, friends and what the Storehouse holds, a tab for each building in MENUS ---------- */
const TABS = { mage: 'Outfits', pet: 'Pets', kit: 'Loadout' },
  menuOf = tab => Object.keys(MENUS).find(id => MENUS[id].tab === tab),
  slotsOf = tab => Object.keys(OUTFIT).filter(s => OUTFIT[s].tab === tab);
let tabNow = 'mage',
  slotNow = 'cut',
  dressing = 'hazel' /* whose outfit is open. Looking at one does not choose them for the vigil */,
  shown = null; /* that mage, and the outfit to draw them in */
/* who wears the pieces of a slot: the mage, or their friend, if they have one */
const wearer = (slot = slotNow) => (OUTFIT[slot].pet ? wornBy(dressing).pal : dressing);
/* the mage on the outfit screen moves as they do on the wall. The pets tab looks closer at their friend */
function lookDraw() {
  if (open() !== 'looks' || tabNow === 'kit' || !shown) return;
  const was = c,
    pal = tabNow === 'pet' && shown[1].pal;
  c = $('#lkI').getContext('2d');
  c.setTransform(2, 0, 0, 2, 0, 0);
  c.clearRect(0, 0, 150, 168);
  try {
    keeperDraw(...(pal ? nearPal(pal, 70, 95, 2.6) : [76, 137, 1.4]), shown[0], 1, 0, 0, 0, shown[1]);
  } finally {
    c = was;
  }
}
/* why a tab cannot be used yet, and the way to its building */
const shutTab = id => {
  const { name, b, needs } = MENUS[id];
  return `<div class="note"><b>${name}, ${BRANCH[b].name}</b>${needs && !opened(needs) ? `Comes once winter ${OPENS[needs].after} is won.` : `This opens with the ${name}, in the middle of ${BRANCH[b].name}.`}<button class="text" data-see="${id}">Show it in town</button></div>`;
};
/* tried: a piece looked at but not owned, shown on the keeper and only worn once it is bought */
function openLooks(tried) {
  const id = menuOf(tabNow),
    shut = !menuOpen(id);
  $('#lkM').innerHTML = Object.entries(TABS)
    .map(
      ([k, name]) =>
        `<button data-t="${k}" class="${k === tabNow ? 'sel' : ''}" aria-pressed="${k === tabNow}">${name}</button>`,
    )
    .join('');
  $('#lkB').hidden = shut || tabNow === 'kit';
  $('#lkR').hidden = tabNow === 'kit';
  $('#lkR').innerHTML = `${ribbonPic}${manyRibbons(ribbons())}`;
  $('#lkK').innerHTML = shut ? shutTab(id) : tabNow === 'kit' ? kitList() : '';
  $('#lkH').textContent =
    tabNow === 'kit' ? 'Loadout' : `${KEEPERS[dressing].name}\u2019s ${tabNow === 'pet' ? 'friend' : 'outfit'}`;
  $('#bPlain').hidden = true;
  if (!$('#lkB').hidden) dressList(tried);
}
/* what the Storehouse can hold, to choose one */
const kitList = () =>
  '<p>Every vigil from this town begins with the one you choose. Change it whenever you like between vigils.</p>' +
  KITS.map(
    ([id, name, text, , d]) =>
      `<button class="card${build().kit === id ? ' sel' : ''}" data-kit="${id}" aria-pressed="${build().kit === id}"><i class="ic">${icon(d)}</i><div><b>${name}</b><span>${text}</span></div></button>`,
  ).join('');
function dressList(tried) {
  const mage = dressing,
    worn = wornBy(mage),
    { pal } = worn,
    on = wearer(),
    has = (on && wornBy(on)[slotNow]) || '',
    s = OUTFIT[slotNow],
    have = ribbons(),
    pic = p =>
      slotNow === 'pal' && p
        ? petPic(p)
        : s.pet
          ? petPic(on, { ...wornBy(on), [slotNow]: p })
          : keeperPic(mage, p ? { [slotNow]: p } : {}),
    at = (p, name, off) =>
      `<button data-p="${p}" class="${has === p ? 'sel' : ''}${off ? ' off' : ''}${tried?.id === p ? ' try' : ''}" aria-label="${name}${off ? `, ${manyRibbons(s.price)}` : ''}" aria-pressed="${has === p}"><img src="${pic(p)}" alt="">${name}${off ? `<i>${ribbonPic}<b class="num">${s.price}</b></i>` : ''}</button>`;
  $('#lkW').innerHTML = keepersKnown()
    .filter(([k]) => !locked(k))
    .map(
      ([k, q]) =>
        `<button data-k="${k}" class="${k === mage ? 'sel' : ''}" aria-pressed="${k === mage}" aria-label="${q.name}"><img src="${keeperPic(k)}" alt=""></button>`,
    )
    .join('');
  $('#lkI').classList.toggle('near', tabNow === 'pet' && !!(tried?.slot === 'pal' || pal));
  shown = [mage, tried ? { ...worn, [tried.slot]: tried.id } : worn];
  $('#lkT').innerHTML = tried
    ? `<b>${tried.name}</b>${have < s.price ? `Costs ${manyRibbons(s.price)}. You need ${s.price - have} more.` : `Once bought, any ${s.pet ? 'friend' : 'mage'} can ${slotNow === 'pal' ? 'have' : 'wear'} it.`}`
    : !on
      ? '<b>No friend yet</b>Choose one first, and then dress them.'
      : `<b>${s.l[has]?.name || s.own}</b>${PIECES.every(p => save.bought[p.id]) ? 'You have every piece there is.' : s.pet ? `${OUTFIT.pal.l[pal].name} keeps this on, whoever they stand with.` : 'Ribbons come from nightly goals and town requests.'}`;
  $('#bBuy').hidden = !tried || have < s.price;
  $('#bBuy').textContent = `Buy for ${s.price}`;
  $('#bBuy').onclick = () => {
    save.bought[tried.id] = 1;
    chime(4, 6, 8);
    wear({ [tried.slot]: tried.id });
  };
  $('#lkS').innerHTML = slotsOf(tabNow)
    .map(
      k =>
        `<button data-s="${k}" class="${k === slotNow ? 'sel' : ''}" aria-pressed="${k === slotNow}">${OUTFIT[k].name}</button>`,
    )
    .join('');
  $('#lkL').innerHTML = on
    ? at('', s.own) +
      Object.entries(s.l)
        .map(([p, q]) => at(p, q.name, !save.bought[p]))
        .join('')
    : '';
  $('#bPlain').hidden = tabNow !== 'mage' || !slotsOf('mage').some(q => worn[q]);
}
/* changes what the mage or their friend wears: look holds the slots to change, with nothing in a slot for their own */
function wear(look) {
  const id = wearer(Object.keys(look)[0]),
    { t, ...was } = save.looks[id] || {},
    now = Object.entries({ ...was, ...look }).filter(q => q[1]);
  save.looks[id] = { t: Date.now(), ...Object.fromEntries(now) };
  push();
  openLooks();
}
function openTab(tab) {
  tabNow = tab;
  if (tab !== 'kit' && OUTFIT[slotNow].tab !== tab) slotNow = slotsOf(tab)[0];
  openLooks();
}
$('#lkM').onclick = e => {
  const b = e.target.closest('[data-t]');
  if (b) openTab(b.dataset.t);
};
$('#lkK').onclick = e => {
  const k = e.target.closest('[data-kit]')?.dataset.kit,
    see = e.target.closest('[data-see]')?.dataset.see;
  if (see) {
    star = see;
    return openTree(stackS.includes('tree') ? under : null);
  }
  if (!k) return;
  build().kit = k;
  saveTree();
  chime(2, 4);
  openLooks();
};
$('#lkW').onclick = e => {
  const b = e.target.closest('[data-k]');
  if (!b) return;
  dressing = b.dataset.k;
  openLooks();
};
$('#lkS').onclick = e => {
  const b = e.target.closest('[data-s]');
  if (!b) return;
  slotNow = b.dataset.s;
  openLooks();
};
$('#lkL').onclick = e => {
  const b = e.target.closest('[data-p]');
  if (!b) return;
  const p = PIECES.find(q => q.slot === slotNow && q.id === b.dataset.p);
  if (p && !save.bought[p.id]) {
    openLooks(p);
    /* on a small phone the list runs on below the mage and the price, so both come back into view */
    $('#looks .sheet').scrollTo({ top: 0, behavior: soft() ? 'auto' : 'smooth' });
    return;
  }
  wear({ [slotNow]: b.dataset.p });
};
$('#bPlain').onclick = () => wear(Object.fromEntries(slotsOf('mage').map(s => [s, ''])));
/* what a winter does to light, against winter 1 */
const lightLine = w =>
  w < 1 ? `${pct(1 - TUNE.zen.light)} less light.` : w > 1 ? `${pct(winterMul(w) - 1)} more light.` : '';
/* what makes a winter harder in red, what it pays in yellow, and the rest plain */
const tellW = n => {
  const [name, ...rules] = winterRule(n),
    line = (t, how) => `<p${how ? ` class="${how}"` : ''}>${t}</p>`,
    light = lightLine(n);
  const open = $('#wT details')?.open,
    who = save.wins[n] || [];
  $('#wT').innerHTML =
    `<b>${name}</b>` +
    [...rules, ...newFoes(n)].map(t => line(t, n > 1 ? 'harder' : '')).join('') +
    (light && line(light, 'pays')) +
    (n > topWinter() ? line(`Opens when you win ${winterName(n - 1).toLowerCase()}, or in endless.`) : '') +
    (who.length
      ? line(`Won with ${listed(who.map(k => KEEPERS[k].name))}.`, 'won')
      : n && n <= save.beat
        ? line('Won before the game kept track of who by.')
        : '') +
    (n > 1
      ? `<details${open ? ' open' : ''}><summary>All that makes it harder</summary>${winterSum(n)
          .map(t => line(t, 'harder'))
          .join('')}</details>`
      : '');
  for (const b of $('#kL').children) b.classList.toggle('won', who.includes(b.dataset.k));
};
$('#kL').onclick = e => {
  const b = e.target.closest('[data-k]');
  if (!b) return;
  const k = KEEPERS[b.dataset.k];
  if (locked(b.dataset.k)) {
    $('#kT').innerHTML = `<b>${k.name}</b>${k.text} Comes when you beat winter ${k.need}.`;
    return;
  }
  choose(b.dataset.k);
  keep();
  openKeepers();
};
$('#wL').onclick = e => {
  const b = e.target.closest('[data-w]');
  if (!b) return;
  const n = +b.dataset.w;
  if (n > topWinter()) return tellW(n);
  save.winter = n;
  keep();
  openKeepers();
};
/* the switch goes to where the other row was left, or else to the same number there, or the nearest one open */
let winterLeft = null;
$('#dpI').onchange = e => {
  const deep = e.target.checked,
    back = winterLeft !== null && winterLeft > 10 === deep,
    to = back ? winterLeft : deep ? Math.max(11, save.winter + 10) : save.winter - 10;
  winterLeft = save.winter;
  save.winter = Math.min(to, topWinter());
  keep();
  openKeepers();
};
function openOpts() {
  $('#bMove').hidden = phase !== 'title';
  $('#bInst').hidden = phase !== 'title' || !canAdd();
  $('#oMus').value = save.opt.mus;
  $('#oFx').value = save.opt.fx;
  $('#oNames').checked = save.opt.names;
  $('#oTap').checked = save.opt.tap;
  $('#oSoft').checked = save.opt.soft;
  $('#oBright').checked = save.opt.bright;
  $('#oBuzz').checked = save.opt.buzz;
  $('#oBuzzL').hidden = !navigator.vibrate;
  $('#oShare').checked = !!save.opt.share;
  $('#oShareL').hidden = !away();
}
for (const [id, k] of [
  ['#oMus', 'mus'],
  ['#oFx', 'fx'],
])
  $(id).oninput = e => {
    save.opt[k] = +e.target.value;
    if (au[k]) au[k].gain.value = save.opt[k] / 0.8;
    keep();
  };
for (const [id, k] of [
  ['#oNames', 'names'],
  ['#oTap', 'tap'],
  ['#oSoft', 'soft'],
  ['#oBright', 'bright'],
])
  $(id).onchange = e => {
    save.opt[k] = e.target.checked;
    keep();
  };

/* turning it on gives a taste of it */
$('#oBuzz').onchange = e => {
  save.opt.buzz = e.target.checked;
  keep();
  buzz(BUZZ.large);
};
$('#oShare').onchange = e => shareEnds(e.target.checked);

/* ---------- carrying progress between copies of the game ---------- */
let carried = null,
  tries = 0;
const sums = d => `${fmt(d.total)} light and ${folk(points(d.total))}${d.beat ? `, winter ${d.beat} beaten` : ''}`;
async function openMove() {
  carried = null;
  tries++;
  $('#mvN').textContent = `Here you have ${sums({ total: save.total || 0, beat: save.beat })}.`;
  $('#mvC').value = '';
  $('#mvI').value = '';
  $('#mvS').textContent = '';
  $('#mvT').textContent = '';
  $('#bIn').disabled = true;
  $('#bIn').textContent = 'Bring it in';
  $('#bCopy').disabled = $('#bSend').disabled = true;
  $('#bSend').hidden = !navigator.share;
  try {
    $('#mvC').value = await writeCode();
    $('#bCopy').disabled = $('#bSend').disabled = false;
  } catch {
    $('#mvS').textContent = 'This browser could not make a code.';
  }
}
$('#bCopy').onclick = async () => {
  const e = $('#mvC');
  let ok = false;
  try {
    await navigator.clipboard.writeText(e.value);
    ok = true;
  } catch {
    e.focus();
    e.select();
    e.setSelectionRange(0, e.value.length);
    try {
      ok = document.execCommand('copy');
    } catch {}
  }
  if (ok) backedUp();
  $('#mvS').textContent = ok
    ? 'Copied. Open Kindled Vigil where you want to play, go to this screen, and paste it.'
    : 'Press and hold the code, select all of it, and copy.';
};
$('#bSend').onclick = async () => {
  try {
    await navigator.share({ text: $('#mvC').value });
    backedUp();
    $('#mvS').textContent = 'Sent. Paste it into this screen if you ever need it back.';
  } catch {}
};
$('#mvI').oninput = async () => {
  const t = ++tries,
    v = $('#mvI').value;
  carried = null;
  $('#bIn').disabled = true;
  $('#mvT').textContent = '';
  if (!v.trim()) return;
  try {
    const d = await readCode(v);
    if (t !== tries) return;
    carried = d;
    $('#bIn').disabled = false;
    $('#mvT').textContent =
      `This holds ${sums(d)}. ` +
      (d.total > (save.total || 0)
        ? 'Its town takes the place of the one here.'
        : 'You have as much light here already, so your town here stays.');
  } catch {
    if (t === tries) $('#mvT').textContent = 'That is not a whole code. Copy all of it, from LV to the end.';
  }
};
$('#bIn').onclick = () => {
  if (!carried) return;
  bringIn(carried);
  backedUp();
  carried = null;
  tries++;
  $('#mvI').value = '';
  $('#bIn').disabled = true;
  $('#mvN').textContent = `Here you have ${sums({ total: save.total, beat: save.beat })}.`;
  $('#mvT').textContent = 'Your progress is here.';
  showTitle();
  wake();
  chime(2, 4, 6, 8);
  writeCode()
    .then(c => ($('#mvC').value = c))
    .catch(() => {});
};

/* ---------- the town map ---------- */
let star = 'r1',
  wipe = false,
  under = null;
const eyeT = { x: 0, y: 0, k: 1 };
const KIND = ['Hall', 'House', 'Shop', 'Workshop', 'Landmark', 'Square', 'Tower'],
  folk = n => `${n} settler${n === 1 ? '' : 's'}`;
/* a node's text at a rank, with the next rank beside it */
const tell = (n, k, next) => {
  let i = 0;
  return n.text.replace(/\{[^}]+\}/g, () => {
    const v = n.vals[i++],
      a = v[Math.max(0, k - 1)],
      b = v[k];
    return next && k > 0 && k < maxOf(n.id) && a !== b ? `<b>${a}</b><i>\u2192${b}</i>` : `<b>${a}</b>`;
  });
};
const buildRow = () =>
  save.builds
    .map(
      (b, i) =>
        `<button data-b="${i}" class="${i === save.build ? 'sel' : ''}" aria-pressed="${i === save.build}">${buildName(b)}<span>${folk(costOf(b))}</span></button>`,
    )
    .join('');
/* the view: near by default, about a thumb's width for each node. far shows the whole tree without icons; closer still adds names */
const TV = { R: 510, Ry: 440, near: 1.32, max: 2.6 };
const viewZ = () => {
    const e = $('#tS');
    return Math.min((e.clientWidth || 390) / (2 * TV.R), (e.clientHeight || 400) / (2 * TV.Ry + 30));
  },
  isFar = () => viewZ() * eyeT.k < 0.8;
function lookT() {
  const e = $('#tS'),
    w = e.clientWidth || 390,
    h = e.clientHeight || 400,
    z = viewZ() * eyeT.k;
  eyeT.w = w / z;
  eyeT.h = h / z;
  const mx = Math.max(0, TV.R + 36 - eyeT.w / 2),
    my = Math.max(0, TV.Ry + 36 - eyeT.h / 2);
  eyeT.x = clamp(eyeT.x, -mx, mx);
  eyeT.y = clamp(eyeT.y, -my, my);
  e.setAttribute(
    'viewBox',
    `${(eyeT.x - eyeT.w / 2).toFixed(2)} ${(eyeT.y - eyeT.h / 2).toFixed(2)} ${eyeT.w.toFixed(2)} ${eyeT.h.toFixed(2)}`,
  );
  const far = z < 0.8;
  e.classList.toggle('far', far);
  e.classList.toggle('named', z > 1.85);
  e.style.setProperty('--lf', (14 / z).toFixed(2) + 'px');
  const f = $('#tF');
  if (f) {
    f.setAttribute('x', eyeT.x - eyeT.w / 2);
    f.setAttribute('y', eyeT.y - eyeT.h / 2);
    f.setAttribute('width', eyeT.w);
    f.setAttribute('height', eyeT.h);
    f.style.display = far ? 'none' : '';
  }
  $('#tZ').setAttribute('aria-label', far ? 'Move closer' : 'Show the whole tree');
}
/* move there in a quarter of a second */
let glideN = 0;
function glide(x, y, k) {
  const id = ++glideN,
    a = { ...eyeT },
    t0 = performance.now(),
    D = matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : 280;
  const f = () => {
    if (id !== glideN) return;
    const u = Math.min(1, (performance.now() - t0) / D),
      q = 1 - (1 - u) ** 3;
    eyeT.k = a.k * Math.pow(k / a.k, q);
    eyeT.x = lerp(a.x, x, q);
    eyeT.y = lerp(a.y, y, q);
    lookT();
    if (u < 1) requestAnimationFrame(f);
  };
  f();
}
const nearK = () => TV.near / viewZ(),
  goTo = n => glide(n.x, n.y, Math.max(eyeT.k, nearK()));
/* keep the chosen node clear of the edges and of the map button */
function nudge(n) {
  const dx = n.x - eyeT.x,
    dy = n.y - eyeT.y,
    mx = eyeT.w / 2 - 52,
    my = eyeT.h / 2 - 52;
  if (Math.abs(dx) > mx || Math.abs(dy) > my)
    glide(eyeT.x + dx - clamp(dx, -mx * 0.7, mx * 0.7), eyeT.y + dy - clamp(dy, -my * 0.7, my * 0.7), eyeT.k);
}
/* what learning the selected node would take: the steps, and any end cap it replaces */
function deal2(id) {
  const b = build(),
    way = pathTo(id).filter(n => !b.r[n]);
  let drop = [];
  if (rim(id)) {
    const r0 = rimsOf(b.r),
      n = b.r.twin ? 2 : 1,
      same = r0.find(q => NODE[q].b === NODE[id].b);
    if (same) drop = [same];
    else if (r0.length >= n) drop = [r0[r0.length - 1]];
  }
  return {
    way,
    drop,
    cost: way.reduce((n, q) => n + rankCost(q, 1), 0) - drop.reduce((n, q) => n + costAt(q, b.r[q]), 0),
  };
}
let popped = '';
const less = (m, id) => {
  const c = { ...m };
  c[id] > 1 ? c[id]-- : delete c[id];
  return rooted(c);
};
function tree() {
  const b = build(),
    p = purse(),
    n = NODE[star],
    k = b.r[star] || 0,
    d = k ? null : deal2(star),
    way = new Set(d ? d.way : []);
  $('#tP').innerHTML =
    `<b class="num">${p ? folk(p) + ' free' : 'All settled'}</b><span>next in ${fmt(pointAt(points(save.total) + 1) - Math.floor(save.total))} light</span><button class="text" data-act="wipe" ${idsOf(b.r).length ? '' : 'disabled'}>${wipe ? 'Clear all?' : 'Clear'}</button>`;
  $('#tB').innerHTML = buildRow();
  MAP.way = way;
  MAP.wayP = null;
  if (way.size) {
    const on = q => q === '' || b.r[q] || way.has(q),
      l = TOWN.roads.filter(
        r =>
          (way.has(r.a) || way.has(r.b)) &&
          on(r.a) &&
          on(r.b) &&
          (d.way.length < 2 || [...d.way, ''].includes(r.a) || b.r[r.a]),
      ),
      chain = [];
    /* only the streets the settlers would lay, in order */
    d.way.forEach((id, i) => {
      const from = i ? [d.way[i - 1]] : root(id) ? [''] : NODE[id].to.filter(t => b.r[t]);
      const r = l.find(r => (r.a === id && from.includes(r.b)) || (r.b === id && from.includes(r.a)));
      if (r) chain.push(r);
    });
    MAP.wayP = roadPath(chain);
  }
  if (popped && !calm) MAP.pop = { id: popped, t: performance.now() / 1000 };
  popped = '';
  mapPlan();
  const node = q =>
    `<g class="nd ${b.r[q.id] ? 'got' : ''}" data-n="${q.id}" tabindex="0" role="button" aria-label="${q.name}, level ${b.r[q.id] || 0} of ${maxOf(q.id, b)}"><ellipse class="hit" cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" rx="26" ry="20"/>${q.id === 'twin' ? '' : `<text class="nm" x="${q.x.toFixed(1)}" y="${(q.y + (q.tier === 4 ? 36 : 30)).toFixed(1)}">${q.name}</text>`}</g>`;
  const lab = BRANCH.map(q => {
    const l = q.n.map(t => NODE[t[0]]),
      x = l.reduce((n, t) => n + t.x, 0) / 15,
      y = l.reduce((n, t) => n + t.y, 0) / 15,
      k = hyp(x, y / 0.86) || 1,
      X = clamp((x / k) * 510, -488, 488),
      side = Math.abs(X) > 300;
    return `<text class="lb" x="${X.toFixed(0)}" y="${clamp((y / k) * 486 + 5, -420, 426).toFixed(0)}" style="fill:${q.c};text-anchor:${side ? (X > 0 ? 'end' : 'start') : 'middle'}">${q.name}</text>`;
  }).join('');
  $('#tS').innerHTML = lab + Object.values(NODE).map(node).join('');
  $('#tZ').innerHTML = `<svg viewBox="-480 -480 960 960" aria-hidden="true">${BRANCH.map((q, i) => {
    const a = ((-90 + i * 60) * Math.PI) / 180,
      n = Object.values(NODE).filter(t => t.b === i && !t.menu),
      k = n.reduce((m, t) => m + (b.r[t.id] || 0), 0) / n.reduce((m, t) => m + t.max, 0);
    return `<circle cx="${(Math.cos(a) * 245).toFixed(0)}" cy="${(Math.sin(a) * 245).toFixed(0)}" r="112" fill="${q.c}" opacity="${(0.3 + 0.7 * Math.min(1, k * 1.8)).toFixed(2)}"/>`;
  }).join(
    '',
  )}<circle r="60" fill="var(--ink)"/><rect id="tF" fill="none" stroke="var(--ink)" stroke-width="34" rx="40"/></svg>`;
  const kind =
      star === 'twin'
        ? 'Town center'
        : n.menu
          ? BRANCH[n.b].name
          : n.street
            ? `${n.street}, cross street`
            : `${BRANCH[n.b].name}, ${KIND[n.tier].toLowerCase()}`,
    lose = k ? idsOf(b.r).length - idsOf(less(b.r, star)).length - (k === 1 ? 1 : 0) : 0,
    next = costNext(star, b),
    max = maxOf(star, b);
  let act = '',
    why = '';
  const aid = k ? aids(b)[star] : 0,
    bell = k && bells(b)[star],
    by = k && b.by[star],
    /* shown where at least one of the keepsakes suits the building */
    spot =
      k && keepsakes().some(id => fitsAt(id, star, b.r))
        ? `<button id="bSpot" aria-label="${by ? `${ASKS[by].gift} stands here. Change it` : 'Set a keepsake here'}">${by ? `<img src="${keepsakePic(by)}" alt="">` : '<b>+</b>'}Keepsake</button>`
        : '';
  const due = !n.menu || menuDue(star),
    into = n.menu && menuOpen(star) ? '<button class="pill" data-act="menu">Open</button>' : '';
  if (star === 'mate' && !opened('tags')) why = ` Tags come once winter ${OPENS.tags.after} is won.`;
  if (star === 'depot' && k) why = ` Now: ${kitOf(b.kit)?.[1] || 'nothing chosen'}.`;
  if (k) {
    if (n.menu) act = into;
    else if (k < max)
      act = `<button class="pill" data-act="up" ${next > p ? 'disabled' : ''}>Raise for ${next}</button>`;
    else if (n.max > 1) act = '<button class="pill" disabled>Finished</button>';
    if (!n.menu || rankCost(star, 1))
      act += `<button class="pill tonal" data-act="off">${lose > 0 ? `Take down ${lose + 1}` : 'Take down'}</button>`;
  } else if (star === 'twin' && !twinOpen()) {
    why = ` Opens with ${TWIN.at} settlers, at ${fmt(pointAt(TWIN.at))} light kept.`;
    act = '<button class="pill" disabled>Not open yet</button>';
  } else if (!due) {
    const { needs } = MENUS[star];
    why = opened(needs)
      ? ` Opens for free once ${BRANCH[n.b].name} has ${TUNE.town.grown} levels. It has ${grownIn(n.b)}.`
      : ` Comes once winter ${OPENS[needs].after} is won.`;
    act = '<button class="pill" disabled>Not open yet</button>';
  } else
    act = `${into}<button class="pill${into ? ' tonal' : ''}" data-act="on" ${d.cost > p ? 'disabled' : ''}>${d.drop.length ? 'Replace landmark' : d.way.length > 1 ? `Build ${d.way.length} places` : 'Build'} for ${d.cost || 'free'}</button>`;
  $('#tN').innerHTML =
    `<strong>${n.name}</strong> <span class="kind">${kind}${n.max > 1 ? `, level ${k} of ${max}` : k ? ', built' : ''}</span><div class="what"><p>${tell(n, k, true)}.${aid ? ` <i>${+(aid * 100).toFixed(1)}% stronger from keepsakes.</i>` : ''}${bell ? ` <i>Keepsake: ${aidBy(b.by[star]).here(star, powerOfAid(b.by[star]))}.</i>` : ''}${why}${n.tier === 4 && !k ? ' ' + (d.drop.length ? `It would replace ${NODE[d.drop[0]].name}.` : b.r.twin ? 'This town has room for two landmarks, from different districts.' : 'A town has room for one landmark.') : ''}</p>${spot}</div>
    <div class="row">${act}</div>`;
  lookT();
}
/* into a building that opens a part of the customization menu */
function enter(id) {
  dressing = save.keeper;
  openTab(MENUS[id].tab);
  show('looks', 'tree');
}
const saveTree = () => {
  save.treeT = Date.now();
  push();
};
$('#tN').onclick = $('#tP').onclick = e => {
  if (e.target.closest('#bSpot')) {
    openKeep();
    return show('keep', 'tree');
  }
  const a = e.target.closest('[data-act]');
  if (!a || a.disabled) return;
  const b = build(),
    k = a.dataset.act;
  if (k === 'menu') return enter(star);
  if (k === 'on') {
    const d = deal2(star);
    if (d.cost > purse()) return;
    for (const q of d.drop) delete b.r[q];
    for (const q of d.way) b.r[q] = 1;
    popped = star;
    if (MENUS[star]?.free) save.seen[star] = 1;
    if (b.r.depot) b.kit ||= KITS[0][0];
    saveTree();
    wake();
    chime(...(rim(star) ? [1, 3, 5, 8] : [2, 4, 6]));
  }
  if (k === 'up') {
    if (b.r[star] >= maxOf(star, b) || costNext(star, b) > purse()) return;
    b.r[star]++;
    popped = star;
    saveTree();
    wake();
    const k = Math.min(5, b.r[star]);
    chime(1 + k, 3 + k);
  }
  if (k === 'off') {
    b.r = less(b.r, star);
    for (let l = rimsOf(b.r); l.length > (b.r.twin ? 2 : 1); l = rimsOf(b.r)) delete b.r[l[l.length - 1]];
    if (!b.r.depot) b.kit = null;
    saveTree();
    tone(330, 0.05, 0.4, 'triangle');
  }
  if (k === 'wipe') {
    if (wipe) {
      b.r = {};
      b.kit = null;
      saveTree();
      wipe = false;
    } else {
      wipe = true;
      return tree();
    }
  }
  wipe = false;
  tree();
};
function leaveTown() {
  wipe = false;
  if (under === 'over') {
    const q = $('#oT [data-tree]');
    if (q) q.textContent = townCall();
    return show('over');
  }
  if (under === 'won') return victory(true);
  show(null);
  showTitle();
}
const swapBuild = e => {
  const b = e.target.closest('[data-b]');
  if (!b) return false;
  save.build = +b.dataset.b;
  saveTree();
  tone(440, 0.05, 0.4, 'triangle');
  return true;
};
$('#tB').onclick = e => {
  if (swapBuild(e)) {
    wipe = false;
    tree();
  }
};
$('#tZ').onclick = () => (isFar() ? goTo(NODE[star]) : glide(0, 0, 1));
{
  /* drag to move, pinch to zoom; a tap takes the nearest node */
  const e = $('#tS'),
    on = new Map();
  let far = 0,
    gap = 0;
  const at = (x, y) => {
    const b = e.getBoundingClientRect();
    return [
      eyeT.x - eyeT.w / 2 + ((x - b.left) / b.width) * eyeT.w,
      eyeT.y - eyeT.h / 2 + ((y - b.top) / b.height) * eyeT.h,
    ];
  };
  const zoom = (k, x, y) => {
    const [a, b] = at(x, y);
    glideN++;
    eyeT.k = clamp(k, 1, TV.max / viewZ());
    lookT();
    const [p, q] = at(x, y);
    eyeT.x += a - p;
    eyeT.y += b - q;
    lookT();
  };
  e.addEventListener('pointerdown', v => {
    glideN++;
    on.set(v.pointerId, [v.clientX, v.clientY]);
    if (on.size === 1) far = 0;
    gap = 0;
    try {
      e.setPointerCapture(v.pointerId);
    } catch {}
  });
  e.addEventListener('pointermove', v => {
    const o = on.get(v.pointerId);
    if (!o) return;
    const dx = v.clientX - o[0],
      dy = v.clientY - o[1];
    far += Math.abs(dx) + Math.abs(dy);
    on.set(v.pointerId, [v.clientX, v.clientY]);
    const l = [...on.values()];
    if (l.length === 2) {
      const g = Math.hypot(l[0][0] - l[1][0], l[0][1] - l[1][1]);
      if (gap) zoom((eyeT.k * g) / gap, (l[0][0] + l[1][0]) / 2, (l[0][1] + l[1][1]) / 2);
      gap = g;
    } else if (eyeT.k > 1.01) {
      const b = e.getBoundingClientRect();
      eyeT.x -= (dx / b.width) * eyeT.w;
      eyeT.y -= (dy / b.height) * eyeT.h;
      lookT();
    }
  });
  const end = v => {
    if (!on.has(v.pointerId)) return;
    on.delete(v.pointerId);
    gap = 0;
    if (v.type !== 'pointerup' || far > 12 || on.size) return;
    const [x, y] = at(v.clientX, v.clientY);
    /* seen from afar, a tap goes to that place; up close it takes the nearest node */
    const far0 = isFar();
    let b = null,
      bd = (far0 ? 120 : 44) ** 2;
    for (const n of Object.values(NODE)) {
      const d = (n.x - x) ** 2 + (n.y - y) ** 2;
      if (d < bd) {
        bd = d;
        b = n;
      }
    }
    if (b) {
      star = b.id;
      wipe = false;
      tree();
      far0 ? goTo(b) : nudge(b);
      if (!far0 && b.menu && build().r[b.id]) enter(b.id);
    }
  };
  for (const t of ['pointerup', 'pointercancel']) e.addEventListener(t, end);
  e.addEventListener(
    'wheel',
    v => {
      v.preventDefault();
      zoom(eyeT.k * (v.deltaY < 0 ? 1.15 : 0.87), v.clientX, v.clientY);
    },
    { passive: false },
  );
  e.addEventListener('keydown', v => {
    const g = v.target.closest('[data-n]');
    if (g && (v.key === 'Enter' || v.key === ' ')) {
      v.preventDefault();
      star = g.dataset.n;
      tree();
      $(`#tS [data-n="${star}"]`)?.focus();
    }
  });
  e.addEventListener('focusin', v => {
    const g = v.target.closest('[data-n]');
    if (g && !on.size && g.matches(':focus-visible')) {
      $('#tM').scrollTo(0, 0);
      nudge(NODE[g.dataset.n]);
    }
  });
}
const openTree = from => {
  under = from;
  wipe = false;
  show('tree');
  eyeT.k = nearK();
  eyeT.x = NODE[star].x * 0.6;
  eyeT.y = NODE[star].y * 0.6;
  MAP.key = '';
  $('#bAsks').hidden = !opened('asks');
  $('#bAsks').textContent = `Requests, ${askCount()}`;
  tree();
};
const go = (id, fn, to) =>
  ($(id).onclick = () => {
    wake();
    fn?.();
    show(to, open() || undefined);
  });
go('#bRelics', openRelics, 'relics');
go('#bBook', openBook, 'book');
go('#bBook2', openBook, 'book');
go('#bAsks3', openAskList, 'asks');
go('#bAsks', openAskList, 'asks');
go('#bAsks2', openAskList, 'asks');
go('#bHow', openHow, 'how');
go('#bHow2', openHow, 'how');
go('#bDrill', openDrill, 'drill');
go('#bOpt', openOpts, 'opts');
go('#bOpt2', openOpts, 'opts');
go('#bMove', openMove, 'move');
go('#bKeep', openKeepers, 'keepers');
go('#bMade', openMade, 'made');
go(
  '#bLooks',
  () => {
    dressing = save.keeper;
    openTab(menuOpen(menuOf(tabNow)) ? tabNow : Object.values(MENUS).find(m => menuOpen(menuOf(m.tab))).tab);
  },
  'looks',
);
$('#bTree').onclick = () => {
  wake();
  openTree(null);
};
$('#oT').onclick = e => {
  if (e.target.closest('[data-tree]')) openTree('over');
};
$('#wT0').onclick = e => {
  if (e.target.closest('[data-tree]')) {
    wake();
    openTree('won');
  }
};
$('#kB').onclick = e => {
  if (swapBuild(e)) openKeepers();
};
go('#bDay', openDay, 'day');
$('#bDaily').onclick = () => (save.cpD ? begin(save.cpD, null, true) : begin(null, null, true, today()));
$('#nick').oninput = e => {
  save.nick = e.target.value.replace(/\s+/g, ' ').slice(0, 16);
  keep();
};
$('#nick').onchange = () => {
  push();
  if (Object.keys(save.daily).length) postDaily();
  board($('#dB'), today());
};
go(
  '#bRuns',
  () => {
    $('#rL').innerHTML = save.runs.length
      ? save.runs.map(r => runRow(r)).join('')
      : '<p style="padding:4px;color:var(--dim)">Your vigils will be kept here.</p>';
  },
  'runs',
);
$('#bKeep2').onclick = () => {
  const t = G?.test;
  home();
  if (t?.solo) {
    openDrill();
    return show('drill');
  }
  openKeepers();
  show('keepers');
  if (t) show('lab', 'keepers');
};
for (const b of document.querySelectorAll('[data-close]')) b.onclick = leave;
$('#bPlay').onclick = () => begin(null, null, true);
$('#bStart').onclick = () => begin(null, null, true);
$('#bAgain').onclick = () => begin(null, G?.test || undefined, !G?.test?.solo, G?.daily || undefined);
$('#bResume').onclick = () => begin(save.cp, null, true);
$('#bHome').onclick = home;
$('#bPause').onclick = pauseRun;
$('#bBack').onclick = unpause;
$('#bQuit').onclick = () => {
  show(null);
  finish();
};
/* ---------- the test vigil ---------- */
const opt = (id, l) => {
  $(id).innerHTML = l.map(([v, t]) => `<option value="${v}">${t}</option>`).join('');
};
{
  const fly = Object.entries(FOES).filter(([k, f]) => f.w || k === 'mole');
  opt('#labWinter', [
    ...WINTERS.map((w, i) => [i, `${i}, ${w[0]}`]),
    ...Array.from({ length: TOP - 10 }, (_, i) => [i + 11, winterName(i + 11)]),
  ]);
  opt(
    '#labNight',
    Array.from({ length: 24 }, (_, i) => [i + 1, (i + 1) % 4 ? i + 1 : `${i + 1}, boss`]),
  );
  opt('#labRunes', [
    ['own', 'The keeper\u2019s own'],
    ['all', 'All nine'],
  ]);
  opt('#labChain', [
    [0, 'As usual'],
    [3, '3 runes'],
    [4, '4 runes'],
    [5, '5 runes'],
  ]);
  opt('#labFoe', [
    ['', 'Mixed'],
    ['air', 'Only those that fly'],
    ['land', 'Only those that walk'],
    ...fly.map(([k, f]) => [k, `Only ${f.name}`]),
  ]);
  opt(
    '#labWay',
    Object.entries(PATHS).map(([k, q]) => [k, q.name]),
  );
  opt('#labEvent', [['', 'By chance'], ['none', 'None'], ...Object.entries(EVENTS).map(([k, q]) => [k, q.name])]);
  opt('#labBoss', [
    ['', 'Shuffled'],
    ...Object.entries(FOES)
      .filter(([, f]) => f.boss === 1)
      .map(([k, f]) => [k, f.name]),
  ]);
  opt('#labMark', [
    ['', 'From my town'],
    ['none', 'None'],
    ...Object.values(NODE)
      .filter(n => n.tier === 4)
      .map(n => [n.id, n.name]),
  ]);
}
let labSet = false;
go(
  '#bLab',
  () => {
    const who = labSet ? $('#labKeeper').value : save.keeper;
    opt(
      '#labKeeper',
      keepersKnown().map(([k, q]) => [k, q.name]),
    );
    $('#labKeeper').value = who;
    if (labSet) return;
    labSet = true;
    $('#labWinter').value = save.winter;
    $('#labRunes').value = 'all';
  },
  'lab',
);
$('#bTest').onclick = () => {
  const v = id => $('#lab' + id).value;
  begin(
    null,
    {
      keeper: v('Keeper'),
      winter: +v('Winter'),
      night: +v('Night'),
      runes: v('Runes'),
      chain: +v('Chain'),
      foe: v('Foe'),
      path: v('Way'),
      event: v('Event'),
      boss: v('Boss'),
      mark: v('Mark'),
      safe: $('#labSafe').checked,
      town: $('#labTown').checked,
      nums: $('#labNums').checked,
    },
    true,
  );
};
$('#labT').onclick = e => {
  const k = e.target.closest('[data-t]')?.dataset.t;
  if (!k || !G?.test) return;
  if (k === 'skip') {
    Object.assign(G, { plan: [], foes: [], shots: [], zones: [], falls: [], lesson: 0 });
    G.clock = Math.max(G.clock, G.len);
  }
  if (k === 'fell') for (const f of [...G.foes]) if (!f.dead) fell(f, { k: 'O', p: 1, push: 0 });
  if (k === 'full') G.flame = G.max;
  if (k === 'low') G.flame = G.max * 0.25;
  if (k === 'cap') G.cap = nextCap();
  if (k === 'stop') G.test.still = !G.test.still;
  unpause();
  hud();
};
$('#bSkip').onclick = () => {
  G.foes = [];
  G.shots = [];
  unpause();
  lesson(9);
};
$('#bSound').onclick = () => {
  save.mute = !save.mute;
  wake();
  setSound();
  keep();
};
