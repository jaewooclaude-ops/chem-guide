// 사건 검사: 정답이 정말 하나인지, 난이도가 알맞은지 자동으로 풀어 봅니다.
// 사용법: node logic-test.js 300   (난이도마다 사건 300개)
const fs=require('fs');const E=new Function(fs.readFileSync(require('path').join(__dirname,'index.html'),'utf8').match(/<script>([\s\S]*?)<\/script>/)[1]+';return {설정,새사건,가능한답,처음본,모두본,범인후보,할일들,하기,깨나,단서들,결백까닭}')();
const N=+process.argv[2]||300,R=()=>Math.random();
for(const 난 of ['쉬움','보통','어려움']){const o={},ms=[],par={};let bad=0,hard=0,all=0;const need={똑똑:[],마구:[]},찍=[0,0];
for(let i=1;i<=N;i++){const a=Date.now(),c=E.새사건(i,난);ms.push(Date.now()-a);par[c.최단]=(par[c.최단]||0)+1;const f=E.가능한답(c,E.모두본(c));if(f.length!==1||f[0][0]!==c.범인)bad++;
 c.사람.forEach((_,p)=>{if(p!==c.범인){all++;if(E.결백까닭(c,p).startsWith('이 사람이'))hard++}});
 for(const b of ['똑똑','마구']){const 본=E.처음본(c);let 비=0,남=E.할일들(c);while(1){const 후=E.범인후보(c,본);if(!후.includes(c.범인))bad++;if(후.length===1||!남.length)break;
   let k;if(b==='마구')k=남[Math.floor(R()*남.length)];else{const v=x=>x[0]==='방'?(x[1]===0?100:18):x[0]==='알'?(후.includes(x[1])?50:35):x[0]==='소'?14:10;k=남.map(x=>[v(x)+R()*8,x]).sort((p,q)=>q[0]-p[0])[0][1]}
   남=남.filter(x=>x!==k);비+=k[2];E.하기(본,k)}need[b].push(비)}
 const h=E.처음본(c);h.방[0]=true;const 후=E.범인후보(c,h);찍[0]+=1/후.length}
const q=(l,p)=>[...l].sort((a,b)=>a-b)[Math.floor(l.length*p)],B=E.설정.난이도[난].시간;
console.log(난,'오류',bad,'| 만들기 평균',(ms.reduce((a,b)=>a+b)/N).toFixed(0)+'ms 최대',Math.max(...ms),'| 최단',JSON.stringify(par),'| 설명 어려움',hard+'/'+all);
for(const b in need)console.log('  ',b,'필요 시간 25/50/75/90%',[.25,.5,.75,.9].map(p=>q(need[b],p)).join('/'),'→',B+'시간 안에 해결',(100*need[b].filter(x=>x<=B).length/N).toFixed(0)+'%');console.log('   흔적만 보고 찍으면',(100*찍[0]/N).toFixed(0)+'%')}
