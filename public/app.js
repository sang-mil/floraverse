// 화면. 사용자 글은 모두 글자로만 넣는다(h()는 HTML을 해석하지 않는다).
import { FLOWERS, PICKS } from './data.js';
import { FIELD, MOOD_LINE, WHY as REASON } from './words.js';

const CONTACT = ''; // 문의처. 널리 알리기 전에 채운다
const app = document.getElementById('app');
const h = (tag, props = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) e[k] = v; else if (k === 'value' || k === 'checked') e[k] = v; else e.setAttribute(k === 'cls' ? 'class' : k, v === true ? '' : v);
  }
  e.append(...kids.flat(Infinity).filter(x => x != null && x !== false));
  return e;
};
const show = (cls, ...kids) => { document.body.className = cls; app.className = ''; app.replaceChildren(...kids.flat(Infinity).filter(Boolean)); scrollTo(0, 0); };
const BY = new Map(FLOWERS.map(f => [f[0], f])), nameOf = id => BY.get(id)?.[1] ?? '꽃';
const big = id => `/f/${id}.jpg`, small = id => `/f/t/${id}.jpg`, cut = id => `/c/${id}.webp`;
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const store = (box, k, v) => { try { if (v === undefined) return JSON.parse(box.getItem(k)); v === null ? box.removeItem(k) : box.setItem(k, JSON.stringify(v)); } catch { return null; } };
let hush; const toast = t => { const e = document.getElementById('toast'); e.textContent = t; e.className = 'on'; clearTimeout(hush); hush = setTimeout(() => e.className = '', 3200); };
const api = async (method, path, body) => {
  const r = await fetch('/api' + path, { method, headers: method === 'GET' ? {} : { 'Content-Type': 'application/json' }, body: method === 'GET' ? undefined : JSON.stringify(body ?? {}) });
  const d = await r.json().catch(() => ({ error: 'server' }));
  if (!r.ok) throw Object.assign(new Error(d.error), { code: d.error, help: d.help });
  return d;
};
const WHY = { today: '오늘은 이미 꽃을 보냈어요', asks: '오늘은 추천을 많이 받았어요. 아래에서 마음을 골라 주세요', ai: '지금은 추천이 잘 안 돼요. 아래에서 마음을 골라 주세요', story: '어떤 상황인지 조금만 더 적어 주세요', busy: '지금 이 인터넷에서 보낸 꽃이 너무 많아요. 내일 다시 보내 주세요', blocked: '신고가 확인되어 꽃을 보낼 수 없어요', to: '받는 사람을 적어 주세요', from: '보내는 사람을 적거나 이름 숨기기를 골라 주세요', note: '한마디는 300자까지 쓸 수 있어요', 'drawing-size': '그림이 너무 커요. 선을 조금 줄여 주세요', size: '그림이 너무 커요. 선을 조금 줄여 주세요', gone: '꽃을 찾을 수 없어요' };
const why = e => WHY[e.code] ?? '연결이 잘 안 돼요. 잠시 뒤 다시 해 주세요';
const date = ms => new Date(ms).toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', timeZone: 'Asia/Seoul' });
const back = (href, label = '뒤로') => h('div', { cls: 'top' }, h('a', { href }, label));
const top = () => h('div', { cls: 'top' }, h('a', { href: '/', cls: 'logo' }, 'FloraVerse'), h('nav', {}, h('a', { href: '/sent' }, '보낸 꽃'), h('a', { href: '/garden' }, '받은 꽃')));
const quote = s => `“${s}”`;
function ask(title, text, yes, act) {
  const d = h('dialog', {}, h('div', { cls: 'stack' }, h('h2', {}, title), h('p', { cls: 'soft' }, text), h('div', { cls: 'two' }, h('button', { cls: 'btn', onclick: () => d.close() }, '그만두기'), h('button', { cls: 'btn go', onclick: () => { d.close(); act(); } }, yes))));
  d.onclose = () => d.remove(); document.body.append(d); d.showModal();
}
async function copy(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* 앱 안 브라우저는 막기도 한다 */ }
  const t = h('textarea', { style: 'position:fixed;opacity:0' }); t.value = text; document.body.append(t); t.select();
  const ok = document.execCommand('copy'); t.remove(); return ok;
}

// ---------- 보내기 ----------
const blank = { who: '친구', mood: 'cheer', flowers: [], drawing: null, photo: null, to: '', from: '', note: '', anon: false, reply: false, story: '', recs: null, at: 0 };
let S = { ...blank, from: store(localStorage, 'fv-name') ?? '', ...store(sessionStorage, 'fv-draft') };
const keep = x => { Object.assign(S, x); store(sessionStorage, 'fv-draft', S); };
const MOODS = [['cheer', '축하·응원해요'], ['thanks', '고마워요'], ['sorry', '미안해요'], ['love', '사랑해요'], ['comfort', '힘내요'], ['miss', '보고 싶어요']];
const picks = (mood, who = S.who) => {
  const l = PICKS[mood === 'love' && who !== '연인' ? (who === '가족' ? 'loveFamily' : 'loveFriend') : mood];
  return (who === '동료' ? l.filter(([, s]) => !/포옹|사랑/.test(s)) : l).map(([id, say]) => ({ id, say }));
};
// 지금 고를 수 있는 꽃말: 글로 추천받았으면 그 상황, 아니면 고른 마음
const pool = () => S.recs ? S.recs[S.at].flowers : picks(S.mood);
const same = (a, b) => a.id === b.id && a.say === b.say;

function home() {
  const moods = h('div', { cls: 'moods' });
  const people = h('div', { cls: 'chips', role: 'group', 'aria-label': '받는 사람' }, ['연인', '친구', '동료', '가족'].map(w => h('button', { onclick: () => { keep({ who: w }); paint(); } }, w)));
  function paint() {
    [...people.children].forEach(b => b.setAttribute('aria-pressed', b.textContent === S.who));
    moods.replaceChildren(...MOODS.map(([m, label]) => { const f = picks(m)[0]; return h('button', { onclick: () => { keep({ mood: m, flowers: [f], drawing: null, photo: null, recs: null, at: 0 }); location.hash = 'pick'; } }, h('img', { src: big(f.id), alt: '' }), label, h('small', {}, nameOf(f.id))); }));
  }
  paint();
  const err = h('p', { cls: 'err', role: 'alert' }), help = h('div', { cls: 'note', hidden: true, style: 'display:none' });
  const box = h('textarea', { id: 'f-story', maxlength: 200, rows: 3, value: S.story, placeholder: '예: 면접에서 떨어진 친구를 위로하고 싶어', 'aria-label': '전하고 싶은 상황', oninput: e => keep({ story: e.target.value }) });
  const find = h('button', { cls: 'btn go', type: 'submit' }, '어울리는 꽃 찾기');
  const story = h('form', { cls: 'story', novalidate: true, onsubmit: async e => {
    e.preventDefault(); err.textContent = '';
    if (S.story.trim().length < 2) { err.textContent = WHY.story; return box.focus(); }
    find.disabled = true; find.textContent = '꽃말을 고르고 있어요';
    try {
      const r = await api('POST', '/recommend', { text: S.story });
      keep({ recs: r.situations, at: 0, sure: r.sure, help: r.help, flowers: [r.situations[0].flowers[0]], drawing: null, photo: null }); location.hash = 'pick';
    } catch (x) { err.textContent = why(x); if (x.help) { err.textContent = ''; help.replaceChildren(care()); help.style.display = 'block'; help.hidden = false; } }
    find.disabled = false; find.textContent = '어울리는 꽃 찾기';
  } }, box, err, help, find);
  const line = h('p', { cls: 'soft mid small' }, '로그인 없이 바로, 하루 한 번 보낼 수 있어요'), wait = store(localStorage, 'fv-wait');
  show('', top(), h('h1', {}, '누구에게', h('br'), '어떤 마음을 전할까요?'),
    wait && h('div', { cls: 'note' }, `${wait.to}님께 보낼 꽃을 준비해 뒀어요`, h('button', { cls: 'link', onclick: () => { keep({ ...blank, ...wait }); location.hash = 'write'; } }, '이어서')),
    S.reply && S.to && h('p', { cls: 'note' }, `${S.to}님께 답장으로 보낼 꽃을 골라 보세요`),
    story, h('a', { cls: 'fence', href: '#field', onclick: () => keep({ recs: null, at: 0, flowers: [] }) }, h('span', {}, h('b', {}, '꽃밭 둘러보기'), h('small', {}, '100송이 사이를 거닐며 골라요')), h('span', { cls: 'peek', 'aria-hidden': 'true' }, ['tulip_yellow', 'cosmos_pink', 'hydrangea_blue', 'poppy_red'].map(id => h('img', { src: cut(id), alt: '' })))),
    h('h2', { style: 'margin-top:6px' }, '마음으로 고르기'), people, moods, line, h('a', { cls: 'link gray', href: '/about' }, '이용 안내'));
  api('GET', '/today').then(t => { if (t.sent) line.textContent = '오늘은 꽃을 보냈어요. 미리 준비해 두면 내일 보낼 수 있어요'; }).catch(() => {});
}

const care = () => h('div', { cls: 'stack' }, h('b', {}, '많이 힘든 마음이 느껴져요'), h('p', { cls: 'soft' }, '혼자 견디지 않아도 돼요. 나나 그 사람이 위험하다고 느껴지면 바로 전화해 주세요. 자살예방상담전화 109는 24시간 열려 있어요.'), h('a', { cls: 'btn', href: 'tel:109' }, '109에 전화하기'));

function book(done) { // 도감에서 꽃과 꽃말 고르기
  const none = h('p', { cls: 'soft', style: 'padding:20px 16px', hidden: true }, '찾는 꽃이 없어요. 다른 말로 찾아보세요.');
  const items = FLOWERS.map(([id, name, says]) => { const e = h('div', { cls: 'item' }, h('img', { src: small(id), alt: '', loading: 'lazy' }), h('div', {}, name, id === 'chrysanthemum_white' && h('span', { cls: 'soft small' }, ' · 추모의 뜻으로도 쓰이는 꽃이에요'), h('div', { cls: 'says' }, says.map(say => h('button', { onclick: () => { d.close(); done({ id, say }); } }, say))))); e.key = (name + says.join('')).replace(/\s/g, ''); return e; });
  const d = h('dialog', { cls: 'tall', 'aria-label': '꽃말 고르기' }, h('div', { cls: 'head' }, h('input', { cls: 'find', type: 'search', placeholder: '꽃 이름이나 전하고 싶은 말', 'aria-label': '꽃말 찾기', oninput: e => { const q = e.target.value.replace(/\s/g, ''); let n = 0; items.forEach(i => { i.hidden = !i.key.includes(q); n += !i.hidden; }); none.hidden = n > 0; } }), h('button', { cls: 'link', onclick: () => d.close() }, '닫기')), items, none);
  d.onclose = () => d.remove(); document.body.append(d); d.showModal();
}

// 꽃집: 세 송이씩 권한다. 가운데 온 꽃이 고른 꽃이다
function pick() {
  const sit = S.recs?.[S.at], head = h('div', { cls: 'top' }, h('a', { href: '#' }, '뒤로'), h('a', { href: '#field' }, '꽃밭에서 고르기'));
  const said = S.recs && h('p', { cls: 'said' }, quote(S.story.trim())), others = () => S.recs.map((r, i) => (i !== S.at || !S.sure) && h('button', { cls: 'tale', onclick: () => { keep({ at: i, sure: true, flowers: [r.flowers[0]], drawing: null, photo: null }); pick(); } }, r.tale));
  if (sit && !S.sure) return show('mist', head, S.help && h('div', { cls: 'card' }, care()), said, h('h1', {}, '어떤 이야기에', h('br'), '가까운가요?'), h('div', { cls: 'stack' }, others()), h('a', { cls: 'link', href: '#field' }, '꽃밭에서 직접 고르기'));
  const all = pool(), cur = S.flowers[0] ?? all[0], list = all.some(f => same(f, cur)) ? all : [cur, ...all];
  let page = Math.floor(list.findIndex(f => same(f, cur)) / 3), three = [], wait;
  const shelf = h('div', { cls: 'shelf', tabindex: 0, role: 'group', 'aria-label': '권하는 꽃. 옆으로 넘겨 고르세요' }), dots = h('div', { cls: 'dots', 'aria-live': 'polite' });
  const more = h('button', { cls: 'link', onclick: () => { page = (page + 1) * 3 < list.length ? page + 1 : 0; fill(); choose(0); } }, '다른 꽃도 보여 주세요');
  const go = i => shelf.children[i]?.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
  function choose(i) { keep({ flowers: [three[i]], ...(same(three[i], S.flowers[0] ?? {}) ? {} : { drawing: null, photo: null }) }); [...shelf.children].forEach((c, k) => c.setAttribute('aria-pressed', String(k === i))); [...dots.children].forEach((d, k) => d.setAttribute('aria-current', String(k === i))); }
  function fill() {
    three = list.slice(page * 3, page * 3 + 3);
    shelf.replaceChildren(...three.map((f, i) => h('button', { cls: 'bloomcard', onclick: () => { choose(i); go(i); } }, h('img', { src: cut(f.id), alt: '' }), h('span', { cls: 'say' }, quote(f.say)), h('small', {}, nameOf(f.id)), h('span', { cls: 'why' }, REASON[f.say]))));
    dots.replaceChildren(...three.map((f, i) => h('button', { 'aria-label': `${nameOf(f.id)}, ${f.say}`, onclick: () => { choose(i); go(i); } }))); shelf.scrollLeft = 0;
  }
  shelf.onscroll = () => { clearTimeout(wait); wait = setTimeout(() => { const m = shelf.getBoundingClientRect(), c = m.left + m.width / 2; let best = 0, d = 1e9; [...shelf.children].forEach((e, i) => { const r = e.getBoundingClientRect(), x = Math.abs(r.left + r.width / 2 - c); if (x < d) { d = x; best = i; } }); if (three[best] && !same(three[best], S.flowers[0])) choose(best); }, 90); };
  shelf.onkeydown = e => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key], i = three.findIndex(f => same(f, S.flowers[0])) + (k ?? 0); if (k && three[i]) { e.preventDefault(); choose(i); go(i); } };
  fill();
  show('mist', head, S.recs && S.help && h('div', { cls: 'card' }, care()), h('div', { cls: 'stack' }, said, h('h1', { style: 'font-size:25px' }, sit ? sit.line : MOOD_LINE[S.mood])), shelf, dots, list.length > 3 && more,
    S.recs?.length > 1 && h('div', { cls: 'stack' }, h('p', { cls: 'soft small' }, '혹시 다른 이야기인가요?'), others()), dock());
  const at = three.findIndex(f => same(f, cur)); choose(at); if (at) shelf.children[at].scrollIntoView({ inline: 'center', block: 'nearest' });
}
const dock = () => h('div', { cls: 'dock' }, h('a', { cls: 'btn go', href: '#write' }, '이 꽃으로 보내기'), h('div', { cls: 'two' }, h('a', { cls: 'link', href: '#mix' }, '꽃말 함께 엮기'), h('a', { cls: 'link', href: '#draw' }, '직접 그려서 보내기')));

// 꽃밭: 100송이가 색깔별로 줄지어 핀 밭을 끌어서 거닌다. 찾는 마음이 있으면 그 꽃만 활짝 핀다
function field() {
  const COLS = 10, lit = new Map(), land = h('div', { cls: 'land' }), wrap = h('div', { cls: 'walk', tabindex: 0, 'aria-label': '꽃밭. 끌어서 거닐 수 있어요' }, land);
  const note = h('span', { role: 'status' }), clear = h('button', { cls: 'link', onclick: () => { lit.clear(); box.value = ''; paint(); } }, '모두 피우기');
  const box = h('input', { cls: 'find', type: 'search', maxlength: 200, value: S.recs ? S.story : '', placeholder: '어떤 마음을 찾으세요?', 'aria-label': '꽃밭에서 찾을 마음' }), find = h('button', { cls: 'seek', type: 'submit' }, '찾기');
  const PITCH = 150, home = i => { const row = Math.floor(i / COLS); return [`${(i % COLS + (row % 2 ? .95 : .5)) / (COLS + .45) * 100}%`, 230 + row * PITCH + (i * 37 % 13) - 6, row + 1]; };
  const plants = FIELD.map(id => h('button', { cls: 'plant', 'data-id': id, 'aria-label': `${nameOf(id)}, ${BY.get(id)[2].join(', ')}`, onclick: () => { if (!wrap.moved) sheet(id, lit.get(id)); } }, h('img', { src: cut(id), alt: '', loading: 'lazy', draggable: 'false' }), h('span', {}, '')));
  land.append(...Array.from({ length: Math.ceil(FIELD.length / COLS) }, (_, r) => h('i', { style: `top:${230 + r * PITCH - 44}px` })), ...plants);
  function paint() {
    land.classList.toggle('seeking', lit.size > 0);
    // 찾은 꽃은 보고 있는 자리 가운데로 모여든다
    const n = lit.size, per = Math.min(n, wrap.clientWidth > 700 ? 6 : 3), order = [...lit.keys()], x0 = wrap.scrollLeft + wrap.clientWidth / 2, rows = Math.ceil(n / per), y0 = Math.min(wrap.scrollTop + Math.max(80, (wrap.clientHeight - rows * 174) / 2 + 10), land.offsetHeight - rows * 174 - 70);
    plants.forEach((p, i) => { const k = order.indexOf(p.dataset.id), [l, t, z] = home(i), r = Math.floor(k / per), wide = Math.min(per, n - r * per); p.style.left = k < 0 ? l : `${x0 + (k % per - (wide - 1) / 2) * 122}px`; p.style.top = `${k < 0 ? t : y0 + r * 174 + 174}px`; p.style.zIndex = k < 0 ? z : 30 + r; });
    plants.forEach(p => { const say = lit.get(p.dataset.id); p.classList.toggle('lit', !!say); p.lastChild.textContent = say ?? nameOf(p.dataset.id); });
    note.textContent = lit.size ? `${lit.size}송이가 활짝 피었어요` : '끌어서 거닐고, 마음에 드는 꽃을 눌러 보세요'; clear.hidden = !lit.size;
    if (n && rows * 174 > wrap.clientHeight) wrap.scrollTo({ top: y0 - 70, behavior: calm() ? 'auto' : 'smooth' });
  }
  const light = l => { lit.clear(); l.forEach(f => { if (!lit.has(f.id)) lit.set(f.id, f.say); }); while (lit.size > 24) lit.delete([...lit.keys()].pop()); };
  async function seek(e) {
    e.preventDefault(); const q = box.value.trim(), k = q.replace(/\s/g, ''); box.blur(); if (!k) { lit.clear(); return paint(); }
    // 꽃 이름이나 꽃말을 그대로 쓴 것이면 바로 찾고, 아니면 추천에 묻는다
    const here = k.length <= 12 ? FLOWERS.flatMap(([id, name, says]) => { const say = says.find(s => s.replace(/\s/g, '').includes(k)) ?? (name.replace(/\s/g, '').includes(k) ? says[0] : null); return say ? [{ id, say }] : []; }) : [];
    if (here.length) { light(here); return paint(); }
    find.disabled = true; note.textContent = '어울리는 꽃을 깨우고 있어요';
    try {
      const r = await api('POST', '/recommend', { text: q }); keep({ story: q, recs: r.situations, at: 0, sure: r.sure, help: r.help });
      light(r.sure ? r.situations[0].flowers : r.situations.flatMap(s => s.flowers.slice(0, 3))); paint(); if (r.help) pop(care());
    } catch (x) { paint(); note.textContent = x.code === 'story' ? WHY.story : '지금은 찾기가 잘 안 돼요. 꽃 이름이나 꽃말로 찾아보세요'; if (x.help) pop(care()); }
    find.disabled = false;
  }
  // 마우스로도 끌 수 있게 한다. 손가락은 브라우저의 스크롤을 그대로 쓴다
  let d = null;
  wrap.onpointerdown = e => { wrap.moved = false; if (e.pointerType === 'mouse' && !e.button) d = [e.clientX, e.clientY, wrap.scrollLeft, wrap.scrollTop]; };
  wrap.onpointermove = e => { if (!d) return; const x = e.clientX - d[0], y = e.clientY - d[1]; if (Math.abs(x) + Math.abs(y) > 6) { wrap.moved = true; wrap.scrollTo(d[2] - x, d[3] - y); } };
  wrap.onpointerup = wrap.onpointerleave = () => { d = null; };
  show('', wrap, h('div', { cls: 'gate' }, h('form', { onsubmit: seek }, h('a', { href: S.recs ? '#pick' : '#', 'aria-label': '뒤로' }, '뒤로'), box, find)), h('div', { cls: 'sign' }, note, clear)); app.className = 'full';
  if (S.recs) light(S.recs[S.at].flowers);
  wrap.scrollTo((land.scrollWidth - wrap.clientWidth) / 2, 60); paint();
}
const pop = body => { const d = h('dialog', {}, h('div', { cls: 'stack' }, body, h('button', { cls: 'link gray', onclick: () => d.close() }, '닫기'))); d.onclose = () => d.remove(); document.body.append(d); d.showModal(); };
function sheet(id, say) { // 꽃밭에서 누른 꽃: 꽃말 하나를 고른다
  const says = BY.get(id)[2]; let at = Math.max(0, says.indexOf(say));
  const list = h('div', { cls: 'stack' }, says.map((s, i) => h('button', { cls: 'pickSay', onclick: () => { at = i; mark(); } }, h('b', {}, s), h('small', {}, REASON[s])))), mark = () => [...list.children].forEach((b, i) => b.setAttribute('aria-pressed', String(i === at)));
  const go = hash => () => { keep({ flowers: [{ id, say: says[at] }], drawing: null, photo: null }); d.close(); location.hash = hash; };
  const d = h('dialog', { cls: 'sheet', 'aria-label': nameOf(id) }, h('div', { cls: 'sheetTop' }, h('img', { src: cut(id), alt: '' }), h('div', {}, h('h2', {}, nameOf(id)), h('p', { cls: 'soft small' }, id === 'chrysanthemum_white' ? '추모의 뜻으로도 쓰이는 꽃이에요' : '전할 꽃말을 골라 주세요')), h('button', { cls: 'link gray', onclick: () => d.close() }, '닫기')), list,
    h('div', { cls: 'sheetGo' }, h('button', { cls: 'btn go', onclick: go('write') }, '이 꽃으로 보내기'), h('div', { cls: 'two' }, h('button', { cls: 'link', onclick: go('mix') }, '꽃말 함께 엮기'), h('button', { cls: 'link', onclick: go('draw') }, '직접 그려서 보내기'))));
  mark(); d.onclose = () => d.remove(); d.onclick = e => { if (e.target === d) d.close(); }; document.body.append(d); d.showModal();
}

function mix() {
  let list = pool().slice(0, 6); S.flowers.forEach(f => { if (!list.some(x => same(x, f))) list.unshift(f); });
  const bunch = h('div', { cls: 'bunch' }), say = h('p', { cls: 'say', style: 'font-size:19px' }), names = h('p', { cls: 'soft small' }), grid = h('div', { cls: 'grid2' }), go = h('a', { cls: 'btn go', href: '#write' }, '이대로 보내기');
  function paint() {
    const c = S.flowers;
    bunch.replaceChildren(...c.map(f => h('img', { src: big(f.id), alt: nameOf(f.id) })));
    say.textContent = c.length ? c.map(f => quote(f.say)).join(', ') + '\n이 마음을 함께 보내요' : '꽃을 골라 주세요'; names.textContent = c.map(f => nameOf(f.id)).join(' · '); go.style.visibility = c.length ? '' : 'hidden';
    grid.replaceChildren(...list.map(f => { const on = c.some(x => same(x, f)); return h('button', { 'aria-pressed': String(on), onclick: () => add(f, on) }, h('img', { src: small(f.id), alt: '' }), h('span', {}, h('b', {}, f.say), h('small', {}, nameOf(f.id)))); }));
  }
  function add(f, on) {
    if (!on && S.flowers.filter(x => x.id !== f.id).length >= 3) return toast('세 송이까지 고를 수 있어요');
    keep({ flowers: on ? S.flowers.filter(x => !same(x, f)) : [...S.flowers.filter(x => x.id !== f.id), f], drawing: null, photo: null }); paint();
  }
  paint();
  show('mist', back('#pick'), h('h1', {}, '꽃말을 엮어', h('br'), '함께 전해요'), bunch, h('div', { cls: 'card mid' }, say, names), h('p', { cls: 'soft' }, '세 송이까지 고를 수 있어요'), grid,
    h('button', { cls: 'link', onclick: () => book(f => { if (!list.some(x => same(x, f))) list = [f, ...list]; add(f, S.flowers.some(x => same(x, f))); }) }, '도감에서 고르기'), h('div', { cls: 'push' }, go));
  bunch.style.minHeight = '110px';
}

function draw() {
  const f = S.flowers[0]; if (!f) return location.replace('#');
  keep({ flowers: [f] });
  const frame = h('iframe', { src: '/studio/?mode=draw', title: '꽃 그리기' }), done = h('button', { cls: 'btn go', disabled: true }, '다 그렸어요');
  frame.onload = () => { const w = frame.contentWindow.Embed; if (!w?.ok()) { toast('이 기기에서는 그리기를 열 수 없어요'); return; } w.start(f.id, f.say); done.disabled = false;
    done.onclick = () => { if (!w.drawn()) return toast('꽃잎 한 장은 직접 그려 주세요. 점선을 따라 그려도 좋아요'); const r = w.result(); if (JSON.stringify(r.drawing).length > 300000) return toast(WHY.size); keep({ drawing: r.drawing, photo: r.photo }); location.hash = 'write'; }; };
  show('', frame, h('div', { cls: 'bar' }, h('a', { cls: 'link gray', href: '#pick' }, '뒤로'), done)); app.className = 'full';
}

function write() {
  if (!S.flowers.length) return location.replace('#');
  const err = h('p', { cls: 'err', role: 'alert' }), go = h('button', { cls: 'btn go', type: 'submit' }, '꽃 링크 만들기');
  const inp = (k, label, max, place) => h('label', { cls: 'field' }, label, h('input', { id: 'f-' + k, value: S[k], maxlength: max, placeholder: place, autocomplete: 'off', oninput: e => keep({ [k]: e.target.value }) }));
  const from = inp('from', '보내는 사람', 20, '내 이름'), hide = h('p', { cls: 'soft small', hidden: !S.anon }, '받는 사람에게만 이름을 숨겨요. 신고에 대비해 누가 보냈는지는 서버에 남아요.');
  const setAnon = on => { keep({ anon: on }); from.querySelector('input').disabled = on; hide.hidden = !on; };
  const form = h('form', { cls: 'stack', style: 'gap:16px;flex:1', novalidate: true, onsubmit: async e => {
    e.preventDefault(); err.textContent = '';
    if (!S.to.trim()) { err.textContent = WHY.to; return form.querySelector('#f-to').focus(); }
    if (!S.anon && !S.from.trim()) { err.textContent = WHY.from; return form.querySelector('#f-from').focus(); }
    go.disabled = true; go.textContent = '꽃을 담는 중이에요';
    try {
      const { token } = await api('POST', '/gifts', { flowers: S.flowers, drawing: S.drawing, photo: S.photo, to: S.to, from: S.from, note: S.note, anon: S.anon, reply: S.reply });
      if (!S.anon) store(localStorage, 'fv-name', S.from.trim());
      store(localStorage, 'fv-wait', null);
      const sent = { token, sentTo: S.to.trim(), sentPhoto: !!S.photo, sentId: S.flowers[0].id };
      S = { ...blank, who: S.who, from: S.from }; keep(sent); location.replace('#share');
    } catch (x) {
      go.disabled = false; go.textContent = '꽃 링크 만들기'; err.textContent = why(x);
      if (x.code === 'today') { store(localStorage, 'fv-wait', { flowers: S.flowers, drawing: S.drawing, photo: S.photo, to: S.to, from: S.from, note: S.note, anon: S.anon, reply: S.reply, who: S.who, mood: S.mood }); err.textContent = '오늘은 이미 꽃을 보냈어요. 이 꽃은 남겨 둘게요. 내일 첫 화면에서 이어서 보내 주세요.'; }
    }
  } },
    h('div', { cls: 'two' }, inp('to', '받는 사람', 20, '이름이나 별명'), from),
    h('label', { cls: 'check' }, h('input', { type: 'checkbox', checked: S.anon, onchange: e => setAnon(e.target.checked) }), '이름 숨기기'), hide,
    h('label', { cls: 'field' }, '한마디 (선택)', h('textarea', { id: 'f-note', value: S.note, maxlength: 300, placeholder: '비워 두어도 괜찮아요. 꽃말이 먼저 전해져요.', oninput: e => keep({ note: e.target.value }) })),
    err, h('div', { cls: 'push' }, go));
  show('', back(S.drawing ? '#draw' : S.flowers.length > 1 ? '#mix' : '#pick'),
    h('div', { cls: 'picked' }, h('img', { src: S.photo ? 'data:image/jpeg;base64,' + S.photo : small(S.flowers[0].id), alt: '' }), h('div', {}, h('p', { cls: 'say' }, S.flowers.map(f => quote(f.say)).join(', ')), h('p', { cls: 'soft small' }, S.flowers.map(f => nameOf(f.id)).join(' · ') + (S.drawing ? ' · 직접 그린 꽃' : '')))),
    h('h1', { style: 'font-size:25px' }, '덧붙일 말이 있나요?'), form);
  if (S.anon) setAnon(true);
}

function share() {
  if (!S.token) return location.replace('#');
  const url = `${location.origin}/g/${S.token}`, cp = h('button', { cls: 'btn', onclick: async () => { cp.textContent = await copy(url) ? '복사했어요' : '아래 주소를 길게 눌러 복사해 주세요'; raw.hidden = false; } }, '링크 복사'), raw = h('p', { cls: 'soft small', hidden: true, style: 'user-select:all;-webkit-user-select:all' }, url);
  show('', back('/', '처음으로'), h('h1', {}, `${S.sentTo}님께 보낼`, h('br'), '꽃이 준비됐어요'),
    h('div', { cls: 'stack' }, h('p', { cls: 'soft small' }, '대화창에는 이렇게 보여요'), h('div', { cls: 'preview' }, h('img', { src: S.sentPhoto ? `/g/${S.token}/photo.jpg` : big(S.sentId), alt: '' }), h('div', {}, h('b', {}, '꽃이 도착했어요'), h('p', { cls: 'soft small' }, '어떤 꽃말인지 열어 보세요'))), h('p', { cls: 'soft small' }, '이름과 한마디는 미리보기에 나오지 않아요.')),
    h('div', { cls: 'push stack' }, navigator.share && h('button', { cls: 'btn go', onclick: () => navigator.share({ text: '꽃이 도착했어요', url }).catch(() => {}) }, '카카오톡·인스타로 보내기'), cp, raw,
      h('a', { cls: 'link', href: '/g/' + S.token }, '받는 사람 화면 보기'), h('p', { cls: 'soft small mid' }, '보낸 꽃은 “보낸 꽃”에서 언제든 지울 수 있어요')));
}

// ---------- 받기 ----------
const envelope = '<svg role="img" aria-label="닫힌 봉투" viewBox="0 0 250 176"><rect x="1" y="1" width="248" height="174" rx="12" fill="#f7f8fc"/><path d="M8 6 125 102 242 6" fill="none" stroke="#b9c4cf" stroke-width="2" stroke-linejoin="round"/><circle cx="125" cy="102" r="25" fill="#f2b824"/><g fill="#fff"><circle cx="125" cy="92" r="6"/><circle cx="134.5" cy="99" r="6"/><circle cx="131" cy="110" r="6"/><circle cx="119" cy="110" r="6"/><circle cx="115.5" cy="99" r="6"/></g><circle cx="125" cy="102" r="4.5" fill="#f2b824"/></svg>';
const lost = (t, s) => show('', top(), h('h1', {}, t), h('p', { cls: 'soft' }, s), h('a', { cls: 'btn go', href: '/' }, '꽃 보내러 가기'));

async function arrive(token) {
  let g;
  try { g = await api('GET', '/gifts/' + token); } catch (e) {
    if (e.code === 'gone') return lost('꽃을 찾을 수 없어요', '보낸 사람이 지웠거나 주소가 잘못됐어요.');
    if (e.code === 'hidden') return lost('확인 중인 꽃이에요', '신고가 들어와 잠시 가려 두었어요.');
    return lost('꽃을 불러오지 못했어요', why(e));
  }
  const env = h('div', { style: 'flex:1;display:flex' }); env.innerHTML = envelope; // 고정된 그림
  show('leaf', h('h1', {}, `${g.to}님,`, h('br'), g.anon ? '누군가 꽃을' : `${g.from}님이 꽃을`, h('br'), '보냈어요'), env, h('button', { cls: 'btn', onclick: () => { api('POST', `/gifts/${token}/open`).catch(() => {}); opened(g); } }, '열어 보기'));
}

function opened(g) {
  const photo = `/g/${g.token}/photo.jpg`, one = g.flowers[0];
  let flower;
  if (g.drawn) {
    flower = h('iframe', { cls: 'live', src: '/studio/?mode=view', title: '직접 그린 입체 꽃. 끌어서 돌려 볼 수 있어요' });
    flower.onload = () => { const w = flower.contentWindow.Embed; if (w?.ok()) w.view(g.drawing); else flower.replaceWith(h('img', { cls: 'bloom', src: photo, alt: '직접 그린 ' + nameOf(one.id) })); };
  } else flower = g.flowers.length > 1 ? h('div', { cls: 'bunch show' }, g.flowers.map(f => h('img', { src: big(f.id), alt: nameOf(f.id) }))) : h('img', { cls: 'bloom', src: big(one.id), alt: nameOf(one.id) });
  const label = g.drawn ? (g.anon ? '직접 그린 ' : `${g.from}님이 직접 그린 `) + nameOf(one.id) : g.flowers.map(f => nameOf(f.id)).join(' · ') + '의 꽃말';
  const kept = () => h('a', { cls: 'btn', href: '/garden' }, '꽃밭에서 보기');
  const keepBtn = g.keptByMe ? kept() : h('button', { cls: 'btn', disabled: g.kept, onclick: async e => { const b = e.currentTarget; b.disabled = true; try { await api('POST', `/gifts/${g.token}/keep`); toast('꽃밭에 간직했어요'); b.replaceWith(kept()); } catch (x) { if (x.code === 'taken') b.textContent = '다른 분이 간직한 꽃이에요'; else { b.disabled = false; toast(why(x)); } } } }, g.kept ? '다른 분이 간직한 꽃이에요' : '꽃밭에 간직하기');
  show('mist' + (g.flowers.length > 1 ? ' many' : ''), h('div', { style: 'padding-top:16px' }, h('h1', { cls: 'big' }, g.flowers.map((f, i) => [i ? h('br') : null, quote(f.say)])), h('p', { cls: 'soft', style: 'margin-top:8px' }, label), g.flowers.length === 1 && REASON[one.say] && h('p', { style: 'margin-top:10px' }, REASON[one.say].replace(/건네요$/, '건네는 꽃이에요'))), flower,
    (g.note || !g.anon) && h('div', { cls: 'card' }, g.note && h('p', { style: 'font-size:17px;line-height:1.65' }, g.note), !g.anon && h('p', { cls: 'soft', style: g.note ? 'margin-top:10px' : '' }, g.from + ' 드림')),
    h('div', { cls: 'push stack' }, g.mine ? [h('p', { cls: 'soft mid' }, '내가 보낸 꽃이에요. 받는 사람에게 이렇게 보여요.'), h('a', { cls: 'btn', href: '/sent' }, '보낸 꽃 보기')] : [h('div', { cls: 'two' }, keepBtn, h('button', { cls: 'btn go', onclick: () => { S = { ...blank, from: S.from }; keep({ to: g.anon ? '' : g.from, reply: !g.anon }); location.href = '/'; } }, g.anon ? '나도 보내기' : '꽃으로 답하기'))],
      h('div', { cls: 'two' }, h('button', { cls: 'link gray', onclick: () => picture(g, photo) }, '이미지로 저장'), !g.mine && h('button', { cls: 'link gray', onclick: () => ask('이 꽃을 신고할까요?', '바로 가려지고, 다시 열 수 없어요. 확인한 뒤 문제가 없으면 되돌려요.', '신고하기', async () => { try { await api('POST', `/gifts/${g.token}/report`); lost('신고했어요', '이 꽃은 바로 가려졌어요. 확인할게요.'); } catch (x) { toast(why(x)); } }) }, '신고하기'))));
}

async function picture(g, photo) { // 간직용 그림 한 장. 한마디는 넣지 않는다
  const W = 1080, H = 1350, c = h('canvas', { width: W, height: H }), x = c.getContext('2d');
  try {
    const pics = await Promise.all((g.drawn ? [photo] : g.flowers.map(f => big(f.id))).map(async s => { const i = new Image(); i.src = s; await i.decode(); return i; }));
    await document.fonts.load('700 72px "Gowun Batang"', '꽃말').catch(() => {});
    x.fillStyle = '#f7f8fc'; x.fillRect(0, 0, W, H); x.fillStyle = '#1c2733'; x.textAlign = 'center';
    const lines = []; const size = g.flowers.length > 1 ? 56 : 72; x.font = `700 ${size}px "Gowun Batang", serif`;
    for (const f of g.flowers) { let l = ''; for (const w of quote(f.say).split(' ')) { if (l && x.measureText(l + ' ' + w).width > W - 160) { lines.push(l); l = w; } else l = l ? l + ' ' + w : w; } lines.push(l); }
    lines.forEach((l, i) => x.fillText(l, W / 2, 170 + i * size * 1.4));
    const y0 = 170 + (lines.length - 1) * size * 1.4 + 40, w = Math.min((W - 60) / pics.length, H - y0 - 170);
    pics.forEach((p, i) => x.drawImage(p, W / 2 - w * pics.length / 2 + i * w, y0 + (H - y0 - 150 - w) / 2, w, w));
    x.font = '400 34px "IBM Plex Sans KR", sans-serif'; x.fillStyle = '#55636f'; x.fillText(g.flowers.map(f => nameOf(f.id)).join(' · ') + (g.drawn ? ' · 직접 그린 꽃' : ''), W / 2, H - 90);
    const src = c.toDataURL('image/jpeg', .92);
    const d = h('dialog', {}, h('div', { cls: 'stack' }, h('img', { src, alt: '꽃말 그림', style: 'width:100%;border-radius:12px' }), h('p', { cls: 'soft small mid' }, '저장이 안 되면 그림을 길게 눌러 저장하세요'), h('a', { cls: 'btn go', href: src, download: 'flower.jpg' }, '저장하기'), h('button', { cls: 'link gray', onclick: () => d.close() }, '닫기')));
    d.onclose = () => d.remove(); document.body.append(d); d.showModal();
  } catch { toast('그림을 만들지 못했어요. 다시 눌러 주세요'); }
}

// ---------- 꽃밭과 보낸 꽃 ----------
const shot = g => g.drawn ? `/g/${g.token}/photo.jpg` : small(g.flowers[0].id);
async function garden() {
  show('', top(), h('h1', {}, '나의 꽃밭'), h('p', { cls: 'soft' }, '불러오는 중이에요'));
  let y; try { y = await api('GET', '/garden'); } catch (e) { return lost('꽃밭을 열지 못했어요', why(e)); }
  const n = y.groups.reduce((a, g) => a + g.gifts.length, 0), have = new Set(y.ids);
  show('', top(), h('h1', {}, n ? ['마음이 담긴 꽃을', h('br'), `${n}번 받았어요`] : '나의 꽃밭'),
    n ? y.groups.map(g => h('section', { cls: 'group' }, h('h2', {}, g.name ?? '이름을 숨긴 사람들'), h('p', { cls: 'soft small' }, `${g.gifts.length}번 · ${date(g.first)}부터`), h('div', { cls: 'beds' }, g.gifts.map(x => h('a', { href: '/g/' + x.token, 'aria-label': x.flowers.map(f => f.say).join(', ') }, h('img', { src: shot(x), alt: '' }), x.drawn ? h('span', {}, '그림') : x.flowers.length > 1 && h('span', {}, x.flowers.length + '송이'))))))
      : h('p', { cls: 'soft' }, '받은 꽃을 간직하면 보낸 사람별로 여기에 피어나요.'),
    h('div', { cls: 'top' }, h('h2', {}, '꽃말 도감'), h('span', { cls: 'soft' }, `${have.size} / ${FLOWERS.length}`)),
    h('div', { cls: 'dex' }, [...FLOWERS].sort((a, b) => have.has(b[0]) - have.has(a[0])).map(([id, name]) => h('div', { cls: have.has(id) ? '' : 'no' }, h('img', { src: small(id), alt: '', loading: 'lazy' }), have.has(id) ? name : '?'))),
    h('div', { cls: 'note', style: 'display:block' }, h('b', {}, '꽃밭은 이 브라우저에 있어요'), h('p', { cls: 'soft small' }, '방문 기록을 지우거나 휴대폰을 바꾸면 열 수 없어요. 카카오톡이나 인스타 안에서 열었다면 평소 쓰는 브라우저로 옮겨 두세요.'), h('button', { cls: 'link', onclick: moveKey }, '다른 브라우저에서 열기')),
    h('button', { cls: 'link gray', onclick: () => ask('모두 지울까요?', '보낸 꽃은 받은 사람의 꽃밭에서도 사라지고, 내 꽃밭은 비워져요. 되돌릴 수 없어요.', '모두 지우기', async () => { try { await api('DELETE', '/me'); toast('모두 지웠어요'); garden(); } catch (e) { toast(why(e)); } }) }, '내 꽃과 기록 모두 지우기'));
}
async function moveKey() {
  try {
    const { code } = await api('POST', '/keys'), url = `${location.origin}/key/${code}`, b = h('button', { cls: 'btn go', onclick: async () => { b.textContent = await copy(url) ? '복사했어요' : '주소를 길게 눌러 복사해 주세요'; } }, '링크 복사');
    const d = h('dialog', {}, h('div', { cls: 'stack' }, h('h2', {}, '꽃밭 옮기기 링크'), h('p', { cls: 'soft' }, '10분 안에 다른 브라우저에서 한 번 열 수 있어요. 이 링크를 가진 사람은 내 꽃밭과 편지를 볼 수 있으니 남에게 보내지 마세요.'), h('p', { cls: 'small', style: 'user-select:all;-webkit-user-select:all' }, url), b, h('button', { cls: 'link gray', onclick: () => d.close() }, '닫기')));
    d.onclose = () => d.remove(); document.body.append(d); d.showModal();
  } catch (e) { toast(why(e)); }
}
const keyPage = code => show('', top(), h('h1', {}, '이 브라우저에서', h('br'), '꽃밭을 열까요?'), h('p', { cls: 'soft' }, '내가 만든 링크일 때만 여세요. 이 브라우저에 있던 꽃도 그 꽃밭으로 함께 옮겨져요.'), h('button', { cls: 'btn go', onclick: async e => { e.currentTarget.disabled = true; try { await api('POST', '/keys/' + code); location.replace('/garden'); } catch (x) { lost('링크를 쓸 수 없어요', x.code === 'key' ? '이미 썼거나 10분이 지났어요. 꽃밭에서 새로 만들어 주세요.' : why(x)); } } }, '꽃밭 열기'));

async function sentPage() {
  show('', top(), h('h1', {}, '보낸 꽃'), h('p', { cls: 'soft' }, '불러오는 중이에요'));
  let l; try { l = (await api('GET', '/sent')).gifts; } catch (e) { return lost('보낸 꽃을 열지 못했어요', why(e)); }
  show('', top(), h('h1', {}, '보낸 꽃'), l.length ? h('div', {}, l.map(g => h('div', { cls: 'row' }, h('a', { href: '/g/' + g.token }, h('img', { src: g.hidden ? small(g.flowers[0].id) : shot(g), alt: '' })), h('div', {}, h('b', {}, `${g.to}님께`), h('p', { cls: 'soft small' }, `${date(g.created)} · ${g.hidden ? '확인 중' : g.kept ? '꽃밭에 간직했어요' : g.opened ? '열어 봤어요' : '아직 열지 않았어요'}`)),
    !g.hidden && h('button', { cls: 'link gray', onclick: () => ask('이 꽃을 지울까요?', '받은 사람의 꽃밭에서도 사라져요. 오늘 보낸 횟수는 되돌아오지 않아요.', '지우기', async () => { try { await api('DELETE', '/gifts/' + g.token); sentPage(); } catch (e) { toast(why(e)); } }) }, '지우기')))) : [h('p', { cls: 'soft' }, '아직 보낸 꽃이 없어요.'), h('a', { cls: 'btn go', href: '/' }, '꽃 보내러 가기')]);
}

const list = (...t) => h('ul', {}, t.map(x => h('li', {}, x)));
const about = () => show('doc', top(), h('h1', {}, '이용 안내'),
  h('h2', {}, '어떤 곳인가요'), h('p', {}, '꽃말에 마음을 담아 하루 한 번 보내는 곳이에요. 꽃말은 널리 알려진 뜻을 모은 것으로, 나라와 시대에 따라 다를 수 있어요.'),
  h('h2', {}, '저장하는 것'), list('보낸 꽃: 꽃말, 받는 사람과 보내는 사람 이름, 한마디, 직접 그린 그림', '이 브라우저를 알아보는 표시(쿠키)와 보낸 날짜', '한꺼번에 많이 보내는 것을 막기 위해 알아볼 수 없게 바꾼 접속 주소. 이틀 뒤 지워요', '광고나 방문 추적 도구는 쓰지 않아요. 글꼴은 구글에서, 서버는 Cloudflare를 써요'),
  h('h2', {}, '꽃 추천'), h('p', {}, '적어 주신 상황은 어울리는 꽃말을 찾는 데만 써요. Cloudflare의 AI가 읽고, 저희는 그 글을 저장하지 않아요. AI가 고르다 보니 마음과 다를 수 있어요. 그럴 땐 다른 이야기나 꽃밭에서 골라 주세요.'),
  h('h2', {}, '언제 지워지나요'), list('보낸 사람이 지우면 바로 사라져요', '아무도 간직하지 않은 꽃은 1년 뒤에 지워요', '꽃밭 맨 아래에서 내 꽃과 기록을 모두 지울 수 있어요', '신고된 꽃은 확인이 끝날 때까지 남겨 둬요'),
  h('h2', {}, '지켜 주세요'), list('링크를 가진 사람은 누구나 꽃을 볼 수 있어요. 주민등록번호, 주소, 비밀번호 같은 것은 적지 마세요', '괴롭힘, 협박, 광고, 남을 속이는 글은 보낼 수 없어요. 신고가 확인되면 더 보낼 수 없어요', '이름을 숨겨도 누가 보냈는지는 서버에 남아요'),
  h('h2', {}, '문의'), h('p', {}, CONTACT || '문의처를 준비하고 있어요. 문제가 있는 꽃은 “신고하기”를 누르면 바로 가려져요.'));

// ---------- 길 ----------
const [, a, b] = location.pathname.split('/');
if (a === 'g') arrive(b);
else if (a === 'garden') garden();
else if (a === 'sent') sentPage();
else if (a === 'key') keyPage(b);
else if (a === 'about') about();
else if (a) lost('없는 페이지예요', '주소를 다시 확인해 주세요.');
else {
  const go = () => ({ pick, field, mix, draw, write, share })[location.hash.slice(1)]?.() ?? (['pick', 'field', 'mix', 'draw', 'write', 'share'].includes(location.hash.slice(1)) || home());
  addEventListener('hashchange', go); go();
}
