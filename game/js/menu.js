// Интерфейс: экран загрузки, главное меню, экран победы, всплывающие сообщения.
(()=>{
const css=document.createElement('style');css.textContent=`
:root{--glass:linear-gradient(160deg,rgba(62,72,140,.62),rgba(24,30,68,.78));--edge:rgba(170,185,255,.24)}
button{background:linear-gradient(180deg,#2b356e,#1c244d);border:1px solid var(--edge);border-radius:12px;box-shadow:0 3px 0 #0b0f2a,inset 0 1px 0 rgba(255,255,255,.12);transition:transform .12s,border-color .12s,filter .12s}
button:hover{filter:brightness(1.15);transform:translateY(-1px)}button:active{transform:translateY(2px);box-shadow:0 1px 0 #0b0f2a}
.primary{background:linear-gradient(180deg,#ffdc8f,#ffb347);border-color:#ffe2a6;color:#2a1a05;box-shadow:0 3px 0 #9a5f16,inset 0 1px 0 #fff}
nav button[aria-current=true]{background:linear-gradient(180deg,#fff,#cfd8ff);color:#10152f}
.tape{background:var(--glass);border-color:var(--edge);box-shadow:0 14px 36px rgba(3,5,20,.45)}
.track{height:10px;box-shadow:inset 0 1px 3px #000}.row.low-time span:last-child{color:#ff7d8d;font-weight:600;animation:pulse .5s infinite alternate}.row.low-time i{background:#ff5d73!important}
.stage{border:2px solid var(--edge);box-shadow:0 0 0 6px rgba(20,26,62,.8),0 30px 80px rgba(3,5,20,.65)}
.overlay>div{animation:pop .35s cubic-bezier(.2,1.4,.4,1)}.overlay.low>div{background:var(--glass);border-color:var(--edge)}
.stars{display:flex;justify-content:center;gap:10px;margin:2px 0 8px}.stars span{font-size:38px;line-height:1;color:#48508c}.stars .on{color:#ffd45e;text-shadow:0 0 16px rgba(255,200,80,.8);animation:star .5s both cubic-bezier(.2,1.8,.4,1)}
#toast{position:fixed;left:50%;top:18px;transform:translate(-50%,-90px);z-index:15;background:var(--glass);border:1px solid var(--edge);border-radius:40px;padding:10px 22px;font-weight:600;transition:transform .3s;pointer-events:none;white-space:nowrap}#toast.on{transform:translate(-50%,0)}
#menu,#loader{position:fixed;inset:0;z-index:20;overflow:auto;background:#10152f}#menu[hidden]{display:none}#loader{z-index:30;display:grid;place-items:center;transition:opacity .5s}
#menu>canvas,#loader>canvas{position:fixed;inset:0;width:100%;height:100%;pointer-events:none}
.mwrap{position:relative;min-height:100%;display:flex;padding:32px clamp(18px,7vw,110px)}
.mbox{margin:auto 0;width:min(390px,100%);animation:slide .4s both cubic-bezier(.2,1,.3,1)}.mbox.wide{width:min(720px,100%);margin:auto}.mbox.mid{margin:auto;width:min(480px,100%)}
.mbox h2{font:800 clamp(64px,10vw,116px)/1 Unbounded,sans-serif;background:linear-gradient(180deg,#fff 30%,#b9c8ff);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(5px 0 0 rgba(126,232,250,.4)) drop-shadow(0 8px 18px rgba(0,0,0,.5))}
.mbox h3{font:800 28px/1.3 Unbounded,sans-serif;text-align:center}
.sub{color:#cbd3fa;margin:6px 0 20px;font-size:18px}
.panel{background:var(--glass);border:1px solid var(--edge);border-radius:22px;padding:22px;box-shadow:0 24px 60px rgba(3,5,20,.55)}
.mlist{display:grid;gap:11px}.mlist button{display:flex;align-items:center;gap:14px;padding:13px 18px;font-size:17px;text-align:left}.mlist svg{width:22px;height:22px;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.mlist button:focus-visible{transform:translateX(8px)}
.prog{margin-top:14px;background:var(--glass);border:1px solid var(--edge);border-radius:14px;padding:12px 16px;white-space:pre-wrap}.prog div{height:8px;border-radius:8px;background:#0e1230;overflow:hidden;margin-top:6px}.prog i{display:block;height:100%;background:linear-gradient(90deg,#ffb347,#ffe08a)}
.chap{font-weight:600;margin:16px 0 8px;display:flex;justify-content:space-between;color:#dbe1ff}
.mgrid{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}.mgrid button{padding:8px 0;font-family:Unbounded,sans-serif}.mgrid small{display:block;color:#ffc04d;font:12px/1.3 sans-serif;letter-spacing:2px}.mgrid button.primary small{color:#6b3f00}
.howto{list-style:none;padding:0;margin:16px 0}.howto li{display:flex;gap:14px;align-items:center;padding:9px 0;border-bottom:1px solid var(--edge)}.howto b{flex:none;width:82px;text-align:center;font-size:13px;border:1px solid var(--edge);border-bottom-width:3px;border-radius:8px;padding:4px}
.back{margin-top:10px;width:100%}.row2,.row3{display:grid;gap:8px;grid-template-columns:1fr 1fr;margin-top:14px}.row3{grid-template-columns:1fr 1fr 1fr;margin:0 0 14px}
.mlist button.primary{font-size:22px;padding:18px}.mlist button:hover,.mlist button:focus-visible{transform:translateX(8px);border-color:#7ee8fa}.vol{display:block;margin:0 0 14px;font-weight:600}.vol input{display:block;width:100%;height:32px;accent-color:#ffc46b}.menuLogo{width:96px;border-radius:20px;margin-bottom:12px;display:block}
#loader .l{position:relative;width:min(440px,86vw);text-align:center}#loader h2{font:800 72px/1 Unbounded,sans-serif;filter:drop-shadow(5px 0 0 rgba(126,232,250,.4))}
.bar{height:16px;border-radius:20px;background:#0b0f28;border:1px solid var(--edge);padding:2px;margin:120px 0 14px}.bar i{display:block;height:100%;width:0;border-radius:20px;background:repeating-linear-gradient(115deg,#ffb347 0 14px,#ffd27d 14px 28px)}
.tip{color:#b9c3ee;min-height:48px}
@keyframes pop{from{transform:scale(.85);opacity:0}}@keyframes slide{from{transform:translateY(22px);opacity:0}}@keyframes star{from{transform:scale(0) rotate(-120deg)}}@keyframes pulse{to{opacity:.45}}`;
document.head.append(css);
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e};
const ICON={play:'<path d="M7 5l12 7-12 7z"/>',grid:'<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.8.4-1 1-1 1.7M12 17h.01"/>',gear:'<circle cx="12" cy="12" r="3.2"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>',exit:'<path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9"/>',sound:'<path d="M4 9h4l5-4v14l-5-4H4zM17 9a4 4 0 0 1 0 6"/>',full:'<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',trash:'<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',back:'<path d="M15 5l-7 7 7 7"/>'};
const btn=(label,fn,icon,primary)=>{const b=el('button','',primary?'primary':'');if(icon)b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[icon]}</svg>`;b.append(el('span',label));b.onclick=()=>{beep(600,.06);fn(b)};return b};

// ---- живая сцена за меню и загрузкой
function scene(cv2,t,walker){
 const dpr=Math.min(devicePixelRatio,1.25),w=innerWidth,h=innerHeight;if(cv2.width!==Math.round(w*dpr)||cv2.height!==Math.round(h*dpr)){cv2.width=w*dpr;cv2.height=h*dpr}
 const game=x,oldTick=tick,oldSq=squash;x=cv2.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);tick=Math.floor(t/16.7);squash=0;
 const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#0a0f2c');g.addColorStop(.6,'#2f2a66');g.addColorStop(1,'#80548c');x.fillStyle=g;x.fillRect(0,0,w,h);
 const rnd=n=>{const v=Math.sin(n*127.1)*43758.5;return v-Math.floor(v)};
 for(let i=0;i<150;i++){x.fillStyle=`rgba(255,255,255,${.25+.6*Math.abs(Math.sin(tick*.02+i))})`;x.fillRect(rnd(i)*w,rnd(i+9)*h*.65,i%11?1.3:2.4,i%11?1.3:2.4)}
 for(let a=0;a<3;a++){x.strokeStyle=`rgba(${['90,255,200','110,200,255','180,130,255'][a]},.09)`;x.lineWidth=46-a*10;x.beginPath();for(let q=-20;q<=w+40;q+=40){const y=h*.16+a*44+Math.sin(q*.006+tick*.008+a)*38;q<0?x.moveTo(q,y):x.lineTo(q,y)}x.stroke()}
 const mx=w*.76,my=h*.22;glow(mx,my,190,'rgba(255,236,190,.4)');x.fillStyle='#fff3d1';x.beginPath();x.arc(mx,my,52,0,7);x.fill();x.fillStyle='rgba(195,175,140,.35)';for(const[a,b,r]of[[-18,-12,11],[16,18,8],[20,-22,5]]){x.beginPath();x.arc(mx+a,my+b,r,0,7);x.fill()}
 for(const[base,col,sd]of[[.74,'#2b255a',5],[.82,'#19163f',60]]){for(let a=-30,i=0;a<w;i++){const bw=60+rnd(sd+i)*80,y=h*base-rnd(sd+i+3)*h*.12;x.fillStyle=col;x.fillRect(a,y,bw,h-y);x.beginPath();x.moveTo(a-6,y);x.lineTo(a+bw/2,y-32);x.lineTo(a+bw+6,y);x.fill();x.strokeStyle='#d7e0ff';x.lineWidth=4;x.stroke();
   for(let qy=y+18;qy<h*.9;qy+=28)for(let qx=a+12;qx<a+bw-14;qx+=24)if(rnd(qx*.7+qy)<.22){x.fillStyle='#ffc46b';x.fillRect(qx,qy,9,13)}a+=bw+8}}
 const ground=h-Math.max(46,h*.09);x.fillStyle='#dfe8ff';x.beginPath();x.moveTo(0,h);for(let q=0;q<=w+60;q+=60)x.quadraticCurveTo(q-30,ground-10-rnd(q)*12,q,ground);x.lineTo(w,h);x.fill();
 if(walker){const s=Math.min(2.4,w/420),span=w/s+120,u=(t*.055)%span-60;x.save();x.translate(0,ground);x.scale(s,s);
  const P=(a,fl)=>({x:a,y:-PH-1,vx:3.6,vy:0,face:1,ground:true});hero(P(u-52),COL[1],true);hero(P(u-100),COL[0],true);hero(P(u),'#ffc46b',false);x.restore()}
 for(let i=0;i<130;i++){const r=1+i%4*.8;x.fillStyle=`rgba(240,245,255,${.35+i%3*.2})`;x.beginPath();x.arc((rnd(i+40)*w+Math.sin(t/1100+i)*30+w)%w,(rnd(i+70)*h+t*.015*r*r)%h,r,0,7);x.fill()}
 x=game;tick=oldTick;squash=oldSq}

// ---- меню
const root=el('div');root.id='menu';root.setAttribute('role','dialog');root.setAttribute('aria-label','Меню');
const sky=el('canvas'),wrap=el('div','','mwrap');root.append(sky,wrap);document.body.append(root);
let resume=null,view='main',box,page=Math.floor(li/10);
function apply(){document.documentElement.lang=LANG;const set=(q,v)=>document.querySelector(q).textContent=v;
 set('header h1',tr('Эхо','Луна','Echo'));set('header p',tr('Ночная почта','Нічна пошта','Night Post'));document.title=tr('Эхо: ночная почта','Луна: нічна пошта','Echo: Night Post');
 set('#bEcho',tr('Записать эхо (R)','Записати луну (R)','Record echo (R)'));set('#bUndo',tr('Убрать эхо (Z)','Прибрати луну (Z)','Remove echo (Z)'));set('#bReset',tr('Заново (X)','Заново (X)','Restart (X)'));set('#bFull',tr('Весь экран (F)','Весь екран (F)','Full screen (F)'));set('#bSound',soundText());if($('bMenu'))set('#bMenu',tr('Меню (Esc)','Меню (Esc)','Menu (Esc)'));
 set('.keys',tr('Ходить: ← → или A D. Прыгать: пробел, ↑ или W.','Ходити: ← → або A D. Стрибати: пробіл, ↑ або W.','Move: ← → or A D. Jump: Space, ↑ or W.'));
 $('hint').textContent=L.hint;[...$('levels').children].forEach((b,i)=>b.title=LV[i].name);buildTape()}
const soundText=()=>tr('Звук: ','Звук: ','Sound: ')+(sound?tr('вкл','увімк','on'):tr('выкл','вимк','off'));
function begin(i){root.hidden=true;if(i!==undefined){load(i);play()}else{state=resume;document.activeElement.blur()}resume=state}
function render(v){view=v;box=el('div','','mbox'+(v==='levels'?' wide':v==='main'?'':' mid'));wrap.replaceChildren(box);const list=el('div','','mlist'),back=()=>btn(tr('Назад','Назад','Back'),()=>render('main'),'back');
 if(v==='main'){const done=stars.filter(Boolean).length,total=stars.reduce((a,b)=>a+(b||0),0);
  const logo=el('img','','menuLogo');logo.src='logo.png';logo.alt='';if(innerHeight>720)box.append(logo);box.append(el('h2',tr('Эхо','Луна','Echo')),el('p',tr('Ночная почта','Нічна пошта','Night Post'),'sub'));
  list.append(btn(resume||done?tr('Продолжить','Продовжити','Continue'):tr('Играть','Грати','Play'),()=>begin(resume?undefined:li),'play',true),btn(tr('Выбор уровня','Вибір рівня','Levels'),()=>render('levels'),'grid'),btn(tr('Как играть','Як грати','How to play'),()=>render('help'),'help'),btn(tr('Настройки','Налаштування','Settings'),()=>render('settings'),'gear'));
  if(window.quitGame)list.append(btn(tr('Выйти из игры','Вийти з гри','Quit'),()=>window.quitGame(),'exit'));
  const prog=el('div','','prog'),bar=el('div'),fill=el('i');fill.style.width=done/LV.length*100+'%';bar.append(fill);prog.append(el('span',`${tr('Доставлено','Доставлено','Delivered')} ${done} / ${LV.length}   ★ ${total} / ${LV.length*3}`),bar);box.append(list,prog)}
 else if(v==='levels'){const panel=el('div','','panel');panel.append(el('h3',tr('Выбор уровня','Вибір рівня','Levels')));
  for(let c=page*10;c<page*10+10;c+=5){const head=el('div','','chap'),grid=el('div','','mgrid'),game=li;li=c;const name=place();li=game;
   head.append(el('span',name),el('span','★ '+stars.slice(c,c+5).reduce((a,b)=>a+(b||0),0)+' / 15'));
   for(let i=c;i<c+5;i++){const b=btn(String(i+1),()=>begin(i),null,i===li);b.title=LV[i].name;const s=stars[i]||0;b.append(el('small','★'.repeat(s)+'☆'.repeat(3-s)));grid.append(b)}panel.append(head,grid)}
  const nav=el('div','','row2');nav.append(btn('◀  '+(((page+7)%8)*10+1)+'–'+(((page+7)%8)*10+10),()=>{page=(page+7)%8;render(v)}),btn((((page+1)%8)*10+1)+'–'+(((page+1)%8)*10+10)+'  ▶',()=>{page=(page+1)%8;render(v)}));const b=back();b.classList.add('back');panel.append(nav,b);box.append(panel)}
 else if(v==='help'){const panel=el('div','','panel'),ul=el('ul','','howto');[['← →',tr('Ходить. Также A и D.','Ходити. Також A і D.','Move. Also A and D.')],[tr('Пробел','Пробіл','Space'),tr('Прыгать. Также W и стрелка вверх.','Стрибати. Також W і стрілка вгору.','Jump. Also W and Up.')],['R',tr('Записать эхо: попытка повторится рядом с вами.','Записати луну: спроба повториться поруч.','Record an echo: your run repeats beside you.')],['Z',tr('Убрать последнее эхо.','Прибрати останню луну.','Remove the last echo.')],['X',tr('Начать уровень заново.','Почати рівень заново.','Restart the level.')],['E',tr('Следующий уровень после победы.','Наступний рівень після перемоги.','Next level after winning.')],['Esc',tr('Пауза и меню.','Пауза та меню.','Pause and menu.')]].forEach(([k,t])=>{const li2=el('li');li2.append(el('b',k),el('span',t));ul.append(li2)});
  const b=back();b.classList.add('back','primary');panel.append(el('h3',tr('Как играть','Як грати','How to play')),ul,el('span',tr('Эхо держит печати, заслоняет лучи и служит ступенькой.','Луна тримає печатки, затуляє промені та служить сходинкою.','Echoes hold seals, block beams and work as steps.')),b);box.append(panel)}
 else{const panel=el('div','','panel');let sure=false;
  list.append(btn(soundText(),b=>{$('bSound').click();b.lastChild.textContent=soundText()},'sound'),
   btn(tr('Полный экран','Повний екран','Full screen'),()=>{if(typeof window.fullscreen==='function')window.fullscreen();else if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen().catch(()=>{})},'full'),
   btn(tr('Эффекты: ','Ефекти: ','Effects: ')+(fancy?tr('максимум','максимум','max'):tr('быстрые','швидкі','fast')),b=>{fancy=!fancy;try{localStorage.setItem('echo-fancy',fancy?'1':'0')}catch(e){}b.lastChild.textContent=tr('Эффекты: ','Ефекти: ','Effects: ')+(fancy?tr('максимум','максимум','max'):tr('быстрые','швидкі','fast'))},'gear'),
   btn(tr('Сбросить прогресс','Скинути прогрес','Reset progress'),b=>{if(!sure){sure=true;b.lastChild.textContent=tr('Нажмите ещё раз, чтобы стереть','Натисніть ще раз, щоб стерти','Press again to erase');return}stars=[];resume=null;try{localStorage.removeItem('echo-stars2')}catch(e){}load(0);state='menu';b.lastChild.textContent=tr('Прогресс сброшен','Прогрес скинуто','Progress reset')},'trash'),back());
  const h=el('h3',tr('Настройки','Налаштування','Settings'));h.style.marginBottom='18px';const langs=el('div','','row3');for(const[k,n]of[['ru','Русский'],['uk','Українська'],['en','English']])langs.append(btn(n,()=>{LANG=k;try{localStorage.setItem('echo-lang',k)}catch(e){}apply();render('settings')},null,LANG===k));const vol=el('label','','vol'),num=el('span'),sl=el('input');const text=()=>num.textContent=tr('Громкость: ','Гучність: ','Volume: ')+volume+'%';
  sl.type='range';sl.min=0;sl.max=100;sl.step=5;sl.value=volume;sl.oninput=()=>{setVolume(+sl.value);text()};sl.onchange=()=>beep(880,.1);text();vol.append(num,sl);panel.append(h,langs,vol,list);box.append(panel)}
 (box.querySelector('.primary')||box.querySelector('button')).focus({preventScroll:true})}
function openMenu(){if(!root.hidden)return;resume=state==='menu'?null:state;state='menu';keys.l=keys.r=keys.j=false;root.hidden=false;render('main')}

// ---- загрузка
const loader=el('div');loader.id='loader';loader.innerHTML='<canvas></canvas><div class="l"><h2></h2><p class="sub"></p><div class="bar" role="progressbar" aria-label="Загрузка"><i></i></div><p class="tip"></p></div>';document.body.append(loader);loader.querySelector('h2').textContent=tr('Эхо','Луна','Echo');loader.querySelector('.sub').textContent=tr('Ночная почта','Нічна пошта','Night Post');
const tips=[tr('Эхо повторяет ваш путь шаг в шаг.','Луна повторює ваш шлях крок у крок.','An echo repeats your path step by step.'),tr('На голову эха можно запрыгнуть.','Луні можна застрибнути на голову.','You can jump onto an echo’s head.'),tr('Короткое нажатие прыжка даёт низкий прыжок.','Коротке натискання дає низький стрибок.','Tap jump for a low hop.'),tr('Бонусный конверт приносит вторую звезду.','Бонусний конверт дає другу зірку.','The bonus letter gives a second star.')];
const t0=performance.now();let fontsReady=false,loading=true;document.fonts.ready.then(()=>fontsReady=true);setTimeout(()=>fontsReady=true,4000);
function loadFrame(t){const u=Math.min((t-t0)/2200,fontsReady?1:.9);
 scene(loader.firstChild,t,true);loader.querySelector('.bar i').style.width=u*100+'%';loader.querySelector('.tip').textContent=tips[Math.floor((t-t0)/1100)%tips.length];
 if(u<1)requestAnimationFrame(loadFrame);else{loading=false;loader.style.opacity=0;setTimeout(()=>loader.remove(),500)}}

addEventListener('keydown',e=>{
 if(loading){e.stopImmediatePropagation();return}
 if(root.hidden){if(e.code==='Escape'){e.preventDefault();openMenu()}return}
 if(e.code==='KeyF'||e.code==='F11')return;
 e.stopImmediatePropagation();
 if(e.code==='Escape'){if(view!=='main')render('main');else if(resume)begin();return}
 if(e.target.type==='range'&&(e.code==='ArrowLeft'||e.code==='ArrowRight'))return;
 const step={ArrowUp:-1,ArrowLeft:-1,ArrowDown:1,ArrowRight:1,KeyW:-1,KeyS:1}[e.code];
 if(step){e.preventDefault();const all=[...box.querySelectorAll('button,input')],i=all.indexOf(document.activeElement);all[(i+step+all.length)%all.length].focus()}
},true);
const mb=el('button',tr('Меню (Esc)','Меню (Esc)','Menu (Esc)'));mb.id='bMenu';mb.onclick=()=>{mb.blur();openMenu()};document.querySelector('.actions').prepend(mb);

// ---- победа, сообщения, тревога таймера
const toast=el('div');toast.id='toast';toast.setAttribute('role','status');document.body.append(toast);let timer;
function say(t){toast.textContent=t;toast.className='on';clearTimeout(timer);timer=setTimeout(()=>toast.className='',1600)}
const oldShow=show;show=(t,d,b,fn,low)=>{const m=d.match(/^([★☆]{3})\s+/);oldShow(t,m?d.slice(m[0].length):d,b,fn,low);document.querySelector('.stars')?.remove();
 if(m){const s=el('div','','stars');s.setAttribute('aria-label','Звёзды: '+[...m[1]].filter(c=>c==='★').length+' из 3');[...m[1]].forEach((c,i)=>{const sp=el('span','★',c==='★'?'on':'');sp.style.animationDelay=i*.18+'s';s.append(sp)});$('ovT').before(s)}};
const oldEcho=echo;echo=frozen=>{const n=ghosts.length;oldEcho(frozen);if(ghosts.length>n)say(frozen?tr('Эхо застыло в луче','Луна застигла в промені','Echo frozen in the beam'):tr('Эхо записано: ','Луну записано: ','Echo recorded: ')+ghosts.length+' / '+L.max)};
const oldTape=tape;tape=()=>{oldTape();const me=$('tape').lastElementChild;me?.classList.toggle('low-time',state==='play'&&LOOP-f<180)};
$('bEcho').onclick=e=>{echo();e.target.blur()};
$('bSound').onclick=e=>{sound=!sound;try{localStorage.setItem('echo-sound',sound?'1':'0')}catch(e){}$('bSound').textContent=soundText();beep(520);e.target.blur()};

(function anim(t){if(!loading&&!root.hidden)scene(sky,t,true);requestAnimationFrame(anim)})(0);
$('ov').hidden=true;apply();render('main');requestAnimationFrame(loadFrame);
})();
