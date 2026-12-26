// 밸런스 검증: index.html 안의 게임 코드를 그대로 불러와 드래프트를 자동으로 돌립니다.
// 사용법: node balance-test.js        (1,000판)
//         node balance-test.js 200    (200판)
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const code = html.match(/<script>([\s\S]*)<\/script>/)[1];
const E = new Function(code + ';return {자리상태,묶음,성적점수,리포트문장들: [...new Set(Object.values(문장).flat().map(x => x[1].replace(/다$/, "")))], 설정,새게임,단서사기,내차례까지,내지명,차례팀,남은선수,AI지명,총지명,시즌전부,등급매기기,놓친스타,기대점수,시즌타율,시즌방어율}')();
const N = +process.argv[2] || 1000, pc = (a, b, d = 1) => (100 * a / b).toFixed(d) + '%', avg = a => a.reduce((x, y) => x + y, 0) / a.length;

const 라 = Array.from({ length: 6 }, () => [0, 0, 0, 0]), 순번점수 = Array(60).fill(0), 차이들 = [], 등급수 = {}, 순서차이 = Array.from({ length: 10 }, () => []);
const 타 = [], 방 = [], 소타 = [], 소방 = [], 사건 = {}, 통타 = [], 통방 = []; let 첫라스타없음 = 0, 하위스타판 = 0, 놓친 = 0, 최다홈런 = 0;
for (let i = 0; i < N; i++) {
  const g = E.새게임(1000 + i * 7919);
  while (g.지명.length < E.총지명()) E.AI지명(g);
  E.시즌전부(g);
  let 하위 = 0;
  for (const p of g.선수) {
    const r = Math.ceil(p.순번 / 10) - 1; 라[r][p.결말]++; if (r >= 3 && p.결말 === 3) 하위++;
    if (p.통산.타수 >= 2500) 통타.push(p.통산.안타 / p.통산.타수); if (p.통산.이닝 >= 700) 통방.push(p.통산.자책 * 9 / p.통산.이닝);
    const 본 = new Set();
    for (const s of p.시즌) {
      s.사건.forEach(e => 본.add(e.k)); if (!s.역할) continue;
      if (s.투수) { const v = E.시즌방어율(s); s.이닝 >= E.설정.투구.규정이닝 ? 방.push(v) : 소방.push(v); }
      else { const v = E.시즌타율(s); s.타석 >= E.설정.타격.규정타석 ? 타.push(v) : 소타.push(v); 최다홈런 = Math.max(최다홈런, s.홈런); }
    }
    본.forEach(k => 사건[k] = (사건[k] || 0) + 1);
  }
  if (하위) 하위스타판++;
  for (let t = 0; t < 10; t++) { const r = E.등급매기기(g, t); 차이들.push(r.차이); for (const p of r.내것) 순번점수[p.순번 - 1] += p.점수 * r.배수.get(p) / N; 등급수[r.등급] = (등급수[r.등급] || 0) + 1; 순서차이[g.순서.indexOf(t)].push(r.차이); }
}
console.log(`\n[1] 라운드별 결과 (${N}판, 라운드당 ${N * 10}명)`);
console.table(라.map((a, i) => ({ 라운드: i + 1, '성공(주전+스타)': pc(a[2] + a[3], N * 10), 스타: pc(a[3], N * 10), 백업: pc(a[1], N * 10), 정착실패: pc(a[0], N * 10) })));
const 합 = [0, 1, 2, 3].map(k => 라.reduce((s, a) => s + a[k], 0));
console.log(`전체: 정착실패 ${pc(합[0], N * 60)} / 백업 ${pc(합[1], N * 60)} / 주전 ${pc(합[2], N * 60)} / 스타 ${pc(합[3], N * 60)}, 4~6라운드 스타가 나온 판 ${pc(하위스타판, N)}`);
const 분포 = (a, 칸, f) => 칸.map(([lo, hi, 이름]) => { const n = a.filter(v => v >= lo && v < hi).length; return { 구간: 이름, 시즌수: n, 비율: pc(n, a.length, 2) }; });
console.log(`\n[2] 규정타석 타율 (${타.length}시즌, 평균 ${avg(타).toFixed(3)}, 최고 ${타.reduce((a, b) => Math.max(a, b)).toFixed(3)}, 최다 홈런 ${최다홈런})`);
console.table(분포(타, [[.4, 9, '.400 이상'], [.35, .4, '.350~.399'], [.32, .35, '.320~.349'], [.3, .32, '.300~.319'], [.27, .3, '.270~.299'], [.24, .27, '.240~.269'], [0, .24, '.240 미만']]));
console.log(`[3] 규정이닝 평균자책점 (${방.length}시즌, 평균 ${avg(방).toFixed(2)}, 최저 ${방.reduce((a, b) => Math.min(a, b)).toFixed(2)})`);
console.table(분포(방, [[0, 1, '0점대'], [1, 2, '1점대'], [2, 3, '2점대'], [3, 4, '3점대'], [4, 5, '4점대'], [5, 99, '5점 이상']]));
console.log(`[4] 규정 미달 시즌: 4할 ${소타.filter(v => v >= .4).length}/${소타.length}, 0점대 ${소방.filter(v => v < 1).length}/${소방.length}`);
console.log(`    통산(2500타수+/700이닝+): 타율 평균 ${avg(통타).toFixed(3)} 최고 ${통타.reduce((a, b) => Math.max(a, b)).toFixed(3)}, 평균자책점 평균 ${avg(통방).toFixed(2)} 최저 ${통방.reduce((a, b) => Math.min(a, b)).toFixed(2)}`);
console.log('[5] 10년 안에 겪은 선수 비율:', Object.entries(사건).map(([k, n]) => k + ' ' + pc(n, N * 60)).join(', '));
console.log('[6] 등급 분포(AI 지명):', ['S', 'A', 'B', 'C', 'D', 'F'].map(k => k + ' ' + pc(등급수[k] || 0, N * 10)).join(', '));
차이들.sort((a, b) => b - a);
console.log('    점수 차이 상위 3/12/30/62/87%:', [.03, .12, .30, .62, .87].map(q => 차이들[Math.floor(q * 차이들.length)].toFixed(0)).join(' / '), ' 순번 1~10번째 평균 차이:', 순서차이.map(a => avg(a).toFixed(0)).join(' '));
console.log('    순위 구간별 평균 점수, 빈자리 반영(괄호는 기대식):', [0, 5, 10, 20, 30, 40, 50].map((s, i, a) => { const e = a[i + 1] || 60, q = [...Array(e - s).keys()].map(k => k + s); return `${s + 1}-${e}위 ${avg(q.map(k => 순번점수[k])).toFixed(1)}(${avg(q.map(k => E.기대점수(k + 1))).toFixed(1)})`; }).join(', '));

// 리포트를 읽는 사람을 흉내 낸 자동 플레이: 글의 뉘앙스만 보고 고름 (숨겨진 값은 보지 않음)
const z = lv => (lv - 2) * 0.8, 합치기 = l => l.reduce((s, [v, e]) => s + v / e / e, 0) / (1 + l.reduce((s, [, e]) => s + 1 / e / e, 0));
function 느낌(p) {
  const 잠 = [[z(p.감.잠재), 1.3]], 현 = [[z(p.감.현재), 1.4]]; let 성 = z(p.감.성격값) * 0.5;
  p.단서.forEach((c, i) => c.줄.forEach(l => { const v = z(l.lv); l.종류 === '잠재력' || l.종류 === '총평' ? 잠.push([v, [0.9, 0.5, 0.3][i]]) : l.종류 === '현재능력' ? 현.push([v, 0.5]) : 성 += v; }));
  return 합치기(잠) * 10.4 + 합치기(현) * 3.5 + 성 * 0.8;
}
function 조사하기(g, 방법) {
  const 줄서기 = l => l.sort((a, b) => 느낌(b) - 느낌(a)), 살 = (p, n) => { while (p.단서.length < n && E.단서사기(g, p.id)); };
  if (방법 === '넓게') 줄서기([...g.선수]).forEach(p => 살(p, 1));
  if (방법 === '깊게') 줄서기([...g.선수]).forEach(p => 살(p, 3));
  if (방법 === '섞어서') { const l = 줄서기([...g.선수]).slice(0, 10); l.forEach(p => 살(p, 1)); 줄서기(l).slice(0, 4).forEach(p => 살(p, 2)); 줄서기(l).forEach(p => 살(p, 3)); }
}
function 플레이(이름, 고르기, 방법, 자리봄) {
  const d = [], 등 = {}; let 놓 = 0, 넘침 = 0;
  for (let i = 0; i < N; i++) {
    const g = E.새게임(5e6 + i * 104729); 조사하기(g, 방법); E.내차례까지(g);
    while (g.지명.length < E.총지명()) {
      const 상태 = {}; for (const k of ['투수', '포수', '내야', '외야']) 상태[k] = E.자리상태(g, 0, k);
      const 값 = p => { const s = 상태[E.묶음(p)]; return (고르기 === '성적' ? E.성적점수(p) / 3 : 고르기 === '무작위' ? (p.id * 7919 + i * 31) % 60 : 느낌(p)) + (!자리봄 ? 0 : s === '급함' ? 4 : s === '넘침' ? -8 : 0); };
      const p = E.남은선수(g).map(p => [값(p), p]).reduce((a, b) => b[0] > a[0] ? b : a)[1]; if (E.자리상태(g, 0, E.묶음(p)) === '넘침') 넘침++;
      if (!E.내지명(g, p.id)) throw Error('지명 오류');
    }
    E.시즌전부(g); const r = E.등급매기기(g); if (r.내것.length !== 6) throw Error('6명이 아님'); d.push(r.차이); 등[r.등급] = (등[r.등급] || 0) + 1; 놓 += E.놓친스타(g).length;
  }
  return { 방식: 이름, '기대 대비 점수': avg(d).toFixed(1), 'B 이상': pc((등.S || 0) + (등.A || 0) + (등.B || 0), N), S: pc(등.S || 0, N), F: pc(등.F || 0, N), '자리 넘친 선수': (넘침 / N).toFixed(1), '놓친 스타': (놓 / N).toFixed(1) };
}
console.log('\n[7] 플레이 방식별 성적');
console.table([플레이('무작위', '무작위'), 플레이('성적순으로만', '성적'), 플레이('리포트만, 자리 무시', '글'), 플레이('리포트만, 자리 고려', '글', '', 1), 플레이('조사 섞어서, 자리 무시', '글', '섞어서'), 플레이('조사 넓게(1점씩), 자리 고려', '글', '넓게', 1), 플레이('조사 깊게(6점씩), 자리 고려', '글', '깊게', 1), 플레이('조사 섞어서, 자리 고려', '글', '섞어서', 1)]);
{ const a = [], b = []; for (let i = 0; i < 300; i++) for (const p of E.새게임(i).선수) (p.투수 ? a : b).push(E.성적점수(p)); const f = v => { const m = avg(v); return `평균 ${m.toFixed(1)}, 퍼짐 ${Math.sqrt(avg(v.map(x => (x - m) ** 2))).toFixed(1)}`; }; console.log('    고교 성적 점수: 투수', f(a), '/ 야수', f(b)); }

// 문장 점검: 한 판에서 같은 문장이 얼마나 되풀이되는지
{ let 최다 = 0, 겹침 = 0; const 줄 = [];
  for (let i = 0; i < 300; i++) { const n = {}; for (const p of E.새게임(9e6 + i).선수) for (const t of E.리포트문장들) if (p.리포트.includes(t)) n[t] = (n[t] || 0) + 1; const v = Object.values(n); 최다 = Math.max(최다, ...v); 겹침 += v.filter(k => k > 1).length; 줄.push(v.reduce((a, b) => a + b, 0)); }
  console.log(`[8] 리포트 문장 ${E.리포트문장들.length}종, 한 판에 두 번 이상 나온 문장 평균 ${(겹침 / 300).toFixed(1)}종, 한 문장 최다 ${최다}번`); }
