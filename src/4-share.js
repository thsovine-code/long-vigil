/* ---------- progress as a code: copy it in one place, paste it in another ---------- */
/* everything worth keeping, but not a vigil in progress, the private play notes, or the key this device uses on the board */
const parcel = () => ({
  v: 1,
  total: Math.floor(save.total || 0),
  runs: save.runs,
  book: save.book,
  feats: save.feats,
  asks: save.asks,
  met: save.met,
  relics: save.relics,
  relic: save.relic,
  bought: save.bought,
  looks: save.looks,
  beat: save.beat | 0,
  wins: save.wins,
  seen: save.seen,
  builds: save.builds,
  build: save.build | 0,
  daily: save.daily || {},
  nick: save.nick || '',
  keeper: save.keeper,
  winter: save.winter,
});
const pipe = async (bytes, way) => {
  const out = [],
    r = new Blob([bytes]).stream().pipeThrough(way).getReader();
  let n = 0;
  for (;;) {
    const { done, value } = await r.read();
    if (done) break;
    n += value.length;
    if (n > 6e5) throw Error('too long');
    out.push(value);
  }
  return new Uint8Array(await new Blob(out).arrayBuffer());
};
const to64 = b => {
    let s = '';
    for (const q of b) s += String.fromCharCode(q);
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  },
  from64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), q => q.charCodeAt(0));
async function writeCode() {
  const raw = new TextEncoder().encode(JSON.stringify(parcel()));
  return typeof CompressionStream === 'undefined'
    ? 'LV0.' + to64(raw)
    : 'LV1.' + to64(await pipe(raw, new CompressionStream('gzip')));
}
/* a code may come from anyone, so nothing in it is taken as it stands */
function sift(d) {
  if (!d || typeof d !== 'object' || d.v !== 1) throw Error('not ours');
  const n = (v, a, b) => (Number.isFinite(+v) ? clamp(Math.floor(+v), a, b) : a),
    obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  return {
    total: n(d.total, 0, 1e10),
    beat: n(d.beat, 0, TOP),
    wins: winsOf(obj(d.wins)),
    build: n(d.build, 0, 2),
    winter: n(d.winter ?? 1, 0, TOP),
    keeper: Object.hasOwn(KEEPERS, d.keeper) ? d.keeper : 'hazel',
    nick: typeof d.nick === 'string' ? d.nick.replace(/\s+/g, ' ').slice(0, 16) : '',
    runs: (Array.isArray(d.runs) ? d.runs : [])
      .slice(0, 20)
      .filter(r => r && typeof r.id === 'string')
      .map(r => ({
        id: r.id.replace(/\W/g, '').slice(0, 20),
        d: n(r.d, 0, 1e9),
        n: n(r.n, 0, 999),
        k: Object.hasOwn(KEEPERS, r.k) ? r.k : 'hazel',
        w: n(r.w, 1, 99),
        t: n(r.t, 0, 1e6),
        at: n(r.at, 0, 1e14),
      })),
    book: Object.fromEntries(SPELL_KEYS.filter(k => obj(d.book)[k] > 0).map(k => [k, n(d.book[k], 1, 1e6)])),
    feats: Object.fromEntries(
      Object.keys(FEATS)
        .filter(k => obj(d.feats)[k] > 0)
        .map(k => [k, n(d.feats[k], 1, TOP)]),
    ),
    asks: Object.fromEntries(
      Object.keys(ASKS)
        .filter(k => obj(d.asks)[k] > 0)
        .map(k => [k, n(d.asks[k], 1, 1e5)]),
    ),
    met: n(d.met, 0, 1e5),
    relics: Object.fromEntries(
      Object.keys(RELICS)
        .filter(k => obj(d.relics)[k] > 0)
        .map(k => [k, n(d.relics[k], 1, TUNE.relic.top)]),
    ),
    relic: relicOf(d.relic),
    bought: boughtOf(obj(d.bought)),
    looks: looksOf(obj(d.looks)),
    seen: Object.fromEntries(
      Object.keys(obj(d.seen))
        .filter(k => /^\w{1,12}$/.test(k))
        .slice(0, 200)
        .map(k => [k, 1]),
    ),
    daily: Object.fromEntries(
      Object.entries(obj(d.daily))
        .filter(([k, v]) => /^20\d\d-\d\d-\d\d$/.test(k) && v)
        .slice(-30)
        .map(([k, v]) => [k, { d: n(v.d, 0, 1e9), n: n(v.n, 0, 999), t: n(v.t, 0, 1e6) }]),
    ),
    builds: (Array.isArray(d.builds) ? d.builds : []).slice(0, 3).map(b => ({
      r: Object.fromEntries(
        Object.entries(obj(b?.r))
          .filter(([k]) => Object.hasOwn(NODE, k))
          .map(([k, v]) => [k, n(v, 0, 9)]),
      ),
      kit: typeof b?.kit === 'string' && Object.hasOwn(NODE, b.kit) ? b.kit : null,
      by: Object.fromEntries(
        Object.entries(obj(b?.by)).filter(([k, v]) => Object.hasOwn(NODE, k) && typeof v === 'string'),
      ),
    })),
  };
}
async function readCode(text) {
  const m = String(text)
    .replace(/\s+/g, '')
    .match(/LV([01])\.([\w-]{20,})/);
  if (!m) throw Error('no code');
  const b = from64(m[2]),
    raw = m[1] === '1' ? await pipe(b, new DecompressionStream('gzip')) : b;
  return sift(JSON.parse(new TextDecoder().decode(raw)));
}
/* the further along of the two wins, and nothing here is lost. The town comes with whichever has kept more light */
function bringIn(d) {
  const more = d.total > (save.total || 0) || !save.builds?.some(b => idsOf(b?.r).length);
  save.total = Math.max(save.total || 0, d.total);
  save.runs = topRuns([...d.runs, ...save.runs]);
  save.feats = furthest(FEATS, save.feats, d.feats);
  save.asks = furthest(ASKS, save.asks, d.asks);
  save.met = Math.max(save.met, d.met);
  save.relics = furthest(RELICS, save.relics, d.relics);
  save.relic = relicOf(save.relic) || relicOf(d.relic);
  save.bought = { ...save.bought, ...d.bought };
  save.looks = looksOf(save.looks, d.looks);
  save.beat = Math.max(save.beat || 0, d.beat);
  save.wins = winsOf(save.wins, d.wins);
  save.seen = { ...seenOf(d), ...save.seen };
  save.daily = { ...d.daily, ...save.daily };
  if (!save.nick) save.nick = d.nick;
  for (const k in d.book) save.book[k] = Math.max(save.book[k] || 0, d.book[k]);
  if (more) {
    save.builds = d.builds;
    save.build = d.build;
    save.treeT = Date.now();
    save.keeper = d.keeper;
    save.winter = d.winter;
  }
  tidy();
  push();
  MAP.key = '';
  return more;
}

/* ---------- the daily board away from claude.ai ----------
   On claude.ai the artifact's own database holds the board. Anywhere else it is a small score server: see server/ in the repository.
   Leave this empty and the daily still works, with only your own marks */
let BOARD_URL = 'https://long-vigil-board.thsovine-code.workers.dev';
const away = () => !window.claude && !!BOARD_URL,
  hasBoard = () => !!store0 || away();
const newKey = () => [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('');
/* a long random key kept on this device: it lets you rename your own mark, and is never shown to anyone */
const boardKey = () => {
  if (!save.pid) {
    save.pid = newKey();
    keep();
  }
  return save.pid;
};
async function tell2(path, body) {
  const q = new AbortController(),
    t = setTimeout(() => q.abort(), 8000);
  try {
    const r = await fetch(BOARD_URL + path, {
      method: 'POST',
      headers: { 'content-type': 'text/plain' },
      body: JSON.stringify(body),
      signal: q.signal,
    });
    if (!r.ok) throw Object.assign(Error('board'), { status: r.status });
    return await r.json();
  } finally {
    clearTimeout(t);
  }
}
/* true once the server has taken something, or will never take it. Anything else is worth another try */
const settled = (path, body) =>
  tell2(path, body).then(
    () => true,
    x => x.status >= 400 && x.status < 429,
  );
/* marks wait here until the server has them, so playing without a connection loses nothing */
let sending = Promise.resolve();
function sendMarks() {
  if (!away() || !save.unsent?.length) return sending;
  return (sending = sending.then(async () => {
    for (const day of [...save.unsent]) {
      const e = save.daily[day];
      if (
        !e ||
        (await settled('/mark', {
          day,
          id: boardKey(),
          name: save.nick || 'Guest',
          light: e.d,
          nights: e.n,
          secs: e.t,
        }))
      ) {
        save.unsent = save.unsent.filter(q => q !== day);
        keep();
      }
    }
  }));
}

/* ---------- where vigils end ----------
   Sent only if the player said yes, to see how hard each night is in real play. Its key belongs to one vigil, so nothing ties
   two vigils together or to a player. Winter 0 and tests are left out, since a wall that cannot fall says nothing */
function endOf(q, how, night) {
  if (!away() || q.test || !q.winter || q.casts <= 3) return null;
  return {
    key: (q.endKey ||= newKey()),
    edition: EDITION,
    keeper: q.keeper,
    winter: q.first || q.winter,
    daily: !!q.daily,
    settlers: priceOf(q.nodes || {}),
    night,
    how,
    mins: Math.round((q.time || 0) / 60),
    harm: Object.entries(q.hurt || {}).sort((a, b) => b[1] - a[1])[0]?.[0] || '',
  };
}
/* a vigil won and then carried on is told twice, and the later word replaces the first */
function tellEnd(e) {
  if (!e || !save.opt.share) return;
  save.ends = [...save.ends.filter(q => q.key !== e.key), e].slice(-20);
  keep();
  sendEnds();
}
function shareEnds(yes) {
  save.opt.share = yes;
  if (!yes) save.ends = [];
  keep();
}
let telling = Promise.resolve();
function sendEnds() {
  if (!away() || !save.ends.length) return;
  telling = telling.then(async () => {
    for (const e of [...save.ends]) {
      if (!save.ends.includes(e)) continue;
      if (!(await settled('/end', e))) return;
      save.ends = save.ends.filter(q => q !== e);
      keep();
    }
  });
}
