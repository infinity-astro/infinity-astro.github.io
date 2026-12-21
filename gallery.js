const $=id=>document.getElementById(id),sky=$('sky'),ctx=sky.getContext('2d'),photo=new Image(),colors=['#ffd16a','#fff','#baf696','#86d8ff','#d7b5ff'];
document.querySelectorAll('.legend i').forEach((el,i)=>el.style.setProperty('--c',colors[i]));
let W,H,z=1,cx=5526,cy=3168,scale,boxes=[],selected,pts=new Map(),tap;
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
function draw(){
if(!W||!photo.naturalWidth)return;
scale=Math.min(W/11052,H/6336)*z;
let xlim=Math.min(W/(2*scale),5526),ylim=Math.min(H/(2*scale),3168);
cx=clamp(cx,xlim,11052-xlim);cy=clamp(cy,ylim,6336-ylim);
let X=W/2-cx*scale,Y=H/2-cy*scale;
ctx.clearRect(0,0,W,H);ctx.drawImage(photo,X,Y,11052*scale,6336*scale);boxes=[];
if($('toggle').ariaPressed==='false')return;
ctx.font='bold 14px Arial';ctx.textAlign='center';ctx.textBaseline='middle';
let max=Math.max(8,Math.floor(W*H/(z<2?19500:11000)));
for(let s of selected?[selected,...stars]:stars){
let x=X+s[0]*scale,y=Y+s[1]*scale;
if(x<6||x>W-6||y<6||y>H-6)continue;
let u=x>W-76?-1:1,v=y<39?1:-1,a=x+u*45,b=y+v*20;
if(boxes.some(o=>Math.abs(o.x-x)<105&&Math.abs(o.y-y)<60||Math.abs(o.a-a)<56&&Math.abs(o.b-b)<28))continue;
let color=colors[Math.min(4,Math.floor(s[2]/500))];
ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=1.3;ctx.arc(x,y,5,0,Math.PI*2);ctx.moveTo(x+u*4,y+v*4);ctx.lineTo(a-u*25,b);ctx.stroke();ctx.fillStyle='#080c15d9';ctx.fillRect(a-25,b-12,50,24);ctx.fillStyle=color;ctx.fillText(s[2],a,b+1);boxes.push({x,y,a,b,s});if(boxes.length>=max)break;
}}
function resize(){let r=sky.getBoundingClientRect(),d=Math.min(2,devicePixelRatio);W=r.width;H=r.height;sky.width=W*d;sky.height=H*d;ctx.setTransform(d,0,0,d,0,0);draw()}
function zoom(r,x=W/2,y=H/2){if(!scale)return;let next=clamp(z*r,1,64);cx+=(x-W/2)*(1-z/next)/scale;cy+=(y-H/2)*(1-z/next)/scale;z=next;draw()}
photo.onload=resize;photo.src='blue.jpg';new ResizeObserver(resize).observe(sky);
$('plus').onclick=()=>zoom(1.6);$('minus').onclick=()=>zoom(1/1.6);
$('reset').onclick=()=>{selected=null;z=1;cx=5526;cy=3168;draw()};
$('toggle').onclick=function(){let on=this.getAttribute('aria-pressed')!=='true';this.setAttribute('aria-pressed',on);this.textContent=on?'거리 숨기기':'거리 표시';draw()};
$('wide').onclick=()=>{let on=$('panel').classList.toggle('large');document.body.style.overflow=on?'hidden':'';$('wide').textContent=on?'닫기':'크게 보기';resize()};
onkeydown=e=>{if(e.key==='Escape'&&$('panel').classList.contains('large'))$('wide').click()};
sky.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.002),e.offsetX,e.offsetY)};
function dist(){let [a,b]=pts.values();return Math.hypot(a.x-b.x,a.y-b.y)||1}
sky.onpointerdown=e=>{sky.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.offsetX,y:e.offsetY});tap=pts.size===1?{x:e.offsetX,y:e.offsetY}:null};
sky.onpointermove=e=>{let p=pts.get(e.pointerId);if(!p||!scale)return;let prev=pts.size===2?dist():0,x=e.offsetX,y=e.offsetY;if(tap&&Math.hypot(tap.x-x,tap.y-y)>5)tap=null;pts.set(e.pointerId,{x,y});if(prev){let [a,b]=pts.values();zoom(dist()/prev,(a.x+b.x)/2,(a.y+b.y)/2)}else{cx-=(x-p.x)/scale;cy-=(y-p.y)/scale;draw()}};
sky.onpointerup=e=>{pts.delete(e.pointerId);if(tap){let o=boxes.find(q=>Math.abs(q.a-tap.x)<28&&Math.abs(q.b-tap.y)<16);if(o){selected=o.s;cx=o.s[0];cy=o.s[1];z=Math.max(4,z);draw()}}tap=null};
sky.onpointercancel=e=>{pts.delete(e.pointerId);tap=null};
document.querySelectorAll('[data-film]').forEach(el=>el.onclick=()=>{let f=el.dataset.film,m=$('movie');m.pause();m.poster=f==='blue'?'cover.jpg':f+'.jpg';m.src=f+'.mp4';$('download').href=m.src;$('track').textContent={blue:'Deck the Halls',green:'Silent Night',cockpit:'Jingle Bells'}[f];document.querySelectorAll('[data-film]').forEach(b=>b.setAttribute('aria-pressed',b===el));m.load()})
