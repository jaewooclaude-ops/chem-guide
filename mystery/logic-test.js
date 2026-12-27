// 사건 검사: 정답이 하나인지, 사람처럼 풀면 얼마나 풀리는지 잰다.
// 사용법: node logic-test.js 60   (난이도마다 사건 60개)
const {fork}=require('child_process'),a=process.argv.slice(2);const LV=['쉬움','보통','어려움'];if(!process.env.LV){for(const l of LV)for(const h of [0,1])fork(__filename,a,{env:{...process.env,LV:l,H:h}});return}
const E=new Function(require('fs').readFileSync(require('path').join(__dirname,'index.html'),'utf8').match(/<script>([\s\S]*?)<\/script>/)[1]+';return {설정,시각들,새사건,처음본,모두본,하기,부딪히나,단서들,추궁하기,지금말,걸림,채점,범인후보,가능한답,할일들,깨는길}')();
const 난=process.env.LV,N=+a[0]||60,cfg=E.설정.난이도[난],R=Math.random,B=cfg.시간+(+process.env.DT||0),T0=Date.now();
const sim=(c,실수,논리)=>{const n=c.사람.length,본=E.처음본(c);let 남=B,소동=false,확=null;const 놓={},놓침=k=>실수&&(놓[k]??(놓[k]=R()<실수));
 const 점검=()=>{if(cfg.소동&&!소동&&남<=Math.ceil(B/2)){소동=true;본.쪽=true;if(!본.방[c.지울방])본.지움=true}};
 const 쓰=x=>{if(남<x[2])return false;if(x[0]==='방'&&본.지움&&x[1]===c.지울방)return false;남-=x[2];E.하기(본,x);점검();return true};쓰(['방',0,1]);쓰(['감',0,2]);const t=c.때;
 const 의심=()=>{const l=[];for(let p=0;p<n;p++){const g=본.결[p+','+t];if(g===0||g===3||c.진술[p][t].방===0)continue;const k=E.걸림(c,본,p,t);if(k&&!놓침(p+k))continue;const m=E.지금말(c,본,p,t);let s=g===1?1.5:0;
  for(let q=0;q<n;q++)if(q!==p){const h=E.지금말(c,본,q,t),gq=본.결[q+','+t],믿=gq===0||gq===3?3:gq===1?.8:1;if(놓침('증'+p+q))continue;if(h.들음&&h.방===m.방)s+=h.본.includes(p)?-믿:믿;else if(h.들음&&h.본.includes(p))s+=믿;if(m.들음&&(h.방===m.방)!==m.본.includes(q))s+=.8}
  const g2=c.기록[m.방];if(본.방[m.방]&&g2&&g2.때===t&&m.들음&&g2.수!==1+m.본.length)s+=3;l.push([s+R()*.2,p])}return l.sort((x,y)=>y[0]-x[0])};
 for(let z=0;z<80;z++){if(논리){const f=E.범인후보(c,본);if(f.length===1){확=f[0];break}}let h=의심();if(!h.length)break;if(!논리&&h.length===1){확=h[0][1];break}
  let 했=false;for(const [s,p] of h){const g=본.결[p+','+t];if(g>=2||s<(논리?1.5:1)||남<E.설정.비용.헛추궁)continue;const d=E.단서들(c,본,p,t).filter(d=>E.부딪히나(c,본,p,t,d)&&!놓침('추'+p+d.k+d.i+(g||0))).sort((x,y)=>(y.k==='방')-(x.k==='방'))[0];if(!d)continue;const x=E.추궁하기(c,본,p,t,d);if(x==='사실'){남=Math.max(0,남-E.설정.비용.헛추궁);점검()}if(x==='무너짐')확=p;했=true;break}if(확!==null)break;if(했)continue;
  const 할=[];h.forEach(([s,p],i)=>{const m=E.지금말(c,본,p,t);for(let q=0;q<n;q++)if(q!==p&&!E.지금말(c,본,q,t).들음&&(E.지금말(c,본,q,t).방===m.방||m.들음&&m.본.includes(q)))할.push([4,['목',q,1,t]]);if(!m.들음)할.push([3,['목',p,1,t]]);const y=c.소문.indexOf(p);if(!본.소[y])할.push([3,['소',y,1]]);if(!본.방[m.방]&&m.방&&!(본.지움&&m.방===c.지울방))할.push([3,['방',m.방,1]])});
  if(논리)for(const x of E.할일들(c))if(x[0]==='목'?!본.목[x[1]][x[3]]&&!(본.결[x[1]+','+x[3]]>=1):x[0]==='방'&&!본.방[x[1]]&&!(본.지움&&x[1]===c.지울방))할.push([1,x]);
  할.sort((x,y)=>y[0]+R()-x[0]-R());let 됐=false;for(const x of 할)if(쓰(x[1])){됐=true;break}if(!됐)break}
 const h=의심(),답=확??(h.length?h[0][1]:Math.floor(R()*n)),y=c.소문.indexOf(답),r=E.채점(c,본,남,{범인:답,시각:t,까닭:본.소[y]?답:null,도구:[0,1,2].find(k=>k<t&&c.진술[답][k].방===c.도구방)??null},false,B);return{맞:답===c.범인,확:확!==null,쓴:B-남,등:r.등급,오:확!==null&&논리&&답!==c.범인}};
const H=+process.env.H,끼=H?{논리:[0,1]}:{차근차근:[0,0],초보:[.25,0]},o={};let ms=0,mx=0,오=0,cov=0,n=0;const key={},par={};
for(let i=1;i<=N&&Date.now()-T0<50000;i++){const t=Date.now(),c=E.새사건(i,난),d=Date.now()-t;ms+=d;mx=Math.max(mx,d);n++;key[c.열쇠감]=(key[c.열쇠감]||0)+1;par[c.최단]=(par[c.최단]||0)+1;if(Object.values(c.거짓).some(g=>g.감싼===c.범인))cov++;const f=E.가능한답(c,E.모두본(c));if(f.length!==1||f[0][0]!==c.범인)오++;
 for(const k in 끼){const x=sim(c,...끼[k]);o[k]=o[k]||{맞:0,확:0,쓴:0,등:{},틀:0};o[k].맞+=x.맞;o[k].확+=x.확;o[k].쓴+=x.쓴;o[k].틀+=x.확&&!x.맞;o[k].등[x.등]=(o[k].등[x.등]||0)+1;if(x.오)오++}}
const q=x=>(100*x/n).toFixed(0)+'%';console.log(`${난} ${n}개 오류 ${오} 만들기 ${(ms/n).toFixed(0)}/${mx}ms 범인 감싼 사건 ${q(cov)} 최단 ${JSON.stringify(par)}${H?' 열쇠 '+JSON.stringify(key):''}\n`+Object.entries(o).map(([k,v])=>`   ${k}: 해결 ${q(v.맞)} (확신했다가 틀림 ${q(v.틀)}) 쓴 시간 ${(v.쓴/n).toFixed(1)}/${B} ${JSON.stringify(v.등)}`).join('\n'));
