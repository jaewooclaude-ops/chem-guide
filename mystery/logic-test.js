// 사건 검사: 정답이 정말 하나인지, 난이도가 알맞은지 자동으로 풀어 봅니다.
// 사용법: node logic-test.js 100   (난이도마다 사건 100개)
const fs=require('fs'),{fork}=require('child_process');const P=process.argv[3]||require('path').join(__dirname,'index.html');let src=fs.readFileSync(P,'utf8');if(P.endsWith('html'))src=src.match(/<script>([\s\S]*?)<\/script>/)[1];
const E=new Function(src+';return {설정,시각들,새사건,가능한답,처음본,모두본,범인후보,할일들,하기,부딪히나,단서들,추궁하기,지금말,채점,결백까닭,걸림}')(),N=+process.argv[2]||100,R=Math.random;
if(!process.env.LV){for(const l of ['쉬움','보통','어려움'])fork(__filename,process.argv.slice(2),{env:{...process.env,LV:l}});return}
const 난=process.env.LV,B=E.설정.난이도[난].시간,o={최단:{},열쇠:{},무:{소문:0,감식:0,방:0,도구:0},등급:{}},ms=[],need={똑똑:[],마구:[],전원목격:0};let 오류=0,어려=0,all=0;
for(let i=1;i<=N;i++){const a=Date.now(),c=E.새사건(i,난);ms.push(Date.now()-a);o.최단[c.최단]=(o.최단[c.최단]||0)+1;o.열쇠[c.열쇠감]=(o.열쇠[c.열쇠감]||0)+1;
 const f=E.가능한답(c,E.모두본(c));if(f.length!==1||f[0][0]!==c.범인||f[0][1]!==c.때)오류++;c.사람.forEach((_,p)=>{if(p!==c.범인){all++;if(E.결백까닭(c,p).startsWith('이 사람이'))어려++}});
 for(const [k,g] of [['소문',b=>b.소.fill(false)],['감식',b=>b.감=false],['방',b=>b.방=b.방.map((_,r)=>!r)],['도구',b=>b.방[0]=false]]){const b=E.모두본(c);g(b);if(E.범인후보(c,b).length===1)o.무[k]++}
 {const b=E.처음본(c);b.방[0]=true;c.창.forEach(t=>b.목.forEach(m=>m[t]=true));if(E.범인후보(c,b).length===1)need.전원목격++}
 for(const m of ['똑똑','마구']){const 본=E.처음본(c);let 비=0,남=E.할일들(c),끝=null;for(;;){
   // 추궁: 부딪히는 단서를 찾으면 들이댄다
   if(m==='똑똑')for(const t of c.사람.length?[0,1,2,3]:[])for(let p=0;p<c.사람.length;p++){const g=본.결[p+','+t];if(g===0||g>=2)continue;const d=E.단서들(c,본,p,t).filter(d=>E.부딪히나(c,본,p,t,d)&&(d.k==='방'||본.결[d.i+','+t]===0||본.결[d.i+','+t]===3));if(d.length)E.추궁하기(c,본,p,t,d[0])}
   const 후=E.범인후보(c,본);if(!후.includes(c.범인))오류++;if(후.length===1&&끝===null)끝=비;if(끝!==null||!남.length)break;
   let k;if(m==='마구')k=남[Math.floor(R()*남.length)];else{const 창=본.감?[c.때]:c.창,v=x=>x[0]==='방'?(x[1]===0?100:28):x[0]==='감'?60:x[0]==='소'?(후.includes(c.소문[x[1]])?46:0):!창.includes(x[3])?5:후.includes(x[1])?40:후.some(p=>c.진술[p][x[3]].방===c.진술[x[1]][x[3]].방)?50:20;k=남.map(x=>[v(x)+R()*8,x]).sort((p,q)=>q[0]-p[0])[0][1]}
   남=남.filter(x=>x!==k);if(k[0]==='소'&&본.소[k[1]])continue;비+=k[2];E.하기(본,k)}
  need[m].push(끝===null?99:끝);if(m==='똑똑'){const g=끝>B?'시간초과':E.채점(c,본,B-끝,{범인:c.범인,시각:c.때,까닭:본.소[c.소문.indexOf(c.범인)]?c.범인:null,도구:본.방[0]?[0,1,2].find(t=>t<c.때&&c.자리[t][c.범인]===c.도구방):null},false).등급;o.등급[g]=(o.등급[g]||0)+1}}}
const q=(l,p)=>[...l].sort((a,b)=>a-b)[Math.floor(l.length*p)],pc=x=>(100*x/N).toFixed(0)+'%';
console.log(`${난}: 사건 ${N}개, 오류 ${오류}, 만드는 시간 평균 ${(ms.reduce((a,b)=>a+b)/N).toFixed(0)}ms 최대 ${Math.max(...ms)}ms, 가장 짧은 풀이 ${JSON.stringify(o.최단)}, 꼭 필요한 조사 ${JSON.stringify(o.열쇠)}
   생각하며 수사: 필요 시간 25/50/75/90% ${[.25,.5,.75,.9].map(p=>q(need.똑똑,p)).join('/')} → ${B}시간 안에 ${pc(need.똑똑.filter(x=>x<=B).length)} | 아무거나: ${[.25,.5,.75].map(p=>q(need.마구,p)).join('/')} → ${pc(need.마구.filter(x=>x<=B).length)} | 현장+전원에게 두 시각 묻기만: ${pc(need.전원목격)}
   이 조사 없이도 풀림: ${Object.entries(o.무).map(([k,v])=>k+' '+pc(v)).join(', ')} | 등급 ${JSON.stringify(o.등급)} | 설명이 두루뭉술한 결백 ${어려}/${all}`);
