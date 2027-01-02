/* The score server for copies of The Kindled Vigil played outside claude.ai: a Cloudflare Worker with two D1 tables.
   For the daily board it keeps a day, a hash of a random key made on the player's device, the name they chose,
   and their light, nights and seconds. No addresses, no accounts, nothing else.

   POST /mark   {day, id, name, light, nights, secs}   the first mark of a day stands; sending again only changes the name
   POST /board  {day, id}                              the best of that day, how many there are, and where you came
   Both answer {rows: [{name, light, nights, me}], total, you}

   From players who said yes, it also keeps where vigils end. The key belongs to one vigil, so no two can be tied together.
   POST /end    {key, edition, keeper, winter, daily, settlers, night, how, mins, harm}   a later word on the same vigil replaces the first
   how is fell (on that night), left (during it) or won (kept it). curve.sql reads them */
const ORIGINS = ['https://thsovine-code.github.io'];
const KEEP_DAYS = 60, MOST_A_DAY = 5000;
const KEEP_ENDS = 365, MOST_ENDS = 2000;

const TABLE = `CREATE TABLE IF NOT EXISTS marks (day TEXT NOT NULL, who TEXT NOT NULL, name TEXT NOT NULL, light INTEGER NOT NULL, nights INTEGER NOT NULL, secs INTEGER NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (day, who)) WITHOUT ROWID`;
const INDEX = `CREATE INDEX IF NOT EXISTS best ON marks (day, light DESC, at)`;
const ENDS = `CREATE TABLE IF NOT EXISTS ends (key TEXT PRIMARY KEY, day TEXT NOT NULL, edition INTEGER NOT NULL, keeper TEXT NOT NULL, winter INTEGER NOT NULL, daily INTEGER NOT NULL, settlers INTEGER NOT NULL, night INTEGER NOT NULL, how TEXT NOT NULL, mins INTEGER NOT NULL, harm TEXT NOT NULL) WITHOUT ROWID`;
const ENDS_DAY = `CREATE INDEX IF NOT EXISTS ends_day ON ends (day)`;
let ready = null;

const whole = (v, max) => Number.isInteger(v) && v >= 0 && v <= max;
const dayNow = shift => new Date(Date.now() + shift * 864e5).toISOString().slice(0, 10);
/* a day starts at different times around the world, so yesterday and tomorrow are fine too */
const openDay = d => [-1, 0, 1].some(s => dayNow(s) === d);
const realDay = d => typeof d === 'string' && /^20\d\d-\d\d-\d\d$/.test(d);
const cleanName = n => (typeof n === 'string' ? n : '').normalize('NFC').replace(/[\p{C}\p{Zl}\p{Zp}]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 16) || 'Guest';
/* far beyond what play can reach, so it only stops the silliest numbers. A page cannot prove its own score */
const likely = m => m.light <= 3000 * (m.nights + 1) ** 2 && m.secs >= m.nights * 12;
const hash = async id => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('long-vigil ' + id)))].slice(0, 16).map(b => b.toString(16).padStart(2, '0')).join('');

const word = v => typeof v === 'string' && /^[a-z]{1,12}$/i.test(v);
const realKey = v => typeof v === 'string' && /^[0-9a-f]{32}$/.test(v);
const realEnd = e => realKey(e.key) && whole(e.edition, 9999) && word(e.keeper) && whole(e.winter, 99) && e.winter > 0 && typeof e.daily === 'boolean' && whole(e.settlers, 9999) && whole(e.night, 200) && e.night > 0 && ['fell', 'left', 'won'].includes(e.how) && whole(e.mins, 1e4) && (e.harm === '' || word(e.harm));

async function keepEnd(db, e) {
  const day = dayNow(0), { n } = await db.prepare('SELECT COUNT(*) AS n FROM ends WHERE day = ?1').bind(day).first();
  if (n >= MOST_ENDS) return false;
  await db.prepare('INSERT INTO ends (key, day, edition, keeper, winter, daily, settlers, night, how, mins, harm) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11) ON CONFLICT (key) DO UPDATE SET edition = excluded.edition, settlers = excluded.settlers, night = excluded.night, how = excluded.how, mins = excluded.mins, harm = excluded.harm WHERE excluded.night >= night').bind(e.key, day, e.edition, e.keeper, e.winter, +e.daily, e.settlers, e.night, e.how, e.mins, e.harm).run();
  if (Math.random() < .02) await db.prepare('DELETE FROM ends WHERE day < ?1').bind(dayNow(-KEEP_ENDS)).run();
  return true;
}

/* a light brake on hammering, held in memory only */
const seen = new Map();
function tooMany(ip) {
  const now = Date.now();
  if (seen.size > 5000) seen.clear();
  const e = seen.get(ip);
  if (!e || now - e.t > 6e4) { seen.set(ip, { t: now, n: 1 }); return false; }
  return ++e.n > 60;
}

async function board(db, day, who) {
  const [top, count, mine] = await db.batch([
    db.prepare('SELECT name, light, nights, who = ?2 AS me FROM marks WHERE day = ?1 ORDER BY light DESC, at LIMIT 50').bind(day, who),
    db.prepare('SELECT COUNT(*) AS n FROM marks WHERE day = ?1').bind(day),
    db.prepare('SELECT 1 + (SELECT COUNT(*) FROM marks b WHERE b.day = a.day AND (b.light > a.light OR (b.light = a.light AND b.at < a.at))) AS place FROM marks a WHERE a.day = ?1 AND a.who = ?2').bind(day, who),
  ]);
  return { rows: top.results.map(r => ({ ...r, me: !!r.me })), total: count.results[0].n, you: mine.results[0]?.place ?? 0 };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('origin'), head = { 'access-control-allow-origin': ORIGINS.includes(origin) ? origin : ORIGINS[0], vary: 'origin', 'cache-control': 'no-store' };
    const answer = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...head, 'content-type': 'application/json' } });
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...head, 'access-control-allow-methods': 'POST', 'access-control-allow-headers': 'content-type', 'access-control-max-age': '86400' } });
    const path = new URL(request.url).pathname;
    if (request.method !== 'POST' || !['/mark', '/board', '/end'].includes(path)) return answer({ error: 'nothing here' }, 404);
    if (tooMany(request.headers.get('cf-connecting-ip') || '')) return answer({ error: 'slow down' }, 429);
    let m;
    try { const t = await request.text(); if (t.length > 1000) throw 0; m = JSON.parse(t); } catch { return answer({ error: 'not understood' }, 400); }
    if (!m || typeof m !== 'object' || (path === '/end' ? !realEnd(m) : !realDay(m.day) || !realKey(m.id))) return answer({ error: 'not understood' }, 400);
    try {
      await (ready ||= env.DB.batch([env.DB.prepare(TABLE), env.DB.prepare(INDEX), env.DB.prepare(ENDS), env.DB.prepare(ENDS_DAY)]).catch(e => { ready = null; throw e; }));
      if (path === '/end') return await keepEnd(env.DB, m) ? answer({ ok: true }) : answer({ error: 'enough for today' }, 403);
      const who = await hash(m.id);
      if (path === '/mark') {
        if (!openDay(m.day) || !whole(m.light, 1e8) || !whole(m.nights, 200) || !whole(m.secs, 1e5) || !likely(m)) return answer({ error: 'not a mark' }, 400);
        const { n } = await env.DB.prepare('SELECT COUNT(*) AS n FROM marks WHERE day = ?1').bind(m.day).first();
        if (n >= MOST_A_DAY) return answer({ error: 'the board is full today' }, 403);
        await env.DB.prepare('INSERT INTO marks (day, who, name, light, nights, secs, at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7) ON CONFLICT (day, who) DO UPDATE SET name = excluded.name').bind(m.day, who, cleanName(m.name), m.light, m.nights, m.secs, Date.now()).run();
        if (Math.random() < .02) await env.DB.prepare('DELETE FROM marks WHERE day < ?1').bind(dayNow(-KEEP_DAYS)).run();
      }
      return answer(await board(env.DB, m.day, who));
    } catch { return answer({ error: 'the board is resting' }, 503); }
  },
};
