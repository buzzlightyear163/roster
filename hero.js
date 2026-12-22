import {$,nf,hold,short} from './common.js';
import {look,player,GHOST} from './kit.js';
// The team photo. DATA rows: address, profit, coins, hold
export function teamPhoto(DATA){
 const cv=$('c'),x=cv.getContext('2d'),card=$('card'),N=DATA.length,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const P=DATA.map((d,i)=>({d,no:i+1,l:look(d[0])}));
let W,H,D,R,cols,pw,step,sc,cw,ch,at={},sel=-1,ghost=false,mode=0,t0=0,flip=0,flipT=0,out=0,raf=0,want=0;
function lay(){
 const r=$('photo').getBoundingClientRect();W=r.width;H=r.height;D=Math.min(devicePixelRatio||1,2);cv.width=W*D;cv.height=H*D;
 // rows are chosen so that every player fits and the photo fills its frame
 let best=1e9;for(let n=3;n<40;n++){const c=Math.ceil((N+Math.floor(n/2))/n),p=W/(c-.5),s=(H-p*2.6)/(n-1),e=Math.abs(s/p-.98);if(s>0&&e<best){best=e;R=n;cols=c;pw=p;step=s}}
 sc=pw*1.17/100;
 let i=0;for(let row=0;row<R;row++){const left=N-i,cnt=row===R-1?left:Math.min(left,cols-(row%2)),base=H-pw*.78-row*step;
  const xs=[...Array(cnt)].map((_,k)=>W/2+(k-(cnt-1)/2)*pw).sort((a,b)=>Math.abs(a-W/2)-Math.abs(b-W/2)||a-b);
  for(const X of xs){const p=P[i++];p.x=X;p.y=base;p.r=row}}
 cw=Math.ceil(100*sc*D)+2;ch=Math.ceil(264*sc*D)+2;const per=Math.floor(4096/cw);
 for(const k of[0,1]){const a=at[k]||(at[k]=document.createElement('canvas'));a.width=per*cw;a.height=Math.ceil(N/per)*ch;const g=a.getContext('2d');
  P.forEach((p,j)=>{p.u=j%per*cw;p.v=Math.floor(j/per)*ch;g.setTransform(sc*D,0,0,sc*D,p.u+1,p.v+4*sc*D);g.save();player(g,p,k);g.restore()})}
}
const ease=t=>1-Math.pow(1-Math.max(0,Math.min(1,t)),3);
function draw(now){
 raf=0;let busy=false;const el=still?9e9:now-t0;
 out+=(want-out)*(still?1:.24);if(Math.abs(want-out)>.004)busy=true;else out=want;
 x.setTransform(D,0,0,D,0,0);x.clearRect(0,0,W,H);
 x.fillStyle='#14205C';x.globalAlpha=.13;x.fillRect(0,H-pw*.5,W,pw*.5);x.globalAlpha=1;
 const s=sel>=0?P[sel]:null,tx=s?s.x:ghost?W/2:0,ty=s?s.y:H*.6,g=s||ghost;
 for(let i=N-1,row=R-1;row>=0;row--)for(;i>=0&&P[i].r===row;i--){const p=P[i];
  // back row walks in first, all in place after 1.2 s
  const st=(R-1-row)/R*620,k=ease((el-st)/580);if(k<1)busy=true;if(k<=0)continue;
  const X=p.x+(1-k)*W*(row%2?1.05:-1.05),bob=k<1?Math.abs(Math.sin(k*26+i))*pw*.07:0;
  let f=mode;if(flipT){const q=(now-flipT-row*28)/300;f=q<.5?1-mode:mode;var sx=q<=0||q>=1||still?1:Math.abs(Math.cos(q*Math.PI));if(q<1&&!still)busy=true;if(still)f=mode}else sx=1;
  const w=100*sc,h=264*sc,y=p.y-146*sc-bob;
  if(!(s===p&&out>.02))x.drawImage(at[f],p.u,p.v,cw,ch,X-w/2*sx,y,w*sx,h);
  if(!f&&sx===1&&s!==p){let dx=0,dy=0;if(g&&out){const L=Math.hypot(tx-p.x,ty-p.y)||1;dx=(tx-p.x)/L*3.6*out;dy=(ty-p.y)/L*2.4*out}
   x.fillStyle='#14205C';const e=2.5*sc;for(const q of[43,57]){x.beginPath();x.arc(X+(q-50+dx)*sc,y+(4+25+dy)*sc,Math.max(e,.7),0,7);x.fill()}}
 }
 if(!still&&flipT&&now-flipT>R*28+320)flipT=0;
 if(g&&out>.02){ // the chosen player steps out of the ranks
  const p=s||GHOST,big=Math.min(H/268,Math.max(sc*2.3,W<760?1.1:1.5)),z=sc+(big-sc)*out,fx=W<760?(tx<W/2?58*big:W-58*big):Math.max(56*big,Math.min(W-56*big,tx)),X=tx+(fx-tx)*out,low=H-6,Y=s?(p.y+(low-117*big-p.y)*out)-146*z:low-263*z;
  x.save();x.translate(X-50*z,Y);x.scale(z,z);
  if(!p.ghost){x.globalAlpha=out;x.fillStyle='#FF4A24';x.beginPath();x.ellipse(50,257,52,8,0,0,7);x.fill();x.globalAlpha=1}
  player(x,p,mode);if(!mode&&!p.ghost){x.fillStyle='#14205C';for(const q of[43,57]){x.beginPath();x.arc(q,25,2.3,0,7);x.fill()}x.strokeStyle='#14205C';x.lineWidth=1.8;x.beginPath();x.arc(50,31,4.5,.35,2.8);x.stroke()}
  x.restore();
  if(out>.9)place(X,big);}
 if(busy)go();
}
const go=()=>{if(!raf)raf=requestAnimationFrame(draw)};
function place(X,big){const w=card.offsetWidth,h=card.offsetHeight,r=X+54*big+w<W-8;let l=r?X+54*big:X-54*big-w;if(l<8)l=8;card.style.transform=`translate(${Math.min(l,W-w-8)}px,${Math.max(8,H-h-Math.min(130*big,H*.5))}px)`;card.style.visibility='visible'}
function pick(i,say){if(i===sel&&!ghost)return;ghost=false;sel=i;out=still?1:Math.min(out,.12);want=1;const d=P[i].d;card.style.visibility='hidden';
 card.innerHTML=`<b>${i+1}</b><a href="/player/${d[0]}">${short(d[0])}</a><dl><dt>All-time profit</dt><dd>${nf(d[1])} SOL</dd><dt>Coins traded</dt><dd>${nf(d[2])}</dd><dt>Usual hold</dt><dd>${hold(d[3])}</dd></dl>`;
 if(say)$('live').textContent=`Player ${i+1}. Profit ${nf(d[1])} SOL over ${nf(d[2])} coins.`;go()}
function miss(t){sel=-1;ghost=true;out=still?1:.12;want=1;card.style.visibility='hidden';card.innerHTML='<b style="font-size:22px">No jersey</b><p></p>';card.querySelector('p').textContent=t;$('live').textContent=t;go()}
function drop(){want=0;sel=-1;ghost=false;out=0;card.style.visibility='hidden';go()}
const hit=e=>{const r=cv.getBoundingClientRect(),X=e.clientX-r.left,Y=e.clientY-r.top;for(let i=0;i<N;i++){const p=P[i];if(Math.abs(X-p.x)<pw*.5&&Y>p.y-146*sc&&Y<p.y+(p.r?0:117*sc))return i}return -1};
cv.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){const i=hit(e);i>=0?pick(i):drop()}});
cv.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&!card.contains(e.relatedTarget))drop()});
cv.addEventListener('click',e=>{const i=hit(e);i>=0?pick(i,1):drop()});
cv.addEventListener('keydown',e=>{const k={ArrowRight:1,ArrowLeft:-1,ArrowUp:cols,ArrowDown:-cols}[e.key];if(e.key==='Escape')drop();if(k){e.preventDefault();pick(sel<0?0:Math.max(0,Math.min(N-1,sel+k)),1)}});
$('q').addEventListener('input',e=>{const v=e.target.value.trim();if(!v)return drop();const i=DATA.findIndex(d=>d[0]===v||(v.length>2&&d[0].toLowerCase().startsWith(v.toLowerCase())));if(i>=0)pick(i,1);else if(/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(v))miss('This wallet is not on today’s roster. Players are up at least 10 SOL, traded in the last 20 days, hold for a minute or more and show no bot pattern.');else if(v.length>2)miss('Paste the full address to check a wallet.');else drop()});
let back;
 function showBacks(){drop();if(!mode){mode=1;flipT=performance.now();go()}clearTimeout(back);back=setTimeout(()=>{mode=0;flipT=performance.now();go()},5200)}
 let first=true;const ro=new ResizeObserver(()=>{lay();if(first){first=false;t0=performance.now()}if(sel<0&&!ghost)card.style.visibility='hidden';go()});
 document.fonts.load('900 40px Anybody','0123456789').finally(()=>ro.observe($('photo')));

 return showBacks;
}
