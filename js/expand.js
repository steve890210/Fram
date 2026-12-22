'use strict';
/* =====================================================================
   擴充內容 v1.2
   - 新地圖：西邊住宅區（車行、小宇家、小晴家、空屋）、東邊鄰居農場、礦山與礦坑
   - 車子（騎上去走路快一點點）、挖礦（6×6，每天重新長）
   - 同學好感度與幫忙澆水、鄰居農場互助、生日、現實節日
   - 新衣服 15 套、新種子 8 種、新食譜 5 道、選擇數量
   ===================================================================== */

/* ---------- 新作物（每季多 2 種，價格照「收成＝種子 1.5～1.8 倍」） ---------- */
const NEW_CROPS={
  potato:{n:'馬鈴薯',s:0,cost:3,days:3,price:5,e:'🥔',leaf:'#5aa04a'},
  pea:{n:'豌豆',s:0,cost:2,days:2,price:3,draw:'pea',leaf:'#6dbb45'},
  cucumber:{n:'小黃瓜',s:1,cost:2,days:2,price:3,e:'🥒',leaf:'#3f9b4b'},
  pepper:{n:'青椒',s:1,cost:4,days:4,price:7,e:'🫑',leaf:'#3f9b4b'},
  peanut:{n:'花生',s:2,cost:3,days:3,price:5,e:'🥜',leaf:'#5aa04a'},
  grape:{n:'葡萄',s:2,cost:4,days:4,price:7,e:'🍇',leaf:'#4f8f43',tall:true},
  broccoli:{n:'青花菜',s:3,cost:3,days:3,price:5,e:'🥦',leaf:'#3c9447'},
  onion:{n:'洋蔥',s:3,cost:2,days:2,price:3,e:'🧅',leaf:'#6dbb45'},
};
Object.assign(CROPS,NEW_CROPS);
for(const[k,v]of Object.entries(NEW_CROPS)){
  ITEMS[k]={n:v.n,cat:'crop',price:v.price,e:v.e,draw:v.draw};
  ITEMS['seed_'+k]={n:v.n+'種子',cat:'seed',price:0,noShip:true,draw:'seed',of:k};
}

/* ---------- 礦石、料理、節日物品 ---------- */
Object.assign(ITEMS,{
  stone:{n:'石頭',cat:'ore',price:1,draw:'ore',col:'#a7a9ac'},
  ore_cu:{n:'銅礦',cat:'ore',price:3,draw:'ore',col:'#9c6a45',fleck:'#f0a060'},
  ore_ag:{n:'銀礦',cat:'ore',price:5,draw:'ore',col:'#7f8a94',fleck:'#ffffff'},
  ore_au:{n:'金礦',cat:'ore',price:8,draw:'ore',col:'#7a6a48',fleck:'#ffd23f'},
  mash:{n:'馬鈴薯泥',cat:'dish',price:11,draw:'mash',food:true},
  curry:{n:'蔬菜咖哩',cat:'dish',price:9,e:'🍛',food:true},
  ptoast:{n:'花生吐司',cat:'dish',price:10,e:'🥪',food:true},
  bsoup:{n:'青花菜濃湯',cat:'dish',price:11,e:'🥘',food:true},
  jelly:{n:'葡萄果凍',cat:'dish',price:11,draw:'jelly',food:true},
  zongzi:{n:'粽子',cat:'snack',price:3,draw:'zongzi',food:true},
  candy:{n:'糖果',cat:'snack',price:1,e:'🍬',food:true},
  pie:{n:'蘋果派',cat:'snack',price:6,e:'🥧',food:true},
  balloon:{n:'氣球',cat:'other',price:0,noShip:true,e:'🎈'},
});
CAT_ORDER.ore=4.5;
RECIPES.push({out:'mash',in:['potato','milk']},{out:'curry',in:['potato','carrot']},{out:'ptoast',in:['peanut','bread']},
  {out:'bsoup',in:['broccoli','milk']},{out:'jelly',in:['grape','egg']});

/* ---------- 新人物 ---------- */
Object.assign(NPCS,{
  bikeman:{n:'車行叔叔',look:{style:'boy',hs:'buzz',hair:'#2b2b2b',skin:'#f6d2b2',top:'#3f9ad8',bottom:'#2d3a4a',apron:'#6b6f78',ht:1.12,beard:'#3a3a3a',brow:'thick',noBlush:true,eyes:'dot'}},
  yu:{n:'小宇',look:{style:'boy',hs:'spiky',hair:'#2b1d14',skin:'#ffe0c7',top:'#3f9ad8',bottom:'#2d3a4a',tee:true,shorts:true,ht:0.9,eyes:'big',freckle:true,mouth:'grin'}},
  yudad:{n:'小宇爸爸',look:{style:'boy',hs:'side',hair:'#2b1d14',skin:'#f6d2b2',top:'#6b8fd6',bottom:'#3b3b3b',glasses:true,ht:1.14,wd:0.94,brow:'thin',noBlush:true}},
  yumom:{n:'小宇媽媽',look:{style:'boy',hs:'bob',hair:'#4a3426',skin:'#ffe0c7',top:'#f2a65a',bottom:'#f2a65a',dress:true,ht:1.05,lash:true,eyes:'happy'}},
  qing:{n:'小晴',look:{style:'boy',hs:'braids',hair:'#2b2b2b',skin:'#ffe0c7',top:'#ffffff',bottom:'#b28dff',bib:true,dress:true,bow:'#b28dff',ht:0.9,eyes:'big',lash:true}},
  qingdad:{n:'小晴爸爸',look:{style:'boy',hs:'bang',hair:'#3b2a20',skin:'#f6d2b2',top:'#7cc576',bottom:'#4a5d7a',beard:'#3b2a20',ht:1.1,wd:1.1,eyes:'happy',brow:'thick',noBlush:true}},
  qingmom:{n:'小晴媽媽',look:{style:'boy',hs:'long',hair:'#5a3a2a',skin:'#ffe0c7',top:'#e9a6d8',bottom:'#e9a6d8',dress:true,ht:1.06,lash:true,flower:true}},
  afu:{n:'阿福伯',look:{style:'bald',hair:'#d9d9d9',skin:'#d9a77c',top:'#8a9a5b',bottom:'#5b4636',hat:'straw',mustache:true,must:'#d9d9d9',wd:1.12,eyes:'happy',brow:'thick',browc:'#d9d9d9',mouth:'grin',noBlush:true}},
  he:{n:'小禾',look:{style:'boy',hs:'pony',hair:'#6b3e26',skin:'#ffe0c7',top:'#f5c542',bottom:'#5c8a3a',bow:'#5c8a3a',ht:0.92,eyes:'big',freckle:true}},
});
WILD_INFO.dog='旺財';

/* ---------- 新衣服 15 套（送的 10 套＋雜貨店 5 套） ---------- */
const NEW_OUTFITS=[
  ['yu','小宇同款運動服',{top:'#3f9ad8',bottom:'#2d3a4a',tee:true,shorts:true},null,'小宇好感度滿 10，去找他的爸媽 ❤️'],
  ['qing','小晴同款背帶裙',{top:'#ffffff',bottom:'#b28dff',bib:true,dress:true},null,'小晴好感度滿 10，去找她的爸媽 ❤️'],
  ['miner','小礦工裝',{top:'#f28c28',bottom:'#4a5d7a',coat:true,hat:'helmet',hatc:'#f5c542'},null,'累計挖到 30 顆礦石，去找車行叔叔 ⛏️'],
  ['rider','單車騎士裝',{top:'#3fb27f',bottom:'#2d3a4a',tee:true,shorts:true,hat:'bikehelmet',hatc:'#3f9ad8'},null,'在車行買第一台車 🚲'],
  ['apron','小農夫圍裙裝',{top:'#ffffff',bottom:'#6b8f3a',apron:'#c8a46a',hat:'straw'},null,'阿福伯好感度滿 10 🌾'],
  ['party','生日派對裝',{top:'#ffd166',bottom:'#3f9ad8',tee:true,hat:'party',hatc:'#ff6f91'},{top:'#ffd166',bottom:'#ff8fb1',tee:true,dress:true,hat:'party',hatc:'#3f9ad8'},'生日當天早上 🎂'],
  ['tang','新年紅色唐裝',{top:'#c0392b',bottom:'#2d3a4a',coat:true,tang:true},null,'新年（春天 1 日）早上 🧧'],
  ['pumpkin','萬聖節南瓜裝',{top:'#f28c28',bottom:'#3b2a20',knit:'jack',hat:'beanie',hatc:'#f28c28',topper:'stem',nopom:true},null,'萬聖節收集 5 顆糖果 🍬'],
  ['santa','聖誕紅帽裝',{top:'#c0392b',bottom:'#c0392b',coat:true,trim:true,hat:'santa'},null,'聖誕節（冬天 25 日）早上 🎄'],
  ['nye','跨年煙火裝',{top:'#2d3a4a',bottom:'#2d3a4a',knit:'stars',hat:'party',hatc:'#f5c542'},null,'跨年夜（冬天 30 日）去找村長 🎆'],
  ['sailor','水手服',{top:'#ffffff',bottom:'#2d4a8a',tee:true,sailor:true,hat:'sailor'},{top:'#ffffff',bottom:'#2d4a8a',tee:true,sailor:true,dress:true,hat:'sailor'},'雜貨店可以買',60],
  ['denim','牛仔吊帶褲',{top:'#f7d9a8',bottom:'#3d6fb0',bib:true},{top:'#f7d9a8',bottom:'#3d6fb0',bib:true,dress:true},'雜貨店可以買',70],
  ['bear','小熊連帽衣',{top:'#a0693f',bottom:'#6b4a33',hood:true,bear:true},null,'雜貨店可以買',100],
  ['stripe','條紋 T 恤短褲',{top:'#ffffff',bottom:'#3f9ad8',knit:'stripe2',stripeC:'#2d4a8a',tee:true,shorts:true},null,'雜貨店可以買',80],
  ['raincoat','雨衣雨鞋',{top:'#3f9ad8',bottom:'#3f9ad8',coat:true,hat:'rain',hatc:'#3f9ad8',shoe:'#f5c542'},null,'雜貨店可以買',90],
];
const OF={};const SHOP_OUTFITS=[];
for(const[key,n,boy,girl,hint,price]of NEW_OUTFITS){const i=OUTFITS.boy.length;OF[key]=i;
  OUTFITS.boy.push({n,...boy});OUTFITS.girl.push({n,...(girl||boy)});OUTFIT_HINT.push(hint);
  if(price){OUTFIT_PRICE[i]=price;SHOP_OUTFITS.push(i);}}
const own=i=>S.owned.includes(i);
function grant(i){if(own(i))return false;S.owned.push(i);return true;}

/* ---------- 節日（加入現實節日） ---------- */
Object.assign(FEST[0],{1:'newyear',4:'children',22:'mother'});
Object.assign(FEST[1],{8:'father',16:'dragon'});
Object.assign(FEST[2],{20:'thanks',30:'halloween'});
Object.assign(FEST[3],{25:'xmas',30:'nye'});
Object.assign(FEST_INFO,{newyear:{n:'新年',e:'🧧'},children:{n:'兒童節',e:'🎈'},mother:{n:'母親節',e:'💐'},father:{n:'父親節',e:'👔'},
  dragon:{n:'端午節',e:'🐉'},thanks:{n:'感恩節',e:'🦃'},halloween:{n:'萬聖節',e:'🎃'},xmas:{n:'聖誕節',e:'🎄'},nye:{n:'跨年夜',e:'🎆'}});
DARK_FEST.add('halloween');DARK_FEST.add('nye');
Object.assign(GIFT_FEST,{
  children:{lines:['今天是「兒童節」！🎈\n小朋友最大！','送你一個氣球和兩片餅乾 🎈🍪'],items:[['balloon',1],['cookie',2]]},
  dragon:{lines:['今天是「端午節」！🐉\n大家在河邊划龍舟喔！','送你 2 顆粽子 🍙'],items:[['zongzi',2]]},
});

/* ---------- 車子 ---------- */
const VEHICLES={
  scooter_r:{n:'紅色滑板車',type:'scooter',col:'#e5534b',cost:{ore_cu:10},money:30,t:0.185,lift:3},
  scooter_b:{n:'藍色滑板車',type:'scooter',col:'#3f9ad8',cost:{ore_cu:10},money:30,t:0.185,lift:3},
  tri_y:{n:'小黃三輪車',type:'tri',col:'#f5c542',cost:{ore_cu:12,ore_ag:10},money:60,t:0.175,lift:5},
  tri_p:{n:'粉紅三輪車',type:'tri',col:'#ff8fb1',cost:{ore_cu:12,ore_ag:10},money:60,t:0.175,lift:5},
  tri_g:{n:'綠色三輪車',type:'tri',col:'#5fae55',cost:{ore_cu:12,ore_ag:10},money:60,t:0.175,lift:5},
  bike_b:{n:'小藍腳踏車',type:'bike',col:'#3f9ad8',cost:{ore_cu:15,ore_ag:12,ore_au:10},money:100,t:0.165,lift:6},
  bike_r:{n:'小紅腳踏車',type:'bike',col:'#e5534b',cost:{ore_cu:15,ore_ag:12,ore_au:10},money:100,t:0.165,lift:6},
  bike_s:{n:'閃電銀腳踏車',type:'bike',col:'#aab4bd',cost:{ore_cu:15,ore_ag:12,ore_au:10},money:100,t:0.165,lift:6},
};
const VEH_TYPE_N={scooter:'滑板車',tri:'三輪車',bike:'腳踏車'};
function moveTime(){const v=S&&S.riding&&VEHICLES[S.riding];return v?v.t:MOVE_T;}
function drawVehicle(c,x,y,id,face,phase,layer){
  const V=VEHICLES[id];if(!V)return;c.save();c.translate(x,y);
  const side=face==='left'||face==='right';if(face==='right')c.scale(-1,1);
  const wheel=(wx,wy,r)=>{circ(c,wx,wy,r,'#2f2f35');circ(c,wx,wy,r*0.42,'#c9ced6');const a=phase*Math.PI*2;line(c,wx,wy,wx+Math.cos(a)*r*0.8,wy+Math.sin(a)*r*0.8,'#c9ced6',0.8);};
  if(side&&layer==='back'){
    if(V.type==='scooter'){wheel(-10,-3,3);wheel(10,-3,3);box(c,-12,-7,24,3,1.5,V.col);line(c,-10,-6,-8,-26,'#6b6f78',1.8);line(c,-11,-26,-5,-26,'#333',2.4);}
    if(V.type==='tri'){wheel(-10,-5,5.2);wheel(10,-3,3.2);line(c,-10,-5,9,-8,V.col,2.8);box(c,3,-13,9,3,1.5,'#333');line(c,-10,-5,-9,-24,V.col,2);line(c,-12,-24,-6,-24,'#333',2.4);box(c,10,-13,7,6,1.5,V.col);}
    if(V.type==='bike'){wheel(-10,-5,5.6);wheel(10,-5,5.6);circ(c,14,-2,2,'#2f2f35');c.strokeStyle=V.col;c.lineWidth=2.4;c.lineCap='round';c.beginPath();
      c.moveTo(-10,-5);c.lineTo(-3,-15);c.lineTo(8,-15);c.lineTo(10,-5);c.moveTo(-3,-15);c.lineTo(2,-5);c.lineTo(10,-5);c.stroke();
      line(c,-3,-15,-6,-25,V.col,2);line(c,-9,-25,-3,-25,'#333',2.4);box(c,4,-18,8,3,1.5,'#333');}
  }
  if(!side){
    if(layer==='back'){if(V.type==='tri'){ell(c,-8,-2,2.2,3.6,'#2f2f35');ell(c,8,-2,2.2,3.6,'#2f2f35');line(c,-8,-4,8,-4,V.col,2.4);}
      if(V.type==='bike'){ell(c,-7,-1,1.5,2.3,'#2f2f35');ell(c,7,-1,1.5,2.3,'#2f2f35');}
      ell(c,0,-2,2.4,4.2,'#2f2f35');box(c,-2,-10,4,8,1.5,V.col);
      if(face==='up'){line(c,0,-8,0,-22,'#6b6f78',1.8);line(c,-8,-22,8,-22,'#333',2.4);}}
    if(layer==='front'&&face==='down'){line(c,0,-8,0,-19,'#6b6f78',1.8);line(c,-8,-19,8,-19,'#333',2.4);circ(c,-8,-19,1.6,V.col);circ(c,8,-19,1.6,V.col);
      if(V.type==='tri')box(c,-5,-15,10,6,2,V.col);}
  }
  c.restore();}
function drawPlayerFull(c,p){const x=p.px+16,y=p.py+30,look=playerLook();
  if(!S||!S.riding||!VEHICLES[S.riding]){drawChar(c,x,y,look,p.face,p.phase,p.moving);return;}
  const V=VEHICLES[S.riding];drawVehicle(c,x,y,S.riding,p.face,p.phase,'back');drawChar(c,x,y-V.lift,look,p.face,0,false);drawVehicle(c,x,y,S.riding,p.face,p.phase,'front');}
const VEHC={};
function vehicleURL(id){if(!VEHC[id]){const cv=document.createElement('canvas');cv.width=cv.height=96;const c=cv.getContext('2d');c.translate(48,70);c.scale(2.4,2.4);drawVehicle(c,0,0,id,'left',0,'back');VEHC[id]=cv.toDataURL();}return VEHC[id];}
function vehicleBagItems(){return(S.vehicles||[]).map(v=>({icon:vehicleURL(v),label:VEHICLES[v].n,sub:S.riding===v?'🚲 騎乘中':'',veh:v}));}
function vehicleDesc(v){return S.riding===v?`${VEHICLES[v].n}：按 O 下車`:`${VEHICLES[v].n}：按 O 騎上去，走路會快一點點`;}
function toggleRide(v,m){if(S.riding===v){S.riding=null;SND.fx('select');toast('下車了 🚶');m.draw();return;}
  if(G.map.indoor){SND.fx('error');toast('在屋子裡不能騎車喔，到外面再騎吧');return;}
  S.riding=v;SND.fx('ride');toast(`騎上 ${VEHICLES[v].n} 了！🚲`);m.draw();}
function onMapLoad(id){if(S&&S.riding&&MAPS[id].indoor){S.riding=null;toast('進屋子了，先下車喔 🚲');}if(id==='cave')ensureMine();if(id==='east')ensureNf();if(id==='farm')spawnHelper();}
const costHTML=cost=>Object.entries(cost).map(([id,n])=>`${ing(id)}×${n}（${count(id)}）`).join(' ');

/* ---------- 地圖 ---------- */
const NF={x:4,y:9,w:6,h:4};       // 鄰居的田
const DIG={x:2,y:2,w:6,h:6};      // 礦坑挖礦區
function buildMoreMaps(){
  const rmTree=(m,x,y)=>{m.objs=m.objs.filter(o=>!(o.k==='tree'&&o.x===x&&o.y===y));};
  /* 城鎮：左右兩邊開路 */
  const tw=MAPS.town;rmTree(tw,0,6);rmTree(tw,25,6);for(const x of[0,1,24,25])setG(tw,x,6,'p');
  warp(tw,0,6,'west',24,6,'left');warp(tw,25,6,'east',1,6,'right');
  /* 後山：往左開路到礦山 */
  const mt=MAPS.mountain;rmTree(mt,0,7);rmTree(mt,3,7);rectG(mt,0,7,6,1,'p');warp(mt,0,7,'mineout',18,7,'left');

  /* ===== 西邊住宅區 ===== */
  const w=mkMap('west',26,16,'g',{bgm:'town',name:'西邊住宅區'});
  for(let x=0;x<26;x++){tree(w,x,0);tree(w,x,15);}for(let y=1;y<15;y++){tree(w,0,y);if(y!==6)tree(w,25,y);}
  rectG(w,1,6,25,1,'p');rectG(w,12,7,2,4,'p');rectG(w,9,11,8,1,'p');
  addObj(w,{k:'building',x:2,y:2,w:5,h:4,door:[4,5],wall:'#e8f4ff',roof:'#3f9ad8',windows:[0.4,3.2],sign:'🚲',flowerbox:true});
  addObj(w,{k:'building',x:8,y:2,w:5,h:4,door:[10,5],wall:'#fff3e0',roof:'#e5534b',windows:[0.4,3.2],sign:'👦',chimney:true});
  addObj(w,{k:'building',x:14,y:2,w:5,h:4,door:[16,5],wall:'#fdeaf2',roof:'#b28dff',windows:[0.4,3.2],sign:'👧',flowerbox:true});
  addObj(w,{k:'building',x:20,y:2,w:5,h:4,door:[22,5],wall:'#eeeae3',roof:'#9a8f80',windows:[0.4,3.2]});
  addObj(w,{k:'none',x:22,y:5,act:()=>toast('門鎖著，裡面還沒有人住…')});
  addObj(w,{k:'sign',x:21,y:7,e:'💌',act:()=>say(null,'牌子上寫著：\n「給未來的朋友」\n這間房子現在還是空的…')});
  addObj(w,{k:'swing',x:5,y:9,w:2});addObj(w,{k:'sandbox',x:18,y:9,w:2,h:2});
  addObj(w,{k:'bench',x:9,y:12});addObj(w,{k:'bench',x:15,y:12});
  for(const[x,y]of[[2,12],[4,13],[22,12],[23,9],[8,9],[16,8]])tree(w,x,y);
  addObj(w,{k:'flowers',x:2,y:7,w:3,h:1,solid:false});addObj(w,{k:'flowers',x:10,y:13,w:6,h:1,solid:false});
  warp(w,25,6,'town',1,6,'right');
  const rooms=[['bikeshop',4,'#dbeefc'],['yuhome',10,'#fde9cf'],['qinghome',16,'#f6e3f2']];
  for(const[id,dx,wall]of rooms){const r=mkRoom(id,11,8,'F',5,['west',dx,6],{bgm:'indoor',wall});warp(w,dx,5,id,r.entry[0],r.entry[1],'up');MAPS[id]=r;}
  const bs=MAPS.bikeshop;addObj(bs,{k:'counter',x:3,y:3,w:5,goods:['🔧','⛏️'],act:()=>talk({id:'bikeman'})});
  bs.npcs.push({id:'bikeman',x:5,y:2,face:'down'});
  addObj(bs,{k:'vehdeco',x:1,y:4,v:'scooter_r'});addObj(bs,{k:'vehdeco',x:9,y:4,v:'tri_y'});addObj(bs,{k:'vehdeco',x:1,y:6,v:'bike_b'});addObj(bs,{k:'vehdeco',x:9,y:6,v:'bike_s'});
  addObj(bs,{k:'window',x:3,y:1,solid:false});addObj(bs,{k:'window',x:7,y:1,solid:false});
  for(const[id,kid,dad,mom]of[['yuhome','yu','yudad','yumom'],['qinghome','qing','qingdad','qingmom']]){const r=MAPS[id];
    addObj(r,{k:'shelf',x:1,y:2});addObj(r,{k:'table',x:4,y:2,w:2});addObj(r,{k:'plant',x:9,y:2});addObj(r,{k:'window',x:7,y:1,solid:false});
    addObj(r,{k:'rug',x:3,y:5,w:5,h:1,solid:false,flat:true});addObj(r,{k:'bed',x:9,y:4,h:2});
    r.npcs.push({id:kid,x:5,y:4,face:'down'},{id:dad,x:2,y:4,face:'right'},{id:mom,x:7,y:3,face:'down'});}

  /* ===== 東邊鄰居農場 ===== */
  const e=mkMap('east',26,18,'g',{bgm:'farm',name:'東邊鄰居農場'});
  for(let x=0;x<26;x++){tree(e,x,0);tree(e,x,17);}for(let y=1;y<17;y++){if(y!==6)tree(e,0,y);tree(e,25,y);}
  rectG(e,0,6,23,1,'p');rectG(e,16,5,1,1,'p');rectG(e,13,7,1,7,'p');rectG(e,13,13,7,1,'p');rectG(e,5,7,1,1,'p');
  rectG(e,NF.x,NF.y,NF.w,NF.h,'f');rectG(e,15,14,2,2,'w');
  addObj(e,{k:'building',x:3,y:2,w:5,h:4,door:[5,5],wall:'#fff1d6',roof:'#5c8a3a',windows:[0.4,3.2],chimney:true,flowerbox:true,sign:'🌾'});
  addObj(e,{k:'building',x:15,y:2,w:4,h:3,door:[16,4],wall:'#f4e1c1',roof:'#b5651d',windows:[2.3],sign:'🐔'});
  addObj(e,{k:'building',x:17,y:9,w:6,h:4,door:[19,12],wall:'#b5651d',roof:'#6b3e26',windows:[0.4,4.2],barnDoor:true,sign:'🐄'});
  addObj(e,{k:'doghouse',x:11,y:8});addObj(e,{k:'scarecrow',x:7,y:13,solid:true});
  addObj(e,{k:'sign',x:10,y:7,e:'🌾',act:()=>toast('阿福伯的農場：幫忙澆水、餵飼料，阿福伯會很開心喔')});
  for(const[x,y]of[[2,9],[2,14],[9,15],[22,15],[21,6],[11,3]])tree(e,x,y);
  addObj(e,{k:'flowers',x:7,y:2,w:2,h:2,solid:false});addObj(e,{k:'flowers',x:17,y:14,w:3,h:2,solid:false});
  e.npcs.push({id:'afu',x:10,y:10,face:'left'});
  warp(e,0,6,'town',24,6,'left');
  const eh=mkRoom('ehouse',11,8,'F',5,['east',5,6],{bgm:'indoor',wall:'#f3e6cf'});warp(e,5,5,'ehouse',eh.entry[0],eh.entry[1],'up');
  addObj(eh,{k:'kitchen',x:1,y:2,w:2});addObj(eh,{k:'shelf',x:5,y:2});addObj(eh,{k:'plant',x:9,y:2});addObj(eh,{k:'table',x:4,y:4,w:2});addObj(eh,{k:'window',x:7,y:1,solid:false});
  eh.npcs.push({id:'he',x:7,y:4,face:'down'});
  const ec=mkRoom('ecoop',10,8,'S',4,['east',16,5],{bgm:'farm',wall:'#f0d9b5'});warp(e,16,4,'ecoop',ec.entry[0],ec.entry[1],'up');
  addObj(ec,{k:'etrough',x:1,y:2,w:3,home:'coop',act:()=>feedNb('coop')});addObj(ec,{k:'nest',x:6,y:1,solid:false});addObj(ec,{k:'hay',x:8,y:2});
  const eb=mkRoom('ebarn',14,9,'S',6,['east',19,13],{bgm:'farm',wall:'#e8c9a8'});warp(e,19,12,'ebarn',eb.entry[0],eb.entry[1],'up');
  addObj(eb,{k:'etrough',x:1,y:2,w:5,home:'barn',act:()=>feedNb('barn')});addObj(eb,{k:'hay',x:10,y:2,w:2});

  /* ===== 礦山＋礦坑 ===== */
  const mo=mkMap('mineout',20,14,'r',{bgm:'mountain',name:'礦山'});
  for(let x=0;x<20;x++){addObj(mo,{k:'rock',x,y:0});tree(mo,x,13);}for(let y=1;y<13;y++){addObj(mo,{k:'rock',x:0,y});if(y!==7)tree(mo,19,y);}
  rectG(mo,9,5,1,2,'p');rectG(mo,9,7,11,1,'p');
  addObj(mo,{k:'cave',x:7,y:1,w:5,h:4,door:[9,4]});
  for(const[x,y]of[[3,3],[5,10],[15,3],[16,10],[3,11],[13,4]])addObj(mo,{k:'rock',x,y});
  for(const[x,y]of[[2,6],[16,6],[12,11],[6,12]])tree(mo,x,y);
  addObj(mo,{k:'sign',x:11,y:6,e:'⛏️',act:()=>toast('礦坑裡可以挖礦石喔！每天都會重新長出來 ⛏️ 石頭可以拿去車行換銅礦')});
  /* v1.3：礦山外面熱鬧一點 */
  addObj(mo,{k:'rail',x:1,y:7,w:8,solid:false,flat:true});addObj(mo,{k:'cart',x:3,y:7});
  addObj(mo,{k:'lamp',x:8,y:5});addObj(mo,{k:'lamp',x:10,y:5});
  addObj(mo,{k:'orepile',x:5,y:3,act:()=>toast('礦工們挖出來的石頭堆 🪨')});
  addObj(mo,{k:'toolrack',x:13,y:1,w:2,act:()=>toast('掛著好多把十字鎬 ⛏️ 進礦坑面對地面按 O 就能挖')});
  for(const[x,y]of[[2,2],[17,2],[18,11],[2,9]])addObj(mo,{k:'crystal',x,y,act:()=>{toast('亮晶晶的水晶 💎 好漂亮！');addBits('#b8e6ff',x*T+16,y*T+10,8,30,50);}});
  rectG(mo,13,9,3,2,'w');addObj(mo,{k:'bench',x:11,y:9});
  addObj(mo,{k:'sign',x:12,y:8,e:'💧',act:()=>toast('山上流下來的清水 💧 水壺可以在這裡裝水')});
  for(const[x,y]of[[1,12],[8,12],[15,12],[18,5]])addObj(mo,{k:'bush',x,y});
  for(const[x,y]of[[17,4],[4,1],[16,12]])tree(mo,x,y);
  addObj(mo,{k:'mushes',x:4,y:11,w:2,solid:false,flat:true});addObj(mo,{k:'mushes',x:16,y:8,w:2,solid:false,flat:true});addObj(mo,{k:'mushes',x:14,y:3,solid:false,flat:true});
  addObj(mo,{k:'flowers',x:6,y:9,w:3,h:1,solid:false});addObj(mo,{k:'flowers',x:1,y:3,w:1,h:2,solid:false});
  warp(mo,19,7,'mountain',1,7,'right');
  const cv=mkRoom('cave',10,10,'C',5,['mineout',9,5],{bgm:'mountain',wall:'#6e6257'});warp(mo,9,4,'cave',cv.entry[0],cv.entry[1],'up');
  addObj(cv,{k:'torch',x:2,y:1,solid:false});addObj(cv,{k:'torch',x:7,y:1,solid:false});addObj(cv,{k:'cart',x:8,y:7});

  Object.assign(MAPS,{west:w,east:e,ehouse:eh,ecoop:ec,ebarn:eb,mineout:mo,cave:cv});
  if(typeof addShutSigns==='function')addShutSigns();
  if(typeof addMiniActs==='function')addMiniActs();   // v1.8：小遊戲   // v1.8：午休的牌子
}

/* ---------- 新物件的畫法 ---------- */
function drawObjExtra(c,o){const x=o.x*T,y=o.y*T,w=o.w*T,h=o.h*T;
  switch(o.k){
    case 'none':break;
    case 'shutsign':drawShutSign(c,o);break;
    case 'dogbed':drawDogBed(c,o);break;
    case 'swing':line(c,x+4,y+30,x+8,y-10,'#8a5a3b',3);line(c,x+w-4,y+30,x+w-8,y-10,'#8a5a3b',3);line(c,x+6,y-10,x+w-6,y-10,'#6b4428',3);
      for(const sx of[x+20,x+w-20]){const sw=Math.sin(G.time*2+sx)*3;line(c,sx,y-10,sx+sw,y+14,'#999',1);line(c,sx+10,y-10,sx+10+sw,y+14,'#999',1);box(c,sx-2+sw,y+13,14,4,1.5,'#e5534b');}break;
    case 'sandbox':box(c,x+2,y+4,w-4,h-6,4,'#a0693f');box(c,x+5,y+7,w-10,h-12,3,'#f0dca0');emo(c,'🪣',x+20,y+26,12);circ(c,x+42,y+22,5,'#e8cd86');break;
    case 'doghouse':ell(c,x+16,y+29,13,3,'rgba(0,0,0,.15)');box(c,x+4,y+10,24,19,2,'#c0504d');c.fillStyle='#8a3b35';c.beginPath();c.moveTo(x+1,y+12);c.lineTo(x+16,y);c.lineTo(x+31,y+12);c.closePath();c.fill();
      ell(c,x+16,y+24,6,7,'#3b2a20');box(c,x+9,y+4,14,5,2,'#f7e3b5');c.fillStyle='#5b3a24';c.font='bold 5px sans-serif';c.textAlign='center';c.fillText('旺財',x+16,y+8);break;
    case 'scarecrow':line(c,x+16,y+30,x+16,y+2,'#8a5a3b',2.5);line(c,x+4,y+12,x+28,y+12,'#8a5a3b',2.5);box(c,x+8,y+10,16,12,3,'#3f9ad8');circ(c,x+16,y+4,6,'#f1d1a8');ell(c,x+16,y-1,10,3,'#e9c46a');ell(c,x+16,y-4,5,4,'#e9c46a');break;
    case 'vehdeco':ell(c,x+16,y+29,13,3,'rgba(0,0,0,.12)');c.save();c.translate(x+16,y+29);c.scale(1.1,1.1);drawVehicle(c,0,0,o.v,'left',0,'back');c.restore();break;
    case 'etrough':{const fed=S&&S.nb[o.home+'Day']===S.total;box(c,x+2,y+12,w-4,16,4,'#9b6a3c');box(c,x+5,y+14,w-10,8,3,fed?(o.home==='coop'?'#e8c27a':'#e9cf6a'):'#5a3a20');
      if(fed)for(let i=0;i<o.w*4;i++)circ(c,x+8+i*((w-16)/(o.w*4)),y+15+hash(i,o.x)*4,1.4,o.home==='coop'?'#c9973e':'#c7ad44');break;}
    case 'cave':{ell(c,x+w/2,y+h,w/2+6,8,'rgba(0,0,0,.18)');c.fillStyle='#8c8178';c.beginPath();c.moveTo(x-8,y+h);c.lineTo(x+10,y-14);c.lineTo(x+w/2,y-30);c.lineTo(x+w-10,y-12);c.lineTo(x+w+8,y+h);c.closePath();c.fill();
      c.fillStyle='#a39890';c.beginPath();c.moveTo(x+10,y-14);c.lineTo(x+w/2,y-30);c.lineTo(x+w/2-6,y+10);c.closePath();c.fill();
      if(season()===3){c.fillStyle='#fff';c.beginPath();c.moveTo(x+w/2-14,y-20);c.lineTo(x+w/2,y-30);c.lineTo(x+w/2+14,y-20);c.closePath();c.fill();}
      const dx=o.door[0]*T;c.fillStyle='#2a221d';c.beginPath();c.moveTo(dx-6,y+h);c.lineTo(dx-6,y+h-18);c.quadraticCurveTo(dx+16,y+h-42,dx+38,y+h-18);c.lineTo(dx+38,y+h);c.closePath();c.fill();
      box(c,dx-10,y+h-26,6,26,1,'#8a5a3b');box(c,dx+36,y+h-26,6,26,1,'#8a5a3b');box(c,dx-10,y+h-30,52,6,1,'#6b4428');emo(c,'⛏️',dx+16,y+h-46,13);break;}
    case 'torch':{box(c,x+14,y+12,4,12,1,'#6b4428');const fl=Math.sin(G.time*12)*1.2;ell(c,x+16,y+9,4+fl*0.3,6,'#ffb347');ell(c,x+16,y+10,2,3.5,'#fff3b0');
      c.globalAlpha=0.18;circ(c,x+16,y+10,14,'#ffb347');c.globalAlpha=1;break;}
    case 'rail':for(let i=0;i<o.w;i++){for(let k=0;k<4;k++)box(c,x+i*T+2+k*8,y+10,4,14,1,'#7a5a3e');}line(c,x,y+13,x+w,y+13,'#9aa3ab',2);line(c,x,y+21,x+w,y+21,'#9aa3ab',2);break;
    case 'crystal':{ell(c,x+16,y+29,11,3,'rgba(0,0,0,.15)');const g=0.5+0.5*Math.sin(G.time*2+o.x);
      for(const[dx,hh,col]of[[-7,14,'#9fd8f5'],[0,22,'#c7ecff'],[7,12,'#b39ddb']]){c.fillStyle=col;c.beginPath();c.moveTo(x+16+dx-4,y+28);c.lineTo(x+16+dx,y+28-hh);c.lineTo(x+16+dx+4,y+28);c.closePath();c.fill();}
      c.globalAlpha=0.25+0.3*g;circ(c,x+16,y+14,10,'#e8f7ff');c.globalAlpha=1;star(c,x+18,y+8,2+g,'#fff');break;}
    case 'mushes':for(let i=0;i<o.w*3;i++){const mx=x+6+i*(w-12)/Math.max(1,o.w*3-1),my=y+14+hash(i,o.x)*12;box(c,mx-1.2,my,2.4,5,1,'#f3e6d0');ell(c,mx,my,4,2.8,hash(o.y,i)<0.5?'#e5534b':'#c98a4b');circ(c,mx-1.5,my-0.8,0.8,'#fff');}break;
    case 'orepile':ell(c,x+16,y+29,13,3,'rgba(0,0,0,.15)');for(const[px,py,r,col]of[[9,24,6,'#8c8178'],[22,24,6,'#7d726a'],[15,19,7,'#a39890'],[12,13,4,'#94857a'],[20,15,3,'#c9973e']])circ(c,x+px,y+py,r,col);break;
    case 'toolrack':box(c,x+3,y+6,w-6,4,1,'#6b4428');box(c,x+5,y+6,3,22,1,'#6b4428');box(c,x+w-8,y+6,3,22,1,'#6b4428');
      for(let i=0;i<3;i++){const tx=x+16+i*14;line(c,tx,y+10,tx,y+26,'#8a5a3b',2);c.strokeStyle='#9aa3ab';c.lineWidth=2.5;c.beginPath();c.arc(tx,y+14,6,Math.PI*1.1,Math.PI*1.9);c.stroke();}break;
    case 'cart':ell(c,x+16,y+29,13,3,'rgba(0,0,0,.15)');box(c,x+3,y+10,26,13,2,'#7a6a5a');box(c,x+3,y+10,26,4,2,'#5c5049');circ(c,x+9,y+25,3.5,'#333');circ(c,x+23,y+25,3.5,'#333');
      for(const[px,py,col]of[[10,9,'#9c6a45'],[16,8,'#7f8a94'],[22,9,'#a7a9ac']])circ(c,x+px,y+py,3.5,col);break;
  }}

/* ---------- 地圖上的動物 ---------- */
const NB_ANIMALS={ecoop:[{t:'chicken',n:'小白'},{t:'chicken',n:'阿花'},{t:'chicken',n:'黑豆'}],ebarn:[{t:'cow',n:'大黑'},{t:'cow',n:'牛奶糖'},{t:'sheep',n:'雪球'}]};
/* 阿福伯家每 7 天會生一隻寶寶，雞舍、牛羊屋各最多 6 隻 */
const BABY_DAYS=7,NB_MAX=6,BIRTH_EVERY=7;
const BABY_NAMES={chicken:['小黃','啾啾','蛋蛋','布丁','米米','咕咕','豆豆','球球'],cow:['花花','點點','奶昔','可可','嘟嘟','巧克力'],sheep:['棉花','雲朵','咩咩','毛毛','白白','棉棉']};
const BABY_N={chicken:'小雞',cow:'小牛',sheep:'小羊'};
function nbHerd(home){return[...NB_ANIMALS[home],...(S.nb.babies||[]).filter(b=>b.home===home)];}
function nbBirth(){const nb=S.nb;nb.babies=nb.babies||[];if(nb.birth==null){nb.birth=S.total+BIRTH_EVERY;return null;}
  if(S.total<nb.birth)return null;nb.birth=S.total+BIRTH_EVERY;
  const homes=['ecoop','ebarn'].filter(h=>nbHerd(h).length<NB_MAX);if(!homes.length)return null;
  const home=homes.length>1?(nb.lastHome==='ecoop'?'ebarn':'ecoop'):homes[0];nb.lastHome=home;
  const t=home==='ecoop'?'chicken':(nb.babies.filter(b=>b.home==='ebarn').length%2?'sheep':'cow');
  nb.babies.push({t,home,n:null,born:S.total,baby:true});
  return `${t==='chicken'?'🐣':'🍼'} 阿福伯家的${home==='ecoop'?'雞舍':'牛羊屋'}生了一隻${BABY_N[t]}！快去找阿福伯，幫牠取名字吧`;}
function unnamedBaby(){return(S.nb.babies||[]).find(b=>!b.n);}
async function nameBaby(b,who){const used=new Set([...nbHerd('ecoop'),...nbHerd('ebarn')].map(a=>a.n));
  const opts=BABY_NAMES[b.t].filter(n=>!used.has(n));const three=[];while(three.length<3&&opts.length)three.push(opts.splice(ri(0,opts.length-1),1)[0]);
  await say(who,`${BABY_N[b.t]}出生了！${b.t==='chicken'?'🐣':'🍼'}
你可以幫牠取個名字嗎？`);
  const it=await pickMenu({title:`幫${BABY_N[b.t]}取名字`,cols:3,items:three.map(n=>({icon:b.t==='chicken'?'🐣':b.t==='cow'?'🐮':'🐑',label:n,n}))});
  if(!it){await say(who,'沒關係，想好了再跟我說喔！');return;}
  b.n=it.n;SND.fx('fanfare');await say(who,`「${b.n}」！好可愛的名字！
${b.n}一定會很喜歡的 ❤️`);
  S.nb.h=Math.min(10,S.nb.h+1);}
function buildMoreActors(m){
  if(NB_ANIMALS[m.id]){const tiles=freeTiles(m,'S');for(const a of nbHerd(m.id)){if(!tiles.length)break;const[x,y]=tiles.splice(ri(0,tiles.length-1),1)[0];G.actors.push(mkActor(a.t,x,y,{...a,n:a.n||BABY_N[a.t],nb:true,ready:false}));}}
  if(m.id==='east'){const tiles=freeTiles(m,'g').filter(([x,y])=>x>=9&&x<=14&&y>=8&&y<=12);if(tiles.length){const[x,y]=pick(tiles);G.actors.push(mkActor('dog',x,y,null));}}
}

/* ---------- 田、礦坑的畫面 ---------- */
function ensureNf(){if(!S.nf||S.nf.s!==S.season){const ids=Object.keys(CROPS).filter(k=>CROPS[k].s===S.season);
  S.nf={s:S.season,t:Array.from({length:NF.w*NF.h},()=>{const c=pick(ids);return{c,g:ri(0,CROPS[c].days-1),w:false};})};}}
function ensureMine(){if(!S.mine||S.mine.day!==S.total){S.mine={day:S.total,dug:Array(DIG.w*DIG.h).fill(0),loot:Array.from({length:DIG.w*DIG.h},rollOre)};}}
function rollOre(){const r=Math.random();return r<0.04?'ore_au':r<0.14?'ore_ag':r<0.36?'ore_cu':r<0.56?'stone':null;}
const inRect=(R,x,y)=>x>=R.x&&x<R.x+R.w&&y>=R.y&&y<R.y+R.h;
function renderGroundExtra(c,m){
  if(m.id==='east'){ensureNf();for(let j=0;j<NF.h;j++)for(let i=0;i<NF.w;i++){const t=S.nf.t[j*NF.w+i];drawFieldTile(c,NF.x+i,NF.y+j,{s:1,w:t.w});}}
  if(m.id==='cave'){ensureMine();for(let j=0;j<DIG.h;j++)for(let i=0;i<DIG.w;i++){const k=j*DIG.w+i,px=(DIG.x+i)*T,py=(DIG.y+j)*T;
    if(S.mine.dug[k]){ell(c,px+16,py+18,11,7,'#2e2622');ell(c,px+16,py+16,9,5,'#3b302a');}
    else{ell(c,px+16,py+20,13,8,'#7d6e62');ell(c,px+14,py+16,8,5,'#94857a');const hh=hash(i+S.total,j);if(hh<0.25&&((G.time+hh*7)%3)<0.4)star(c,px+8+hh*16,py+12,2.5,'#fff7b0');}}}}
function renderExtra(c,m,L){
  if(m.id==='east'&&S.nf)S.nf.t.forEach((t,k)=>{const fx=NF.x+k%NF.w,fy=NF.y+Math.floor(k/NF.w);const days=CROPS[t.c].days;
    L.push({y:(fy+1)*T-2,d:()=>drawCrop(c,fx,fy,{s:1,c:t.c,g:t.g,r:t.g>=days,w:t.w})});});
}

/* ---------- 互動：鄰居的田、礦坑 ---------- */
function interactExtra(m,fx,fy){
  if((m.id==='east'||m.id==='mineout')&&m.g[fy][fx]==='w'){fillWater(fx,fy);return true;}
  if(m.id==='east'&&inRect(NF,fx,fy)){ensureNf();const t=S.nf.t[(fy-NF.y)*NF.w+(fx-NF.x)];
    if(t.g>=CROPS[t.c].days){toast(`這是阿福伯的${CROPS[t.c].n}，長好了，阿福伯明天會收成 🧺`);return true;}
    if(t.w){toast('阿福伯的菜已經澆過水了 💧');return true;}
    if(S.water<=0){SND.fx('error');toast('水壺沒水了 💧 旁邊的水池可以裝水');return true;}
    S.water--;t.w=true;SND.fx('water');addBits('#6cc4f0',fx*T+16,fy*T+10,10,30,60);flow(nbHelp);return true;}
  if(m.id==='cave'&&inRect(DIG,fx,fy)){flow(digAt,fx,fy);return true;}
  return false;}
async function digAt(fx,fy){ensureMine();const k=(fy-DIG.y)*DIG.w+(fx-DIG.x),cx=fx*T+16,cy=fy*T+14;
  if(S.mine.dug[k]){toast('這裡今天已經挖過了，明天會再長出礦石喔 ⛏️');return;}
  const id=S.mine.loot[k];
  if(id&&!canAdd(id)){SND.fx('error');toast('包包滿了 🎒 先回家放到整理箱吧');return;}
  S.mine.dug[k]=1;SND.fx('dig');addBits('#7a6a5a',cx,cy,10,40,110);
  if(id){addItem(id);addFloatItem(id,cx,cy-10);if(id!=='stone')S.stats.ore=(S.stats.ore||0)+1;SND.fx(id==='stone'?'select':'harvest');toast(id==='ore_au'?'哇！挖到 金礦 了！✨':`挖到 ${ITEMS[id].n} 了！`);}
  else toast('這裡什麼都沒有…');
  if(S.mine.dug.every(Boolean))setTimeout(()=>toast('今天的礦石都挖完了！明天再來吧 ⛏️'),1600);}

/* ---------- 鄰居（阿福伯） ---------- */
async function nbHelp(){if(S.nb.help===S.total)return;S.nb.help=S.total;S.nb.h=Math.min(10,S.nb.h+1);SND.fx('pet');
  if(Math.random()<0.35){const id=pick(['egg','milk',...Object.keys(CROPS).filter(k=>CROPS[k].s===S.season)]);if(addItem(id)){toast(`阿福伯：謝謝你幫忙！送你 ${ITEMS[id].n} ❤️`);return;}}
  toast('阿福伯：謝謝你幫忙！❤️');}
function feedNb(home){const k=home+'Day';if(S.nb[k]===S.total){toast(home==='coop'?'飼料已經放滿了 🌾':'牧草已經放滿了 🌾');return;}
  S.nb[k]=S.total;SND.fx('feed');addBits('#e9cf6a',G.player.px+16,G.player.py,8,30,60);flow(nbHelp);}
function nbAdvance(){ensureNf();for(const t of S.nf.t){if(t.w||Math.random()<0.5)t.g++;if(t.g>CROPS[t.c].days){const ids=Object.keys(CROPS).filter(k=>CROPS[k].s===S.season);t.c=pick(ids);t.g=0;}t.w=false;}}
async function afuTalk(){const bb=unnamedBaby();if(bb)return nameBaby(bb,'afu');
  if(S.nb.h>=5&&!(S.pets&&S.pets.length))return puppyEvent();   // v1.8：旺財生小狗
  if(S.nb.h>=10&&!own(OF.apron)){return giftOutfit('afu',OF.apron,['你常常來幫忙，阿福伯好感謝你！🌾','這套圍裙裝送給你，以後也是小農夫了！']);}
  const h=S.nb.h;await say('afu',h<3?pick(['你好呀，小朋友！我是阿福伯 👴','我的菜如果沒水了，可以幫我澆水嗎？💧','雞舍和牛羊屋的飼料槽，可以幫我放飼料喔 🌾'])
    :h<7?pick(['謝謝你常常來幫忙！😊','我家的旺財很喜歡你喔 🐕','種菜要每天澆水，菜菜才會長大喔'])
    :pick(['你真是個好孩子！❤️','以後我們來比賽誰的菜種得最好吧！🥕','有空常來玩喔！']));
  await say('afu',`（阿福伯的好感度 ${'❤️'.repeat(Math.ceil(h/2))}${'🤍'.repeat(5-Math.ceil(h/2))}）`);}
async function heTalk(){await say('he',pick(['我是小禾，阿福伯是我爺爺 😊','旺財是我的好朋友！🐕','我們家的雞叫小白、阿花和黑豆喔 🐔','你家也有養動物嗎？']));}

/* ---------- 同學（小宇、小晴） ---------- */
const PAL_PARENTS={yu:['yudad','yumom'],qing:['qingdad','qingmom']};
const PAL_OUTFIT={yu:'yu',qing:'qing'};
function hearts(h){return `${'❤️'.repeat(Math.ceil(h/2))}${'🤍'.repeat(5-Math.ceil(h/2))}`;}
async function palMenu(k){const P=S.pals[k],nm=NPCS[k].n;
  await say(k,P.h<3?(k==='yu'?'嗨！我是小宇，我們是同學耶 😄':'嗨～我是小晴，我們同班喔 😊'):`你來找我玩啦！😄`);
  UI.push(new Menu({title:`${k==='yu'?'👦':'👧'} ${nm}`,cols:2,head:()=>`${nm}的好感度 ${hearts(P.h)}（${P.h}/10）`,
    items:[{icon:'💬',label:'聊天',k:'chat'},{icon:'🎁',label:'送禮物',k:'gift',sub:'送了禮物，明天早上會來幫你澆水'}],
    onSelect:async(x,i,m)=>{
      if(x.k==='chat'){await say(k,P.h<3?pick(['你家有種什麼菜呀？🥕','我最喜歡騎車了！🚲','後山的河裡可以釣魚耶 🎣'])
        :P.h<7?pick(['下次一起去礦山挖寶石吧！⛏️','你送我的東西我很喜歡 😊','我媽媽做的菜超好吃！'])
        :pick(['你是我最好的朋友！😄','我們一起長大吧！','明天也來找我玩喔！']));return;}
      if(P.last===S.total){await say(k,'今天已經收過你的禮物了，謝謝你！\n明天早上我會去幫你澆水喔 💧');return;}
      const list=bagList().filter(id=>ITEMS[id].cat!=='seed'&&!ITEMS[id].noShip);if(!list.length){await say(k,'包包裡沒有可以送的東西耶～');return;}
      const it=await pickMenu({title:`🎁 要送什麼給${nm}？`,cols:5,items:list.map(id=>({icon:id,label:ITEMS[id].n,cnt:S.bag[id],id}))});if(!it)return;
      takeItem(it.id);const d=ITEMS[it.id],big=d.cat==='dish'||d.cat==='snack';P.h=Math.min(10,P.h+(big?2:1));P.last=S.total;SND.fx('pet');
      await say(k,big?'哇！好好吃的樣子！謝謝你 😋':'謝謝你！我好開心 😊');await thanksBonus(k);
      await say(k,'明天早上我會去幫你的菜澆水喔！💧');
      if(P.h>=10&&!own(OF[PAL_OUTFIT[k]]))await say(k,'我爸爸媽媽說，有東西要送給你喔！🎁');m.draw();}}));}
async function parentTalk(id){const k=id.startsWith('yu')?'yu':'qing',P=S.pals[k],kid=NPCS[k].n,o=OF[PAL_OUTFIT[k]];
  if(P.h>=10&&!own(o))return giftOutfit(id,o,[`謝謝你一直跟${kid}當好朋友！`,`這套衣服跟${kid}的一樣喔，送給你！👕`]);
  const dad=id.endsWith('dad');
  await say(id,P.h<5?pick([`你是${kid}的同學嗎？歡迎來玩！`,`${kid}常常說到你喔 😊`]):dad?pick([`${kid}說你們常常一起玩，真好！`,'要多吃蔬菜才會長高喔 🥦']):pick([`要不要留下來吃點心？🍪`,`${kid}很喜歡你送的禮物喔！`]));}

/* ---------- 車行 ---------- */
async function bikeShop(){
  if((S.stats.ore||0)>=30&&!own(OF.miner)){await giftOutfit('bikeman',OF.miner,['你已經挖到 30 顆礦石了！好厲害 ⛏️','這套小礦工裝送給你，戴上頭燈去挖寶吧！']);}
  await say('bikeman','歡迎來到「輪輪車行」！🚲\n用礦石和錢，就能做一台車子喔！');
  if(count('stone')>=5){const r=await ask('bikeman',`你有 ${count('stone')} 顆石頭耶！\n5 顆石頭可以跟我換 1 顆銅礦喔，要換嗎？`,['換！','不用'],1);
    if(r===0){const max=Math.floor(count('stone')/5);const n=await pickQty('ore_cu',max,'換',`要換幾顆銅礦？（最多 ${max} 顆）`);
      if(n){takeItem('stone',n*5);addItem('ore_cu',n);SND.fx('harvest');toast(`用 ${n*5} 顆石頭換到 銅礦×${n}！`);}}}
  UI.push(new Menu({title:'🚲 輪輪車行',cols:4,
    items:()=>Object.entries(VEHICLES).map(([id,V])=>({icon:vehicleURL(id),label:V.n,sub:S.vehicles.includes(id)?'✅ 已經有了':`${VEH_TYPE_N[V.type]}`,id,own:S.vehicles.includes(id)})),
    side:x=>{if(!x)return null;const V=VEHICLES[x.id],d=document.createElement('div');d.style.display='contents';const img=new Image();img.src=vehicleURL(x.id);img.style.width='70%';d.appendChild(img);
      const t=document.createElement('div');t.innerHTML=x.own?`${V.n}<br>✅ 已經有了<br>打開包包就能騎`:`${V.n}<br>需要：${costHTML(V.cost)}<br>${coin()}${V.money}（你有 ${S.money}）`;d.appendChild(t);return d;},
    foot:()=>`礦石在後山左邊的礦山挖 ⛏️　·　5 顆石頭可以換 1 顆銅礦　·　騎上車子走路會快一點點`,
    onSelect:async(x,i,m)=>{const V=VEHICLES[x.id];if(x.own){toast('已經有了，打開包包選它就能騎喔 🎒');return;}
      const lack=Object.entries(V.cost).filter(([id,n])=>count(id)<n);
      if(lack.length){SND.fx('error');toast('還差：'+lack.map(([id,n])=>`${ITEMS[id].n} ${n-count(id)} 個`).join('、'));return;}
      if(S.money<V.money){SND.fx('error');toast('錢不夠喔 💦');return;}
      const r=await ask('bikeman',`要做一台「${V.n}」嗎？\n會用掉 ${Object.entries(V.cost).map(([id,n])=>ITEMS[id].n+'×'+n).join('、')} 和 💰${V.money}`,['做！','等一下'],1);if(r!==0)return;
      for(const[id,n]of Object.entries(V.cost))takeItem(id,n);S.money-=V.money;S.vehicles.push(x.id);SND.fx('fanfare');m.draw();
      await banner({icon:vehicleURL(x.id),title:`做好了「${V.n}」！`,lines:['打開包包 🎒，選車子按 O 就能騎上去','騎車走路會快一點點，進屋子會自動下車']});
      if(S.vehicles.length===1&&!own(OF.rider))await giftOutfit('bikeman',OF.rider,['第一台車子耶！恭喜你 🎉','騎車要戴安全帽，這套單車騎士裝送給你！']);}}));}

/* ---------- 說話的總入口 ---------- */
async function talkExtra(n){const id=n.id;
  if(id==='bikeman')return bikeShop();if(id==='yu'||id==='qing')return palMenu(id);
  if(PAL_PARENTS.yu.includes(id)||PAL_PARENTS.qing.includes(id))return parentTalk(id);
  if(id==='afu')return afuTalk();if(id==='he')return heTalk();}
const HW_NPCS=['mom','dad','grocer','rancher','friend','yu','qing','yudad','yumom','qingdad','qingmom','afu','he','bikeman'];
const BDAY_H={friend:()=>S.friend.h,yu:()=>S.pals.yu.h,qing:()=>S.pals.qing.h,afu:()=>S.nb.h,he:()=>S.nb.h};
const isBday=()=>!!(S&&S.bday&&S.bday.s===S.season&&S.bday.d===S.day);
async function talkHook(n){const id=n.id,f=festToday(),key=festKey();
  if(f==='halloween'&&HW_NPCS.includes(id)&&!S.hw[key+id]){await trickTreat(id,key);return true;}
  if(isBday()&&BDAY_H[id]&&BDAY_H[id]()>=10&&!S.bdGot[S.year+id]){S.bdGot[S.year+id]=1;const g=pick(['cake','cookie','pudding','bread','pie']);
    await say(id,'生日快樂！🎂\n這是送你的生日禮物！');addItem(g);SND.fx('fanfare');addFloatItem(g,G.player.px+16,G.player.py-10);toast(`收到 ${ITEMS[g].n}！🎁`);return true;}
  return false;}
async function trickTreat(id,key){await say(null,'「不給糖，就搗蛋！」🎃');S.hw[key+id]=1;addItem('candy');SND.fx('harvest');addFloatItem('candy',G.player.px+16,G.player.py-10);
  const n=Object.keys(S.hw).filter(k=>k.startsWith(key)).length;
  await say(id,pick(['哈哈，好可愛的小鬼！給你糖果 🍬','萬聖節快樂！這顆糖果給你 🍬','嚇我一跳！拿去吧 🍬']));toast(`收集了 ${n}/5 顆糖果 🍬`);
  if(n>=5&&!own(OF.pumpkin))await giftOutfit(id,OF.pumpkin,['你收集了好多糖果耶！','這套南瓜裝送給你，萬聖節快樂！🎃']);}
async function thanksBonus(id){const key=festKey();if(festToday()!=='thanks'||S.fest['thx'+key+id])return;S.fest['thx'+key+id]=1;
  await say(id,'感恩節快樂！謝謝你一直對我這麼好 🦃\n這個回送給你！');addItem('pie');SND.fx('fanfare');toast('收到 蘋果派 🥧');}

/* ---------- 村長：現實節日 ---------- */
async function festMayorExtra(f,key,done){
  const TALK={newyear:['新年快樂！🧧','今年也要當個健康快樂的好寶寶喔！'],mother:['今天是「母親節」💐','回家送媽媽一個禮物，跟她說謝謝吧！'],
    father:['今天是「父親節」👔','去田旁邊送爸爸一個禮物吧！'],thanks:['今天是「感恩節」🦃','送禮物給好朋友，他們會回送你謝禮喔！'],
    xmas:['聖誕快樂！🎄','你早上有在床邊找到禮物嗎？']};
  if(f==='halloween'){await say('mayor','今天是「萬聖節」！🎃\n去跟大家說「不給糖就搗蛋」，收集 5 顆糖果有驚喜喔！');
    if(!S.hw[key+'mayor']){S.hw[key+'mayor']=1;addItem('candy');SND.fx('harvest');const n=Object.keys(S.hw).filter(k=>k.startsWith(key)).length;
      await say('mayor','村長也給你一顆！🍬');toast(`收集了 ${n}/5 顆糖果 🍬`);if(n>=5&&!own(OF.pumpkin))await giftOutfit('mayor',OF.pumpkin,['你收集了好多糖果耶！','這套南瓜裝送給你！🎃']);}
    return true;}
  if(f==='nye'){if(done){await say('mayor','新的一年就要來了！🎆');return true;}
    await say('mayor','今天是「跨年夜」！🎆\n一起倒數吧！');for(const nn of['5','4','3','2','1']){toast(nn);await wait(500);}
    for(let i=0;i<6;i++)setTimeout(()=>addFirework(G.cam.x+rnd(60,VW*T-60),G.cam.y+rnd(30,120)),i*250);
    S.fest[key]=1;await say('mayor','新年快樂！🎉');if(!own(OF.nye))await giftOutfit('mayor',OF.nye,['這套跨年煙火裝送給你！✨']);return true;}
  if(TALK[f]){for(const l of TALK[f])await say('mayor',l);
    if(f==='xmas'&&!done){S.fest[key]=1;addItem('cookie',2);toast('村長送你 餅乾×2 🍪');}return true;}
  return false;}

/* ---------- 母親節、父親節、生日 ---------- */
async function giftPick(title){const list=bagList().filter(id=>ITEMS[id].cat!=='seed'&&!ITEMS[id].noShip);
  if(!list.length)return null;const it=await pickMenu({title,cols:5,items:list.map(id=>({icon:id,label:ITEMS[id].n,cnt:S.bag[id],id}))});return it&&it.id;}
async function momExtra(k){
  if(k==='bday')return bdayMenu();
  if(k==='mday'){const id=await giftPick('💐 要送媽媽什麼？');if(!id){await say('mom','你有這份心意，媽媽就好開心了 ❤️');return;}
    takeItem(id);S.fest['mom'+festKey()]=1;SND.fx('fanfare');await say('mom',`哇！是${ITEMS[id].n}耶！謝謝寶貝 ❤️`);await say('mom','媽媽做了蛋糕，我們一起吃吧！🍰');
    addItem('cake');toast('收到 蛋糕 🍰');}}
async function fatherDay(){const r=await ask('dad','今天是父親節耶！👔',['送爸爸禮物','等一下'],1);if(r!==0)return;
  const id=await giftPick('👔 要送爸爸什麼？');if(!id){await say('dad','你有這份心意，爸爸就好開心了 ❤️');return;}
  takeItem(id);S.fest['dad'+festKey()]=1;SND.fx('fanfare');await say('dad',`哇！是${ITEMS[id].n}耶！謝謝你 ❤️`);
  await say('dad','爸爸給你零用錢 💰10，去買喜歡的東西吧！');S.money+=10;}
async function bdayMenu(){
  if(S.bday)return say('mom',`你的生日是 ${SEASON_EMOJI[S.bday.s]}${SEASONS[S.bday.s]} ${S.bday.d} 日喔！🎂\n媽媽都記得！`);
  await say('mom','你的生日是哪一天呢？🎂\n先選季節，再選日期喔！');
  const s=await pickMenu({title:'🎂 生日是哪個季節？',cols:4,items:SEASONS.map((n,i)=>({icon:SEASON_EMOJI[i],label:n,i}))});if(!s)return;
  const days=[];for(let d=1;d<=30;d++){const f=(FEST[s.i]||{})[d];days.push({icon:f?FEST_INFO[f].e:'',label:String(d),d});}
  const d=await pickMenu({title:`🎂 ${SEASONS[s.i]}的哪一天？`,cols:10,gridCls:'days',items:days});if(!d)return;
  const r=await ask('mom',`生日是 ${SEASON_EMOJI[s.i]}${SEASONS[s.i]} ${d.d} 日，對嗎？\n⚠️ 設定之後就不能改囉！`,['對！','再想想'],1);if(r!==0)return;
  S.bday={s:s.i,d:d.d};SND.fx('fanfare');await say('mom','媽媽記住了！生日那天會有驚喜喔 🎁\n日曆上也會畫一個蛋糕 🎂');}

/* ---------- 每天早上 ---------- */
function afterAdvance(rep){const X=rep.extra=rep.extra||[];
  nbAdvance();
  const wx=rollWeather();if(wx)X.push(wx);
  const hk=pickHelper();if(hk)X.push(`💧 ${NPCS[hk].n}說今天會來農場幫你澆水喔！去田邊看看吧`);
  const bb=nbBirth();if(bb)X.push(bb);
  if(typeof petAdvance==='function')petAdvance(X);
  const f=festToday(),key=festKey();
  if(f==='newyear'&&!S.fest[key+'am']){S.fest[key+'am']=1;S.money+=20;X.push(`🧧 新年快樂！爸爸媽媽給你紅包 ${coin()}20`);if(grant(OF.tang))X.push('還有一套「新年紅色唐裝」，在衣櫃裡喔 👕');}
  if(f==='xmas'&&!S.fest[key+'am']){S.fest[key+'am']=1;addItem('cake');X.push('🎄 聖誕快樂！床邊有聖誕禮物：蛋糕 🍰');if(grant(OF.santa))X.push('還有一套「聖誕紅帽裝」，在衣櫃裡喔 🎅');}
  if(isBday()&&!S.fest['bd'+key]){S.fest['bd'+key]=1;addItem('cake');X.push('🎂 今天是你的生日！生日快樂！','媽媽送你一個蛋糕 🍰');if(grant(OF.party))X.push('還有一套「生日派對裝」，在衣櫃裡喔 🎉');
    if(Object.values(BDAY_H).some(h=>h()>=10))X.push('去找好朋友們，大家準備了生日禮物喔 🎁');}
  for(const k of['yu','qing'])if(S.pals[k].h>=10&&!own(OF[PAL_OUTFIT[k]]))X.push(`${NPCS[k].n}的爸媽好像有東西要給你喔 🎁`);
  if(S.nb.h>=10&&!own(OF.apron))X.push('阿福伯好像有東西要給你喔 🎁');
}

/* ---------- 選擇數量 ---------- */
async function pickQty(id,max,verb,title){if(!max)return 0;if(max===1)return 1;
  const opts=[...new Set([1,max>=5?5:0,max>=4?Math.floor(max/2):0,max].filter(Boolean))].sort((a,b)=>a-b);
  const it=await pickMenu({title:title||`${ITEMS[id].n}（有 ${max} 個）要${verb}幾個？`,cols:opts.length,items:opts.map(n=>({icon:'',label:n===max?`全部 ${n} 個`:(n===Math.floor(max/2)&&n>1)?`一半 ${n} 個`:`${n} 個`,n}))});
  return it?it.n:0;}
