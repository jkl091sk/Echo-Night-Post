
const T=40,W=24*T,H=13*T,LOOP=15*60,PW=24,PH=34;
const COL=['#7ee8fa','#c9a5ff','#9dffb0'];
const $=id=>document.getElementById(id);
let wipe=0,springT=0,got=false,stars=[],coyote=0,squash=0,walk=0,li=0,L,ghosts=[],p,rec,f=0,state='menu',open=[],anim=[0,0],parts=[],tick=0,flash=0,sound=false,ac;
const keys={l:false,r:false,j:false};let jumpQ=0;
try{li=Math.min(79,+localStorage.getItem('echo-level')||0)}catch(e){}

try{stars=JSON.parse(localStorage.getItem('echo-stars2'))||[];
 if(0){if(stars[5]){stars[19]=stars[5];stars[5]=0}localStorage.setItem('echo-stars2',JSON.stringify(stars));localStorage.setItem('echo-v20','1')}}catch(e){}
function beep(freq,d=.1,type='sine'){if(!sound)return;try{ac=ac||new AudioContext();const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(.08,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d)}catch(e){}}
function load(i){wipe=1;li=i;L=LV[i];ghosts=[];restart();$('hint').textContent=L.hint;try{localStorage.setItem('echo-level',i)}catch(e){}
 [...$('levels').children].forEach((b,n)=>b.setAttribute('aria-current',n===i));paintNav();showPage(Math.floor(i/10));buildTape()}
function showPage(n){[...$('levels').children].forEach((b,i)=>b.hidden=Math.floor(i/10)!==n);[...$('pages').children].forEach((b,i)=>b.setAttribute('aria-current',i===n))}
function paintNav(){[...$('levels').children].forEach((b,n)=>b.lastChild.textContent='★'.repeat(stars[n]||0)+'·'.repeat(3-(stars[n]||0)))}
const beamX=c=>c*T+20;
function beamEnd(c){const bx=beamX(c);let end=11*T;for(const g of ghosts){const o=ghostAt(g,f);if(o!==undefined&&o.x<bx&&o.x+PW>bx)end=Math.min(end,o.y)}return end}
function restart(){p={x:L.start[0]*T+8,y:(L.start[1]+1)*T-PH,vx:0,vy:0,ground:true,face:1};rec=[];f=0;open=L.doors.map(()=>false);anim=L.doors.map(()=>0);jumpQ=0;got=false;coyote=0;squash=0}
const hit=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const px=r=>({x:r[0]*T,y:r[1]*T,w:r[2]*T,h:r[3]*T});
function solids(){return [...L.walls.map(px),...L.doors.filter((d,i)=>!open[i]).map(d=>px(d.r))]}
function ghostAt(g,n){return g[Math.min(n,g.length-1)]}
function bodies(){return [{x:p.x,y:p.y},...ghosts.map(g=>ghostAt(g,f))]}
function doors(){const b=bodies();L.doors.forEach((d,i)=>{
 let on=L.plates.some(q=>q.id===d.id&&b.some(o=>o.x+PW>q.x*T+6&&o.x<q.x*T+34&&Math.abs(o.y+PH-11*T)<3));
 if(!on&&open[i]&&b.some(o=>hit({x:o.x,y:o.y,w:PW,h:PH},px(d.r))))on=true;
 if(on!==open[i]){open[i]=on;beep(on?520:240,.15,'triangle')}})}
function step(){
 if(springT>-30)springT--;
 if(state==='replay'){f++;doors();if(f>Math.max(...ghosts.map(g=>g.length))+60){f=0;open=open.map(()=>false)}return}
 if(state!=='play')return;
 doors();
 const s=solids();
 p.vx=(keys.r-keys.l)*3.6;if(p.vx)p.face=Math.sign(p.vx);
 coyote=p.ground?6:coyote-1;
 if(jumpQ>0){jumpQ--;if(coyote>0){p.vy=-10.5;p.ground=false;coyote=0;jumpQ=0;squash=-.22;dust(p.x+12,p.y+PH,6);beep(330,.08)}}
 const wasAir=!p.ground,fall=p.vy;
 p.vy=Math.min(p.vy+.55,11);
 for(const[a,w,d]of L.belts||[])if(p.ground&&p.y+PH>=11*T-1&&p.x+12>a*T&&p.x+12<(a+w)*T)p.vx+=d*1.5;
 p.x+=p.vx;for(const r of s)if(hit({x:p.x,y:p.y,w:PW,h:PH},r))p.x=p.vx>0?r.x-PW:r.x+r.w;
 const foot=p.y+PH;p.y+=p.vy;p.ground=false;
 for(const r of s)if(hit({x:p.x,y:p.y,w:PW,h:PH},r)){if(p.vy>0){p.y=r.y-PH;p.ground=true}else p.y=r.y+r.h;p.vy=0}
 if(p.vy>0)for(const g of ghosts){const o=ghostAt(g,f);if(p.x+PW>o.x&&p.x<o.x+PW&&foot<=o.y+6&&p.y+PH>=o.y){p.y=o.y-PH;p.vy=0;p.ground=true}}
 if(p.ground&&wasAir&&fall>3){squash=.25;dust(p.x+12,p.y+PH,10)}
 if(p.ground&&p.vx&&f%9===0)dust(p.x+12-p.face*8,p.y+PH,2);
 if(p.ground&&L.spring!==undefined&&p.y+PH>=11*T-1&&Math.abs(p.x+12-(L.spring*T+20))<20){p.vy=-14.5;p.ground=false;squash=-.35;springT=14;burst(L.spring*T+20,436,'#9dffb0');beep(440,.2,'triangle')}
 if(p.y+PH>11*T-8&&(L.spikes||[]).some(([a,w])=>p.x+PW>a*T+5&&p.x<(a+w)*T-5)){burst(p.x+12,p.y+20,'#dfe7ff');beep(140,.25,'square');flash=.7;return restart()}
 rec.push({x:p.x,y:p.y,face:p.face});f++;
 if(!got&&Math.abs(p.x+12-(L.letter[0]*T+20))<24&&Math.abs(p.y+17-(L.letter[1]*T+20))<28){got=true;burst(p.x+12,p.y+10,'#ffe08a');beep(880,.2)}
 for(const c of L.lasers)if(p.x<beamX(c)-2&&p.x+PW>beamX(c)+2&&p.y<beamEnd(c)-2){burst(p.x+12,p.y+17,'#ff5d73');beep(120,.35,'sawtooth');return echo(true)}
 if(hit({x:p.x,y:p.y,w:PW,h:PH},{x:L.exit[0]*T+10,y:L.exit[1]*T+6,w:20,h:34}))return win();
 if(f>=LOOP)echo();
}
function echo(frozen){if(state!=='play'||(!frozen&&rec.length<10))return;
 if(ghosts.length<L.max){ghosts.push(rec);burst(p.x+12,p.y+17,COL[ghosts.length-1]);beep(660,.3)}
 else{$('hint').textContent=tr('Все эхо записаны: Z или X.','Усі луни записані: Z або X.','All echoes used: press Z or X.');beep(160,.3,'square')}
 flash=1;restart()}
function win(){const n=1+(got?1:0)+(LOOP-f>=300?1:0);stars[li]=Math.max(stars[li]||0,n);try{localStorage.setItem('echo-stars2',JSON.stringify(stars))}catch(e){}paintNav();ghosts.push(rec);state='replay';f=0;open=open.map(()=>false);burst(L.exit[0]*T+20,L.exit[1]*T+20,'#ffc46b');[523,659,784].forEach((n,i)=>setTimeout(()=>beep(n,.25),i*120));
 const last=li===LV.length-1;
 show(last?tr('Смена окончена','Зміну завершено','Shift complete'):tr('Доставлено','Доставлено','Delivered'),'★'.repeat(n)+'☆'.repeat(3-n),last?tr('Сначала (E)','Спочатку (E)','Play again (E)'):tr('Дальше (E)','Далі (E)','Next (E)'),()=>{load(last?0:li+1);play()},true)}
let ovAction;
function show(t,d,b,fn,low){$('ovT').textContent=t;$('ovP').textContent=d;$('ovB').textContent=b;ovAction=fn;$('ov').className='overlay'+(low?' low':'');$('ov').hidden=false}
function play(){state='play';$('ov').hidden=true;document.activeElement.blur()}
$('ovB').onclick=()=>ovAction();

function buildTape(){$('tape').innerHTML=Array.from({length:L.max},(_,i)=>`<div class="row"><span>${tr('Эхо','Луна','Echo')} ${i+1}</span><div class="track"><i style="background:${COL[i]}"></i></div><span></span></div>`).join('')+'<div class="row"><span style="color:#eef3ff">'+tr('Вы','Ви','You')+'</span><div class="track"><i style="background:#ffc46b"></i></div><span></span></div>'}
function tape(){[...$('tape').children].forEach((row,i)=>{const me=i===L.max,g=ghosts[i];
 const n=me?(state==='replay'?0:f):g?Math.min(f,g.length):0;
 const bar=row.querySelector('i'),wd=Math.round(n/LOOP*200)/2+'%';if(bar.style.width!==wd)bar.style.width=wd;
 row.lastElementChild.textContent=me?((LOOP-f)/60).toFixed(1):g?'✓':'—'})}

function burst(x,y,c){const count=/Android|iPhone|iPad/i.test(navigator.userAgent)?14:26;for(let i=0;i<count;i++)parts.push({x,y,vx:(Math.random()-.5)*7,vy:(Math.random()-.7)*7,a:1,c})}
const cv=$('c');let x=cv.getContext('2d');
const snow=Array.from({length:110},(_,i)=>({x:(i*97.3)%W,y:(i*53.9)%H,r:1+i%3*.7}));
function rr(a,b,c,d,r,fill){x.fillStyle=fill;x.beginPath();x.roundRect(a,b,c,d,r);x.fill()}
const sprites=new Map();
function sprite(c){let s=sprites.get(c);if(s)return s;if(sprites.size>160)sprites.clear();s=document.createElement('canvas');s.width=s.height=64;const g=s.getContext('2d'),q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,c);q.addColorStop(1,'transparent');g.fillStyle=q;g.fillRect(0,0,64,64);sprites.set(c,s);return s}
function glow(cx,cy,r,c){if(r>0)x.drawImage(sprite(c),cx-r,cy-r,r*2,r*2)}
function dust(a,b,n){const count=/Android|iPhone|iPad/i.test(navigator.userAgent)?Math.ceil(n*.65):n;for(let i=0;i<count;i++)parts.push({x:a,y:b-3,vx:(Math.random()-.5)*2.4,vy:-Math.random()*1.4,a:.7,c:'#dfe7ff'})}
let bg;
const theme=()=>li===19||li===39?0:Math.floor(li/5)%4;
const place=()=>[tr('Сортировочная','Сортувальна','Sorting room'),tr('Крыши','Дахи','Rooftops'),tr('Зимний лес','Зимовий ліс','Winter forest'),tr('Северный край','Північний край','Far north')][theme()];
let bgFor=-1;
function paintSky(b,t){
 const rnd=n=>{const v=Math.sin(n*127.1)*43758.5;return v-Math.floor(v)};
 const g=b.createLinearGradient(0,0,0,440),c=[['#0b1130','#3b2d6b','#b9628a'],['#06182b','#14495a','#5d8f94'],['#05081f','#14245c','#2f5f86']][t-1];
 g.addColorStop(0,c[0]);g.addColorStop(.65,c[1]);g.addColorStop(1,c[2]);b.fillStyle=g;b.fillRect(0,0,W,H);
 for(let i=0;i<170;i++){b.fillStyle=`rgba(255,255,255,${.2+rnd(i)*.7})`;const r=rnd(i+9)>.93?2:1;b.fillRect(rnd(i+1)*W,rnd(i+2)*300,r,r)}
 const mx=[760,200,480][t-1],my=110,m=b.createRadialGradient(mx,my,0,mx,my,130);m.addColorStop(0,'rgba(255,240,205,.45)');m.addColorStop(1,'transparent');b.fillStyle=m;b.fillRect(mx-130,0,260,260);
 b.fillStyle='#fff3d1';b.beginPath();b.arc(mx,my,34,0,7);b.fill();b.fillStyle='rgba(200,180,140,.35)';for(const[a,d,r]of[[-12,-8,8],[10,12,6],[14,-14,4]]){b.beginPath();b.arc(mx+a,my+d,r,0,7);b.fill()}
 const hill=(y,amp,col,seed)=>{b.fillStyle=col;b.beginPath();b.moveTo(0,440);for(let i=0;i<=12;i++)b.lineTo(i*80,y-rnd(seed+i)*amp);b.lineTo(W,440);b.fill()};
 const pine=(a,y,h,col)=>{b.fillStyle=col;for(let k=0;k<3;k++){const w=h*(.36-k*.07),yy=y-k*h*.24;b.beginPath();b.moveTo(a-w,yy);b.lineTo(a,yy-h*.5);b.lineTo(a+w,yy);b.fill();b.strokeStyle='rgba(225,240,255,.45)';b.lineWidth=2;b.beginPath();b.moveTo(a-w*.6,yy-h*.18);b.lineTo(a,yy-h*.5);b.lineTo(a+w*.6,yy-h*.18);b.stroke()}};
 if(t===1){for(const[base,col,lit,seed]of[[260,'#2a2458',.25,3],[320,'#181640',.6,50]]){for(let a=-20,i=0;a<W;i++){const w=50+rnd(seed+i)*60,y=base+rnd(seed+i+20)*70;b.fillStyle=col;b.fillRect(a,y,w,440-y);b.beginPath();b.moveTo(a-3,y);b.lineTo(a+w/2,y-24);b.lineTo(a+w+3,y);b.fill();b.strokeStyle='#cbd6ff';b.lineWidth=3;b.stroke();b.fillRect(a+w*.7,y-30,9,20);b.fillStyle='#e8eeff';b.fillRect(a+w*.7-2,y-33,13,4);for(let q=y+14;q<430;q+=22)for(let r=a+8;r<a+w-12;r+=18)if(rnd(r+q)<lit*.6){b.fillStyle='#ffc46b';b.fillRect(r,q,7,10)}a+=w+4}}}
 if(t===2){hill(300,70,'#1d5063',7);for(let i=0;i<26;i++)pine(i*40+rnd(i)*20,370,60+rnd(i+4)*50,'#164250');hill(390,30,'#8fb6c9',31);for(let i=0;i<13;i++)pine(i*84+rnd(i+70)*30,430,90+rnd(i+8)*80,'#0d2b35')}
 if(t===3){const mount=(base,col,seed)=>{for(let i=0;i<6;i++){const a=i*190-60+rnd(seed+i)*70,h=110+rnd(seed+i+7)*110;b.fillStyle=col;b.beginPath();b.moveTo(a-150,base);b.lineTo(a,base-h);b.lineTo(a+150,base);b.fill();b.fillStyle='#dceaff';b.beginPath();b.moveTo(a-48,base-h*.68);b.lineTo(a,base-h);b.lineTo(a+48,base-h*.68);b.lineTo(a+20,base-h*.74);b.lineTo(a,base-h*.64);b.lineTo(a-20,base-h*.75);b.fill()}};mount(380,'#27427a',2);mount(430,'#172c58',40);hill(420,25,'#7d9fd0',11)}
 b.fillStyle='#10193a';b.fillRect(0,412,W,28)}
function paintBg(){bgFor=theme();bg=document.createElement('canvas');bg.width=W*2;bg.height=H*2;const b=bg.getContext('2d');b.scale(2,2);
 if(bgFor)return paintSky(b,bgFor);
 const g=b.createLinearGradient(0,0,0,H);g.addColorStop(0,'#141b44');g.addColorStop(.7,'#35346c');g.addColorStop(1,'#5a406c');b.fillStyle=g;b.fillRect(0,0,W,H);
 for(let r=0;r<22;r++)for(let c=-1;c<22;c++){b.fillStyle=`rgba(255,255,255,${.012+((r*7+c*13)%5)*.006})`;b.fillRect(c*48+(r%2)*24,r*22,46,20)}
 for(let i=0;i<5;i++){const sx=35+i*200;b.fillStyle='#211d46';b.fillRect(sx,375,110,7);b.fillRect(sx+8,382,5,18);b.fillRect(sx+97,382,5,18);
  for(let k=0;k<3;k++){const h=20+(i*7+k*11)%22;b.fillStyle=['#76546a','#5f5c8c','#8a6463'][(i+k)%3];b.beginPath();b.roundRect(sx+6+k*34,375-h,29,h,3);b.fill();b.fillStyle='rgba(255,225,180,.4)';b.fillRect(sx+18+k*34,375-h,4,h);b.fillRect(sx+6+k*34,375-h*.55,29,3)}}
 for(const tx of[185,585,890]){b.fillStyle='#4a2f35';b.fillRect(tx-4,398,8,16);for(let k=0;k<3;k++){const w=30-k*6,y=402-k*22;const tg=b.createLinearGradient(tx-w,0,tx+w,0);tg.addColorStop(0,'#1f5a55');tg.addColorStop(1,'#14303f');b.fillStyle=tg;b.beginPath();b.moveTo(tx-w,y);b.lineTo(tx,y-34);b.lineTo(tx+w,y);b.fill();b.fillStyle='rgba(240,246,255,.75)';b.beginPath();b.moveTo(tx-w,y);b.lineTo(tx-w+9,y-6);b.lineTo(tx-w+12,y-1);b.fill();for(let j=0;j<3;j++){b.fillStyle=['#ff6b6b','#ffd166','#7ee8fa'][(j+k)%3];b.beginPath();b.arc(tx-w*.5+j*w*.5,y-6-(j%2)*6,2.6,0,7);b.fill()}}b.fillStyle='#ffd166';b.beginPath();for(let k=0;k<10;k++){const a=k*Math.PI/5-Math.PI/2,r=k%2?3.5:8;b.lineTo(tx+Math.cos(a)*r,322+Math.sin(a)*r)}b.fill()}
 b.fillStyle='#1d1b42';b.fillRect(0,412,W,28);b.fillStyle='#4b477c';b.fillRect(0,412,W,4)}
function back(){
 if(bgFor!==theme())paintBg();x.drawImage(bg,0,0,W,H);
 const th=theme();if(th){
  if(th>1)for(let a=0;a<4;a++){x.strokeStyle=`rgba(${['90,255,190','90,210,255','170,120,255','90,255,220'][a]},${th===3?.16:.07})`;x.lineWidth=34-a*6;x.beginPath();for(let q=0;q<=W;q+=30){const y=70+a*32+Math.sin(q*.008+tick*.008+a)*30+Math.sin(q*.023-tick*.011)*10;q?x.lineTo(q,y):x.moveTo(q,y)}x.stroke()}
  const sh=(tick%420)/40;if(sh<1){x.strokeStyle=`rgba(255,255,255,${1-sh})`;x.lineWidth=2;x.beginPath();x.moveTo(150+sh*300,50+sh*90);x.lineTo(110+sh*300,38+sh*90);x.stroke()}
  if(th===2)for(let i=0;i<14;i++){const a=(i*137+Math.sin(tick*.01+i)*40)%W,b=250+(i*53)%150+Math.cos(tick*.02+i*2)*14;glow(a,b,9,`rgba(255,230,140,${.5+Math.sin(tick*.07+i)*.4})`)}
  return}
 for(let i=0;i<W;i+=44){const bx=(i+tick*.5)%(W+20)-10;x.fillStyle='#3a366a';x.beginPath();x.arc(bx,428,8,0,7);x.fill();x.fillStyle='#1d1b42';x.fillRect(bx-1+Math.cos(tick*.06)*4,427+Math.sin(tick*.06)*4,3,3)}
 for(let i=0;i<4;i++){const wx=90+i*225;x.save();x.beginPath();x.roundRect(wx,80,110,210,[55,55,6,6]);x.clip();
  const s=x.createLinearGradient(0,80,0,290);s.addColorStop(0,'#060a22');s.addColorStop(1,'#2b4a8c');x.fillStyle=s;x.fillRect(wx,80,110,210);
  for(let a=0;a<3;a++){x.strokeStyle=`rgba(${a===1?'160,130,255':'90,240,200'},${.14-a*.02})`;x.lineWidth=16-a*3;x.beginPath();for(let q=-10;q<=120;q+=10){const y=125+a*20+Math.sin((q+i*225)*.025+tick*.012+a*2)*16;q<0?x.moveTo(wx+q,y):x.lineTo(wx+q,y)}x.stroke()}
  if(i===1){glow(wx+75,125,55,'rgba(255,240,200,.4)');x.fillStyle='#fff3d1';x.beginPath();x.arc(wx+75,125,18,0,7);x.fill();x.fillStyle='#e8d8b0';x.beginPath();x.arc(wx+69,120,4,0,7);x.arc(wx+80,132,3,0,7);x.fill()}
  x.fillStyle='#111a42';for(let h=0;h<4;h++){const hx=wx+h*28,hy=232+(h*37+i*23)%32;x.fillStyle='#111a42';x.fillRect(hx,hy,29,80);x.beginPath();x.moveTo(hx,hy);x.lineTo(hx+14,hy-13);x.lineTo(hx+29,hy);x.fill();x.fillStyle='#cfdcff';x.fillRect(hx+2,hy-1,25,2);x.fillStyle='#ffc46b';x.fillRect(hx+7,hy+9,5,7);x.fillRect(hx+17,hy+9,5,7)}
  x.fillStyle='rgba(238,243,255,.8)';for(const q of snow.slice(0,40))x.fillRect(wx+(q.x+Math.sin(tick*.02+q.y)*6)%110,80+(q.y+tick*.35*q.r)%210,q.r,q.r);
  x.restore();x.strokeStyle='#6a67ad';x.lineWidth=7;x.beginPath();x.roundRect(wx,80,110,210,[55,55,6,6]);x.stroke();x.lineWidth=3;x.beginPath();x.moveTo(wx+55,80);x.lineTo(wx+55,290);x.moveTo(wx,180);x.lineTo(wx+110,180);x.stroke();x.fillStyle='#e8eeff';x.beginPath();x.roundRect(wx-8,289,126,9,5);x.fill()}
 for(const lx of [200,480,760]){x.strokeStyle='#0d1030';x.lineWidth=2;x.beginPath();x.moveTo(lx,40);x.lineTo(lx,70);x.stroke();
  const c=x.createLinearGradient(0,70,0,440);c.addColorStop(0,'rgba(255,196,107,.24)');c.addColorStop(1,'rgba(255,196,107,0)');x.fillStyle=c;x.beginPath();x.moveTo(lx-12,78);x.lineTo(lx+12,78);x.lineTo(lx+100,440);x.lineTo(lx-100,440);x.fill();
  rr(lx-16,66,32,14,[14,14,2,2],'#c9874a');glow(lx,82,28,'rgba(255,220,150,.9)')}
}
function garland(){const cols=['#ff6b6b','#ffd166','#7ee8fa','#9dffb0','#c9a5ff'];
 x.strokeStyle='#1c4a45';x.lineWidth=3;x.beginPath();for(let i=0;i<6;i++){x.moveTo(40+i*146.7,40);x.quadraticCurveTo(113+i*146.7,76,186.7+i*146.7,40)}x.stroke();
 for(let i=0;i<36;i++){const u=(i%6+.5)/6,a=40+Math.floor(i/6)*146.7+u*146.7,b=40+2*u*(1-u)*36+4,c=cols[i%5],on=Math.sin(tick*.05+i*1.7)>-.3;if(on)glow(a,b,13,c+'88');rr(a-3,b-3,6,8,3,on?c:'#4a4d7a')}}
let wl,wlFor=-1;
function paintWalls(){wlFor=li;wl=document.createElement('canvas');wl.width=W*2;wl.height=H*2;const c=wl.getContext('2d');c.scale(2,2);
 const th=theme(),rnd=(a,b)=>{const v=Math.sin(a*91.7+b*47.3)*4375.85;return v-Math.floor(v)};
 const is=(a,b)=>L.walls.some(w=>a>=w[0]&&a<w[0]+w[2]&&b>=w[1]&&b<w[1]+w[3]);
 const box=(a,b,w,h,r,f)=>{c.fillStyle=f;c.beginPath();c.roundRect(a,b,w,h,r);c.fill()};
 const lg=(y0,y1,a,b)=>{const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,a);g.addColorStop(1,b);return g};
 const line=(col,w,pts)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();pts.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.stroke()};
 const dot=(a,b,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(a,b,r,0,7);c.fill()};
 c.shadowColor='rgba(3,4,18,.75)';c.shadowBlur=26;c.shadowOffsetY=8;c.fillStyle='#161538';c.beginPath();for(const w of L.walls)c.rect(w[0]*T,w[1]*T,w[2]*T,w[3]*T);c.fill();c.shadowColor='transparent';
 for(let a=0;a<24;a++)for(let b=0;b<13;b++){if(!is(a,b))continue;const X=a*T,Y=b*T,v=rnd(a,b);
  c.save();c.beginPath();c.rect(X,Y,T,T);c.clip();
  if(th===0){ // brick
   for(let row=0;row<2;row++)for(let k=-1;k<2;k++){const bx=X+k*40+(row?20:0),y=Y+row*20,q=rnd(bx,y);
    box(bx+1.5,y+1.5,37,17,4,lg(y,y+20,`hsl(${245+q*30},36%,${38+q*9}%)`,`hsl(${245+q*30},42%,${23+q*5}%)`));
    line('rgba(255,255,255,.18)',1.3,[[bx+5,y+3],[bx+34,y+3]]);dot(bx+8+q*22,y+8+q*6,1.3,'rgba(10,8,35,.35)')}}
  else if(th===1){ // roof slates
   box(X,Y,T,T,0,'#2a1c44');for(let row=3;row>=0;row--)for(let k=-1;k<3;k++){const bx=X+k*20+(row%2)*10,y=Y+row*10-4,q=rnd(bx,y);
    box(bx+.8,y,18.4,14,[2,2,9,9],lg(y,y+14,`hsl(${328+q*30},34%,${42+q*9}%)`,`hsl(${300+q*30},36%,${22+q*5}%)`));line('rgba(255,220,240,.22)',1,[[bx+4,y+11],[bx+14,y+11]])}}
  else if(th===2){ // log cabin
   for(let row=0;row<2;row++){const y=Y+row*20;box(X-4,y+1,T+8,18,9,lg(y,y+19,'#a8714c','#4a2b28'));
    for(let k=0;k<3;k++){const q=rnd(a*3+k,b*2+row);line('rgba(50,24,20,.45)',1,[[X+q*30,y+5+k*4],[X+q*30+8+q*10,y+5+k*4]])}
    line('rgba(255,225,190,.28)',1.4,[[X,y+3.5],[X+T,y+3.5]]);if(rnd(a,b+row*7)>.78){dot(X+20,y+10,4,'#5a352c');dot(X+20,y+10,1.8,'#35201c')}}}
  else{ // ice
   box(X+.8,Y+.8,T-1.6,T-1.6,6,lg(Y,Y+T,`hsl(${198+v*20},68%,${56+v*10}%)`,`hsl(${222+v*14},55%,${25+v*7}%)`));
   box(X+4,Y+4,T-8,T-8,4,'rgba(220,245,255,.09)');
   line('rgba(255,255,255,.55)',2,[[X+6,Y+22],[X+6,Y+7],[X+22,Y+7]]);line('rgba(230,250,255,.28)',1,[[X+v*30+4,Y+40],[X+22,Y+22+v*8],[X+36,Y+14+v*10]]);dot(X+30,Y+9+v*14,1.2,'#fff')}
  c.restore();
  // lit edges facing open space
  if(!is(a-1,b)&&a>0)line('rgba(190,205,255,.35)',2,[[X+1,Y+2],[X+1,Y+38]]);
  if(!is(a+1,b)&&a<23)line('rgba(8,8,30,.55)',3,[[X+38.5,Y],[X+38.5,Y+40]]);
  if(!is(a,b+1)&&b<12){line('rgba(8,8,30,.55)',4,[[X,Y+38],[X+40,Y+38]]);
   for(let k=0;k<4;k++){const q=rnd(a*5+k,b);if(q<.45)continue;const ix=X+3+k*10,len=6+q*15;c.fillStyle=lg(Y+39,Y+39+len,'rgba(235,250,255,.95)','rgba(140,200,255,.15)');c.beginPath();c.moveTo(ix,Y+39);c.lineTo(ix+6,Y+39);c.lineTo(ix+3,Y+39+len);c.fill()}}}
 // snow caps
 for(let a=1;a<23;a++)for(let b=2;b<13;b++){if(!is(a,b)||is(a,b-1))continue;const X=a*T,Y=b*T,l=is(a-1,b),r=is(a+1,b);
  c.fillStyle=lg(Y-6,Y+14,'#ffffff','#a9bdf0');c.beginPath();c.moveTo(X-(l?0:3),Y+4);for(let k=0;k<4;k++)c.quadraticCurveTo(X+k*10+5,Y+8+rnd(a,k)*9,X+(k+1)*10,Y+4);
  c.lineTo(X+40+(r?0:3),Y-1);c.quadraticCurveTo(X+30,Y-7-rnd(a,2)*3,X+20,Y-4);c.quadraticCurveTo(X+10,Y-8-rnd(a,3)*3,X-(l?0:3),Y-1);c.fill();
  for(let k=0;k<4;k++)dot(X+4+rnd(a,k+5)*32,Y-1+rnd(k,a)*4,.8,'#ffffff')}
}
function extras(){const th=theme();
 if(th===0){ // wall clock showing the loop
  x.fillStyle='#e9ecff';x.beginPath();x.arc(482,160,24,0,7);x.fill();x.strokeStyle='#7a6fb8';x.lineWidth=5;x.stroke();x.strokeStyle='#2a2458';x.lineWidth=2.5;x.lineCap='round';
  for(const[len,a]of[[17,f/LOOP*Math.PI*2],[10,tick*.002]]){x.beginPath();x.moveTo(482,160);x.lineTo(482+Math.sin(a)*len,160-Math.cos(a)*len);x.stroke()}}
 if(th===1){ // sleigh crossing the sky, chimney smoke
  const sx=(tick*.9)%1500-200,sy=95+Math.sin(tick*.02)*16;x.fillStyle='#120d2c';x.strokeStyle='#120d2c';x.lineWidth=1.5;
  for(let k=0;k<3;k++){const a=sx+52+k*26,b=sy+Math.sin(tick*.14+k*2)*3;x.beginPath();x.ellipse(a,b,9,4.5,0,0,7);x.arc(a+10,b-6,3.5,0,7);x.fill();x.beginPath();x.moveTo(a+10,b-9);x.lineTo(a+7,b-15);x.moveTo(a+11,b-9);x.lineTo(a+15,b-14);for(const l of[-5,5]){x.moveTo(a+l,b+2);x.lineTo(a+l+Math.sin(tick*.2+k+l)*5,b+11)}x.stroke()}
  x.beginPath();x.moveTo(sx,sy-8);x.quadraticCurveTo(sx+2,sy+9,sx+30,sy+5);x.lineTo(sx+34,sy-4);x.lineTo(sx+18,sy-3);x.arc(sx+20,sy-13,6,0,7);x.fill();x.beginPath();x.moveTo(sx-4,sy+11);x.lineTo(sx+36,sy+11);x.moveTo(sx+30,sy);x.lineTo(sx+125,sy-2);x.stroke();
  for(let i=0;i<12;i++){x.fillStyle=`rgba(255,224,138,${.7-i*.055})`;x.fillRect(sx-8-i*11,sy+4+Math.sin(tick*.2+i)*5,3,3)}
  for(const cx of[130,430,690])for(let i=0;i<6;i++){const k=((tick*.008+i/6)%1);x.fillStyle=`rgba(210,215,250,${.2*(1-k)})`;x.beginPath();x.arc(cx+k*40+Math.sin(k*7)*7,300-k*120,5+k*14,0,7);x.fill()}}
 if(th===2){ // owl blinking, drifting mist
  x.fillStyle='#3a2b33';x.fillRect(596,236,70,6);x.fillStyle='#8d6f66';x.beginPath();x.ellipse(628,219,13,17,0,0,7);x.fill();x.beginPath();x.moveTo(616,208);x.lineTo(618,195);x.lineTo(625,204);x.moveTo(640,208);x.lineTo(638,195);x.lineTo(631,204);x.fill();
  for(const e of[622,634]){if(tick%230<9){x.fillStyle='#35201c';x.fillRect(e-4,213,8,2)}else{glow(e,214,11,'rgba(255,210,90,.55)');x.fillStyle='#ffd45e';x.beginPath();x.arc(e,214,4.5,0,7);x.fill();x.fillStyle='#1a1234';x.beginPath();x.arc(e,214,2,0,7);x.fill()}}
  for(let i=0;i<5;i++){const mx=(i*260+tick*(.25+i*.05))%1300-170,g=x.createRadialGradient(mx,390,0,mx,390,150);g.addColorStop(0,'rgba(200,235,240,.11)');g.addColorStop(1,'transparent');x.save();x.translate(0,390);x.scale(1,.35);x.translate(0,-390);x.fillStyle=g;x.fillRect(mx-150,240,300,300);x.restore()}}
 if(th===3){ // glowing crystals
  for(const[cx,h,i]of[[120,58,0],[345,40,1],[610,66,2],[840,46,3]]){glow(cx,405,60+Math.sin(tick*.04+i*2)*8,'rgba(110,220,255,.3)');
   for(const[dx,s]of[[-13,.6],[0,1],[13,.7]]){const g=x.createLinearGradient(cx+dx-8,0,cx+dx+8,0);g.addColorStop(0,'#d8fbff');g.addColorStop(1,'#4a7fd8');x.fillStyle=g;x.beginPath();x.moveTo(cx+dx-8,414);x.lineTo(cx+dx-6,414-h*s*.75);x.lineTo(cx+dx,414-h*s);x.lineTo(cx+dx+6,414-h*s*.75);x.lineTo(cx+dx+8,414);x.fill()}}}
}
const dim=document.createElement('canvas'),bloom=document.createElement('canvas');dim.width=480;dim.height=260;bloom.width=240;bloom.height=130;
const light=document.createElement('canvas');light.width=light.height=128;{const g=light.getContext('2d'),q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'#000');q.addColorStop(.45,'rgba(0,0,0,.75)');q.addColorStop(1,'transparent');g.fillStyle=q;g.fillRect(0,0,128,128)}
const shade=document.createElement('canvas');shade.width=480;shade.height=260;{const g=shade.getContext('2d'),q=g.createRadialGradient(240,130,117,240,130,298);q.addColorStop(0,'transparent');q.addColorStop(1,'rgba(6,8,26,.55)');g.fillStyle=q;g.fillRect(0,0,480,260)}
function lighting(){const d=dim.getContext('2d');d.globalCompositeOperation='source-over';d.clearRect(0,0,480,260);d.fillStyle=`rgba(7,8,32,${[.4,.3,.34,.3][theme()]})`;d.fillRect(0,0,480,260);d.globalCompositeOperation='destination-out';
 const hole=(a,b,r,k=1)=>{d.globalAlpha=k;d.drawImage(light,(a-r)/2,(b-r)/2,r,r)};
 for(const lx of[200,480,760]){hole(lx,100,170);hole(lx,300,190,.65);hole(lx,430,130,.7)}
 if(state!=='replay')hole(p.x+12,p.y+10,150);for(const g of ghosts){const o=ghostAt(g,f);hole(o.x+12,o.y+12,90,.85)}
 hole(L.exit[0]*T+20,L.exit[1]*T+10,140);if(!got)hole(L.letter[0]*T+20,L.letter[1]*T+20,80);for(const c of L.lasers)for(let y=60;y<440;y+=70)hole(beamX(c),y,70,.8);
 d.globalAlpha=1;x.drawImage(dim,0,0,W,H)}
function post(){
 // foreground: soft drifts and large near snowflakes
 for(let i=0;i<16;i++){const r=3+i%3*1.6,a=(i*211+tick*(.5+i%4*.18)+Math.sin(tick*.015+i)*30)%(W+40)-20,b=(i*137+tick*(.9+i%3*.3))%(H+40)-20;glow(a,b,r*1.8,'rgba(255,255,255,.55)')}
 if(!fancy)return;const bx=bloom.getContext('2d');if(!('filter'in bx))return;
 bx.filter='brightness(.75) contrast(2.3) blur(3px)';bx.drawImage(cv,0,0,240,130);
 x.save();x.globalCompositeOperation='screen';x.globalAlpha=.42;x.drawImage(bloom,0,0,W,H);x.restore()}
function world(){
 if(wlFor!==li)paintWalls();
 x.drawImage(wl,0,0,W,H);
 const vg=(y0,y1,a,b)=>{const g=x.createLinearGradient(0,y0,0,y1);g.addColorStop(0,a);g.addColorStop(1,b);return g};
 const hg=(x0,x1,a,b,c)=>{const g=x.createLinearGradient(x0,0,x1,0);g.addColorStop(0,a);g.addColorStop(.45,b);g.addColorStop(1,c);return g};
 const ink=(w=1.6,c='#1a1234')=>{x.lineWidth=w;x.strokeStyle=c;x.stroke()};
 const box=(a,b,w,h,r,fill,line=true)=>{rr(a,b,w,h,r,fill);if(line)ink()};
 const dot=(a,b,r,c)=>{x.fillStyle=c;x.beginPath();x.arc(a,b,r,0,7);x.fill()};
 const text=(t,a,b,c,s)=>{x.fillStyle=c;x.font=`800 ${s}px Unbounded,sans-serif`;x.textAlign='center';x.fillText(t,a,b)};
 // shutters: brass slats in a steel frame with a signal lamp
 L.doors.forEach((d,i)=>{anim[i]+=((open[i]?1:0)-anim[i])*.2;const r=px(d.r),h=r.h*(1-anim[i]*.93),c=COL[i],m=r.x+20;
  x.fillStyle='rgba(8,6,28,.6)';x.fillRect(r.x+3,r.y,34,r.h);
  for(let y=0;y<h;y+=12){const hh=Math.min(11,h-y);box(r.x+6,r.y+y,28,hh,3,hg(r.x+6,r.x+34,'#8b5530','#ffd08a','#9a6236'));if(hh>6){x.fillStyle='rgba(255,255,255,.35)';x.fillRect(r.x+10,r.y+y+2,20,1.4);dot(r.x+9.5,r.y+y+6,1.4,'#5a3018');dot(r.x+30.5,r.y+y+6,1.4,'#5a3018')}}
  box(r.x+4,r.y+h-7,32,9,3,c);x.save();x.beginPath();x.rect(r.x+5,r.y+h-6,30,7);x.clip();x.fillStyle='rgba(26,18,52,.55)';for(let k=-1;k<5;k++){x.beginPath();x.moveTo(r.x+k*10,r.y+h+2);x.lineTo(r.x+k*10+7,r.y+h-7);x.lineTo(r.x+k*10+11,r.y+h-7);x.lineTo(r.x+k*10+4,r.y+h+2);x.fill()}x.restore();
  for(const s of[r.x+1,r.x+34]){box(s,r.y,5,r.h,2,hg(s,s+5,'#3b3f72','#8d93cc','#343766'))}
  box(r.x-4,r.y-17,48,18,6,vg(r.y-17,r.y+1,'#8f95d0','#3d4178'));dot(r.x+4,r.y-8,1.8,'#1a1234');dot(r.x+36,r.y-8,1.8,'#1a1234');
  glow(m,r.y-8,18,(open[i]?c:'#ff5d73')+'aa');dot(m,r.y-8,6.5,open[i]?c:'#ff5d73');ink();text(i===2?'III':i?'II':'I',m,r.y-5.6,'#1a1234',7)});
 // wax seals: a button on a brass socket
 for(const q of L.plates){const i=L.doors.findIndex(d=>d.id===q.id),on=open[i],cx=q.x*T+20,c=COL[i],dn=on?5:0;
  glow(cx,434,on?52:30,c+(on?'88':'44'));box(cx-22,436,44,7,3,vg(436,443,'#b9bee8','#474b85'));
  box(cx-17,428+dn,34,10-dn,[7,7,2,2],vg(428+dn,438,'#ffffff',c));x.fillStyle=c;x.fillRect(cx-13,431+dn,26,on?1.5:3);
  if(on)for(let k=0;k<3;k++){const u=(tick*.02+k/3)%1;x.strokeStyle=c;x.globalAlpha=1-u;x.lineWidth=2;x.beginPath();x.ellipse(cx,432,18+u*18,5+u*7,0,Math.PI,0);x.stroke();x.globalAlpha=1}
  dot(cx,459,10,'rgba(16,12,44,.85)');ink(2,c);text(i===2?'III':i?'II':'I',cx,463,c,i===2?7:9)}
 // spikes: faceted ice on a frozen base
 for(const[a,w]of L.spikes||[]){glow(a*T+w*20,430,w*26,'rgba(130,200,255,.25)');
  for(let k=0;k<w*3;k++){const s=a*T+k*13.33,t=418+(k%2)*6+(k%3);x.fillStyle='#dff6ff';x.beginPath();x.moveTo(s,439);x.lineTo(s+6.6,t);x.lineTo(s+13.3,439);x.closePath();x.fill();x.fillStyle='#6fa6e0';x.beginPath();x.moveTo(s+6.6,t);x.lineTo(s+13.3,439);x.lineTo(s+7,439);x.fill();x.beginPath();x.moveTo(s,439);x.lineTo(s+6.6,t);x.lineTo(s+13.3,439);ink(1.3,'#27407c');
   if((tick+k*31)%140<8){x.fillStyle='#fff';x.fillRect(s+5.6,t-3,2,8);x.fillRect(s+2.6,t,8,2)}}
  box(a*T-2,437,w*T+4,6,3,vg(437,443,'#eaf8ff','#7fa8dc'))}
 // conveyor: rubber belt on turning wheels
 for(const[a,w,d]of L.belts||[]){const X=a*T,len=w*T;box(X-2,438,len+4,17,8,'#24234c');
  for(let k=0;k<=w;k++){const cx=X+9+k*(len-18)/w,an=tick*.08*d;dot(cx,447,6,'#9aa0d4');ink(1.4);x.strokeStyle='#343766';x.lineWidth=1.6;x.beginPath();x.moveTo(cx-Math.cos(an)*5,447-Math.sin(an)*5);x.lineTo(cx+Math.cos(an)*5,447+Math.sin(an)*5);x.moveTo(cx+Math.sin(an)*5,447-Math.cos(an)*5);x.lineTo(cx-Math.sin(an)*5,447+Math.cos(an)*5);x.stroke()}
  x.save();x.beginPath();x.rect(X,437,len,6);x.clip();x.fillStyle='#4a4a80';x.fillRect(X,437,len,6);x.fillStyle='#ffd166';for(let k=-1;k<=w*2;k++){const q=X+k*20+((tick*1.5*d)%20+20)%20;x.beginPath();x.moveTo(q-3*d,437);x.lineTo(q+4*d,440);x.lineTo(q-3*d,443);x.lineTo(q,440);x.fill()}x.restore();
  x.beginPath();x.rect(X,437,len,6);ink(1.3)}
 // spring pad
 if(L.spring!==undefined){const a=L.spring*T+20,h=springT>0?24:11,top=438-h;glow(a,432,42,'rgba(157,255,176,.4)');
  box(a-19,436,38,7,3,vg(436,443,'#b9bee8','#474b85'));for(const[c,w]of[['#1a1234',6],['#dfe6ff',3]]){x.strokeStyle=c;x.lineWidth=w;x.lineJoin='round';x.beginPath();x.moveTo(a-11,437);for(let k=1;k<=5;k++)x.lineTo(a+(k%2?11:-11),437-h*k/5);x.stroke()}
  box(a-20,top-7,40,9,4.5,vg(top-7,top+2,'#8dffc0','#22a866'));x.fillStyle='rgba(255,255,255,.6)';x.fillRect(a-14,top-5,28,1.6);
  for(let k=0;k<2;k++){const u=(tick*.025+k/2)%1;x.globalAlpha=1-u;x.strokeStyle='#9dffb0';x.lineWidth=2;x.beginPath();x.moveTo(a-7,top-12-u*16);x.lineTo(a,top-18-u*16);x.lineTo(a+7,top-12-u*16);x.stroke();x.globalAlpha=1}}
 // lasers: emitter head, twisting beam
 for(const c of L.lasers){const bx=beamX(c),end=beamEnd(c),w=Math.sin(tick*.4);
  x.fillStyle=`rgba(255,60,100,${.18+w*.05})`;x.fillRect(bx-9-w,48,18+w*2,end-48);x.fillStyle='#ff5d73';x.fillRect(bx-3,48,6,end-48);x.fillStyle='#fff0f3';x.fillRect(bx-1,48,2,end-48);
  for(const s of[0,Math.PI]){x.strokeStyle='rgba(255,170,190,.8)';x.lineWidth=1.2;x.beginPath();for(let y=48;y<=end;y+=6){const qx=bx+Math.sin(y*.09-tick*.3+s)*7;y>48?x.lineTo(qx,y):x.moveTo(qx,y)}x.stroke()}
  box(bx-17,34,34,13,4,vg(34,47,'#a9aee0','#3d4178'));box(bx-8,45,16,8,[1,1,7,7],'#2a2458');dot(bx,49,3,'#ff5d73');glow(bx,50,16,'rgba(255,90,120,.9)');
  glow(bx,end,24+w*5,'rgba(255,130,150,.95)');dot(bx,end,4+w,'#fff');if(tick%3===0)parts.push({x:bx,y:end,vx:(Math.random()-.5)*4,vy:-Math.random()*2.4,a:.6,c:'#ff9aa8'})}
 // bonus letter: rays, wings, wax seal
 if(!got&&state!=='replay'){const a=L.letter[0]*T+20,b=L.letter[1]*T+20+Math.sin(tick*.06)*4,flap=Math.sin(tick*.18)*5;
  x.save();x.translate(a,b);x.rotate(tick*.008);x.fillStyle='rgba(255,224,138,.16)';for(let k=0;k<8;k++){x.rotate(Math.PI/4);x.beginPath();x.moveTo(0,0);x.lineTo(30,-4);x.lineTo(30,4);x.fill()}x.restore();glow(a,b,32,'rgba(255,224,138,.65)');
  for(const s of[-1,1]){x.beginPath();x.moveTo(a+s*11,b-3);x.quadraticCurveTo(a+s*23,b-15-flap,a+s*27,b-7-flap);x.quadraticCurveTo(a+s*22,b-4,a+s*25,b-flap*.5);x.quadraticCurveTo(a+s*18,b+3,a+s*11,b+4);x.closePath();x.fillStyle='#ffffff';x.fill();ink(1.3)}
  box(a-13,b-9,26,19,3,vg(b-9,b+10,'#fff8dc','#f3d58c'));x.beginPath();x.moveTo(a-12,b-7);x.lineTo(a,b+3);x.lineTo(a+12,b-7);ink(1.3,'#a9762c');dot(a,b+3,4.2,'#e5484d');ink(1);dot(a-1.2,b+1.8,1,'#ffb0a8')}
 // post box
 const ex=L.exit[0]*T+20,ey=(L.exit[1]+1)*T,done=state==='replay';glow(ex,ey-26,done?100:70,'rgba(255,196,107,.55)');
 x.save();x.translate(ex,ey);if(done){const s=1+Math.sin(tick*.25)*.04;x.scale(s,2-s)}
 box(-5,-14,10,14,1,hg(-5,5,'#4d1a26','#94323f','#4d1a26'));box(-13,-4,26,6,3,'#5a2230');
 box(-19,-54,38,42,[19,19,6,6],hg(-19,19,'#a2283a','#ff7a64','#98223a'));
 x.fillStyle='rgba(255,255,255,.3)';x.beginPath();x.roundRect(-14,-47,4,28,2);x.fill();
 box(-20,-37,40,4,2,'#ffd166');box(-11,-31,22,6,3,'#2a0a18');box(-10,-22,20,13,2,'#fff6dc');x.beginPath();x.moveTo(-9,-21);x.lineTo(0,-14);x.lineTo(9,-21);ink(1.2,'#b23a40');
 box(19,-40,3,18,1,'#6a2634');box(21,done?-52:-40,11,8,2,'#ffd166');
 x.beginPath();x.moveTo(-18,-45);x.quadraticCurveTo(-16,-62,0,-61);x.quadraticCurveTo(18,-62,18,-45);x.quadraticCurveTo(12,-50,8,-46);x.quadraticCurveTo(3,-53,-3,-47);x.quadraticCurveTo(-10,-52,-18,-45);x.closePath();x.fillStyle='#f6f9ff';x.fill();ink(1.4);
 dot(-6,-56,3,'#2f8a5d');dot(-1,-57,3.4,'#3aa56f');dot(4,-56,3,'#2f8a5d');dot(-1,-54,2.2,'#ff4d5e');x.restore();
}
function hero(o,color,ghost,label){
 const d=o.face,vx=o.vx||0,vy=o.vy||0,air=Math.abs(vy)>.8,run=!air&&Math.abs(vx)>.5,t=tick+(ghost?(label||0)*47:0);
 const ph=t*.36,bob=run?-Math.abs(Math.sin(ph))*2.4:Math.sin(t*.055)*.8,sq=ghost?0:squash;
 const INK='#1a1234',happy=state==='replay',scared=air&&vy>7;
 const idle=!run&&!air&&!happy,look=idle&&t%420>300?Math.sin((t%420-300)/120*Math.PI*2)*1.6:0,wave=happy&&!air;
 const tint=a=>color+a;
 const C=ghost?{coat:tint('aa'),coat2:tint('77'),dark:tint('66'),skin:tint('cc'),skin2:tint('99'),cap:tint('88'),cap2:tint('66'),fur:'#ffffffcc',scarf:tint('bb'),scarf2:tint('77'),bag:tint('55'),bag2:tint('44'),boot:tint('77'),gold:'#ffffff',hair:tint('99')}
  :{coat:'#5a8cff',coat2:'#2f55c4',dark:'#243f94',skin:'#ffe0c2',skin2:'#f2b592',cap:'#3a57c9',cap2:'#1f2f7a',fur:'#fff6ea',scarf:'#ff5d55',scarf2:'#b92f45',bag:'#d69252',bag2:'#98582f',boot:'#6b3f36',gold:'#ffd45e',hair:'#8a4b2d'};
 // volume: light from the upper front
 const grad=(a,b,y0,y1)=>{const g=x.createLinearGradient(5,y0,-5,y1);g.addColorStop(0,a);g.addColorStop(1,b);return g};
 const shape=(c,fn,line=1.35)=>{x.beginPath();fn();x.closePath();x.fillStyle=c;x.fill();if(line){x.lineWidth=line;x.strokeStyle=INK;x.stroke()}};
 const box=(c,a,b,w,h,r,l)=>shape(c,()=>x.roundRect(a,b,w,h,r),l);
 const oval=(c,a,b,rx,ry,l)=>shape(c,()=>x.ellipse(a,b,rx,ry,0,0,7),l);
 const stroke=(c,w,fn)=>{x.strokeStyle=c;x.lineWidth=w;x.beginPath();fn();x.stroke()};
 x.save();
 if(!ghost&&o.ground){x.fillStyle='rgba(8,8,30,.42)';x.beginPath();x.ellipse(o.x+12,o.y+PH,18,4,0,0,7);x.fill()}
 x.translate(o.x+12,o.y+PH);x.scale(d*(1+sq)*1.18,(1-sq)*1.18);x.rotate(run?.07:0);x.lineJoin='round';x.lineCap='round';
 if(ghost){x.globalAlpha=.4;glow(0,-18,30,color);x.globalAlpha=.8}
 // flowing scarf with fringe
 const flow=Math.min(Math.abs(vx)/3.6,1),lift=Math.max(-7,Math.min(7,vy));
 const tail=(len,off,c,w)=>{const ex=-6-len*(.35+flow*.65),ey=-13+off+(1-flow)*7-lift*.9+Math.sin(t*.24+off)*2.6*(.4+flow),mx=(ex-4)/2,my=-18+off+Math.sin(t*.24+1.2)*3.4;
  const path=()=>{x.moveTo(-4,-16+bob);x.quadraticCurveTo(mx,my,ex,ey)};stroke(INK,w+2.2,path);stroke(c,w,path);
  for(let k=-1;k<=1;k++)stroke(c,1.1,()=>{x.moveTo(ex,ey+k*1.5);x.lineTo(ex-3.2,ey+k*2.3+Math.sin(t*.3+k)*.8)})};
 tail(17,4,C.scarf2,3.8);tail(21,0,C.scarf,5);
 const leg=(side,c)=>{const sw=run?Math.sin(ph+side*Math.PI):0,lx=air?side*9-5:side*8-4+sw*5.5,ly=air?(side?-5:-1.5):-Math.max(0,run?Math.cos(ph+side*Math.PI):0)*4;
  const path=()=>{x.moveTo(side*5-2.5,-9+bob);x.quadraticCurveTo((side*5-2.5+lx)/2+(air?3:1),-5,lx,ly-3)};stroke(INK,6.4,path);stroke(c,4,path);
  box(C.boot,lx-3.6,ly-4.6,9.6,5.2,[3,4.5,1.8,1.8]);box(C.fur,lx-3.8,ly-5.6,6.6,2.4,1.2,.8)};
 const arm=(px,swing,c)=>{x.save();x.translate(px,-15+bob);x.rotate(swing);box(c,-2.7,-1.2,5.4,9.6,2.7);box(C.fur,-3,6.4,6,2.4,1.2,.8);oval(C.scarf,0,11,2.9,2.8);oval(C.scarf,2.2,10,1.2,1.5,.9);x.restore()};
 leg(0,C.dark);
 arm(-6,air?(vy<0?2.2:1.4):run?Math.sin(ph)*.9:.2,C.coat2);
 leg(1,C.dark);
 // coat
 shape(grad(C.coat,C.coat2,-20,-3),()=>{x.moveTo(-6.5,-19+bob);x.quadraticCurveTo(0,-22+bob,6.5,-19+bob);x.quadraticCurveTo(9,-12+bob,10,-6+bob);x.quadraticCurveTo(0,-2.5+bob,-10,-6+bob);x.quadraticCurveTo(-9,-12+bob,-6.5,-19+bob)});
 box(C.fur,-9.6,-7.4+bob,19.2,2.8,1.4,.8);
 box(C.cap2,-8.3,-11.4+bob,16.6,2.6,1,.8);box(C.gold,1.6,-12+bob,4,3.8,1,.8);
 for(const by of[-16,-13.6]){x.fillStyle=C.gold;x.beginPath();x.arc(3.6,by+bob,1.1,0,7);x.fill()}
 // satchel bouncing with letters
 const jig=run?Math.sin(ph*2)*.9:air?-lift*.25:0;
 stroke(ghost?color:'#7a4a2a',2,()=>{x.moveTo(5,-19+bob);x.lineTo(-8,-9+bob)});
 x.save();x.translate(-8,-8+bob+jig);x.rotate(run?Math.sin(ph)*.12:0);
 box('#fff6dc',-3,-5,6.4,5,.8,.9);box('#e7f2ff',0,-4,5,4,.8,.9);box(grad(C.bag,C.bag2,-2,7),-5,-2,10,8,2.6);box(C.bag,-5,-2,10,3.8,[2.6,2.6,1.6,1.6]);oval(C.gold,0,1.8,1.3,1.3,.7);x.restore();
 // head
 x.save();x.translate(0,bob*1.15);x.rotate(air?-.06*Math.sign(-vy):Math.sin(t*.055+1)*.025);
 box(C.hair,-9.6,-31,7,11,3.5);
 shape(grad(C.skin,C.skin2,-32,-13),()=>x.roundRect(-8.4,-33,18,16.2,[8,8,8.4,8.4]));
 oval(C.skin2,-6.4,-23.6,2.1,2.6,.9);
 const lx=look,blink=t%170<7;
 for(const[ex,w]of[[1.1,1.9],[6.8,1.7]]){
  if(happy)stroke('#1a1234',1.4,()=>x.arc(ex+lx,-24.3,1.8,3.5,5.9));
  else if(blink)stroke('#1a1234',1.2,()=>{x.moveTo(ex-1.6+lx,-24.6);x.lineTo(ex+1.6+lx,-24.6)});
  else{x.fillStyle='#1a1234';x.beginPath();x.ellipse(ex+lx,-24.9,w,scared?3.1:2.6,0,0,7);x.fill();
   x.fillStyle='#fff';x.beginPath();x.arc(ex+lx+.6,-25.9,.85,0,7);x.arc(ex+lx-.6,-23.9,.4,0,7);x.fill()}}
 stroke(ghost?color:C.hair,1,()=>{const up=scared?-1.4:0;x.moveTo(-.6,-28.4+up);x.quadraticCurveTo(1.4,-29.4+up,2.8,-28.6+up);x.moveTo(5.6,-28.6+up);x.quadraticCurveTo(7,-29.4+up,8.6,-28.4+up)});
 if(!ghost){x.fillStyle='rgba(255,105,120,.48)';x.beginPath();x.ellipse(8.2,-21.4,2.1,1.35,0,0,7);x.ellipse(-.8,-21.4,2.2,1.35,0,0,7);x.fill()}
 oval(C.skin2,4.6,-22.3,1.2,1,0);
 if(happy)shape('#8a2b45',()=>x.arc(4,-20.6,2.5,0,Math.PI),.9);else if(air)oval('#8a2b45',4,-19.8,1.4,scared?2.2:1.4,.8);else stroke('#8a3b3b',1.1,()=>x.arc(4,-21.4,2.3,.45,2.7));
 // fur-trimmed postal hat with ear flap and pom-pom
 shape(grad(C.cap,C.cap2,-42,-29),()=>{x.moveTo(-10.4,-30);x.bezierCurveTo(-11,-42.5,10.5,-43,10.2,-30)});
 const px=-7-flow*3-Math.sin(t*.2)*.8,py=-41.5+Math.max(-3,Math.min(3,-vy*.3))+Math.sin(ph*2)*(run?1:0);
 stroke(INK,3.4,()=>{x.moveTo(-3,-39);x.quadraticCurveTo(-6,-43,px,py)});stroke(C.cap,1.8,()=>{x.moveTo(-3,-39);x.quadraticCurveTo(-6,-43,px,py)});oval(C.fur,px,py,3.3,3.3,1);
 box(C.fur,-10.8,-32,21.6,4.6,2.3,1.1);
 box(C.fur,-10.6,-30,5.4,9.5+(air?-vy*.12:0),2.7,1);
 oval(C.gold,3.2,-35.6,3.6,3,.9);stroke(ghost?color:'#8a5a10',.85,()=>{x.moveTo(1.2,-37);x.lineTo(3.2,-35.2);x.lineTo(5.2,-37)});
 x.restore();
 // scarf wrap
 box(grad(C.scarf,C.scarf2,-21,-15),-8,-20+bob,17,5.2,2.6);stroke(C.fur,.9,()=>{x.moveTo(-3,-19.6+bob);x.lineTo(-4.2,-15.4+bob);x.moveTo(1,-19.6+bob);x.lineTo(-.2,-15.4+bob)});
 arm(5.4,wave?-2.5+Math.sin(t*.25)*.4:air?(vy<0?-2.3:-1.5):run?-Math.sin(ph)*.9:-.25,C.coat);
 if(ghost){x.globalAlpha=.14;x.fillStyle='#fff';for(let y=-44+(t*.6)%6;y<0;y+=6)x.fillRect(-12,y,24,1)}
 x.restore();
 if(!ghost&&idle&&t%110<34){const k=(t%110)/34;x.fillStyle=`rgba(230,238,255,${.35*(1-k)})`;x.beginPath();x.arc(o.x+12+d*(16+k*10),o.y+6-k*5,2+k*4,0,7);x.fill()}
 if(label){rr(o.x+4,o.y-32,16,13,6,color);x.fillStyle='#10152f';x.font='800 9px Unbounded,sans-serif';x.textAlign='center';x.fillText(label,o.x+12,o.y-22)}
}
function hud(){const left=(LOOP-f)/60,low=left<3,n=L.max;
 rr(352,6,256,31+n*6,12,'rgba(12,16,42,.82)');x.fillStyle=low?'#ff7d8d':'#fff';x.font='800 17px Unbounded,sans-serif';x.textAlign='left';x.fillText(left.toFixed(1),364,28);
 x.font='500 11px "Golos Text",sans-serif';x.fillStyle='#b9c3ee';x.fillText(tr('сек','сек','sec'),420,27);
 rr(448,18,148,9,4.5,'#070a1e');if(left>0)rr(448,18,Math.max(9,148*left/15),9,4.5,low?'#ff5d73':'#ffc46b');
 for(let i=0;i<n;i++){const g=ghosts[i],y=36+i*6;rr(364,y,232,3.5,2,'rgba(255,255,255,.12)');if(g){rr(364,y,232*g.length/LOOP,3.5,2,COL[i]+'66');rr(364,y,232*Math.min(f,g.length)/LOOP,3.5,2,COL[i])}}}
function draw(){
 const mobileCap=/Android|iPhone|iPad/i.test(navigator.userAgent)?1100:(fancy?2200:1440);const k=Math.min(cv.clientWidth*devicePixelRatio,mobileCap)/W;if(cv.width!==Math.round(W*k)){cv.width=Math.round(W*k);cv.height=Math.round(H*k)}
 x.setTransform(k,0,0,k,0,0);back();extras();garland();world();squash*=.82;
 ghosts.forEach((g,i)=>{const winner=state==='replay'&&i===ghosts.length-1,o=ghostAt(g,f),q=ghostAt(g,Math.max(0,f-1));hero({...o,vx:o.x-q.x,vy:o.y-q.y,ground:Math.abs(o.y-q.y)<.5},winner?'#ffc46b':COL[i],!winner,winner?'':i+1)});
 if(state!=='replay')hero(p,'#ffc46b',false);
 lighting();
 x.globalCompositeOperation='lighter';for(const lx of[200,480,760])glow(lx,84,75,'rgba(255,176,80,.2)');if(state!=='replay')glow(p.x+12,p.y+12,62,'rgba(255,190,110,.17)');glow(L.exit[0]*T+20,L.exit[1]*T+16,90,'rgba(255,120,90,.14)');x.globalCompositeOperation='source-over';
 parts=parts.filter(q=>q.a>0);for(const q of parts){q.x+=q.vx;q.y+=q.vy;q.vy+=.15;q.a-=.022;x.globalAlpha=Math.max(q.a,0);rr(q.x,q.y,5,5,2,q.c)}x.globalAlpha=1;
 for(const q of snow){x.fillStyle='rgba(238,243,255,.22)';x.fillRect((q.x+tick*.15*q.r)%W,(q.y+tick*.3*q.r)%H,q.r,q.r)}
 x.drawImage(shade,0,0,W,H);
 post();
 rr(46,9,250,26,13,'rgba(12,16,42,.75)');x.fillStyle='#fff';x.font='800 15px Unbounded,sans-serif';x.textAlign='left';x.fillText((li+1)+'. '+L.name,52,27);x.font='500 12px "Golos Text",sans-serif';x.fillStyle='#b9c3ee';x.textAlign='right';x.fillText(place(),W-52,27);
 if(state!=='replay')hud();
 if(state==='replay'&&tick%3===0)parts.push({x:Math.random()*W,y:40,vx:(Math.random()-.5)*2,vy:1,a:1.6,c:['#ff6b6b','#ffd166','#7ee8fa','#9dffb0','#c9a5ff'][tick%5]});
 if(wipe>0){x.fillStyle='#0b0f28';x.beginPath();x.rect(0,0,W,H);x.arc(p.x+12,p.y+17,Math.pow(1-wipe,2)*1100,0,7,true);x.fill();wipe-=.025}
 if(flash>0){x.fillStyle=`rgba(126,232,250,${flash*.25})`;x.fillRect(0,0,W,H);for(let y=0;y<H;y+=14){x.fillStyle=`rgba(255,255,255,${flash*.2})`;x.fillRect(0,y+tick%14,W,2)}flash-=.05}
}
let last=performance.now(),acc=0;
let fancy=false,prevP=null;
try{fancy=localStorage.getItem('echo-fancy')==='1'}catch(e){}
const covered=()=>!!document.getElementById('loader')||document.getElementById('menu')?.hidden===false;
function frame(t){const S=1000/60;let dt=Math.min(t-last,100);last=t;const steady=Math.abs(dt-S)<2.5;if(steady)dt=S;acc+=dt;
 while(acc>=S-.01){prevP={o:p,x:p.x,y:p.y};tick++;step();acc=Math.max(0,acc-S)}
 if(!covered()){const a=steady?1:acc/S,real=p,px0=p.x,py0=p.y;
  if(a<1&&state==='play'&&prevP&&prevP.o===real){p.x=prevP.x+(px0-prevP.x)*a;p.y=prevP.y+(py0-prevP.y)*a}
  draw();real.x=px0;real.y=py0;tape()}
 requestAnimationFrame(frame)}

const MAP={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',ArrowUp:'j',KeyW:'j',Space:'j'};
function press(k,v){if(k==='j'&&!v&&keys.j&&p.vy<-4&&springT<=0)p.vy=-4;if(k==='j'&&v&&!keys.j)jumpQ=7;keys[k]=v}
addEventListener('keydown',e=>{if(e.code==='Space'&&e.target.tagName==='BUTTON')return;const k=MAP[e.code];if(k){e.preventDefault();press(k,true)}
 if(e.repeat)return;if(e.code==='KeyR')echo();if(e.code==='KeyZ')undo();if(e.code==='KeyX')$('bReset').click()});
addEventListener('keydown',e=>{if(e.code==='KeyE'&&!e.repeat&&!$('ov').hidden&&ovAction){e.preventDefault();ovAction()}});
addEventListener('keyup',e=>{const k=MAP[e.code];if(k)press(k,false)});
addEventListener('blur',()=>keys.l=keys.r=keys.j=false);
document.querySelectorAll('.pad button').forEach(b=>{b.onpointerdown=e=>{e.preventDefault();press(b.dataset.k,true)};b.onpointerup=b.onpointercancel=b.onpointerleave=()=>press(b.dataset.k,false)});
function undo(){if(state!=='play')return;ghosts.pop();restart();$('hint').textContent=L.hint}
$('bEcho').onclick=e=>{echo();e.target.blur()};
$('bUndo').onclick=e=>{undo();e.target.blur()};
$('bReset').onclick=e=>{load(li);play()};
$('bSound').onclick=e=>{sound=!sound;e.target.textContent='Звук: '+(sound?'вкл':'выкл');beep(520);e.target.blur()};
LV.forEach((l,i)=>{const b=document.createElement('button');b.append(String(i+1),document.createElement('small'));b.title=l.name;b.onclick=()=>{load(i);play()};$('levels').append(b)});
for(let n=0;n<8;n++){const b=document.createElement('button');b.textContent=(n*10+1)+'–'+(n*10+10);b.onclick=()=>{showPage(n);b.blur()};$('pages').append(b)}
load(li);
requestAnimationFrame(frame);
function fullscreen(){if(window.toggleFull){window.toggleFull().then(on=>{document.body.classList.toggle('full',on);saveFull(on)});return}
 if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen().catch(()=>{})}
document.addEventListener('fullscreenchange',()=>{const on=!!document.fullscreenElement;document.body.classList.toggle('full',on);saveFull(on)});
addEventListener('keydown',e=>{if(e.code==='F11'&&!e.repeat){e.preventDefault();fullscreen()}});
addEventListener('keydown',e=>{if(e.code==='KeyF'&&!e.repeat)fullscreen()});
$('bFull').onclick=e=>{e.target.blur();fullscreen()};

// запоминаем полный экран между запусками
function saveFull(on){try{localStorage.setItem('echo-full',on?'1':'0')}catch(e){}}
try{if(localStorage.getItem('echo-full')==='1'){
 if(window.toggleFull)fullscreen();
 else addEventListener('pointerdown',()=>{if(!document.fullscreenElement)fullscreen()},{once:true})}}catch(e){}
