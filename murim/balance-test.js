// 난이도 재기: node balance-test.js 100  (CH=0~5 는 장, META=0~1 은 재건 정도, RAGE=0~10 은 분노 단계. 화면 없이 자동으로 여러 판을 해 보고 승률을 알려 준다)
const {fork}=require('child_process'),fs=require('fs'),path=require('path');
// 손 = 1초에 합성·수련을 할 확률, 벼락 = 1초에 벼락을 쓸 확률, 똑 = 약점·보상·수련을 생각하고 고르는지
const B={방치:{손:0,벼락:0},초보:{손:.04,벼락:.03},대충:{손:.3,벼락:.08},능숙:{손:1,벼락:.8,똑:1},능숙_벼락없이:{손:1,벼락:0,똑:1},능숙_패대충:{손:1,벼락:.8,똑:1,막패:1},능숙_막고르기:{손:1,벼락:.8}};
if(!process.env.BOT){for(const b in B)if(!process.env.ONLY||process.env.ONLY.split(',').includes(b))fork(__filename,process.argv.slice(2),{env:{...process.env,BOT:b}});return}
const f=process.argv[3]||path.join(__dirname,'index.html');let src=fs.readFileSync(f,'utf8');if(f.endsWith('html'))src=src.match(/<script>([\s\S]*?)<\/script>/)[1];
const E=new Function(src+';return {설정,종류들,길점,새판,한걸음,기연,패읽기,패바꾸기,패영입,깨달음,합성감,수련하기,수련값,수련배율,되는비급,비급쓰기,하산,빈칸,보상받기,보상표,명성셈,절기쓰기,능력,약점}')();
if(process.env.SET)new Function('설정',process.env.SET)(E.설정);
const 비율=+process.env.META||0,M=Object.fromEntries(Object.entries(E.설정.재건).map(([k,v])=>[k,Math.round(v.값.length*비율)])); // META=1 이면 재건을 다 한 문파
const 장=+process.env.CH||0;E.새판({},0,'평범',장);let 명=0;const N=+process.argv[2]||60,b=B[process.env.BOT],R=Math.random,죽={},기=Array(21).fill(0),산=Array(21).fill(0),고={},승고={};let 승=0,시=0,긴=0;
const 힘=(p,k)=>p.고수.reduce((s,h)=>{if(!h)return s;const a=E.능력(h),재=h.등급===4?E.설정.비급[h.종].재료:[h.종];return s+(재.includes(k)?a.공격*a.초당*(a.범위?2:1)/(재.length>1?1.5:1):0)},0);
const 앞약=(p,k)=>{let n=0,t=0;for(let w=p.웨이브;w<Math.min(E.설정.장들[장].웨이브.length,p.웨이브+4);w++)for(const[종,수]of E.설정.장들[장].웨이브[w].적){const v=수*E.설정.적[종].체력;t+=v;const a=E.설정.적[종];n+=v*(a.약점===k?1.7:a.강점===k?.6:1)}return t?n/t:1};
const 값=(p,k)=>{const r=E.보상표[k];if(r.종){const 총=E.종류들.reduce((s,j)=>s+힘(p,j),0)||1;return 힘(p,r.종)/총*앞약(p,r.종)*(r.큰?2:1)*1.9}return{기연:.75-p.웨이브*.02,큰기연:1.3-p.웨이브*.03,은자:.8,기운:p.기운<10?1.5:.2,큰기운:p.기운<9?1.8:.2,다시:1.1-p.웨이브*.04,한우물:.4,공속:.6,절기:.5,간파:.9,마공:p.기운>16?1.6:.5}[k]};
// 패: 똑똑한 쪽은 남길 패의 조합 32가지를 견줘 보고, 나머지는 짝이 맞은 것만 남긴다
const 값어={하이카드:1,원페어:2,투페어:3.7,트리플:7.4,스트레이트:14,플러시:17.7,풀하우스:28,포카드:54,스트레이트플러시:108,로열플러시:170},모든=[];for(const 무늬 of E.종류들)for(let 수=2;수<15;수++)모든.push({수,무늬});const 족셈={};
function 남길것(p){const c=p.패.카드,r=E.패읽기(c);if(!b.똑||b.막패)return r.짝;const 남=모든.filter(x=>!c.some(y=>y.수===x.수&&y.무늬===x.무늬));let 최=값어[r.족보],고=c.map(()=>true);for(let m=0;m<31;m++){const k=c.map((_,i)=>!!(m>>i&1)),n=5-k.filter(Boolean).length;if(n>3&&m)continue;let s=0;const T=60;for(let t=0;t<T;t++){const 뽑=[];while(뽑.length<n){const x=남[Math.floor(R()*남.length)];if(!뽑.includes(x))뽑.push(x)}let j=0;s+=값어[E.패읽기(c.map((x,i)=>k[i]?x:뽑[j++])).족보]}if(s/T>최){최=s/T;고=k}}return 고}
function 패하기(p){if(!p.패){if(R()<(b.손>=.3||!b.손?.8:.4))E.기연(p);return}if(R()>(b.손===1?.6:.35))return;if(p.패.남은>0){const k=남길것(p);if(!k.every(Boolean)){E.패바꾸기(p,k);return}}const z=E.패영입(p);족셈[z.족보]=(족셈[z.족보]||0)+1}
for(let g=0;g<N;g++){const p=E.새판(M,+process.env.RAGE||0,process.env.STYLE||'평범',장);let t=0,생=0,w=0;while(p.상태!=='승리'&&p.상태!=='패배'){E.한걸음(p,1/30);p.사건.length=0;t+=1/30;if(p.웨이브!==w){w=p.웨이브;기[w]+=p.기운;산[w]++}
 if(p.보상){const k=b.똑?[...p.보상].sort((x,y)=>값(p,y)-값(p,x))[0]:p.보상[Math.floor(R()*3)];E.보상받기(p,k);t+=5}
 if((생+=1/30)<1)continue;생=0;패하기(p);
 if(R()<b.손)while(E.합성감(p).length){E.깨달음(p);if(b.손<1)break}if(R()<b.손){const k=E.되는비급(p);if(k.length)E.비급쓰기(p,k[0])}
 if(R()<b.손){if(b.똑){for(;;){const k=[...E.종류들].sort((x,y)=>힘(p,y)*앞약(p,y)/E.수련배율(p,y)/E.수련값(p,y)-힘(p,x)*앞약(p,x)/E.수련배율(p,x)/E.수련값(p,x))[0];if(!E.수련하기(p,k))break}}else E.수련하기(p,E.종류들[Math.floor(R()*4)])}
 if(b.손>=.3&&p.기회>0&&!E.빈칸(p).length&&!p.패&&!E.합성감(p).length){const i=p.고수.findIndex(h=>h.등급===0);if(i>=0)E.하산(p,i)}
 if(p.절기>=1&&p.적.length&&R()<b.벼락){let x=p.적[Math.floor(R()*p.적.length)];if(b.똑||b.벼락>.5){let m=-1;for(const e of p.적){let n=0;for(const f of p.적)if((f.x-e.x)**2+(f.y-e.y)**2<=48*48)n+=f.보스?1:Math.min(1,f.체력/f.최대*4);if(n>m){m=n;x=e}}if(m<4&&p.절기<2.9)x=null}if(x)E.절기쓰기(p,x.x,x.y)}}
 명+=E.명성셈(p);const 이=p.상태==='승리';if(이)승++;else 죽[p.웨이브]=(죽[p.웨이브]||0)+1;for(const k of new Set(p.고른보상.map(k=>k.replace(/(비전).*/,'$1')))){고[k]=(고[k]||0)+1;if(이)승고[k]=(승고[k]||0)+1}시+=t;긴=Math.max(긴,t)}
console.log(`${장+1}장 ${process.env.BOT} 승률 ${(100*승/N).toFixed(1)}% 평균 ${(시/N/60).toFixed(1)}분 최장 ${(긴/60).toFixed(1)}분 명성 ${(명/N).toFixed(0)} | 진 웨이브 ${JSON.stringify(죽)} | 남은 기운 ${[5,8,10,12,14,16,18,20].filter(w=>산[w]).map(w=>w+':'+(산[w]?(기[w]/산[w]).toFixed(0):'-')).join(' ')}${process.env.REW?' | 족보 '+Object.entries(족셈).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+' '+(v/N).toFixed(1)).join(' ')+' | 보상별 승률 '+Object.keys(고).map(k=>k+' '+Math.round(100*(승고[k]||0)/고[k])).join(' '):''}`);
