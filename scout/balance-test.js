// 밸런스 검증: index.html 안의 게임 코드를 그대로 불러와 드래프트를 자동으로 돌립니다.
// 사용법: node balance-test.js        (1,000판)
//         node balance-test.js 200    (200판)
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const code = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const E = new Function(code + ';return {설정,새게임,조사하기,내차례까지,내지명,남은선수,AI지명,총지명,시즌전부,등급매기기,놓친스타,기대점수,시즌타율,시즌방어율,자리상태,묶음,성적점수,기록값,남을확률,지금추정}')();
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


// [7] 표시한 '80% 범위' 안에 진짜 값이 실제로 몇 % 들어 있는지
{ const 맞 = [0, 0, 0, 0], 능 = [0, 0, 0, 0], 폭 = [0, 0, 0, 0]; let n = 0, m = 0;
  for (let i = 0; i < 300; i++) for (const p of E.새게임(3e6 + i).선수) { n++; m += 6; p.추정.forEach((x, k) => { 폭[k] += x.fv오차; if (Math.abs(x.fv - p.진짜.fv) <= x.fv오차) 맞[k]++; x.미래.forEach((v, j) => { if (Math.abs(v - p.진짜.미래[j]) <= x.오차[j]) 능[k]++; }); }); }
  console.log('\n[7] 80% 범위 검사'); console.table([0, 1, 2, 3].map(k => ({ '조사 횟수': k, '미래 가치 적중': pc(맞[k], n), '평균 오차': '±' + (폭[k] / n).toFixed(1), '세부 능력 적중': pc(능[k], m) }))); }

// [8] 기록 하나하나가 진짜 미래 가치와 얼마나 관련 있는지 (0 = 무관, 1 = 정답)
{ const 투 = [], 야 = []; for (let i = 0; i < 300; i++) for (const p of E.새게임(6e6 + i).선수) (p.투수 ? 투 : 야).push(p);
  const 관 = (l, k) => { const a = l.map(p => [E.기록값(p, k), p.진짜.fv]).filter(x => x[0] !== null), mx = avg(a.map(x => x[0])), my = avg(a.map(x => x[1])); let xy = 0, xx = 0, yy = 0; for (const [x, y] of a) { xy += (x - mx) * (y - my); xx += (x - mx) ** 2; yy += (y - my) ** 2; } return `${k} ${Math.abs(xy / Math.sqrt(xx * yy)).toFixed(2)}`; };
  const 평균 = (l, k) => avg(l.map(p => E.기록값(p, k)).filter(v => v !== null));
  console.log('[8] 미래 가치와의 관련도'); console.log('    투수:', ['ERA', 'BABIP', 'WHIP', 'FIP', 'Kp', 'BBp', 'KBB', '구속', '회전', '슬헛', '존'].map(k => 관(투, k)).join(', ')); console.log('    야수:', ['AVG', 'BABIP', 'OPS', 'ISO', 'BBp', 'Kp', 'wRC', '타구', '강타', '쫓', '존컨'].map(k => 관(야, k)).join(', '));
  console.log(`    고교 평균: 평균자책점 ${평균(투, 'ERA').toFixed(2)}, FIP ${평균(투, 'FIP').toFixed(2)}, 타율 ${평균(야, 'AVG').toFixed(3)}, OPS ${평균(야, 'OPS').toFixed(3)}, wRC+ ${평균(야, 'wRC').toFixed(0)}`); }

// [9] '남을 확률'이 실제와 맞는지
{ const 통 = Array.from({ length: 5 }, () => [0, 0, 0]); for (let i = 0; i < Math.min(N, 250); i++) { const g = E.새게임(7e6 + i); E.내차례까지(g); while (g.지명.length < E.총지명()) { const q = E.남을확률(g, 100), l = E.남은선수(g), 내 = l[0]; E.내지명(g, 내.id); if (q) for (const p of l) if (p !== 내) { const v = q.get(p.id), b = Math.min(4, Math.floor(v * 5)); 통[b][0] += v; 통[b][1] += p.팀 === null ? 1 : 0; 통[b][2]++; } } }
  console.log("[9] '남을 확률' 검사 (표시 → 실제):", 통.map(([a, b, n]) => n ? `${pc(a, n, 0)} → ${pc(b, n, 0)}` : '-').join(', ')); }

// 자동 플레이: 사람이 화면에서 볼 수 있는 값만 쓴다
const z = (p, k, m, s) => { const v = E.기록값(p, k); return v === null ? 0 : (v - m) / s; };
const 세이버 = p => p.투수 ? z(p, 'KBB', .092, .075) + z(p, 'FIP', 4.3, -1.15) * .4 + z(p, '구속', 139, 4.4) * .9 + (18.6 - p.나이) * .5 + (p.상대 - 100) * .02
  : z(p, 'wRC', 100, 47) * .5 + z(p, 'BBp', .085, .04) * .6 + z(p, 'Kp', .187, -.064) * .6 + z(p, '타구', 132, 6.3) * .7 + z(p, '일루', 4.45, -.2) * .5 + z(p, '송구속', 126, 6) * .4 + (18.6 - p.나이) * .5 + (p.상대 - 100) * .02;
const 트래킹 = p => p.투수 ? z(p, '회전', 2100, 190) + z(p, '슬헛', .26, .1) + z(p, '존', .45, .07) + z(p, '커헛', .22, .1) * .7 + z(p, '초구', .55, .08) * .7 : z(p, '강타', .29, .12) + z(p, '쫓', .33, -.085) + z(p, '존컨', .8, .075);
// 보이는 자료들을 믿을 만한 정도에 따라 섞어 미래 가치를 어림한다
function 판단(p, 분석) {
  const e = E.지금추정(p), l = [[e.fv, e.fv오차 / 1.28]]; p.의견.slice(0, 2 + Math.max(0, p.조사 - 1)).forEach(o => l.push([o.fv, 20]));
  if (분석) { l.push([43 + 세이버(p) * 5, 13]); if (p.조사 >= 1) l.push([43 + 트래킹(p) * 4, 10]); }
  return l.reduce((s, [v, d]) => s + v / d / d, 0) / l.reduce((s, [, d]) => s + 1 / d / d, 0);
}
function 플레이(이름, 값, 조사, 자리 = true) {
  const d = [], 등 = {}; let 놓 = 0;
  for (let i = 0; i < N; i++) {
    const g = E.새게임(5e6 + i * 104729), 살 = (l, n) => l.forEach(p => { while (p.조사 < n && E.조사하기(g, p.id)); }), 줄 = l => { const m = new Map(l.map(p => [p, 값(p)])); return l.sort((a, b) => m.get(b) - m.get(a)); };
    if (조사 === '넓게') 살(줄([...g.선수]), 1);
    if (조사 === '깊게') 살(줄([...g.선수]), 3);
    if (조사 === '섞어서') { const l = 줄([...g.선수]).slice(0, 18); 살(l, 1); 살(줄(l).slice(0, 9), 2); 살(줄(l), 3); }
    E.내차례까지(g);
    while (g.지명.length < E.총지명()) {
      const 상 = {}; for (const k of ['투수', '포수', '내야', '외야']) 상[k] = E.자리상태(g, 0, k);
      const 점 = p => 값(p) + (!자리 ? 0 : 상[E.묶음(p)] === '급함' ? 3.5 : 상[E.묶음(p)] === '넘침' ? -8 : 0);
      if (!E.내지명(g, E.남은선수(g).map(p => [점(p), p]).reduce((a, b) => b[0] > a[0] ? b : a)[1].id)) throw Error('지명 오류');
    }
    E.시즌전부(g); const r = E.등급매기기(g); if (r.내것.length !== 6) throw Error('6명이 아님'); d.push(r.차이); 등[r.등급] = (등[r.등급] || 0) + 1; 놓 += E.놓친스타(g).length;
  }
  return { 방식: 이름, '기대 대비 점수': avg(d).toFixed(1), 'B 이상': pc((등.S || 0) + (등.A || 0) + (등.B || 0), N), S: pc(등.S || 0, N), F: pc(등.F || 0, N), '놓친 스타': (놓 / N).toFixed(1) };
}
const 겉 = p => (E.성적점수(p) ?? 35) / 3;
console.log('\n[10] 플레이 방식별 성적');
console.table([플레이('무작위', p => (p.id * 7919) % 61, '', false), 플레이('성적 점수만 보기', 겉), 플레이('다른 구단 관심대로', p => -p.관심 / 2), 플레이('세이버 기록만 분석', p => 43 + 세이버(p) * 5), 플레이('추정치만 보기', p => 판단(p)), 플레이('추정치 + 기록 분석', p => 판단(p, 1)), 플레이('분석 + 조사, 자리 무시', p => 판단(p, 1), '섞어서', false), 플레이('추정치 + 조사 섞어서', p => 판단(p), '섞어서'), 플레이('분석 + 조사 넓게(1점씩)', p => 판단(p, 1), '넓게'), 플레이('분석 + 조사 깊게(6점씩)', p => 판단(p, 1), '깊게'), 플레이('분석 + 조사 섞어서', p => 판단(p, 1), '섞어서')]);
