import {$,nf,signed,hold,short,load,chrome,lines} from './common.js';
import {shirt} from './kit.js';
import {teamPhoto} from './hero.js';
chrome();
const el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
const jersey=(a,s,l)=>{const c=el('canvas');c.setAttribute('aria-hidden','true');shirt(c,a,s,l);return c};
const link=a=>el('a',{href:'/player/'+a,textContent:short(a)});
const date=d=>new Date(d+'T12:00Z').toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric',timeZone:'UTC'});
const clock=t=>new Date(t).toLocaleString('en-US',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'UTC'})+' UTC';
try{
 const T=await load('latest'),L=T.wallets,flip=teamPhoto(L);$('n').textContent=nf(L.length);
 // Copy and export
 const say=(b,t,ms=5200)=>{const o=b.dataset.o||(b.dataset.o=b.textContent);b.textContent=t;$('live').textContent=t;clearTimeout(b.t);b.t=setTimeout(()=>b.textContent=o,ms)};
 const copy=async(b,k)=>{try{await navigator.clipboard.writeText(lines(L,k));say(b,`Copied ${nf(L.length)} wallets`);return true}catch{say(b,'Copy was blocked',2600)}};
 $('copy').onclick=async e=>{if(await copy(e.currentTarget,'named'))flip()};
 for(const b of document.querySelectorAll('[data-copy]'))b.onclick=()=>{if(b.dataset.copy!=='csv')return copy(b,b.dataset.copy);const u=URL.createObjectURL(new Blob(['address,name\n'+lines(L,'named')],{type:'text/csv'}));el('a',{href:u,download:`roster-${T.day}.csv`}).click();setTimeout(()=>URL.revokeObjectURL(u),3000);say(b,'Downloaded')};
 // The list
 let view=L,key=0,dir=1,open=false;
 const rows=()=>{const v=view.map((w,i)=>[i+1,...w]).sort((a,b)=>(a[key]<b[key]?-1:a[key]>b[key]?1:0)*dir),s=open?v:v.slice(0,25);
  $('rows').replaceChildren(...s.map(r=>el('tr',{},el('td',{textContent:r[0]}),el('td',{},jersey(r[1],34),link(r[1])),el('td',{textContent:nf(r[2])}),el('td',{textContent:nf(r[3])}),el('td',{textContent:hold(r[4])}))));
  $('all').hidden=open||v.length<=25;$('all').textContent=`Show all ${nf(v.length)}`;
  for(const b of document.querySelectorAll('[data-k]'))+b.dataset.k===key?b.setAttribute('aria-sort',dir>0?'ascending':'descending'):b.removeAttribute('aria-sort')};
 for(const b of document.querySelectorAll('[data-k]'))b.onclick=()=>{const k=+b.dataset.k;dir=k===key?-dir:k>1?-1:1;key=k;rows()};
 $('all').onclick=()=>{open=true;rows()};
 const head=t=>$('when').textContent=`${date(t.day)}. ${nf(t.wallets.length)} wallets, ranked by all-time profit on pump.fun.`;head(T);rows();
 load('days').then(D=>{if(D.length<2)return;const s=$('old');s.replaceChildren(...D.map(d=>el('option',{value:d,textContent:date(d)})));s.hidden=false;s.onchange=async()=>{const t=await load(s.value);view=t.wallets;open=false;head(t);rows()}}).catch(()=>{});
 // In and out
 const first='This is the first list. Changes show up here with the next one.';
 if(!T.result){$('upt').textContent=first;$('cutt').textContent='Nobody has been cut yet.'}
 else{const m=(n,w)=>n?`${nf(n)} ${n===1?'wallet':'wallets'} ${w} since the last list.`:`Nobody ${w} since the last list.`;
  $('upt').textContent=m(T.called_up.length,'joined');$('cutt').textContent=m(T.cut.length,'left');
  $('up').replaceChildren(...T.called_up.slice(0,24).map(a=>el('li',{},jersey(a,72,'#fff'),link(a))));
  $('cut').replaceChildren(...T.cut.slice(0,14).map(([a,w])=>el('li',{className:'why'},jersey(a,52,'#fff'),el('span',{},link(a),w))))}
 // How the last list did
 const R=T.result,box=$('res');
 if(!R)box.append(el('h2',{textContent:'Yesterday’s result'}),el('p',{className:'lead',textContent:'Empty until the second list is done. From then on you see how the last list went, on the bad days too.'}));
 else{const side=(t,a)=>el('div',{},el('h3',{textContent:t}),el('ol',{},...a.map(([w,n])=>el('li',{},link(w),el('span',{textContent:signed(n)+' SOL'})))));
  box.append(el('h2',{textContent:'How the last list did'}),el('p',{className:'big',textContent:signed(R.net_sol)+' SOL'}),
  el('p',{className:'lead',textContent:`${nf(R.up)} wallets went up, ${nf(R.down)} went down and ${nf(R.flat)} did not move, from ${clock(R.from)} to ${clock(R.to)}. It is SOL taken out minus SOL put in for the ${nf(R.measured)} wallets we could read, so coins they still hold count as money out. It is their result, not what copying them would have made.`}),
  el('div',{className:'cols'},side('Best',R.best.filter(x=>x[1]>0)),side('Worst',R.worst.filter(x=>x[1]<0))))}
}catch(e){console.error(e);$('when').textContent='The list did not load. Reload the page to try again.'}
