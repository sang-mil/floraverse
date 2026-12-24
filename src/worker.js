// 꽃말 선물 서버: 선물 API와, 메신저 미리보기를 넣은 선물 페이지
import { Bad, LIMITS, cleanGift, dayOf, text } from './rules.js';
import { needsHelp, recommend } from './recommend.js';

const YEAR = 365 * 864e5;
const random = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => b.toString(16).padStart(2, '0')).join('');
const hash = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');
const TOKEN = /^[0-9a-f]{32}$/;
const json = (body, status = 200, headers = {}) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...headers } });
const fail = (status, error) => json({ error }, status);

// ---------- 주인 ----------
const cookieOf = req => /(?:^|;\s*)fv=([0-9a-f]{64})(?:;|$)/.exec(req.headers.get('Cookie') ?? '')?.[1];
const cookie = (raw, req) => `fv=${raw}; Path=/; Max-Age=34560000; HttpOnly; SameSite=Lax${new URL(req.url).protocol === 'https:' ? '; Secure' : ''}`;
async function ownerOf(req, db) {
  const raw = cookieOf(req);
  if (!raw) return null;
  return (await db.prepare('SELECT owner FROM devices WHERE h=?').bind(await hash(raw)).first())?.owner ?? null;
}
// 처음 보내거나 간직할 때만 새 주인을 만든다
async function ensureOwner(req, db, now) {
  const owner = await ownerOf(req, db);
  if (owner) return { owner, headers: {} };
  const raw = random(32), fresh = random(16);
  await db.prepare('INSERT INTO devices (h,owner,created) VALUES (?,?,?)').bind(await hash(raw), fresh, now).run();
  return { owner: fresh, headers: { 'Set-Cookie': cookie(raw, req) } };
}

// ---------- 보여 줄 자료 ----------
const view = (g, me) => ({
  token: g.token, to: g.to_name, from: g.anon ? null : g.from_name, anon: !!g.anon, note: g.note, flowers: JSON.parse(g.flowers),
  drawn: g.drawing != null || !!g.drawn, created: g.created, kept: g.keeper != null, mine: !!me && g.sender === me, keptByMe: !!me && g.keeper === me,
});
const BRIEF = 'token,sender,created,to_name,from_name,anon,note,flowers,opened,keeper,kept,hidden,(drawing IS NOT NULL) AS drawn';

async function salt(db) {
  await db.prepare("INSERT OR IGNORE INTO meta (k,v) VALUES ('salt',?)").bind(random(16)).run();
  return (await db.prepare("SELECT v FROM meta WHERE k='salt'").first()).v;
}

const count = async (db, h, day) => (await db.prepare('INSERT INTO ips (h,day,n) VALUES (?,?,1) ON CONFLICT(h,day) DO UPDATE SET n=n+1 RETURNING n').bind(h, day).first()).n;

// 상황 글로 꽃말 추천. 글은 저장하지도 기록하지도 않는다
async function ask(req, env, now) {
  const raw = await req.text();
  if (raw.length > 4000) return fail(413, 'size');
  let story;
  try { story = text(JSON.parse(raw).text, LIMITS.story, 'story'); } catch { return fail(400, 'story'); }
  if (story.length < 2) return fail(400, 'story');
  const db = env.DB, day = dayOf(now), ip = await hash('ask' + (await salt(db)) + (req.headers.get('CF-Connecting-IP') ?? ''));
  if (await count(db, ip, day) > LIMITS.asksPerIp) return fail(429, 'asks');
  // 언어모델은 하루 무료 사용량 안에서만 쓴다. 넘으면 임베딩만 쓴다
  const read = await count(db, 'reads', day) <= LIMITS.reads;
  try { return json({ ...(await recommend(env.AI, story, read)), help: needsHelp(story) }); } catch (e) {
    console.error('recommend', e?.message);
    return json({ error: 'ai', help: needsHelp(story) }, 503);
  }
}

async function send(req, db, now) {
  const raw = await req.text();
  if (raw.length > LIMITS.body) return fail(413, 'size');
  let g;
  try { g = cleanGift(JSON.parse(raw)); } catch (e) { return fail(400, e instanceof Bad ? e.message : 'body'); }
  const { owner, headers } = await ensureOwner(req, db, now), day = dayOf(now);
  if (await db.prepare('SELECT 1 AS x FROM blocked WHERE owner=?').bind(owner).first()) return json({ error: 'blocked' }, 403, headers);
  if (await db.prepare('SELECT 1 AS x FROM sends WHERE sender=? AND day=?').bind(owner, day).first()) return json({ error: 'today' }, 429, headers);
  const ip = await hash((await salt(db)) + (req.headers.get('CF-Connecting-IP') ?? ''));
  if (await count(db, ip, day) > LIMITS.perIp) return json({ error: 'busy' }, 429, headers);
  const token = random(16);
  try {
    // 한 묶음으로 저장한다. 같은 날 두 번째면 sends에서 막혀 선물도 저장되지 않는다
    await db.batch([
      db.prepare('INSERT INTO sends (sender,day) VALUES (?,?)').bind(owner, day),
      db.prepare('INSERT INTO gifts (token,sender,created,to_name,from_name,anon,note,flowers,drawing,photo,reply) VALUES (?,?,?,?,?,?,?,?,?,?,?)')
        .bind(token, owner, now, g.to, g.from, g.anon ? 1 : 0, g.note, JSON.stringify(g.flowers), g.drawing, g.photo, g.reply ? 1 : 0),
    ]);
  } catch (e) {
    if (/UNIQUE|constraint/i.test(String(e))) return json({ error: 'today' }, 429, headers);
    throw e;
  }
  return json({ token }, 201, headers);
}

// 아무도 간직하지 않은 1년 지난 꽃과 다 쓴 기록을 지운다
export const tidy = (db, now) => db.batch([
  db.prepare('DELETE FROM gifts WHERE created<? AND keeper IS NULL AND hidden=0').bind(now - YEAR),
  db.prepare('DELETE FROM ips WHERE day<?').bind(dayOf(now - 2 * 864e5)),
  db.prepare('DELETE FROM sends WHERE day<?').bind(dayOf(now - 7 * 864e5)),
  db.prepare('DELETE FROM keys WHERE expires<?').bind(now),
]);

async function gift(req, db, now, token, action) {
  const g = await db.prepare('SELECT * FROM gifts WHERE token=?').bind(token).first();
  if (!g) return fail(404, 'gone');
  const me = await ownerOf(req, db), mine = me === g.sender;
  if (req.method === 'DELETE' && !action) {
    if (!mine) return fail(403, 'not-yours');
    await db.prepare('DELETE FROM gifts WHERE token=? AND hidden=0').bind(token).run(); // 신고된 꽃은 확인이 끝날 때까지 남긴다
    return json({ ok: true });
  }
  if (g.hidden) return fail(410, 'hidden');
  if (req.method === 'GET' && !action) return json({ ...view(g, me), drawing: g.drawing ? JSON.parse(g.drawing) : null });
  if (req.method !== 'POST') return fail(405, 'method');
  if (action === 'open') {
    if (!mine) await db.prepare('UPDATE gifts SET opened=? WHERE token=? AND opened IS NULL').bind(now, token).run();
    return json({ ok: true });
  }
  if (action === 'keep') {
    if (mine) return fail(409, 'own');
    const { owner, headers } = await ensureOwner(req, db, now);
    await db.prepare('UPDATE gifts SET keeper=?,kept=? WHERE token=? AND keeper IS NULL').bind(owner, now, token).run();
    const keeper = (await db.prepare('SELECT keeper FROM gifts WHERE token=?').bind(token).first())?.keeper;
    return keeper === owner ? json({ ok: true }, 200, headers) : json({ error: 'taken' }, 409, headers);
  }
  if (action === 'report') {
    if (mine) return fail(409, 'own');
    await db.prepare('UPDATE gifts SET hidden=1,reported=? WHERE token=?').bind(now, token).run();
    return json({ ok: true });
  }
  return fail(404, 'path');
}

async function garden(req, db) {
  const me = await ownerOf(req, db);
  if (!me) return json({ groups: [], ids: [] });
  const { results } = await db.prepare(`SELECT ${BRIEF} FROM gifts WHERE keeper=? AND hidden=0 ORDER BY kept DESC LIMIT 500`).bind(me).all();
  const map = new Map();
  for (const g of results) {
    const k = g.anon ? 'anon' : g.sender; // 묶는 데만 쓰고 밖으로 내보내지 않는다
    if (!map.has(k)) map.set(k, { name: g.anon ? null : g.from_name, first: g.created, gifts: [] });
    const m = map.get(k);
    m.first = Math.min(m.first, g.created);
    m.gifts.push(view(g, me));
  }
  return json({ groups: [...map.values()], ids: [...new Set(results.flatMap(g => JSON.parse(g.flowers).map(f => f.id)))] });
}

async function sent(req, db) {
  const me = await ownerOf(req, db);
  if (!me) return json({ gifts: [] });
  const { results } = await db.prepare(`SELECT ${BRIEF} FROM gifts WHERE sender=? ORDER BY created DESC LIMIT 200`).bind(me).all();
  return json({ gifts: results.map(g => ({ ...view(g, me), opened: g.opened != null, hidden: !!g.hidden })) });
}

async function makeKey(req, db, now) {
  const { owner, headers } = await ensureOwner(req, db, now), code = random(16);
  await db.prepare('INSERT INTO keys (h,owner,expires) VALUES (?,?,?)').bind(await hash(code), owner, now + 600e3).run();
  return json({ code }, 201, headers);
}
// 이 브라우저를 열쇠의 꽃밭에 잇는다. 여기 있던 꽃도 함께 옮긴다
async function useKey(req, db, now, code) {
  const h = await hash(code), k = await db.prepare('DELETE FROM keys WHERE h=? RETURNING owner,expires').bind(h).first();
  if (!k || k.expires < now) return fail(404, 'key');
  const old = await ownerOf(req, db), raw = random(32);
  const work = [db.prepare('INSERT INTO devices (h,owner,created) VALUES (?,?,?)').bind(await hash(raw), k.owner, now)];
  if (old && old !== k.owner) work.push(
    db.prepare('UPDATE gifts SET keeper=? WHERE keeper=?').bind(k.owner, old),
    db.prepare('UPDATE gifts SET sender=? WHERE sender=?').bind(k.owner, old),
    db.prepare('INSERT OR IGNORE INTO sends (sender,day) SELECT ?,day FROM sends WHERE sender=?').bind(k.owner, old),
    db.prepare('INSERT OR IGNORE INTO blocked (owner,created) SELECT ?,created FROM blocked WHERE owner=?').bind(k.owner, old),
    db.prepare('UPDATE devices SET owner=? WHERE owner=?').bind(k.owner, old));
  await db.batch(work);
  return json({ ok: true }, 200, { 'Set-Cookie': cookie(raw, req) });
}

async function erase(req, db) { // 꽃밭과 보낸 꽃, 기록을 모두 지운다. 하루 한 번 기록과 차단은 남긴다
  const me = await ownerOf(req, db);
  if (me) await db.batch([
    db.prepare('UPDATE gifts SET keeper=NULL,kept=NULL WHERE keeper=?').bind(me),
    db.prepare('DELETE FROM gifts WHERE sender=? AND hidden=0').bind(me),
    db.prepare('DELETE FROM keys WHERE owner=?').bind(me),
  ]);
  return json({ ok: true });
}

async function api(req, env, url, now) {
  const db = env.DB, [, , name, id, action, extra] = url.pathname.split('/'), m = req.method;
  if (m !== 'GET') { // 다른 사이트가 몰래 보내는 요청을 막는다
    const from = req.headers.get('Origin');
    if (from && from !== url.origin) return fail(403, 'origin');
    if (!(req.headers.get('Content-Type') ?? '').startsWith('application/json')) return fail(415, 'type');
  }
  if (extra) return fail(404, 'path');
  if (name === 'recommend' && !id && m === 'POST') return ask(req, env, now);
  if (name === 'gifts' && !id && m === 'POST') return send(req, db, now);
  if (name === 'gifts' && TOKEN.test(id ?? '')) return gift(req, db, now, id, action);
  if (name === 'gifts' && id) return fail(404, 'gone');
  if (name === 'today' && m === 'GET') {
    const me = await ownerOf(req, db);
    return json({ sent: !!me && !!(await db.prepare('SELECT 1 AS x FROM sends WHERE sender=? AND day=?').bind(me, dayOf(now)).first()) });
  }
  if (name === 'garden' && m === 'GET') return garden(req, db);
  if (name === 'sent' && m === 'GET') return sent(req, db);
  if (name === 'me' && m === 'DELETE') return erase(req, db);
  if (name === 'keys' && m === 'POST') return id ? (TOKEN.test(id) ? useKey(req, db, now, id) : fail(404, 'key')) : makeKey(req, db, now);
  return fail(404, 'path');
}

// 선물 페이지. 미리보기에는 이름도 한마디도 넣지 않는다. 읽기만 하고 "열어 봄"은 남기지 않는다
async function page(req, env, url) {
  const [, , token, file] = url.pathname.split('/');
  const g = TOKEN.test(token ?? '') ? await env.DB.prepare('SELECT flowers,photo,hidden FROM gifts WHERE token=?').bind(token).first() : null;
  const live = g && !g.hidden;
  if (file === 'photo.jpg') {
    if (!live || !g.photo) return new Response(null, { status: 404 });
    return new Response(Uint8Array.from(atob(g.photo), c => c.charCodeAt(0)), { headers: { 'Content-Type': 'image/jpeg', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'", 'Cache-Control': 'private, max-age=300', 'X-Robots-Tag': 'noindex' } });
  }
  const html = await (await env.ASSETS.fetch(new Request(url.origin + '/'))).text();
  const image = live ? url.origin + (g.photo ? `/g/${token}/photo.jpg` : `/f/${JSON.parse(g.flowers)[0].id}.jpg`) : url.origin + '/f/freesia_yellow.jpg';
  const og = `<meta name="robots" content="noindex"><meta property="og:type" content="website"><meta property="og:title" content="꽃이 도착했어요"><meta property="og:description" content="어떤 꽃말인지 열어 보세요"><meta property="og:image" content="${image}"><meta property="og:url" content="${url.origin}/g/${live ? token : ''}">`;
  return new Response(html.replace(/<!--og-->[^]*?<!--\/og-->/, og), { status: live ? 200 : 404, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex', 'Referrer-Policy': 'same-origin', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': CSP } });
}
const CSP = "default-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: blob:; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'self'";

export default {
  // 매일 새벽 한 번 오래된 기록을 지운다
  async scheduled(_, env) { await tidy(env.DB, Date.now()); },
  async fetch(req, env, ctx, now = Date.now()) {
    const url = new URL(req.url);
    try {
      if (url.pathname.startsWith('/api/')) return await api(req, env, url, now);
      if (url.pathname.startsWith('/g/')) return await page(req, env, url);
      return env.ASSETS.fetch(req);
    } catch (e) {
      console.error(url.pathname.split('/').slice(0, 3).join('/'), e?.message);
      return fail(500, 'server');
    }
  },
};
