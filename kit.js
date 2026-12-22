// Draws a player. The same address always gets the same jersey.
const C=['#14205C','#FF4A24','#8CC4FF','#6E1634','#0F5B46','#FFFFFF'],SKIN=['#F2C7A5','#DDA078','#B87450','#8A5238','#5E3728'],HAIR=['#2B1D1A','#14205C','#6E3B1F','#C98B45','#1B1B2A','#8D8791'];
const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>15;h=Math.imul(h,2246822507);return(h^h>>>13)>>>0};
export const look=a=>{const h=hash(a),g=hash(a+'k');let i=h%6,j=(h>>>4)%5;if(j>=i)j++;if((i===0&&(j===3||j===4))||(j===0&&(i===3||i===4))||(i===3&&j===4)||(i===4&&j===3))j=5;return{a:C[i],b:C[j],p:(h>>>8)%8,s:SKIN[g%5],h:HAIR[(g>>>4)%6],cut:(g>>>8)%6}};
export const GHOST={ghost:1,no:0,l:{a:'#E3E6EE',b:'#E3E6EE',p:0,s:'#E3E6EE',h:'#E3E6EE',cut:0}};

// One player in a box 100 wide. Head top is y 0, shoulders y 47, feet y 262.
export function player(g,p,back){
 const{a,b,p:pt,s,h,cut}=p.l,ink='#14205C',o=(f)=>{g.fillStyle=f;g.fill()};
 // legs, seen on the front row and when a player steps out
 if(!p.ghost&&!p.shirtOnly){
 g.beginPath();g.rect(30,176,17,62);g.rect(53,176,17,62);o(s);
 g.beginPath();g.rect(29,206,19,40);g.rect(52,206,19,40);o(a);g.beginPath();g.rect(29,206,19,7);g.rect(52,206,19,7);o(b);
 g.beginPath();g.moveTo(25,256);g.lineTo(26,245);g.lineTo(48,245);g.lineTo(48,256);g.moveTo(52,256);g.lineTo(52,245);g.lineTo(74,245);g.lineTo(75,256);o(ink);
 g.beginPath();g.moveTo(25,140);g.lineTo(75,140);g.lineTo(77,190);g.lineTo(52,190);g.lineTo(50,166);g.lineTo(48,190);g.lineTo(23,190);o(b==='#FFFFFF'||b===a?ink:b);
 // arms
 g.lineCap='round';g.strokeStyle=s;g.lineWidth=12;g.beginPath();g.moveTo(14,86);g.lineTo(13,128);g.moveTo(86,86);g.lineTo(87,128);g.stroke();
 // neck
 g.beginPath();g.rect(41,34,18,20);o(s)}
 // shirt
 const shirt=new Path2D('M38 46 L62 46 Q82 49 91 61 L97 93 L79 97 L77 84 L77 146 L23 146 L23 84 L21 97 L3 93 L9 61 Q18 49 38 46Z');
 g.fillStyle=a;g.fill(shirt);g.save();g.clip(shirt);g.fillStyle=b;
 if(pt===0)for(let i=0;i<5;i++)g.fillRect(12+i*20,40,10,110);
 if(pt===1)for(let i=0;i<4;i++)g.fillRect(0,58+i*24,100,12);
 if(pt===2)g.fillRect(50,40,50,110);
 if(pt===3){g.beginPath();g.moveTo(8,40);g.lineTo(36,40);g.lineTo(94,150);g.lineTo(64,150);g.fill()}
 if(pt===4)for(let i=0;i<7;i++)for(let j=0;j<7;j++)if((i+j)%2)g.fillRect(i*18-13,42+j*18,18,18);
 if(pt===5){g.strokeStyle=b;g.lineWidth=9;for(const r of[12,31,50]){g.beginPath();g.arc(50,98,r,0,7);g.stroke()}}
 if(pt===6)g.fillRect(0,78,100,24);
 if(pt===7){g.fillRect(0,40,23,60);g.fillRect(77,40,23,60)}
 g.restore();
 if(p.ghost){g.strokeStyle=ink;g.lineWidth=2.5;g.setLineDash([7,5]);g.stroke(shirt);g.setLineDash([]);return}
 g.strokeStyle=p.shirtOnly||'rgba(20,32,92,.28)';g.lineWidth=p.shirtOnly?3:1.6;g.stroke(shirt);
 if(p.shirtOnly)return;
 // head
 if(!back){g.beginPath();g.moveTo(40,46);g.quadraticCurveTo(50,60,60,46);o(s)}
 if(cut===4){g.beginPath();g.roundRect(30,8,40,46,14);o(h)}
 g.beginPath();g.ellipse(33,24,3.6,5,0,0,7);g.ellipse(67,24,3.6,5,0,0,7);o(s);
 g.beginPath();g.ellipse(50,22,17,20.5,0,0,7);o(s);
 if(back&&cut!==5){g.beginPath();g.ellipse(50,19,18,19.5,0,0,7);o(h)}
 else if(cut===0){g.beginPath();g.moveTo(32,20);g.quadraticCurveTo(32,0,50,0);g.quadraticCurveTo(68,0,68,20);g.quadraticCurveTo(58,9,32,20);o(h)}
 else if(cut===1){g.beginPath();g.ellipse(50,17,18.5,18.5,0,Math.PI,0);g.lineTo(68,16);g.lineTo(32,16);o(h)}
 else if(cut===2){for(const[u,v]of[[36,9],[43,3],[52,1],[60,4],[66,11],[34,16]]){g.beginPath();g.arc(u,v+2,7,0,7);o(h)}}
 else if(cut===3){g.beginPath();g.ellipse(50,15,18,15,0,Math.PI,0);g.lineTo(68,13);g.lineTo(32,13);o(h);g.beginPath();g.moveTo(33,27);g.quadraticCurveTo(34,44,50,44);g.quadraticCurveTo(66,44,67,27);g.quadraticCurveTo(60,35,50,34);g.quadraticCurveTo(40,35,33,27);o(h)}
 else if(cut===4){g.beginPath();g.ellipse(50,14,19,14,0,Math.PI,0);g.quadraticCurveTo(60,12,50,8);g.quadraticCurveTo(38,16,31,14);o(h)}
 if(back){const t=String(p.no),z=t.length>2?33:t.length>1?46:56;g.font=`900 ${z}px Anybody`;g.fontStretch='expanded';g.textAlign='center';g.textBaseline='middle';
  g.lineJoin='round';g.lineWidth=9;g.strokeStyle=a==='#FFFFFF'?'#FFFFFF':ink;g.strokeText(t,50,101,66);g.fillStyle=a==='#FFFFFF'?ink:'#FFFFFF';g.fillText(t,50,101,66)}
}

// Shirt only, 100 wide and 100 high, for small icons
export function shirt(cv,address,size=34,line='rgba(20,32,92,.45)'){const d=Math.min(devicePixelRatio||1,2);cv.width=cv.height=size*d;cv.style.width=cv.style.height=size+'px';const g=cv.getContext('2d');g.save();g.scale(size*d/106,size*d/106);g.translate(3,-43);g.beginPath();g.rect(-3,43,106,106);g.clip();const p={no:0,l:look(address)};p.shirtOnly=line;player(g,p,false);g.restore()}
