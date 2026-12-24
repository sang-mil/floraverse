// 보내기 규칙과 자료 검사. 화면을 거치지 않고 온 요청도 여기서 걸러진다.
import { FLOWERS } from '../public/data.js';

export const LIMITS = { name: 20, note: 300, body: 460_000, drawing: 300_000, photo: 140_000, flowers: 3, perIp: 200, story: 200, asksPerIp: 100, reads: 1800 };
const SAYS = new Map(FLOWERS.map(([id, , says]) => [id, says]));
const FORMS = ['one', 'few', 'ball', 'spike', 'bells', 'branch', 'cloud', 'hang'];
const EYES = ['dome', 'thread', 'pole', 'cup', 'none'];

// 한국 시간 날짜. 2026-12-24
export const dayOf = ms => new Date(ms + 9 * 3600e3).toISOString().slice(0, 10);

export class Bad extends Error {}
const need = (ok, why) => { if (!ok) throw new Bad(why); };
export const text = (v, max, why) => {
  need(v == null || typeof v === 'string', why);
  const s = (v ?? '').replace(/[\u0000-\u0009\u000b-\u001f\u007f\u200b\u202a-\u202e\u2066-\u2069]/g, '').trim();
  need([...s].length <= max, why);
  return s;
};
const num = (v, lo, hi) => { need(typeof v === 'number' && v >= lo && v <= hi, 'drawing'); return v; };
const hex = v => { need(typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v), 'drawing'); return v; };
const list = (v, lo, hi) => { need(Array.isArray(v) && v.length >= lo && v.length <= hi, 'drawing'); return v; };

function part(d) {
  need(d && typeof d === 'object', 'drawing');
  const out = {
    o: list(d.o, 3, 140).map(p => [num(list(p, 2, 2)[0], -.5, 1.5), num(p[1], -.5, 1.5)]),
    c: hex(d.c),
    s: list(d.s, 0, 400).map(s => {
      need(s && (s.t === 'ink' || s.t === 'mist'), 'drawing');
      return { t: s.t, c: hex(s.c), p: list(s.p, 1, 4000).map(p => [num(list(p, 3, 3)[0], -2, 3), num(p[1], -2, 3), num(p[2], 0, 1)]) };
    }),
  };
  if (d.eg === true) out.eg = true;
  if (d.fix === true) out.fix = true;
  return out;
}

// 공방이 만든 꽃 자료를 아는 칸만 골라 다시 만든다
export function cleanDrawing(v) {
  need(v && v.v === 1 && SAYS.has(v.id) && v.D && v.F, 'drawing');
  const { D, F } = v;
  need(FORMS.includes(F.form) && EYES.includes(F.e), 'drawing');
  const whole = (x, lo, hi) => { need(Number.isInteger(x), 'drawing'); return num(x, lo, hi); };
  const out = {
    v: 1, id: v.id,
    D: { petal: part(D.petal), leaf: part(D.leaf), eye: part(D.eye), pot: part(D.pot) },
    F: { form: F.form, m: whole(F.m, 1, 160), k: whole(F.k, 1, 7), n: whole(F.n, 1, 18), l: whole(F.l, 1, 4), o: num(F.o, 0, 1), c: num(F.c, 0, 90), e: F.e, es: num(F.es, 0, 1.3), lf: whole(F.lf, 0, 20) },
  };
  need(!out.D.petal.eg, 'petal'); // 꽃잎은 직접 그려야 한다
  return out;
}

export function cleanGift(b) {
  need(b && typeof b === 'object', 'body');
  const flowers = Array.isArray(b.flowers) ? b.flowers : [];
  need(flowers.length >= 1 && flowers.length <= LIMITS.flowers, 'flowers');
  const picked = flowers.map(f => { need(f && SAYS.get(f.id)?.includes(f.say), 'flowers'); return { id: f.id, say: f.say }; });
  need(new Set(picked.map(f => f.id)).size === picked.length, 'flowers');
  const g = { flowers: picked, to: text(b.to, LIMITS.name, 'to'), from: text(b.from, LIMITS.name, 'from'), note: text(b.note, LIMITS.note, 'note'), anon: b.anon === true, reply: b.reply === true, drawing: null, photo: null };
  need(g.to, 'to');
  need(g.anon || g.from, 'from');
  if (b.drawing != null) {
    need(picked.length === 1, 'flowers');
    const d = cleanDrawing(b.drawing);
    need(d.id === picked[0].id, 'drawing');
    g.drawing = JSON.stringify(d);
    need(g.drawing.length <= LIMITS.drawing, 'drawing-size');
    // JPEG 시작 표시(FF D8 FF)는 base64로 "/9j/"
    need(typeof b.photo === 'string' && b.photo.startsWith('/9j/') && b.photo.length <= LIMITS.photo && /^[A-Za-z0-9+/]+={0,2}$/.test(b.photo), 'photo');
    g.photo = b.photo;
  }
  if (g.anon) g.from = '';
  return g;
}
