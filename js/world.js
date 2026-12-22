'use strict';
/* ================= 人物 ================= */
const NPCS={
  mom:{n:'媽媽',look:{style:'bun',hair:'#6b3e26',skin:'#ffe0c7',top:'#f7a8b8',bottom:'#f7a8b8',dress:true,apron:'#fff4e0',ht:1.08,lash:true,brow:'thin'}},
  dad:{n:'爸爸',look:{style:'boy',hair:'#3b2a20',skin:'#eec39a',top:'#6fae5b',bottom:'#4a5d7a',hat:'straw',mustache:true,ht:1.12,wd:1.06,brow:'thick',noBlush:true,mouth:'grin'}},
  mayor:{n:'村長爺爺',look:{style:'bald',hair:'#e3e3e3',skin:'#f6d2b2',top:'#8c5aa8',bottom:'#4b3b5e',mustache:true,must:'#e3e3e3',glasses:true,beard:'#eeeeee',eyes:'happy',brow:'thick',browc:'#e3e3e3',wd:1.06}},
  grocer:{n:'雜貨店叔叔',look:{style:'boy',hs:'pomp',hair:'#2b2b2b',skin:'#f6d2b2',top:'#f2b84b',bottom:'#6b4b2b',apron:'#3f8a5a',ht:1.08,wd:1.14,eyes:'dot',mouth:'grin',brow:'thick',noBlush:true}},
  rancher:{n:'牧場阿姨',look:{style:'boy',hs:'curly',hair:'#a0522d',skin:'#f3c9a3',top:'#d96c4e',bottom:'#5b4636',hat:'cowboy',ht:1.06,lash:true,freckle:true}},
  friend:{n:'小海',look:{style:'boy',hair:'#2a3b6b',skin:'#e8b98f',top:'#45b0c8',bottom:'#2f4a6b',hat:'cap',capc:'#f25f5c',ht:0.94,eyes:'big',mouth:'grin'}},
};
function playerLook(g,oi){g=g||S.gender;oi=oi==null?S.outfit:oi;
  const b=g==='boy'?{style:'boy',hair:'#4a3426'}:{style:'girl',hair:'#6a3a22',bow:'#ff6f91'};
  return{skin:'#ffe0c7',...b,...OUTFITS[g][oi]};}

/* ================= 地圖 ================= */
const FARM_W=48;   // v1.7：原本 24 格寬
function mkMap(id,w,h,fill,o={}){const m={id,w,h,g:[],objs:[],warps:{},npcs:[],indoor:!!o.indoor,bgm:o.bgm||'farm',wall:o.wall||'#f6d7a7',name:o.name||''};
  for(let y=0;y<h;y++)m.g.push(new Array(w).fill(fill));return m;}
function setG(m,x,y,v){if(x>=0&&y>=0&&x<m.w&&y<m.h)m.g[y][x]=v;}
function rectG(m,x,y,w,h,v){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)setG(m,i,j,v);}
function addObj(m,o){o.w=o.w||1;o.h=o.h||1;if(o.solid===undefined)o.solid=true;m.objs.push(o);return o;}
function tree(m,x,y){addObj(m,{k:'tree',x,y});}
function warp(m,x,y,to,tx,ty,face){m.warps[x+','+y]={to,tx,ty,face};}
function finalize(m){m.grid=[];for(let y=0;y<m.h;y++)m.grid.push(new Array(m.w).fill(null));
  for(const o of m.objs){if(!o.solid&&!o.act)continue;for(let j=o.y;j<o.y+o.h;j++)for(let i=o.x;i<o.x+o.w;i++){
    if(o.door&&o.door[0]===i&&o.door[1]===j)continue;if(j>=0&&j<m.h&&i>=0&&i<m.w)m.grid[j][i]=o;}}}
function mkRoom(id,w,h,floor,doorX,out,o){const m=mkMap(id,w,h,floor,{indoor:true,...o});
  for(let x=0;x<w;x++){setG(m,x,0,'W');setG(m,x,1,'W');setG(m,x,h-1,'W');}for(let y=0;y<h;y++){setG(m,0,y,'W');setG(m,w-1,y,'W');}
  setG(m,doorX,h-1,'D');warp(m,doorX,h-1,out[0],out[1],out[2],'down');m.entry=[doorX,h-2];return m;}

const MAPS={};
function buildMaps(){
  /* ---------- 農場 ---------- */
  // v1.7：農場往右（東邊）擴大一倍，原本的東西位置都不動，右半邊留給之後擴建
  const f=mkMap('farm',FARM_W,18,'g',{bgm:'farm',name:'農場'});
  for(let x=0;x<FARM_W;x++){if(x!==11&&x!==12){tree(f,x,0);tree(f,x,17);}}
  for(let y=1;y<17;y++){tree(f,0,y);tree(f,FARM_W-1,y);}
  rectG(f,11,0,2,18,'p');rectG(f,3,6,18,1,'p');rectG(f,16,5,1,1,'p');rectG(f,13,13,7,1,'p');
  rectG(f,FIELD.x,FIELD.y,FIELD.w,FIELD.h,'f');rectG(f,13,8,3,3,'w');
  addObj(f,{k:'building',x:2,y:2,w:5,h:4,door:[4,5],wall:'#fff1d6',roof:'#e76f51',windows:[0.4,3.2],chimney:true,flowerbox:true,sign:'🏠'});
  addObj(f,{k:'shipbox',x:7,y:5,act:openShip});
  addObj(f,{k:'building',x:15,y:2,w:4,h:3,door:[16,4],wall:'#f4e1c1',roof:'#c0504d',windows:[2.3],sign:'🐔'});
  addObj(f,{k:'building',x:17,y:9,w:6,h:4,door:[19,12],wall:'#c95b4f',roof:'#7a3b2e',windows:[0.4,4.2],barnDoor:true,sign:'🐄'});
  addObj(f,{k:'sign',x:10,y:7,e:'🌱',act:()=>toast('這是我們家的田 🌱 面對土地按 O 就能種菜')});
  for(const[x,y]of[[21,5],[3,15],[8,16],[16,16],[21,15],[2,9]])tree(f,x,y);
  for(const[x,y]of[[9,3],[10,3],[14,4],[20,7],[2,13]])addObj(f,{k:'bush',x,y});
  rectG(f,21,6,22,1,'p');
  addObj(f,{k:'sign',x:25,y:5,e:'🚧',act:()=>say(null,'牌子上寫著：\n「這裡是新的空地」\n之後可以蓋新的東西喔！')});
  for(const[x,y]of[[31,2],[38,3],[44,9],[29,15],[40,15],[46,4]])tree(f,x,y);
  for(const[x,y]of[[27,2],[35,15],[45,13]])addObj(f,{k:'bush',x,y});
  addObj(f,{k:'flowers',x:33,y:2,w:3,h:1,solid:false});addObj(f,{k:'flowers',x:26,y:14,w:2,h:2,solid:false});addObj(f,{k:'flowers',x:42,y:12,w:2,h:1,solid:false});
  addObj(f,{k:'flowers',x:7,y:2,w:2,h:2,solid:false});addObj(f,{k:'flowers',x:13,y:14,w:3,h:2,solid:false});addObj(f,{k:'flowers',x:4,y:15,w:3,h:1,solid:false});
  f.npcs.push({id:'dad',x:10,y:9,face:'left'});
  /* ---------- 家 ---------- */
  const hs=mkRoom('house',12,9,'F',5,['farm',4,6],{bgm:'indoor',wall:'#f6d7a7',name:'家'});
  addObj(hs,{k:'kitchen',x:1,y:2,w:2,act:openKitchen});
  addObj(hs,{k:'shelf',x:4,y:2,act:openBook});
  addObj(hs,{k:'calendar',x:6,y:1,solid:false,act:openCalendar});
  addObj(hs,{k:'window',x:3,y:1,solid:false});addObj(hs,{k:'window',x:9,y:1,solid:false});
  addObj(hs,{k:'wardrobe',x:8,y:2,act:openWardrobe});
  addObj(hs,{k:'bed',x:10,y:2,h:2,act:()=>flow(goSleep)});
  addObj(hs,{k:'toolbox',x:1,y:5,act:openToolbox});
  addObj(hs,{k:'chest',x:1,y:6,act:()=>UI.push(new StoreBox())});
  addObj(hs,{k:'rug',x:4,y:5,w:4,h:2,solid:false,flat:true});
  addObj(hs,{k:'table',x:5,y:4,w:2});
  addObj(hs,{k:'plant',x:10,y:7});
  addObj(hs,{k:'dogbed',x:9,y:6,solid:false,flat:true,when:()=>!!(S&&S.pets&&S.pets.length)});   // v1.8 狗狗床
  hs.npcs.push({id:'mom',x:3,y:3,face:'down'});
  warp(f,4,5,'house',hs.entry[0],hs.entry[1],'up');
  /* ---------- 雞舍 ---------- */
  const cp=mkRoom('coop',10,8,'S',4,['farm',16,5],{bgm:'farm',wall:'#f0d9b5',name:'雞舍'});
  addObj(cp,{k:'trough',x:1,y:2,w:3,home:'coop',act:()=>feed('coop')});
  addObj(cp,{k:'nest',x:6,y:1,solid:false});addObj(cp,{k:'nest',x:7,y:1,solid:false});
  addObj(cp,{k:'hay',x:8,y:2});
  warp(f,16,4,'coop',cp.entry[0],cp.entry[1],'up');
  /* ---------- 牛羊屋 ---------- */
  const bn=mkRoom('barn',14,9,'S',6,['farm',19,13],{bgm:'farm',wall:'#e8c9a8',name:'牛羊屋'});
  addObj(bn,{k:'trough',x:1,y:2,w:5,home:'barn',act:()=>feed('barn')});
  addObj(bn,{k:'hay',x:10,y:2,w:2});addObj(bn,{k:'window',x:8,y:1,solid:false});addObj(bn,{k:'window',x:12,y:1,solid:false});
  warp(f,19,12,'barn',bn.entry[0],bn.entry[1],'up');
  /* ---------- 城鎮 ---------- */
  const tw=mkMap('town',26,16,'g',{bgm:'town',name:'城鎮'});
  for(let x=0;x<26;x++){tree(tw,x,0);if(x!==12&&x!==13)tree(tw,x,15);}
  for(let y=1;y<15;y++){tree(tw,0,y);tree(tw,25,y);}
  rectG(tw,2,6,22,1,'p');rectG(tw,12,7,2,9,'p');rectG(tw,8,8,10,5,'P');
  addObj(tw,{k:'building',x:2,y:2,w:5,h:4,door:[4,5],wall:'#efe4f5',roof:'#7b5ea7',windows:[0.4,3.2],sign:'🎩'});
  addObj(tw,{k:'building',x:8,y:2,w:5,h:4,door:[10,5],wall:'#fef3d8',roof:'#3f9a6a',windows:[0.4,3.2],sign:'🛒',flowerbox:true});
  addObj(tw,{k:'building',x:14,y:2,w:5,h:4,door:[16,5],wall:'#f6e2c6',roof:'#b5651d',windows:[0.4,3.2],sign:'🐮'});
  addObj(tw,{k:'building',x:20,y:2,w:5,h:4,door:[22,5],wall:'#e3f1fb',roof:'#3a7bd5',windows:[0.4,3.2],sign:'🐟',flowerbox:true});
  addObj(tw,{k:'fountain',x:12,y:9,w:2,h:2,act:()=>{toast('噴水池好漂亮 ✨');addBits('#bfe8ff',12*T+32,9*T+20,14,40,60);}});
  addObj(tw,{k:'lamp',x:8,y:7});addObj(tw,{k:'lamp',x:17,y:7});addObj(tw,{k:'lamp',x:8,y:13});addObj(tw,{k:'lamp',x:17,y:13});
  addObj(tw,{k:'bench',x:9,y:13});addObj(tw,{k:'bench',x:15,y:13});
  for(const[x,y]of[[3,10],[5,12],[21,10],[22,12],[19,14],[6,14]])tree(tw,x,y);
  addObj(tw,{k:'flowers',x:2,y:7,w:4,h:2,solid:false});addObj(tw,{k:'flowers',x:19,y:7,w:4,h:2,solid:false});
  addObj(tw,{k:'snowspot',x:16,y:10,when:()=>festToday()==='snow',act:snowAct});
  tw.npcs.push({id:'mayor',x:10,y:10,face:'down',when:()=>!!festToday()});
  warp(tw,12,15,'farm',11,1,'down');warp(tw,13,15,'farm',12,1,'down');
  warp(f,11,0,'town',12,14,'up');warp(f,12,0,'town',13,14,'up');
  const rooms=[
    ['mayorH',4,'#e6dcf0','🎩'],['store',10,'#d6ecdc','🛒'],['ranchH',16,'#f3dcc2','🐮'],['fishH',22,'#d3e7f5','🐟']];
  for(const[id,dx,wall]of rooms){const r=mkRoom(id,11,8,'F',5,['town',dx,6],{bgm:'indoor',wall});warp(tw,dx,5,id,r.entry[0],r.entry[1],'up');MAPS[id]=r;}
  const mh=MAPS.mayorH;addObj(mh,{k:'desk',x:4,y:2,w:3,act:()=>{if(festToday())say(null,'村長去廣場參加節日了！🎉');else if(typeof npcHere==='function'&&!npcHere('mayor'))say(null,'村長出去散步了，等一下就回來喔 🚶');else talk({id:'mayor'});}});
  addObj(mh,{k:'shelf',x:1,y:2});addObj(mh,{k:'plant',x:9,y:2});addObj(mh,{k:'rug',x:3,y:4,w:5,h:2,solid:false,flat:true});addObj(mh,{k:'window',x:8,y:1,solid:false});
  mh.npcs.push({id:'mayor',x:5,y:3,face:'down',when:()=>!festToday()});
  const st=MAPS.store;addObj(st,{k:'counter',x:3,y:3,w:5,goods:['🥕','🍞','🌱'],act:()=>talk({id:'grocer'})});
  addObj(st,{k:'goods',x:1,y:1,w:3,solid:false,items:['🌱','🥕','🍅','🎃','🍓','🌽']});addObj(st,{k:'goods',x:7,y:1,w:3,solid:false,items:['🍞','🍪','🍰','👕','🧺','🥛']});
  addObj(st,{k:'crate',x:1,y:5,e:'🥬'});addObj(st,{k:'crate',x:9,y:5,e:'🍎'});st.npcs.push({id:'grocer',x:5,y:2,face:'down'});
  const rh=MAPS.ranchH;addObj(rh,{k:'counter',x:3,y:3,w:5,goods:['🥚','🥛'],act:()=>talk({id:'rancher'})});
  addObj(rh,{k:'hay',x:1,y:2});addObj(rh,{k:'hay',x:9,y:2});addObj(rh,{k:'window',x:3,y:1,solid:false});addObj(rh,{k:'window',x:7,y:1,solid:false});addObj(rh,{k:'crate',x:1,y:5,e:'🥚'});
  rh.npcs.push({id:'rancher',x:5,y:2,face:'down'});
  const fh=MAPS.fishH;addObj(fh,{k:'counter',x:3,y:3,w:5,goods:['🐟','🦀'],act:()=>talk({id:'friend'})});
  addObj(fh,{k:'frames',x:2,y:1,w:7,solid:false,act:showRubbings});addObj(fh,{k:'tank',x:9,y:4,h:2});addObj(fh,{k:'crate',x:1,y:5,e:'🎣'});
  fh.npcs.push({id:'friend',x:5,y:2,face:'down'});
  /* ---------- 後山 ---------- */
  const mt=mkMap('mountain',24,18,'g',{bgm:'mountain',name:'後山'});
  for(let x=0;x<24;x++){if(x!==11&&x!==12)tree(mt,x,0);tree(mt,x,17);}
  for(let y=1;y<17;y++){tree(mt,0,y);tree(mt,23,y);}
  rectG(mt,11,0,2,7,'p');rectG(mt,6,7,7,1,'p');rectG(mt,6,8,2,2,'p');
  rectG(mt,1,10,22,1,'s');rectG(mt,1,11,22,2,'w');rectG(mt,1,13,22,1,'s');rectG(mt,6,11,2,2,'b');rectG(mt,6,10,2,1,'p');rectG(mt,6,13,2,1,'p');
  for(const[x,y]of[[3,3],[5,2],[8,4],[15,3],[18,2],[20,5],[16,7],[3,7],[20,8],[2,15],[9,15],[14,15],[18,14],[21,15],[4,5],[17,5]])tree(mt,x,y);
  addObj(mt,{k:'rock',x:14,y:5});addObj(mt,{k:'rock',x:9,y:8});addObj(mt,{k:'bush',x:2,y:2});addObj(mt,{k:'bush',x:21,y:3});
  addObj(mt,{k:'sign',x:13,y:2,e:'🎣',act:()=>toast('往下走有河 🏞️ 面對水按 O 就能釣魚')});
  addObj(mt,{k:'flowers',x:14,y:8,w:3,h:1,solid:false});addObj(mt,{k:'flowers',x:3,y:14,w:3,h:2,solid:false});
  warp(mt,11,0,'farm',11,16,'up');warp(mt,12,0,'farm',12,16,'up');
  warp(f,11,17,'mountain',11,1,'down');warp(f,12,17,'mountain',12,1,'down');
  Object.assign(MAPS,{farm:f,house:hs,coop:cp,barn:bn,town:tw,mountain:mt});
  if(typeof buildMoreMaps==='function')buildMoreMaps();
  for(const m of Object.values(MAPS))finalize(m);
}

/* ================= 存檔資料 ================= */
let S=null;
function newState(gender){
  const s={v:1,gender,outfit:0,owned:[0],money:20,year:1,season:0,day:1,total:1,bag:{},box:{},water:WATER_MAX,
    field:Array.from({length:FIELD.w*FIELD.h},()=>({s:0,c:null,g:0,w:false,r:false})),animals:[],eggs:[],coopFed:false,barnFed:false,ship:{},
    pets:[],dogfood:0,stickers:{},sdup:{},mg:{},evst:{},sgift:{},
    stats:{harv:0,fish:0},seen:{crop:{},fish:{},animal:{}},rubbings:[],friend:{h:0,last:0},
    tut:{intro:false,seeds:false,watered:false,harvested:false,shipped:false},fest:{},snow:0,fishDay:0,fishN:0,forage:[],map:'house',x:3,y:4,face:'up',
    vehicles:[],riding:null,mine:null,nf:null,nb:{h:0,last:0,help:0},pals:{yu:{h:0,last:0},qing:{h:0,last:0}},bday:null,bdGot:{},hw:{},helper:null,helpRot:null,clock:360,remind:0,weather:null};
  spawnForage(s);return s;}
function normalize(d){const base=newState(d.gender||'boy');const s=Object.assign(base,d);
  s.tut=Object.assign(base.tut,d.tut||{});s.stats=Object.assign({harv:0,fish:0,ore:0},d.stats||{});s.nb=Object.assign(base.nb,d.nb||{});s.pals=Object.assign(base.pals,d.pals||{});s.seen=Object.assign({crop:{},fish:{},animal:{}},d.seen||{});
  if(!MAPS[s.map]){s.map='house';s.x=3;s.y=4;}return s;}
const festToday=()=>S?((FEST[S.season]||{})[S.day]||null):null;
const festKey=()=>S?`${S.year}-${S.season}-${S.day}`:'';
const count=id=>S.bag[id]||0;
const bagTypes=()=>Object.keys(S.bag).length;
const canAdd=id=>S.bag[id]>0||bagTypes()<BAG_MAX;
function addItem(id,n=1){if(!canAdd(id))return false;S.bag[id]=Math.min(999,(S.bag[id]||0)+n);return true;}
function takeItem(id,n=1){if((S.bag[id]||0)<n)return false;S.bag[id]-=n;if(S.bag[id]<=0)delete S.bag[id];return true;}
function bagList(src){src=src||S.bag;return Object.keys(src).sort((a,b)=>(CAT_ORDER[ITEMS[a].cat]-CAT_ORDER[ITEMS[b].cat])||a.localeCompare(b));}
const shipTotal=()=>Object.entries(S.ship).reduce((s,[id,n])=>s+ITEMS[id].price*n,0);
const nChick=()=>S.animals.filter(a=>a.t==='chicken').length;
const nBarn=()=>S.animals.filter(a=>a.t!=='chicken').length;

function freeTiles(m,code){const out=[];for(let y=1;y<m.h-1;y++)for(let x=1;x<m.w-1;x++){if(m.g[y][x]!==code||m.grid[y][x]||m.warps[x+','+y])continue;
  if(m.entry&&x===m.entry[0]&&y===m.entry[1])continue;out.push([x,y]);}return out;}
function spawnForage(s){const m=MAPS.mountain;if(!m)return;const tiles=freeTiles(m,'g').filter(([x,y])=>y>=2&&!(x>=10&&x<=13&&y<=3));s.forage=[];
  const ids=FORAGE_BY_S[s.season];for(let i=0;i<4&&tiles.length;i++){const[x,y]=tiles.splice(ri(0,tiles.length-1),1)[0];s.forage.push({x,y,id:pick(ids)});}}
function coopFreeTiles(){return freeTiles(MAPS.coop,'S').filter(([x,y])=>!S.eggs.some(e=>e[0]===x&&e[1]===y));}

function advanceDay(){
  const rep={income:0,auto:0,withered:0,eggs:0,milk:0,wool:0,newSeason:false};
  if(typeof beforeAdvance==='function')beforeAdvance();
  for(const t of S.field){if(t.c&&!t.r&&t.w){t.g++;if(t.g>=CROPS[t.c].days)t.r=true;}t.w=false;}
  if(S.coopFed){const free=coopFreeTiles();for(let i=S.eggs.length;i<nChick()&&free.length;i++){S.eggs.push(free.splice(ri(0,free.length-1),1)[0]);rep.eggs++;}}
  if(S.barnFed){for(const a of S.animals){if(a.t==='cow'&&!a.ready){a.ready=true;rep.milk++;}
    if(a.t==='sheep'&&!a.ready){a.wd=(a.wd||0)+1;if(a.wd>=3){a.ready=true;a.wd=0;rep.wool++;}}}}
  S.coopFed=false;S.barnFed=false;
  for(const[id,n]of Object.entries(S.ship))rep.income+=ITEMS[id].price*n;S.ship={};S.money+=rep.income;
  S.day++;S.total++;S.clock=6*60;
  if(S.day>30){S.day=1;S.season=(S.season+1)%4;if(S.season===0)S.year++;rep.newSeason=true;
    for(const t of S.field){if(t.c){if(t.r){rep.auto+=CROPS[t.c].price;t.c=null;t.r=false;t.g=0;}else{t.c=null;t.g=0;t.s=2;rep.withered++;}}}
    S.money+=rep.auto;}
  S.snow=0;spawnForage(S);if(typeof afterAdvance==='function')afterAdvance(rep);return rep;
}

/* ================= 執行中的世界 ================= */
const G={mode:'boot',map:null,player:{tx:0,ty:0,px:0,py:0,face:'down',moving:false,t:0,fromX:0,fromY:0,toX:0,toY:0,phase:0,pendO:false},
  cam:{x:0,y:0},parts:[],actors:[],helper:null,fishing:null,time:0,slot:1,busy:0,fwT:0,snowT:0};
function activeNpcs(m){return typeof schedNpcs==='function'?schedNpcs(m):m.npcs.filter(n=>!n.when||n.when());}   // v1.8：改由 sched.js 決定誰在這裡
function npcAt(m,x,y){return activeNpcs(m).find(n=>(n.x===x&&n.y===y)||(n.mv&&n.ox===x&&n.oy===y))||null;}
function helperAt(x,y){const H=G.helper;return!!H&&((H.x===x&&H.y===y)||(H.mv&&H.ox===x&&H.oy===y));}
function actorAt(x,y,skip){return G.actors.find(a=>a!==skip&&((a.tx===x&&a.ty===y)||(a.moving&&a.nx===x&&a.ny===y)))||null;}
function itemOnGround(m,x,y){
  if(m.id==='coop'){const i=S.eggs.findIndex(e=>e[0]===x&&e[1]===y);if(i>=0)return{kind:'egg',i};}
  if(m.id==='mountain'){const i=S.forage.findIndex(f=>f.x===x&&f.y===y);if(i>=0)return{kind:'forage',i};}
  if(m.id==='town'&&S.hunt&&S.hunt.key===festKey()){const i=S.hunt.spots.findIndex(s=>!s[2]&&s[0]===x&&s[1]===y);if(i>=0)return{kind:'hunt',i};}
  return null;}
function solidAt(m,x,y){if(x<0||y<0||x>=m.w||y>=m.h)return true;const g=m.g[y][x];if(g==='w'||g==='W')return true;
  const o=m.grid[y][x];if(o&&o.solid&&(!o.when||o.when()))return true;if(npcAt(m,x,y)||helperAt(x,y))return true;return false;}
function walkable(m,x,y){if(solidAt(m,x,y))return false;if(actorAt(x,y))return false;if(itemOnGround(m,x,y))return false;return true;}
const inField=(x,y)=>x>=FIELD.x&&x<FIELD.x+FIELD.w&&y>=FIELD.y&&y<FIELD.y+FIELD.h;
const fieldAt=(x,y)=>S.field[(y-FIELD.y)*FIELD.w+(x-FIELD.x)];

function mkActor(t,x,y,ref){return{t,ref,tx:x,ty:y,nx:x,ny:y,px:x*T,py:y*T,moving:false,fx:x,fy:y,mt:0,flip:Math.random()<.5,ph:Math.random(),timer:rnd(0.5,3),
  col:t==='rabbit'?pick(['#f2ebe3','#c8a27a','#e6e1da']):null,petDay:0};}
function buildActors(){G.actors=[];const m=G.map;
  if(m.id==='coop'||m.id==='barn'){const tiles=freeTiles(m,'S').filter(([x,y])=>!itemOnGround(m,x,y));
    for(const a of S.animals){if(ANIMALS[a.t].home!==m.id||!tiles.length)continue;const[x,y]=tiles.splice(ri(0,tiles.length-1),1)[0];G.actors.push(mkActor(a.t,x,y,a));}}
  if(m.id==='mountain'){const tiles=freeTiles(m,'g').filter(([x,y])=>y>=3&&!itemOnGround(m,x,y));
    for(const t of['rabbit','rabbit','squirrel','bird','bird']){if(S.season===3&&t==='bird')continue;if(!tiles.length)break;const[x,y]=tiles.splice(ri(0,tiles.length-1),1)[0];G.actors.push(mkActor(t,x,y,null));}}
  if(typeof buildMoreActors==='function')buildMoreActors(m);
}
function actorCanGo(m,a,x,y){if(x<1||y<1||x>=m.w-1||y>=m.h-1)return false;const want=(m.id==='mountain'||m.id==='east')?'g':'S';if(m.g[y][x]!==want)return false;
  if(m.grid[y][x]||m.warps[x+','+y])return false;if(m.entry&&x===m.entry[0]&&y===m.entry[1])return false;
  const p=G.player;if((p.tx===x&&p.ty===y)||(p.moving&&p.toX===x&&p.toY===y))return false;
  if(actorAt(x,y,a)||itemOnGround(m,x,y)||npcAt(m,x,y))return false;return true;}
function updActors(dt){const m=G.map;for(const a of G.actors){a.ph+=dt*(a.moving?2.6:0.6);
  if(a.moving){a.mt+=dt/(a.t==='cow'?0.6:0.42);const k=Math.min(1,a.mt);a.px=lerp(a.fx,a.nx,k)*T;a.py=lerp(a.fy,a.ny,k)*T;if(a.mt>=1){a.moving=false;a.tx=a.nx;a.ty=a.ny;}}
  else{a.timer-=dt;if(a.timer<=0){a.timer=rnd(1.2,4);const d=pick(['up','down','left','right']);const[dx,dy]=DIRV[d];const nx=a.tx+dx,ny=a.ty+dy;
    if(actorCanGo(m,a,nx,ny)){a.fx=a.tx;a.fy=a.ty;a.nx=nx;a.ny=ny;a.mt=0;a.moving=true;if(dx)a.flip=dx>0;}}a.px=a.tx*T;a.py=a.ty*T;}}}

/* ================= 粒子特效 ================= */
function addFloatItem(id,x,y){G.parts.push({k:'item',id,x,y,vx:0,vy:-26,life:1.1,max:1.1});}
function addEmo(ch,x,y,n=1){for(let i=0;i<n;i++)G.parts.push({k:'emo',ch,x:x+rnd(-6,6),y:y+rnd(-4,4),vx:rnd(-8,8),vy:rnd(-34,-20),life:1,max:1});}
function addBits(col,x,y,n,spd=40,grav=120){for(let i=0;i<n;i++)G.parts.push({k:'bit',col,x,y,vx:rnd(-1,1)*spd,vy:rnd(-1.2,-0.3)*spd,g:grav,life:rnd(0.4,0.7),max:0.7,r:rnd(1.2,2.4)});}
function addFirework(x,y){const col=pick(['#ff6b6b','#ffd166','#7bdff2','#b28dff','#9ef01a','#ff9ff3']);
  for(let i=0;i<30;i++){const a=i/30*Math.PI*2,sp=rnd(40,70);G.parts.push({k:'bit',col,x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,g:30,life:rnd(0.9,1.4),max:1.4,r:1.8,glow:true});}SND.fx('firework');}
function updParts(dt){for(const p of G.parts){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.g)p.vy+=p.g*dt;}G.parts=G.parts.filter(p=>p.life>0);}
function festFx(dt){const m=G.map,f=festToday();
  if(m.id==='town'&&(f==='fire'||f==='nye')){G.fwT-=dt;if(G.fwT<=0){G.fwT=rnd(0.7,1.5);addFirework(G.cam.x+rnd(60,VW*T-60),G.cam.y+rnd(30,140));}}
  if(!m.indoor&&m.id==='town'&&f==='flower'){G.snowT-=dt;if(G.snowT<=0){G.snowT=0.3;   // 花朵節的花瓣（下雪改由 weather.js 畫）
    const petal=true;G.parts.push({k:'bit',col:petal?pick(['#ffc4dc','#ffe08a','#fff']):'#ffffff',x:G.cam.x+rnd(0,VW*T),y:G.cam.y-4,vx:rnd(-10,10),vy:rnd(14,26),g:0,life:7,max:7,r:petal?2.2:rnd(1.2,2.2),flake:true});}}
}
