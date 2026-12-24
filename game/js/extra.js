// Улучшения исходного героя, мягкие звуки, фон
const oldHero=hero;hero=(o,color,ghost,label)=>{oldHero(o,color,ghost,label);if(ghost)return;
 const bob=Math.abs(o.vx||0)>.5?-Math.abs(Math.sin(tick*.36))*2.4:Math.sin(tick*.055)*.8;
 x.save();x.translate(o.x+12,o.y+PH);x.scale(o.face*(1+squash)*1.18,(1-squash)*1.18);x.translate(0,bob);x.lineCap='round';
 const line=(c,w,a)=>{x.strokeStyle=c;x.lineWidth=w;x.beginPath();a();x.stroke()};
 line('rgba(255,255,255,.55)',1.3,()=>x.arc(0,-31,8.5,3.7,4.5));line('rgba(255,230,160,.8)',1,()=>{x.moveTo(-8,-7.6);x.lineTo(8,-7.6)});line('rgba(190,220,255,.6)',1,()=>{x.moveTo(7,-15);x.lineTo(8.6,-9)});
 const k=(tick%160)/160;if(k<.2){x.globalAlpha=1-k*5;line('#fff',.9,()=>{x.moveTo(3.2,-39);x.lineTo(3.2,-33);x.moveTo(.2,-36);x.lineTo(6.2,-36)})}
 x.restore()};
let out,noiseBuf,vary=1,master,volume=70;
try{const v=localStorage.getItem('echo-vol');if(v!==null)volume=+v}catch(e){}
const gainOf=()=>(volume/100)**2*1.6;
function setVolume(v){volume=v;if(master)master.gain.value=gainOf();try{localStorage.setItem('echo-vol',v)}catch(e){}}
function setup(){if(out)return;ac=ac||new AudioContext();out=ac.createDynamicsCompressor();const soft=ac.createBiquadFilter();soft.type='lowpass';soft.frequency.value=7000;master=ac.createGain();master.gain.value=gainOf();out.connect(soft).connect(master).connect(ac.destination);
 // лёгкое эхо комнаты
 const dl=ac.createDelay(),fb=ac.createGain(),lp=ac.createBiquadFilter();dl.delayTime.value=.11;fb.gain.value=.28;lp.frequency.value=2500;out.wet=ac.createGain();out.wet.gain.value=.3;out.wet.connect(dl);dl.connect(lp).connect(fb).connect(dl);lp.connect(out);const d2=ac.createDelay(),g2=ac.createGain();d2.delayTime.value=.067;g2.gain.value=.5;out.wet.connect(d2).connect(g2).connect(lp);
 noiseBuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const ch=noiseBuf.getChannelData(0);for(let i=0;i<ch.length;i++)ch[i]=Math.random()*2-1}
function env(src,vol,at,dur,wet){const g=ac.createGain();g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(vol,at+.008);g.gain.exponentialRampToValueAtTime(.0001,at+dur);src.connect(g);g.connect(out);if(wet)g.connect(out.wet);src.start(at);src.stop(at+dur+.02)}
function note(f,to,dur,vol,type='sine',delay=0,wet=true){const t=ac.currentTime+delay,o=ac.createOscillator();o.type=type;o.frequency.setValueAtTime(f*vary,t);o.frequency.exponentialRampToValueAtTime(to*vary,t+dur);env(o,vol,t,dur,wet)}
function noise(f,to,dur,vol,kind='bandpass',delay=0){const t=ac.currentTime+delay,n=ac.createBufferSource(),q=ac.createBiquadFilter();n.buffer=noiseBuf;q.type=kind;q.frequency.setValueAtTime(f,t);q.frequency.exponentialRampToValueAtTime(to,t+dur);const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+dur);n.connect(q).connect(g).connect(out);n.start(t,Math.random()*.5);n.stop(t+dur+.02)}
const bell=(f,delay=0,vol=.09)=>{[[1,1,.7],[2.76,.35,.35],[5.4,.12,.18]].forEach(([m,v,d])=>note(f*m,f*m,d,vol*v,'sine',delay))};
const SFX={
 330:()=>{note(260,520,.13,.09);noise(900,2600,.12,.05);note(130,190,.1,.05)},                       // прыжок
 520:()=>{noise(300,900,.22,.12,'lowpass');note(180,240,.12,.1,'triangle');bell(1046,.08,.03)}, // ставня открылась
 240:()=>{noise(900,200,.18,.12,'lowpass');note(130,70,.16,.16)},                // ставня закрылась
 440:()=>{note(180,720,.22,.12,'triangle');note(360,1100,.18,.05,'sine',.03)},   // пружина
 140:()=>{noise(2000,200,.25,.16,'lowpass');note(300,60,.3,.12,'triangle')},     // шипы
 880:()=>{bell(1319);bell(1760,.09)},                                            // письмо
 120:()=>{note(1400,90,.3,.07,'triangle');note(700,45,.3,.06,'square');noise(5000,600,.25,.07)},              // луч
 660:()=>{[392,587,784,1175].forEach((f,i)=>note(f*.98,f,.45,.05,'sine',i*.055));noise(400,5000,.4,.03)}, // эхо
 160:()=>{note(220,200,.1,.09,'triangle');note(165,150,.16,.09,'triangle',.12)}, // нельзя
 523:()=>bell(523,0,.12),659:()=>bell(659,0,.12),784:()=>{bell(784,0,.12);bell(1047,.14,.1);[262,330,392].forEach(f=>note(f,f,.9,.035,'triangle',.14))}, // победа
 600:()=>note(900,600,.05,.07,'sine',0,false)};                                  // кнопка
const ready=()=>{if(!sound)return false;setup();ac.resume();return true};
beep=f=>{try{if(ready()){vary=[523,659,784].includes(f)?1:.97+Math.random()*.06;(SFX[f]||SFX[600])()}}catch(e){}};
// шаги по снегу и приземление
const oldDust=dust;dust=(a,b,n)=>{oldDust(a,b,n);try{if(!ready())return;if(n===2)noise(1500+Math.random()*700,700,.07,.035);if(n===10){noise(700,150,.12,.1,'lowpass');note(110,60,.09,.09)}}catch(e){}};
try{sound=localStorage.getItem('echo-sound')!=='0'}catch(e){sound=true}
const oldBack=back;back=()=>{oldBack();
 for(let a=0;a<2;a++){const g=x.createLinearGradient(0,40,0,230);g.addColorStop(0,'transparent');g.addColorStop(.5,a?'rgba(180,120,255,.13)':'rgba(80,255,200,.13)');g.addColorStop(1,'transparent');x.fillStyle=g;x.beginPath();x.moveTo(0,230);for(let q=0;q<=W;q+=40)x.lineTo(q,60+a*40+Math.sin(q*.009+tick*.01+a*2)*35);x.lineTo(W,230);x.fill()}
 for(let i=0;i<60;i++){glow((i*163)%W,(i*71)%260,2+Math.sin(tick*.04+i)*1.5,'#fff')}
 for(let i=0;i<50;i++){const s=1+i%3;x.fillStyle=`rgba(230,240,255,${.12*s})`;x.beginPath();x.arc((i*197+Math.sin(tick*.01+i)*25+W)%W,(i*89+tick*s*.25)%440,s,0,7);x.fill()}};
