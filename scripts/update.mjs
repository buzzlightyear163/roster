// Builds today's roster from pumpdata.fun's free public endpoints. No keys.
import {readFile,writeFile,readdir} from 'node:fs/promises';
const API=process.env.API||'https://pumpdata.fun',FAST=!!process.env.FAST;
const nap=s=>new Promise(r=>setTimeout(r,FAST?1:s*1000));
const now=new Date(),day=process.env.DAY||now.toISOString().slice(0,10);
export const RULES={minProfit:10,minWonCoins:3,maxTradesPerDay:300,maxSnipeShare:.5,minHoldSeconds:60,max:1000};

async function get(path,opt,tries=8){
  for(let i=0;i<tries;i++){
    let r;try{r=await fetch(API+path,{...opt,signal:AbortSignal.timeout(30000),headers:{'user-agent':'roster-daily-list','content-type':'application/json'}})}catch(e){console.log(path.slice(0,60),e.message);await nap(10);continue}
    if(r.ok)return r.json();
    if(r.status===404)return null;
    if(r.status===402)throw Error('The free daily allowance is used up');
    console.log(path.slice(0,60),r.status);await nap(Math.min(+r.headers.get('retry-after')||60,310));
  }
  throw Error('No answer from '+path.slice(0,60));
}
const readJson=async f=>{try{return JSON.parse(await readFile(f,'utf8'))}catch{return null}};
// Why a wallet is off the roster, or null when it is in
export function out(w){
  if(!w||!w.class)return 'No record';
  if(w.class==='bot')return 'Trades like a bot';
  if(w.class==='supply_seller')return 'Sells supply it did not buy';
  if(!w.recent||!w.recent.days_active)return 'No trades in 20 days';
  if(w.class!=='winner'||w.pnl_sol<RULES.minProfit)return 'Not enough profit';
  if(w.recent.trades_per_day>=RULES.maxTradesPerDay||(w.recent.snipe_share||0)>=RULES.maxSnipeShare)return 'Trades like a bot';
  if(w.recent.median_hold_s==null||w.recent.median_hold_s<RULES.minHoldSeconds)return 'Holds under a minute';
  return null;
}
const days=(await readdir('data')).filter(f=>/^\d{4}-\d\d-\d\d\.json$/.test(f)).map(f=>f.slice(0,10)).sort();
const prevDay=days.filter(d=>d<day).pop(),prev=prevDay?await readJson(`data/${prevDay}.json`):null;

// 1. Candidates: the record boards, wallets behind the last hour's bigger trades, and everyone on the last list
const seen=new Map();
for(const q of ['sort=own&followable=1','sort=copyable&followable=1','sort=own','sort=copyable']){
  for(const w of (await get('/wallets/top?limit=100&'+q))?.wallets||[])seen.set(w.address,w);await nap(2);
}
if(seen.size<50)throw Error('The board came back too small, keeping the last list');
const pool=new Set((prev?.wallets||[]).map(w=>w[0]));
for(const [a,w] of seen)if(!out(w))pool.add(a);
try{const t=await get('/trades/large.json?min_usd=1000&limit=1000',{},2);[...new Set((t?.trades||[]).map(x=>x.wallet))].slice(0,250).forEach(a=>pool.add(a))}catch(e){console.log('large trades skipped:',e.message)}
console.log('candidates',pool.size);

// 2. The current record of every candidate, 50 at a time
const rec=new Map(),all=[...pool].slice(0,1900);
for(let i=0;i<all.length;i+=50){
  const j=await get('/free/wallets',{method:'POST',body:JSON.stringify({addresses:all.slice(i,i+50)})});
  for(const a in j)if(j[a]?.class!==undefined)rec.set(a,j[a]);await nap(3);
}
if(rec.size<all.length*.8)throw Error(`Only ${rec.size} of ${all.length} records, keeping the last list`);

// 3. Profit taken on at least three coins. Once shown, it stays true
const proven=new Set((prev?.wallets||[]).map(w=>w[0])),list=[];
for(const [a,w] of [...rec].filter(([,w])=>!out(w)).sort((x,y)=>y[1].pnl_sol-x[1].pnl_sol)){
  if(list.length>=RULES.max)break;
  if(!proven.has(a)){const p=await get(`/wallet/${a}/pnl.json`);await nap(1.3);if((p?.coins||[]).filter(c=>c.realized_sol>0).length<RULES.minWonCoins)continue}
  list.push([a,+w.pnl_sol.toFixed(2),w.coins,Math.round(w.recent.median_hold_s),w.recent.trades_per_day]);
}
if(list.length<50)throw Error('The list came out too short, keeping the last list');

// 4. What changed since the last list, and how that list did
const inNow=new Set(list.map(w=>w[0])),inPrev=new Set((prev?.wallets||[]).map(w=>w[0]));
const up=prev?list.map(w=>w[0]).filter(a=>!inPrev.has(a)):[];
const cut=prev?prev.wallets.filter(w=>!inNow.has(w[0])).map(w=>[w[0],out(rec.get(w[0]))||'Passed by better records']):[];
let result=null;
if(prev){
  const d=prev.wallets.filter(w=>rec.has(w[0])).map(w=>[w[0],+(rec.get(w[0]).pnl_sol-w[1]).toFixed(2)]);
  const s=[...d].sort((x,y)=>y[1]-x[1]);
  result={list:prev.day,from:prev.generated_at,to:now.toISOString(),listed:prev.wallets.length,measured:d.length,up:d.filter(x=>x[1]>0).length,down:d.filter(x=>x[1]<0).length,flat:d.filter(x=>x[1]===0).length,net_sol:+d.reduce((n,x)=>n+x[1],0).toFixed(2),best:s.slice(0,5),worst:s.slice(-5).reverse()};
}
const doc={day,generated_at:now.toISOString(),source:'pumpdata.fun',wallets:list,called_up:up,cut,result};
await writeFile(`data/${day}.json`,JSON.stringify(doc));await writeFile('data/latest.json',JSON.stringify(doc));
await writeFile('data/days.json',JSON.stringify([...new Set([...days,day])].sort().reverse()));
const html=await readFile('index.html','utf8');
await writeFile('index.html',html.replace(/(<span id="n">)[^<]*/,`$1${list.length.toLocaleString('en-US')}`));
console.log(day,'roster',list.length,'in',up.length,'out',cut.length,result?`last list net ${result.net_sol} SOL`:'first list');
