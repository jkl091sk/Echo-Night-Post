// 80 уровней: собираются из проверенных элементов. [двери, лучи, уступ(1 эхо,2 пружина), шипы, ленты, зерно]
let LANG='ru';try{LANG=localStorage.getItem('echo-lang')||'ru'}catch(e){}
const tr=(r,u,e)=>({ru:r,uk:u,en:e})[LANG];
const AD=[['Тихий','Тихий','Silent'],['Ледяной','Крижаний','Frozen'],['Дальний','Далекий','Distant'],['Ночной','Нічний','Night'],['Срочный','Терміновий','Urgent'],['Снежный','Сніжний','Snowy'],['Тайный','Таємний','Secret'],['Полярный','Полярний','Polar']];
const NO=[['рейс','рейс','Run'],['склад','склад','Depot'],['адрес','адрес','Address'],['обход','обхід','Route'],['мост','міст','Bridge'],['тракт','тракт','Road'],['двор','двір','Yard'],['маяк','маяк','Beacon'],['пакет','пакунок','Parcel'],['финал','фінал','Finale']];
function make(i){
 let s=i*7919+13;const rnd=n=>(s=(s*48271)%2147483647)%n;
 const hard=Math.min(3,i<10?2:i<30?2+i%2:3),ledge=i%5===2?1:i%5===4?2:0;
 const need=hard-(ledge===1?1:0),nd=ledge===2?1:Math.min(need,1+rnd(2)),nl=ledge===2?(i>40?1:0):need-nd;
 const end=ledge===2?12:ledge===1?16:20;
 const list=[...Array(nd).fill('d'),...Array(nl).fill('l')];
 let free=end-5-list.reduce((a,k)=>a+(k==='d'?4:3),0);
 for(let n=0,extra=1+(i>20)+(i>50);n<extra;n++){const k=(i>8&&rnd(3)===0)?'b':'s';if(free>=4){list.push(k);free-=4}}
 for(let j=list.length-1;j>0;j--){const k=rnd(j+1);[list[j],list[k]]=[list[k],list[j]]}
 const walls=[...base],doors=[],plates=[],lasers=[],spikes=[],belts=[];let c=5;
 for(const k of list){
  if(k==='d'){const id=doors.length;plates.push({id,x:c});walls.push([c+2,1,1,7]);doors.push({id,r:[c+2,8,1,3]});c+=4}
  if(k==='l'){lasers.push(c+1);c+=3}
  if(k==='s'){spikes.push([c+1,2]);c+=4}
  if(k==='b'){belts.push([c,3,-1]);c+=4}}
 let ex=21,ey=10,spring;
 if(ledge===1){walls.push([18,8,5,3]);ex=20;ey=7}
 if(ledge===2){walls.push([16,7,7,4]);ex=20;ey=6;spring=13}
 const w=AD[Math.floor(i/10)],n=NO[i%10];
 return{get name(){return tr(w[0]+' '+n[0],w[1]+' '+n[1],w[2]+' '+n[2])},
  get hint(){return [nd&&tr('Оставьте эхо на печати.','Залиште луну на печатці.','Leave an echo on the seal.'),nl&&tr('Луч заслоняется эхом.','Промінь затуляється луною.','An echo blocks the beam.'),ledge===1&&tr('Запрыгните эху на голову.','Застрибніть луні на голову.','Jump onto an echo’s head.'),ledge===2&&tr('Пружина подбросит на полку.','Пружина підкине на полицю.','The spring reaches the shelf.')].filter(Boolean).join(' ')},
  max:nd+nl+(ledge===1?1:0),start:[3,10],exit:[ex,ey],walls,doors,plates,letter:[4+rnd(12),8],lasers,spikes,belts,spring}}
const base=[[0,0,24,1],[0,11,24,2],[0,1,1,10],[23,1,1,10]];
const LV=Array.from({length:80},(_,i)=>make(i));
