import {X_URL,CA} from './config.js';
export const $=i=>document.getElementById(i);
export const nf=n=>Math.round(n).toLocaleString('en-US');
export const signed=n=>(n>0?'+':n<0?'−':'')+Math.abs(n).toLocaleString('en-US',{maximumFractionDigits:Math.abs(n)<100?1:0});
export const hold=s=>s<90?Math.round(s)+' sec':s<5400?Math.round(s/60)+' min':s<172800?Math.round(s/3600)+' hours':Math.round(s/86400)+' days';
export const short=a=>a.slice(0,5)+'…'+a.slice(-4);
export const isWallet=v=>/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(v);
export const load=f=>fetch('/data/'+f+'.json').then(r=>{if(!r.ok)throw Error(r.status);return r.json()});
export function chrome(){for(const a of document.querySelectorAll('[data-x]'))if(X_URL){a.href=X_URL;a.hidden=false}for(const e of document.querySelectorAll('[data-ca]'))if(CA){e.textContent='CA '+CA;e.style.overflowWrap='anywhere';e.hidden=false}}
export const lines=(L,k)=>k==='plain'?L.map(w=>w[0]).join('\n'):L.map((w,i)=>`${w[0]},ROSTER ${i+1}`).join('\n');
