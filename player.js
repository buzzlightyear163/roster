import {$,nf,hold,short,load,chrome,isWallet} from './common.js';
import {look,player,GHOST} from './kit.js';
chrome();
const w=decodeURIComponent(location.pathname.split('/')[2]||new URLSearchParams(location.search).get('w')||'').trim(),cv=$('pic'),g=cv.getContext('2d');
const row=(k,v)=>{const a=document.createElement('dt'),b=document.createElement('dd');a.textContent=k;b.textContent=v;$('d').append(a,b)};
await Promise.all([document.fonts.load('900 40px Anybody','0123456789ROSTE#'),document.fonts.load('700 40px Familjen')]).catch(()=>{});
const text=(t,x,y,s,f='Anybody',max)=>{g.font=`${f==='Anybody'?900:700} ${s}px ${f}`;g.fontStretch=f==='Anybody'?'ultra-expanded':'normal';g.textAlign='left';g.textBaseline='alphabetic';g.fillText(t,x,y,max)};
const at=(p,x,y,s,back)=>{g.save();g.translate(x,y);g.scale(s,s);player(g,p,back);if(!back&&!p.ghost){g.fillStyle='#14205C';for(const q of[43,57]){g.beginPath();g.arc(q,25,2.3,0,7);g.fill()}g.strokeStyle='#14205C';g.lineWidth=1.8;g.beginPath();g.arc(50,31,4.5,.35,2.8);g.stroke()}g.restore()};
if(!isWallet(w)){$('t').textContent='No wallet here';$('a').textContent='Open a player from today’s roster.';cv.hidden=true}
else try{
 const T=await load('latest'),i=T.wallets.findIndex(x=>x[0]===w);$('a').textContent=w;
 g.fillStyle='#E3E6EE';g.fillRect(0,0,1600,900);
 if(i<0){$('t').textContent='No jersey today';at(GHOST,620,-60,3.6);row('Status','Not on today’s roster');cv.setAttribute('aria-label','An empty jersey')}
 else{const d=T.wallets[i],no=i+1,p={no,l:look(w)};document.title=`No. ${no} | ROSTER`;$('t').textContent='No. '+no;
  row('All-time profit',nf(d[1])+' SOL');row('Coins traded',nf(d[2]));row('Usual hold',hold(d[3]));row('Trades a day',nf(d[4]));
  // the picture: the player in front, team mates behind
  const mates=T.wallets.map((x,k)=>[x,k]).filter(([,k])=>k!==i).slice(Math.max(0,i-6),Math.max(0,i-6)+12);
  mates.forEach(([x,k],n)=>at({no:k+1,l:look(x[0])},700+(n%6)*158-(n>5?79:0),n>5?330:215,2.05));
  g.fillStyle='#14205C';g.fillRect(0,0,700,900);g.fillStyle='#FF4A24';g.beginPath();g.ellipse(1080,874,215,30,0,0,7);g.fill();at(p,885,40,3.2+.0);
  g.fillStyle='#fff';text('I made',70,175,82,'Anybody',560);text('the roster.',70,262,82,'Anybody',570);
  g.fillStyle='#FF4A24';text('#'+no,62,560,no>99?210:250,'Anybody',590);
  g.fillStyle='#fff';text(short(w),70,680,40,'Familjen');text(`${nf(d[1])} SOL over ${nf(d[2])} coins`,70,738,40,'Familjen',580);text('ROSTER',70,836,44);
  cv.setAttribute('aria-label',`I made the roster. Number ${no}`);$('b').hidden=false;
  $('save').onclick=()=>cv.toBlob(b=>{const u=URL.createObjectURL(b);Object.assign(document.createElement('a'),{href:u,download:`roster-${no}.png`}).click();setTimeout(()=>URL.revokeObjectURL(u),3000)});
  $('post').href='https://x.com/intent/post?text='+encodeURIComponent(`I made the roster. #${no}`)+'&url='+encodeURIComponent(location.href)}
}catch(e){console.error(e);$('t').textContent='The list did not load';$('a').textContent='Reload the page to try again.'}
