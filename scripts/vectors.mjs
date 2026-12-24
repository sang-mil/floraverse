// situations.js의 예시 문장을 임베딩해 src/vectors.js를 만든다.
// 필요한 환경 변수: CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_API_TOKEN(권한: Workers AI 읽기)
import { writeFileSync } from 'node:fs';
import { SITUATIONS } from '../src/situations.js';
const { CLOUDFLARE_ACCOUNT_ID: id, CLOUDFLARE_API_TOKEN: key } = process.env;
if (!id || !key) { console.error('CLOUDFLARE_ACCOUNT_ID와 CLOUDFLARE_API_TOKEN을 먼저 설정해 주세요.'); process.exit(1); }
const texts = SITUATIONS.flatMap(s => s.q), out = [];
for (let i = 0; i < texts.length; i += 50) {
  const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${id}/ai/run/@cf/baai/bge-m3`, { method: 'POST', headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' }, body: JSON.stringify({ text: texts.slice(i, i + 50) }) });
  const d = await r.json();
  if (!d.success) { console.error(d.errors); process.exit(1); }
  for (const v of d.result.data) { const m = Math.max(...v.map(Math.abs)); out.push(Buffer.from(Int8Array.from(v, x => Math.round(x / m * 127)).buffer)); }
}
writeFileSync(new URL('../src/vectors.js', import.meta.url), `// npm run vectors 로 만든 파일. situations.js 예시 문장 ${texts.length}개의 임베딩(int8)\nexport const DIM = 1024;\nexport const VECTORS = '${Buffer.concat(out).toString('base64')}';\n`);
console.log(texts.length + '문장');
