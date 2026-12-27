// 난이도 재기: node balance-test.js 200  (화면 없이 자동으로 여러 판을 해 보고 승률을 알려 준다)
const {fork}=require('child_process'),fs=require('fs');const B={방치:{합:0,수:0,비:0},수련만:{합:0,수:1,비:0},합성만:{합:1,수:0,비:0},초보:{합:.025,수:.03,비:.03},보통:{합:.15,수:.12,비:.2},능숙:{합:1,수:1,비:1},달인:{합:1,수:1,비:1,달:1}};
if(!process.env.BOT){for(const b in B)if(!process.env.ONLY||process.env.ONLY.split(',').includes(b))fork(__filename,process.argv.slice(2),{env:{...process.env,BOT:b}});return}
const f=process.argv[3]||require('path').join(__dirname,'index.html');let src=fs.readFileSync(f,'utf8');if(f.endsWith('html'))src=src.match(/<script>([\s\S]*?)<\/script>/)[1];
const E=new Function(src+';return {설정,새판,한걸음,기연,깨달음,합성감,수련하기,수련값,되는비급,비급쓰기,하산,빈칸,수련배율}')();
if(process.env.SET)new Function('설정',process.env.SET)(E.설정);
const N=+process.argv[2]||60,b=B[process.env.BOT],죽={},기=[];let 승=0,시=0,수=0,히=0,화=0,적최=0;const 기운웨=Array(21).fill(0),산=Array(21).fill(0);
for(let g=0;g<N;g++){const p=E.새판();let t=0,생=0,w=0,q=-1;while(p.상태!=='승리'&&p.상태!=='패배'){E.한걸음(p,1/30);p.사건.length=0;t+=1/30;적최=Math.max(적최,p.적.length);if(p.웨이브!==w){w=p.웨이브;기운웨[w]+=p.기운;산[w]++}
 if((생+=1/30)>=1){생=0;const R=Math.random;while(p.기회>0&&E.빈칸(p).length){E.기연(p)}
  if(R()<b.합)while(E.합성감(p).length){E.깨달음(p);if(b.합<1)break}if(R()<b.비){const k=E.되는비급(p);const 가=new Set(p.고수.filter(h=>h&&h.등급===3).map(h=>h.종)).size;if(k.length&&!(b.달&&k[0]!=='빗자루노인'&&가>=3&&p.웨이브<19))E.비급쓰기(p,k[0])}if(R()<b.수){while(E.수련하기(p))if(b.수<1)break}
  if(p.기회>0&&!E.빈칸(p).length&&b.합>=.5&&!E.합성감(p).length){let i=p.고수.reduce((m,h,k)=>h.등급<p.고수[m].등급?k:m,0);if(p.고수[i].등급===0)E.하산(p,i)}}}
 if(p.상태==='승리')승++;else 죽[p.웨이브]=(죽[p.웨이브]||0)+1;시+=t;수+=p.수련;히+=p.고수.filter(h=>h&&h.등급===4).length;화+=p.고수.filter(h=>h&&h.등급===3).length;기.push(p.킬)}
console.log(`${process.env.BOT.padEnd(4)} 승률 ${(100*승/N).toFixed(0)}% 평균 ${(시/N/60).toFixed(1)}분 수련 ${(수/N).toFixed(0)} 제일인 ${(히/N).toFixed(2)} 화경 ${(화/N).toFixed(1)} 최대적 ${적최} | 진 웨이브 ${JSON.stringify(죽)} | 기운 ${[3,5,6,8,10,11,13,15,16,18,20].map(w=>w+':'+(산[w]?(기운웨[w]/산[w]).toFixed(0):'-')).join(' ')}`);
