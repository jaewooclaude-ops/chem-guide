// 밸런스 검증: index.html 안의 게임 코드를 그대로 불러와 해마다 드래프트를 자동으로 돌립니다.
// 사용법: node balance-test.js        (드래프트 약 1,000번, 여러 갈래로 나눠 동시에 실행)
//         node balance-test.js 0.2    (5분의 1만 빠르게)
const fs = require('fs'), path = require('path'), { fork } = require('child_process');
const 배율 = +process.argv[2] || 1, 일 = process.argv[3];
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8'), code = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const E = new Function(code + ';return {설정,새게임,조사하기,조사맡기기,추천,내차례까지,내지명,남은선수,AI지명,총지명,한시즌,다음해,해열기,현역,내사람,나이,결말,지표,명예점수,시즌타율,시즌방어율,자리상태,묶음,성적점수,기록값,남을확률,지금추정,저장글,저장풀기}')();
const pc = (a, b, d = 1) => (100 * a / Math.max(1, b)).toFixed(d) + '%', avg = a => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length), 최 = (a, f) => a.reduce((x, y) => f(x, y));

// 사람이 화면에서 볼 수 있는 값만으로 선수를 평가한다
const z = (p, k, m, s) => { const v = E.기록값(p, k); return v === null ? 0 : (v - m) / s; };
const 세이버 = p => p.투수 ? z(p, 'KBB', .092, .075) + z(p, 'FIP', 4.3, -1.15) * .4 + z(p, '구속', 139, 4.4) * .9 + (18.6 - p.나이) * .5 + (p.상대 - 100) * .02
  : z(p, 'wRC', 100, 47) * .5 + z(p, 'BBp', .085, .04) * .6 + z(p, 'Kp', .187, -.064) * .6 + z(p, '타구', 132, 6.3) * .7 + z(p, '일루', 4.45, -.2) * .5 + z(p, '송구속', 126, 6) * .4 + (18.6 - p.나이) * .5 + (p.상대 - 100) * .02;
const 트래킹 = p => p.투수 ? z(p, '회전', 2100, 190) + z(p, '슬헛', .26, .1) + z(p, '존', .45, .07) + z(p, '커헛', .22, .1) * .7 + z(p, '초구', .55, .08) * .7 : z(p, '강타', .29, .12) + z(p, '쫓', .33, -.085) + z(p, '존컨', .8, .075);
function 판단(p){ const e = E.지금추정(p), l = [[e.fv, e.fv오차 / 1.28], [43 + 세이버(p) * 5, 13]]; p.의견.slice(0, 2 + Math.max(0, p.조사 - 1)).forEach(o => l.push([o.fv, 20])); if(p.조사 >= 1) l.push([43 + 트래킹(p) * 4, 10]); const 말 = (p.동료 || []).slice(0, 1 + p.조사).map(o => o.단).filter(v => v !== null); return l.reduce((s, [v, d]) => s + v / d / d, 0) / l.reduce((s, [, d]) => s + 1 / d / d, 0) + (말.length ? avg(말) * 말.length / (말.length + 1) * 1.6 : 0); }
const 자리값 = { 급함: 3.5, 빈자리: 0, 넘침: -8 };
const 방식 = {
  '무작위': { 값: p => (p.id * 7919) % 61, 자리: false }, '성적 점수만 보기': { 값: p => (E.성적점수(p) ?? 35) / 3 },
  '맡기고 추천 1번만 누르기': { 추천: true }, '맡기고 추천 5명 중 숫자 최고': { 추천: true, 중: true }, '직접 분석하고 조사하기': { 값: 판단, 조사: true }
};

if(일 === '리그'){   // 모든 구단이 AI. 해마다 60명이 들어와 은퇴할 때까지
  const 씨 = +process.argv[4], 판 = Math.max(1, Math.round(5 * 배율)), 해수 = 60, o = { 라: Array.from({ length: 6 }, () => [0, 0, 0, 0]), 타: [], 방: [], 소타: 0, 소사: 0, 소방: 0, 소사방: 0, 은: [], 년: [], 전: 0, 결: 0, 감: 0, 감수: 0, 홈: 0, WAR: [], MVP: [], 승: [], 해: 0, 드래프트: 0, 사건: {}, 선수해: 0, 외: { 실패: [], 보통: [], 성공: [] }, 통타: 0, 통홈: 0, 통승: 0, 우승: Array(10).fill(0), 등: {} };
  for(let i = 0; i < 판; i++){ const g = E.새게임(씨 * 1000 + i * 7919);
    for(let y = 0; y < 해수; y++){ while(g.지명.length < E.총지명()) E.AI지명(g); const 전 = E.현역(g).length + 60; E.한시즌(g); o.해++; o.선수해 += 전;
      for(const q of g.명부){ const s = q.시즌[q.시즌.length - 1]; if(s && s.해 === g.해) for(const e of s.사건) o.사건[e.k] = (o.사건[e.k] || 0) + 1; if(s && s.해 === g.해 && s.역할){ if(s.투수){ const v = E.시즌방어율(s); if(s.이닝 >= E.설정.투구.규정이닝) o.방.push(+v.toFixed(3)); else { o.소사방++; if(v < 1) o.소방++; } } else { const v = E.시즌타율(s); if(s.타석 >= E.설정.타격.규정타석) o.타.push(+v.toFixed(4)); else { o.소사++; if(v >= .4) o.소타++; } o.홈 = Math.max(o.홈, s.홈런); } if(q.상.some(a => a.해 === g.해 && a.k === 'MVP')) o.MVP.push(s.WAR); }
        if(s && s.해 === g.해 && s.외 && !q.외) o.외[q.해외.결].push(q.해외.까지 - q.해외.부터 + 1);
        if(q.끝해 === g.해){ if(q.상태 === '은퇴') o.은.push(E.나이(q)); if(q.전당) o.전++; if(q.결번) o.결++; o.통타 = Math.max(o.통타, q.통산.안타); o.통홈 = Math.max(o.통홈, q.통산.홈런); o.통승 = Math.max(o.통승, q.통산.승); } }
      o.승.push(g.작년승[0], g.작년승[9]); o.감 += g.감독.filter(m => m.g).length; o.감수 += 10; o.우승[g.올해.순위[0]]++; if(y < 해수 - 1) E.다음해(g); }
    for(const n in g.기수) if(g.기수[n].등급 && g.해 - n >= 12){ o.드래프트++; o.등[g.기수[n].등급] = (o.등[g.기수[n].등급] || 0) + 1; for(const x of g.기수[n].표) o.라[Math.ceil(x[3] / 10) - 1][x[5]]++; } }
  process.send(o);
} else if(일 === '방식'){   // 40년 동안 한 방식으로만 지명
  const 이름 = process.argv[4], M = 방식[이름], 판 = Math.max(1, Math.round(5 * 배율)), 해수 = 40, o = { 이름, 차: [], 등: {}, 신: [], 포: [], 첫코: [], 순: [], 우: 0, 전: 0, 지: 0, 크: [], 해: 0 };
  for(let i = 0; i < 판; i++){ const g = E.새게임(5e5 + i * 104729);
    for(let y = 0; y < 해수; y++){ g.처음포인트 = g.포인트;
      if(M.추천) E.조사맡기기(g); if(M.조사){ const 살 = (l, n) => l.forEach(p => { while(p.조사 < n && E.조사하기(g, p.id)); }), 줄 = l => { const m = new Map(l.map(p => [p, M.값(p)])); return l.sort((a, b) => m.get(b) - m.get(a)); }, l = 줄([...g.선수]).slice(0, 18); 살(l, 1); 살(줄(l).slice(0, 9), 2); 살(줄(l), 3); }
      E.내차례까지(g); while(g.지명.length < E.총지명()){ const 점 = p => M.값(p) + (M.자리 === false ? 0 : 자리값[E.자리상태(g, 0, E.묶음(p))]); const p = M.중 ? E.추천(g).reduce((a, b) => E.지금추정(b).fv + 자리값[E.자리상태(g, 0, E.묶음(b))] > E.지금추정(a).fv + 자리값[E.자리상태(g, 0, E.묶음(a))] ? b : a) : M.추천 ? E.추천(g)[0] : E.남은선수(g).map(p => [점(p), p]).reduce((a, b) => b[0] > a[0] ? b : a)[1]; if(!E.내지명(g, p.id)) throw Error('지명 오류'); }
      o.포.push(g.처음포인트); E.한시즌(g); o.해++; const r = g.올해.순위.indexOf(0) + 1; if(y >= 12){ o.순.push(r); o.신.push(g.신뢰); if(r === 1) o.우++; } if(y < 해수 - 1) E.다음해(g); }
    if(g.명부.filter(E.내사람).length !== 해수 * 6) throw Error('내 선수가 사라졌다');
    for(const n in g.기수) if(g.기수[n].등급){ o.등[g.기수[n].등급] = (o.등[g.기수[n].등급] || 0) + 1; o.차.push(g.기수[n].차); }
    const 글 = E.저장글(g); if(E.저장글(E.저장풀기(글)) !== 글) throw Error('저장했다가 풀면 달라진다'); o.크.push(글.length); const 내 = g.명부.filter(E.내사람), 처 = (f) => Math.min(99, ...내.filter(q => q.지도).flatMap(q => q.지도.이력.filter(f).map(x => x[0]))); o.첫코.push([처(x => x[1] === '코치'), 처(x => x[1] === '감독')]); o.전 += 내.filter(q => q.전당).length; o.지 += 내.filter(q => q.지도).length; }
  process.send(o);
} else if(일 === '정보'){   // 화면에 보여주는 확률이 진짜와 맞는지
  const 맞 = [0, 0, 0, 0], 폭 = [0, 0, 0, 0], 통 = Array.from({ length: 5 }, () => [0, 0, 0]); let n = 0;
  for(let i = 0; i < Math.round(40 * 배율); i++){ const g = E.새게임(9e5 + i); for(let y = 0; y < 5; y++){ E.해열기(g);
    for(const p of g.선수){ n++; p.추정.forEach((x, k) => { 폭[k] += x.fv오차; if(Math.abs(x.fv - p.진짜.fv) <= x.fv오차) 맞[k]++; }); }
    E.내차례까지(g); while(g.지명.length < E.총지명()){ const q = E.남을확률(g, 100), l = E.남은선수(g), 내 = l[0]; E.내지명(g, 내.id); if(q) for(const p of l) if(p !== 내){ const v = q.get(p.id), b = Math.min(4, Math.floor(v * 5)); 통[b][0] += v; 통[b][1] += p.팀 === null ? 1 : 0; 통[b][2]++; } } } }
  process.send({ 맞, 폭, 통, n });
} else {
  const 돌 = (...a) => new Promise((ok, no) => { const c = fork(__filename, [String(배율), ...a]); let r = null; c.on('message', m => r = m); c.on('exit', k => r && !k ? ok(r) : no(Error(a.join(' ') + ' 실패'))); });
  const 할 = [['리그', '1'], ['리그', '2'], ['리그', '3'], ['리그', '4'], ...Object.keys(방식).map(k => ['방식', k]), ['정보']], 답 = []; let 다음 = 0;
  const 일꾼 = async () => { while(다음 < 할.length){ const i = 다음++; 답[i] = await 돌(...할[i]); } };
  Promise.all(Array.from({ length: Math.min(4, require('os').cpus().length) }, 일꾼)).then(() => {
    const L = 답.slice(0, 4), 합 = k => L.reduce((s, o) => s + o[k], 0), 이 = k => L.flatMap(o => o[k]), 해 = 합('해'), 수 = 합('드래프트'), 라 = [0,1,2,3,4,5].map(r => [0,1,2,3].map(j => L.reduce((s, o) => s + o.라[r][j], 0)));
    console.log(`\n[1] 라운드별 선수 생활 결과 (드래프트 ${수}번, 라운드당 ${수 * 10}명)`); console.table(라.map((a, i) => ({ 라운드: i + 1, '성공(주전+스타)': pc(a[2] + a[3], 수 * 10), 스타: pc(a[3], 수 * 10), 백업: pc(a[1], 수 * 10), 정착실패: pc(a[0], 수 * 10) })));
    const 총 = [0,1,2,3].map(j => 라.reduce((s, a) => s + a[j], 0)); console.log(`전체: 정착실패 ${pc(총[0], 수 * 60)}, 백업 ${pc(총[1], 수 * 60)}, 주전 ${pc(총[2], 수 * 60)}, 스타 ${pc(총[3], 수 * 60)}`);
    const 타 = 이('타'), 방 = 이('방'), 분 = (a, 칸) => 칸.map(([lo, hi, 이름]) => { const n = a.filter(v => v >= lo && v < hi).length; return { 구간: 이름, 시즌수: n, 비율: pc(n, a.length, 2) }; });
    console.log(`\n[2] 규정타석 타율 (${타.length}시즌, 평균 ${avg(타).toFixed(3)}, 최고 ${최(타, Math.max).toFixed(3)}, 한 시즌 최다 홈런 ${Math.max(...L.map(o => o.홈))})`); console.table(분(타, [[.4, 9, '.400 이상'], [.35, .4, '.350~.399'], [.3, .35, '.300~.349'], [.25, .3, '.250~.299'], [0, .25, '.250 미만']]));
    console.log(`[3] 규정이닝 평균자책점 (${방.length}시즌, 평균 ${avg(방).toFixed(2)}, 최저 ${최(방, Math.min).toFixed(2)})`); console.table(분(방, [[0, 1, '0점대'], [1, 2, '1점대'], [2, 3, '2점대'], [3, 4, '3점대'], [4, 99, '4점 이상']]));
    console.log(`[4] 규정 미달: 4할 ${합('소타')}/${합('소사')}, 0점대 ${합('소방')}/${합('소사방')}`);
    const 은 = 이('은'), 승 = 이('승'), 우 = [0,1,2,3,4,5,6,7,8,9].map(t => L.reduce((s, o) => s + o.우승[t], 0));
    console.log(`[5] 은퇴 나이 평균 ${avg(은).toFixed(1)} (${최(은, Math.min)}~${최(은, Math.max)}세), 명예의 전당 ${(합('전') / 해).toFixed(2)}명/년, 영구결번 ${(합('결') / 해).toFixed(2)}명/년, 선수 출신 감독 ${pc(합('감'), 합('감수'))}, MVP 평균 WAR ${avg(이('MVP')).toFixed(1)}`);
    console.log(`    통산 최고: ${Math.max(...L.map(o => o.통타))}안타, ${Math.max(...L.map(o => o.통홈))}홈런, ${Math.max(...L.map(o => o.통승))}승 / 1위 평균 ${avg(승.filter((_, i) => i % 2 === 0)).toFixed(0)}승, 10위 평균 ${avg(승.filter((_, i) => i % 2)).toFixed(0)}승 / 구단별 우승 비율 ${우.map(v => pc(v, 해, 0)).join(' ')}`);
    const 사 = {}; for(const o of L) for(const k in o.사건) 사[k] = (사[k] || 0) + o.사건[k]; console.log('    경기 밖과 폭발 (리그 전체 한 해 평균):', ['마약','약물','스캔들','폭발','벽','각성','결혼','선행','투병','상실','진출'].map(k => `${k} ${((사[k] || 0) / 해).toFixed(2)}`).join(', '));
    console.log('    해외 진출 뒤 돌아온 선수:', ['실패','보통','성공'].map(k => { const l = L.flatMap(o => o.외[k]); return `${k} ${l.length}명 (평균 ${avg(l).toFixed(1)}년)`; }).join(', '));
    const I = 답[답.length - 1]; console.log("[6] 80% 오차 띠 적중:", I.맞.map((v, k) => `조사 ${k}회 ${pc(v, I.n, 0)}(±${(I.폭[k] / I.n).toFixed(1)})`).join(', ')); console.log("[7] '남을 확률' 표시 → 실제:", I.통.map(([a, b, n]) => n ? `${pc(a, n, 0)} → ${pc(b, n, 0)}` : '-').join(', '));
    console.log('\n[8] 플레이 방식별 40년 (순위와 신뢰는 13년째부터)'); console.table(답.slice(4, -1).map(o => { const n = o.차.length, 판 = o.크.length, 등 = k => o.등[k] || 0; return { 방식: o.이름, '드래프트 B 이상': pc(등('S') + 등('A') + 등('B'), n), S: pc(등('S'), n), F: pc(등('F'), n), '평균 신뢰': avg(o.신).toFixed(0), '조사 포인트': avg(o.포).toFixed(0), '첫 코치/감독': [0, 1].map(k => o.첫코.map(x => x[k]).sort((a, b) => a - b)[o.첫코.length >> 1]).join('/') + '년', '평균 순위': avg(o.순).toFixed(1), 우승: pc(o.우, o.순.length), '전당/판': (o.전 / 판).toFixed(1), '지도자/판': (o.지 / 판).toFixed(1), '저장 KB': (avg(o.크) / 1000).toFixed(0) }; }));
  }).catch(e => { console.error(e); process.exit(1); });
}
