import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import worker, { tidy } from '../src/worker.js';
import { cleanDrawing, cleanGift, dayOf } from '../src/rules.js';
import { FLOWERS, PICKS } from '../public/data.js';
import { FIELD, WHY } from '../public/words.js';
import { SITUATIONS } from '../src/situations.js';
import { DIM, VECTORS } from '../src/vectors.js';
import { EMBED, needsHelp, readNumbers, recommend } from '../src/recommend.js';

// D1과 같은 모양의 작은 흉내
function d1() {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('../schema.sql', import.meta.url), 'utf8'));
  const prepare = sql => { let a = []; const s = {
    bind(...v) { a = v; return s; }, async first() { return db.prepare(sql).get(...a) ?? null; },
    async all() { return { results: db.prepare(sql).all(...a) }; }, async run() { return db.prepare(sql).run(...a); }, now() { return db.prepare(sql).run(...a); } }; return s; };
  return { prepare, async batch(l) { db.exec('BEGIN'); try { l.forEach(s => s.now()); db.exec('COMMIT'); } catch (e) { db.exec('ROLLBACK'); throw e; } }, raw: db };
}
// 예시 문장 하나의 임베딩을 그대로 돌려주는 가짜 AI
const vec = i => { const a = [...new Int8Array(Buffer.from(VECTORS, 'base64')).subarray(i * DIM, (i + 1) * DIM)], n = Math.hypot(...a); return a.map(x => x / n); };
const at = name => SITUATIONS.findIndex(s => s.name === name), first = name => SITUATIONS.slice(0, at(name)).reduce((n, s) => n + s.q.length, 0);
const fakeAi = (name = '결혼 축하', answer = '1, 2, 3') => async m => m === EMBED ? { data: [vec(first(name))] } : answer instanceof Error ? Promise.reject(answer) : { choices: [{ message: { content: answer } }] };
const T0 = Date.parse('2026-12-24T03:00:00Z');
function world() {
  const DB = d1(), env = { DB, AI: { run: (...a) => w.ai(...a) }, ASSETS: { fetch: async () => new Response('<head><!--og-->x<!--/og--></head>') } }, w = { DB, now: T0, ai: fakeAi() };
  w.person = () => { let jar = ''; return async (method, path, body, head = {}) => {
    const r = await worker.fetch(new Request('https://t.dev' + path, { method, headers: { Cookie: jar, ...(method === 'GET' ? {} : { 'Content-Type': 'application/json' }), ...head }, body: body === undefined ? undefined : JSON.stringify(body) }), env, {}, w.now);
    const c = r.headers.get('Set-Cookie'); if (c) jar = c.split(';')[0];
    const t = await r.text(); return { status: r.status, text: t, headers: r.headers, get body() { return JSON.parse(t); } }; }; };
  return w;
}
const real = (x = {}) => ({ flowers: [{ id: 'freesia_yellow', say: '당신의 시작을 응원합니다' }], to: '지수', from: '민호', note: '축하해', ...x });
const part = x => ({ o: [[.5, .9], [.2, .5], [.8, .5]], c: '#ff0000', s: [{ t: 'ink', c: '#000000', p: [[.5, .5, .01]] }], ...x });
const drawing = (x = {}) => ({ v: 1, id: 'freesia_yellow', D: { petal: part(), leaf: part({ eg: true }), eye: part({ fix: true }), pot: part({ fix: true }) }, F: { form: 'few', m: 5, k: 1, n: 6, l: 1, o: .45, c: 10, e: 'thread', es: .3, lf: 7 }, ...x });
const drawn = (x = {}) => real({ drawing: drawing(), photo: '/9j/AAAA', ...x });

test('꽃말 자료: 100종이고 추천은 모두 보낼 수 있는 꽃말이다', () => {
  assert.equal(FLOWERS.length, 100);
  for (const l of Object.values(PICKS)) for (const [id, say] of l) assert.doesNotThrow(() => cleanGift(real({ flowers: [{ id, say }] })));
  for (const bad of ['질투', '변덕', '이별의 슬픔', '번뇌']) assert.ok(!FLOWERS.some(f => f[2].includes(bad)), bad);
});
test('날짜는 한국 시간 자정에 바뀐다', () => {
  assert.equal(dayOf(Date.parse('2026-12-24T14:59:59Z')), '2026-12-24');
  assert.equal(dayOf(Date.parse('2026-12-24T15:00:00Z')), '2026-12-25');
});
test('잘못된 선물은 받지 않는다', () => {
  for (const x of [{ to: '' }, { from: '' }, { to: 'ㄱ'.repeat(21) }, { note: 'ㄱ'.repeat(301) }, { flowers: [] }, { flowers: [{ id: 'freesia_yellow', say: '아무 말' }] }, { flowers: [{ id: 'x', say: 'y' }] }, { flowers: Array(2).fill(real().flowers[0]) }, { note: {} }])
    assert.throws(() => cleanGift(real(x)), undefined, JSON.stringify(x));
});
test('망가진 그림 자료는 받지 않고, 모르는 칸은 버린다', () => {
  const D = drawing().D, F = drawing().F;
  for (const x of [{ v: 2 }, { id: 'x' }, { D: { ...D, petal: part({ eg: true }) } }, { D: { ...D, petal: part({ c: 'red;"' }) } }, { D: { ...D, pot: part({ o: [[NaN, 1]] }) } }, { F: { ...F, m: 1e6 } }, { F: { ...F, form: '__proto__' } }, { F: { ...F, n: '6' } }, { D: null }])
    assert.throws(() => cleanDrawing(drawing(x)), undefined, JSON.stringify(x));
  assert.equal(cleanDrawing({ ...drawing(), evil: 1 }).evil, undefined);
  assert.throws(() => cleanGift(drawn({ photo: 'PHN2Zz4=' })));
  assert.throws(() => cleanGift(drawn({ flowers: [{ id: 'rose_pink', say: '감사' }] })));
});
test('보내고, 열고, 간직하고, 꽃밭에서 본다', async () => {
  const w = world(), a = w.person(), b = w.person(), c = w.person();
  const { token } = (await a('POST', '/api/gifts', real())).body;
  assert.match(token, /^[0-9a-f]{32}$/);
  const g = (await b('GET', '/api/gifts/' + token)).body;
  assert.deepEqual([g.to, g.from, g.note, g.mine, g.kept], ['지수', '민호', '축하해', false, false]);
  assert.equal((await a('GET', '/api/sent')).body.gifts[0].opened, false);
  await b('POST', `/api/gifts/${token}/open`, {});
  assert.equal((await a('GET', '/api/sent')).body.gifts[0].opened, true);
  assert.equal((await a('POST', `/api/gifts/${token}/keep`, {})).body.error, 'own');
  assert.equal((await b('POST', `/api/gifts/${token}/keep`, {})).status, 200);
  assert.equal((await b('POST', `/api/gifts/${token}/keep`, {})).status, 200);
  assert.equal((await c('POST', `/api/gifts/${token}/keep`, {})).body.error, 'taken');
  const y = (await b('GET', '/api/garden')).body;
  assert.equal(y.groups[0].name, '민호'); assert.deepEqual(y.ids, ['freesia_yellow']);
  assert.equal((await c('GET', '/api/garden')).body.groups.length, 0);
  assert.equal((await b('DELETE', '/api/gifts/' + token, {})).status, 403);
  assert.equal((await a('DELETE', '/api/gifts/' + token, {})).status, 200);
  assert.equal((await b('GET', '/api/gifts/' + token)).status, 404);
  assert.equal((await b('GET', '/api/garden')).body.groups.length, 0);
});
test('하루 한 번: 실제 꽃과 그린 꽃을 합쳐 세고, 지워도 되돌아오지 않고, 자정에 풀린다', async () => {
  const w = world(), a = w.person();
  const { token } = (await a('POST', '/api/gifts', real())).body;
  assert.equal((await a('POST', '/api/gifts', drawn())).body.error, 'today');
  await a('DELETE', '/api/gifts/' + token, {});
  assert.equal((await a('POST', '/api/gifts', real())).status, 429);
  assert.equal((await a('GET', '/api/today')).body.sent, true);
  w.now = Date.parse('2026-12-24T15:00:01Z');
  assert.equal((await a('GET', '/api/today')).body.sent, false);
  assert.equal((await a('POST', '/api/gifts', drawn())).status, 201);
});
test('동시에 두 번 눌러도 하나만 저장된다', async () => {
  const w = world(), a = w.person();
  await a('POST', '/api/keys', {}); // 쿠키를 먼저 받는다
  const r = await Promise.all([a('POST', '/api/gifts', real()), a('POST', '/api/gifts', real())]);
  assert.deepEqual(r.map(x => x.status).sort(), [201, 429]);
  assert.equal(w.DB.raw.prepare('SELECT count(*) n FROM gifts').get().n, 1);
});
test('익명이면 어떤 응답에도 이름이 없다', async () => {
  const w = world(), a = w.person(), b = w.person();
  const { token } = (await a('POST', '/api/gifts', real({ anon: true, from: '비밀이름' }))).body;
  await b('POST', `/api/gifts/${token}/keep`, {});
  const sender = w.DB.raw.prepare('SELECT sender FROM gifts').get().sender;
  for (const p of ['/api/gifts/' + token, '/api/garden', '/g/' + token]) { const t = (await b('GET', p)).text; assert.ok(!t.includes('비밀이름') && !t.includes(sender), p); }
});
test('미리보기에는 이름과 한마디가 없고, 읽어도 열어 봄이 되지 않는다', async () => {
  const w = world(), a = w.person(), b = w.person();
  const { token } = (await a('POST', '/api/gifts', drawn({ to: '받는이', note: '비밀말' }))).body;
  const r = await b('GET', '/g/' + token);
  assert.ok(r.text.includes(`/g/${token}/photo.jpg`) && !r.text.includes('받는이') && !r.text.includes('비밀말'));
  assert.equal(r.headers.get('X-Robots-Tag'), 'noindex');
  assert.equal((await b('GET', `/g/${token}/photo.jpg`)).headers.get('Content-Type'), 'image/jpeg');
  assert.equal((await a('GET', '/api/sent')).body.gifts[0].opened, false);
  assert.equal((await b('GET', '/g/' + 'a'.repeat(32))).status, 404);
  assert.equal((await b('GET', '/g/"><script>')).text.includes('<script>'), false);
});
test('신고하면 바로 가려지고, 보낸 사람이 지울 수 없다', async () => {
  const w = world(), a = w.person(), b = w.person();
  const { token } = (await a('POST', '/api/gifts', drawn())).body;
  await b('POST', `/api/gifts/${token}/report`, {});
  assert.equal((await b('GET', '/api/gifts/' + token)).status, 410);
  assert.equal((await b('GET', `/g/${token}/photo.jpg`)).status, 404);
  await a('DELETE', '/api/gifts/' + token, {}); await a('DELETE', '/api/me', {});
  assert.equal(w.DB.raw.prepare('SELECT count(*) n FROM gifts').get().n, 1);
});
test('막힌 사람은 보낼 수 없다', async () => {
  const w = world(), a = w.person();
  await a('POST', '/api/gifts', real());
  w.DB.raw.exec('INSERT INTO blocked SELECT sender,0 FROM gifts'); w.now += 864e5;
  assert.equal((await a('POST', '/api/gifts', real())).status, 403);
});
test('다른 기기에서 꽃밭 열기: 한 번만, 10분 안에. 있던 꽃도 옮긴다', async () => {
  const w = world(), a = w.person(), b = w.person(), b2 = w.person(), c = w.person();
  const { token } = (await a('POST', '/api/gifts', real())).body;
  await b('POST', `/api/gifts/${token}/keep`, {});
  const t2 = (await c('POST', '/api/gifts', real({ from: '수아' }))).body.token;
  await b2('POST', `/api/gifts/${t2}/keep`, {});
  const { code } = (await b('POST', '/api/keys', {})).body;
  assert.equal((await b2('POST', '/api/keys/' + code, {})).status, 200);
  assert.equal((await b2('GET', '/api/garden')).body.groups.length, 2);
  assert.equal((await b('GET', '/api/garden')).body.groups.length, 2);
  assert.equal((await c('POST', '/api/keys/' + code, {})).status, 404);
  const late = (await b('POST', '/api/keys', {})).body.code; w.now += 601e3;
  assert.equal((await c('POST', '/api/keys/' + late, {})).status, 404);
});
test('다른 사이트에서 온 요청과 너무 큰 요청을 막는다', async () => {
  const w = world(), a = w.person();
  assert.equal((await a('POST', '/api/gifts', real(), { Origin: 'https://evil.dev' })).status, 403);
  assert.equal((await a('POST', '/api/gifts', real(), { 'Content-Type': 'text/plain' })).status, 415);
  assert.equal((await a('POST', '/api/gifts', real({ x: 'a'.repeat(5e5) }))).status, 413);
});
test('1년 지난 꽃은 간직한 것만 남는다', async () => {
  const w = world(), a = w.person(), c = w.person(), b = w.person();
  const { token } = (await a('POST', '/api/gifts', real())).body; await c('POST', '/api/gifts', real());
  await b('POST', `/api/gifts/${token}/keep`, {});
  await tidy(w.DB, T0 + 366 * 864e5);
  assert.deepEqual(w.DB.raw.prepare('SELECT token FROM gifts').all().map(r => r.token), [token]);
});

test('상황 사전: 모든 꽃말이 보낼 수 있는 꽃말이고 상황마다 7개 이상이다', () => {
  for (const s of SITUATIONS) { assert.ok(s.f.length >= 7 && s.q.length >= 5, s.name); for (const f of s.f) assert.doesNotThrow(() => cleanGift(real({ flowers: [f] })), s.name + f.say); assert.equal(new Set(s.f.map(f => f.id + f.say)).size, s.f.length, s.name); }
});
test('추천: 언어모델이 고른 상황 안에서 임베딩이 가까운 순서로 준다', async () => {
  const n = s => at(s) + 1, r = await recommend({ run: fakeAi('이별한 사람 위로', `${n('첫 고백')}, ${n('상을 당함')}, ${n('이별한 사람 위로')}`) }, '파혼했대');
  assert.equal(r.sure, true); assert.equal(r.situations[0].name, '이별한 사람 위로'); assert.equal(r.situations.length, 3);
});
test('추천: 언어모델이 멈추거나 엉뚱한 말을 하면 임베딩만 쓰고 확인을 받게 한다', async () => {
  for (const a of [new Error('x'), '모르겠어요', '99']) { const r = await recommend({ run: fakeAi('결혼 축하', a) }, '글'); assert.equal(r.sure, false); assert.equal(r.situations[0].name, '결혼 축하'); }
  await assert.rejects(recommend({ run: async () => { throw new Error('down'); } }, '글'));
  assert.deepEqual(readNumbers('3, 3, 0, 38, 5'), [2, 4]);
});
test('추천 API: 글 길이, 하루 한도, 저장하지 않음, 도움 안내', async () => {
  const w = world(), a = w.person();
  assert.equal((await a('POST', '/api/recommend', { text: '가' })).status, 400);
  assert.equal((await a('POST', '/api/recommend', { text: '가'.repeat(201) })).status, 400);
  assert.equal((await a('POST', '/api/recommend', { text: {} })).status, 400);
  const r = (await a('POST', '/api/recommend', { text: '비밀스러운상황 결혼해' })).body;
  assert.equal(r.situations.length, 3); assert.equal(r.help, false);
  for (const { name } of w.DB.raw.prepare("SELECT name FROM sqlite_master WHERE type='table'").all()) assert.ok(!JSON.stringify(w.DB.raw.prepare(`SELECT * FROM ${name}`).all()).includes('비밀스러운'), name);
  assert.equal((await a('POST', '/api/recommend', { text: '친구가 죽고 싶대' })).body.help, true);
  assert.equal(needsHelp('보고 싶어 죽겠어'), false);
  w.DB.raw.exec("UPDATE ips SET n=1800 WHERE h='reads'");
  assert.equal((await a('POST', '/api/recommend', { text: '결혼해요' })).body.sure, false);
  w.DB.raw.exec("UPDATE ips SET n=100 WHERE h<>'reads'");
  assert.equal((await a('POST', '/api/recommend', { text: '결혼해요' })).body.error, 'asks');
  w.now += 864e5; w.ai = async () => { throw new Error('down'); };
  assert.equal((await a('POST', '/api/recommend', { text: '자살' })).body.help, true);
});

test('꽃말마다 건네는 이유가 있고, 꽃밭에는 100송이가 한 번씩 있다', () => {
  for (const [, , says] of FLOWERS) for (const s of says) assert.match(WHY[s] ?? '', /건네요$|꽃이에요$/, s);
  assert.deepEqual([...FIELD].sort(), FLOWERS.map(f => f[0]).sort());
  for (const s of SITUATIONS) assert.ok(s.line && s.tale, s.name);
});
