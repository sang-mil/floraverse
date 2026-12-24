// 운영 도구. 신고된 꽃을 확인하고, 되돌리거나 지우고, 보낸 사람을 막는다.
// node admin.mjs reports | show <주소> | restore <주소> | remove <주소> | block <주소> | stats     (--local: 내 컴퓨터의 시험용 DB)
import { spawnSync } from 'node:child_process';
const args = process.argv.slice(2).filter(a => a !== '--local'), local = process.argv.includes('--local');
const [cmd, raw] = args, token = /([0-9a-f]{32})(?:\D|$)/.exec(raw ?? '')?.[1];
function sql(q) {
  const r = spawnSync(process.execPath, ['node_modules/wrangler/bin/wrangler.js', 'd1', 'execute', 'floraverse-gift', local ? '--local' : '--remote', '--json', '--command', q], { encoding: 'utf8' });
  if (r.status) { console.error(r.stderr || r.stdout); process.exit(1); }
  return JSON.parse(r.stdout).flatMap(x => x.results ?? []);
}
const need = () => { if (!token) { console.error('선물 주소나 32자리 값을 적어 주세요.'); process.exit(1); } };
const at = c => `datetime(${c}/1000,'unixepoch','+9 hours')`;
if (cmd === 'reports') console.table(sql(`SELECT token,to_name,from_name,anon,note,${at('reported')} AS reported FROM gifts WHERE hidden=1 ORDER BY reported`));
else if (cmd === 'show') { need(); console.log(sql(`SELECT token,to_name,from_name,anon,note,flowers,(drawing IS NOT NULL) AS drawn,${at('created')} AS created,hidden FROM gifts WHERE token='${token}'`)); }
else if (cmd === 'restore') { need(); sql(`UPDATE gifts SET hidden=0,reported=NULL WHERE token='${token}'`); console.log('다시 보이게 했습니다.'); }
else if (cmd === 'remove') { need(); sql(`DELETE FROM gifts WHERE token='${token}'`); console.log('지웠습니다.'); }
else if (cmd === 'block') { need(); console.log(sql(`INSERT OR IGNORE INTO blocked (owner,created) SELECT sender,unixepoch()*1000 FROM gifts WHERE token='${token}' RETURNING owner`).length ? '이 사람은 더 보낼 수 없습니다. 꽃은 그대로이니 필요하면 remove로 지우세요.' : '이미 막았거나 꽃이 없습니다.'); }
else if (cmd === 'stats') console.table(sql("SELECT count(*) AS 보낸꽃, sum(drawing IS NOT NULL) AS 직접그림, sum(opened IS NOT NULL) AS 열어봄, sum(keeper IS NOT NULL) AS 간직함, sum(reply) AS 답장, sum(hidden) AS 신고중 FROM gifts"));
else console.log('node admin.mjs reports | show <주소> | restore <주소> | remove <주소> | block <주소> | stats');
