'use strict';
/* =====================================================================
   v1.8：寵物（先做狗狗）
   - 阿福伯好感度到 5 顆愛心，旺財生了小狗，送你一隻，自己取名字
   - 狗狗飼料在雜貨店買，一包 7 份（一天吃 1 份）
   - 每天先餵飯、再摸摸頭，愛心就會 +1；忘了餵也沒關係，只是肚子餓餓、愛心不會增加
   - 出門會跟在後面走，連別人家也會跟進去；騎車的時候坐在車子的籃子裡
   - 下雨天一定待在家裡的狗狗床上
   - 愛心多的時候，有時候會叼東西回來送你（小驚喜）
   - 以後可以養很多隻（S.pets 是陣列），這次只有狗狗
   ===================================================================== */
const PET_MAX=10,DOGFOOD_PACK=7,DOGFOOD_PRICE=5;
const DOG_NAMES=['小白','豆豆','嘟嘟','小黑','麻糬','布丁','皮皮','球球','可樂','旺仔'];
const DOG_GIFTS=['egg','berry','flower','chestnut','stone','candy','cookie','sunflower'];
const BED=[9,6];   // 家裡狗狗床的位置
const pet=()=>S&&S.pets&&S.pets[0]||null;
const badWx=()=>S.weather==='rain'||S.weather==='snow';
// v1.8.1：狗狗平常在家；小朋友跟牠說「出去散步」才會跟著走
//   天氣好：白天在自家農場閒晃，晚上（18:00 以後）回家裡的狗狗床
//   下雨、下雪：在家裡的狗狗床休息，不能出門
function petHome(){return badWx()||(S.clock==null?DAY_START:S.clock)>=18*60;}   // 待在狗狗床
function dogWalking(){const d=pet();return!!d&&!!d.out;}

/* ---------- 跟著主角走 ---------- */
function dogSpawn(){const d=pet();G.dog=null;if(!d||!G.map)return;const m=G.map,p=G.player;
  const atHome=m.id==='house'||m.id==='farm';
  if(d.out&&((atHome&&d.away)||badWx())){d.out=false;d.away=false;toast(`回到家了，${d.name}先在家裡玩喔 🏠`);}   // 散步回到家，就先放在家裡
  else if(d.out&&!atHome)d.away=true;
  if(!d.out){
    if(petHome()){if(m.id!=='house')return;G.dog={x:BED[0],y:BED[1],bed:true,trail:[],face:'down',ph:0,home:true};return;}
    if(m.id!=='farm')return;const sp=dogFarmTiles(m);const[x,y]=sp.length?pick(sp):[8,7];G.dog={x,y,home:true,trail:[],face:'down',ph:0,wt:rnd(1,3)};return;}
  const back=OPP[p.face]||'down',order=['left','right',back,'down','up'];
  for(const f of order){const[dx,dy]=DIRV[f],x=p.tx+dx,y=p.ty+dy;if(x>0&&y>0&&x<m.w-1&&y<m.h-1&&!solidAt(m,x,y)&&!m.warps[x+','+y]){G.dog={x,y,trail:[],face:p.face,ph:0,last:[p.tx,p.ty]};return;}}
  G.dog={x:p.tx,y:p.ty,trail:[],face:p.face,ph:0,last:[p.tx,p.ty]};}
function dogFarmTiles(m){const r=[];for(let y=6;y<=12;y++)for(let x=2;x<=15;x++)if(dogFree(m,x,y))r.push([x,y]);return r;}
function dogFree(m,x,y){if(x<1||y<1||x>=m.w-1||y>=m.h-1)return false;if(solidAt(m,x,y)||m.warps[x+','+y])return false;if(typeof inField==='function'&&inField(x,y))return false;
  const g=m.g[y][x];if(g==='w'||g==='W')return false;const p=G.player;if(p.tx===x&&p.ty===y)return false;return true;}
function updDogHome(D,dt){if(D.bed||UI.top||G.busy)return;   // 在農場慢慢閒晃
  if(D.mv){D.mt+=dt/0.6;if(D.mt>=1)D.mv=false;return;}D.wt-=dt;if(D.wt>0)return;D.wt=rnd(1.2,3.5);
  const f=pick(['up','down','left','right']),[dx,dy]=DIRV[f],nx=D.x+dx,ny=D.y+dy;
  if(nx<2||nx>15||ny<6||ny>12||!dogFree(G.map,nx,ny))return;D.face=f;D.ox=D.x;D.oy=D.y;D.x=nx;D.y=ny;D.mv=true;D.mt=0;}
function updDog(dt){const D=G.dog;if(!D||!S)return;const p=G.player;D.ph+=dt*3;
  if(D.home){if(D.bed&&!petHome()||!D.bed&&petHome()){if(G.map.id==='house'||G.map.id==='farm')dogSpawn();return;}updDogHome(D,dt);return;}
  if(S.riding){D.x=p.tx;D.y=p.ty;D.trail=[];D.mv=false;D.last=[p.tx,p.ty];return;}   // 坐在車子上
  const cur=[p.moving?p.toX:p.tx,p.moving?p.toY:p.ty];
  if(cur[0]!==D.last[0]||cur[1]!==D.last[1]){D.trail.push(D.last);D.last=cur;if(D.trail.length>3)D.trail.splice(0,D.trail.length-1);}
  if(D.mv){D.mt+=dt/(typeof moveTime==='function'?moveTime():MOVE_T)*1.05;if(D.mt>=1)D.mv=false;else return;}
  while(D.trail.length){const[nx,ny]=D.trail[0];if(nx===D.x&&ny===D.y){D.trail.shift();continue;}
    if(nx===cur[0]&&ny===cur[1]){D.trail.shift();continue;}
    D.trail.shift();const adj=Math.abs(nx-D.x)+Math.abs(ny-D.y)===1;
    D.face=nx>D.x?'right':nx<D.x?'left':ny>D.y?'down':'up';
    if(adj){D.ox=D.x;D.oy=D.y;D.mv=true;D.mt=0;}D.x=nx;D.y=ny;break;}}
function dogDrawPos(D){if(!D.mv)return[D.x*T,D.y*T];const k=Math.min(1,D.mt);return[lerp(D.ox,D.x,k)*T,lerp(D.oy,D.y,k)*T];}
const dogAt=(x,y)=>{const D=G.dog;return!!D&&!!D.home&&D.x===x&&D.y===y;};   // 帶出去的時候不能對話

/* ---------- 畫狗狗（小小的、白色帶咖啡色耳朵、紅項圈） ---------- */
function drawPuppy(c,x,y,o={}){const d=pet();c.save();c.translate(x,y);if(o.flip)c.scale(-1,1);if(o.s)c.scale(o.s,o.s);
  const mv=o.moving,ph=o.ph||0,lg=mv?Math.sin(ph*Math.PI*2)*1.3:0,b=mv?Math.abs(Math.sin(ph*Math.PI*2))*1.2:0;
  const W='#fbf6ee',Bn='#b9773f',Dk='#8a5a32';
  if(!o.noShadow)ell(c,0,-1,8.5,2.6,'rgba(0,0,0,.15)');
  if(o.sleep){ell(c,1,-4,9,4.6,W);circ(c,-6,-5,4.6,W);ell(c,-6.5,-8.2,2.4,3,Bn,0.9);ell(c,4,-4,3,2.2,Bn);line(c,-8.4,-5.2,-6.8,-5.2,'#333',0.8);line(c,-5.2,-5,-3.8,-5,'#333',0.8);
    box(c,-4,-2.4,5,1.4,0.6,'#e5534b');const z=(G.time*0.8)%1;c.globalAlpha=1-z;c.fillStyle='#6b7fa8';c.font='bold 6px sans-serif';c.fillText('z',-2+z*4,-12-z*6);c.globalAlpha=1;c.restore();return;}
  for(const lx of[-5,-1.5,2.5,6])box(c,lx-1.2,-6+(lx<0?lg:-lg)*0.6,2.4,6,1,W);
  c.translate(0,-b*0.5);const wag=Math.sin(G.time*(d&&d.h>=5?14:9))*0.6;c.save();c.translate(7,-8);c.rotate(-0.9+wag);box(c,-1,-5.5,2,5.5,1,W);c.restore();
  ell(c,1,-8,7.5,4.6,W);ell(c,3.5,-9.5,3,2.2,Bn);
  circ(c,-5.8,-12,4.8,W);ell(c,-9.5,-10.6,2.6,2,W);circ(c,-11.6,-11.2,1.1,'#2b2b33');
  ell(c,-3.4,-15.5,2,3.4,Bn,0.5);ell(c,-7.8,-15.2,1.8,3,Dk,-0.3);
  circ(c,-6.8,-12.8,0.95,'#222');circ(c,-6.5,-13.1,0.3,'#fff');box(c,-5,-8.6,4.6,1.5,0.7,'#e5534b');circ(c,-2.6,-7.2,0.9,'#ffd54a');
  if(o.hungry)ell(c,-6.8,-10.2,1.2,0.6,'#d98080');
  c.restore();
  if(o.item)drawItem(c,o.item,x+(o.flip?9:-9),y-8,10);
  if(o.hungry&&!o.noBubble){const bx=x+8,by=y-26+Math.sin(G.time*2)*1.5;circ(c,bx,by,6,'rgba(255,255,255,.92)');circ(c,bx-5,by+6,1.6,'rgba(255,255,255,.92)');emo(c,'🍖',bx,by,8);}}
function drawDog(c){const D=G.dog,d=pet();if(!D||!d||(S.riding&&!D.home))return;const[x,y]=dogDrawPos(D),hungry=d.fed!==S.total&&S.clock>=8*60;
  if(D.bed){drawPuppy(c,x+16,y+24,{sleep:S.clock>=20*60,hungry,item:d.gift,noBubble:false});return;}
  drawPuppy(c,x+16,y+29,{flip:D.face==='right',moving:!!D.mv,ph:D.ph,hungry,item:d.gift});}
// 騎車：狗狗坐在車子前面的籃子裡
const _drawPlayerFull=drawPlayerFull;
drawPlayerFull=function(c,p){_drawPlayerFull(c,p);const d=pet();if(!d||!S||!S.riding||!G.dog||G.dog.home)return;
  const V=VEHICLES[S.riding],x=p.px+16,y=p.py+30-V.lift,f=p.face;
  const ox=f==='left'?-12:f==='right'?12:f==='down'?7:-7,oy=f==='down'?-2:f==='up'?-10:-4;
  if(f==='up')return;drawPuppy(c,x+ox,y+oy,{flip:f==='right',s:0.8,noShadow:true,item:d.gift});};
function drawDogBed(c,o){const x=o.x*T+16,y=o.y*T+18;ell(c,x,y+4,14,8,'rgba(0,0,0,.12)');ell(c,x,y+1,14,8.5,'#c0504d');ell(c,x,y,10.5,5.8,'#f3c7a8');
  c.strokeStyle='#9e3c3a';c.lineWidth=1;c.beginPath();c.ellipse(x,y+1,14,8.5,0,0,Math.PI*2);c.stroke();
  const D=G.dog;if(!(D&&D.bed)){c.fillStyle='#fff';ell(c,x+5,y+1,3.4,1.2,'#fff');circ(c,x+2,y+0.4,1.3,'#fff');circ(c,x+2,y+1.8,1.3,'#fff');circ(c,x+8,y+0.4,1.3,'#fff');circ(c,x+8,y+1.8,1.3,'#fff');}
  box(c,x-14,y+5,7,4,1.5,'#8d6e63');ell(c,x-10.5,y+5,3.4,1.2,'#d7a76b');}

/* ---------- 狗狗選單：餵飯、摸摸頭 ---------- */
const petHearts=h=>`${'❤️'.repeat(Math.ceil(h/2))}${'🤍'.repeat(5-Math.ceil(h/2))}`;
async function dogTalk(){const d=pet(),D=G.dog;if(D&&!D.bed){D.face=G.player.tx>D.x?'right':'left';}
  if(d.gift){const id=d.gift;d.gift=null;if(addItem(id)){SND.fx('harvest');addFloatItem(id,G.player.px+16,G.player.py-10);await say(null,`${d.name}叼了「${ITEMS[id].n}」回來送你！🐕\n好乖喔！`);}else{d.gift=id;toast('包包滿了，先整理一下再來拿喔 🎒');return;}}
  UI.push(new Menu({title:`🐶 ${d.name}`,cols:4,head:()=>`${d.name}的愛心 ${petHearts(d.h)}（${d.h}/${PET_MAX}）　·　狗狗飼料 ${S.dogfood||0} 份`,
    items:()=>[{icon:'🐾',label:'一起出去',k:'walk',sub:badWx()?'今天天氣不好，在家休息':petHome()?'晚上了，要睡覺囉':'帶牠出去散步'},{icon:'🍖',label:'餵飯',k:'feed',sub:d.fed===S.total?'今天吃飽了 ✅':'一天吃 1 份'},{icon:'🤚',label:'摸摸頭',k:'pet',sub:d.pat===S.total?'今天摸過了 ✅':'吃飽再摸，愛心 +1'},{icon:'💬',label:'看看牠',k:'look'}],
    foot:()=>'狗狗飼料在城鎮的雜貨店買喔 🛒　·　帶出去散步的時候不能聊天，回到家就會留在家裡',
    onSelect:async(x,i,m)=>{
      if(x.k==='walk'){if(badWx()){await say(null,`外面${S.weather==='rain'?'在下雨':'在下雪'}，${d.name}今天在家裡休息喔 🏠`);return;}
        if(petHome()){await say(null,`晚上了，${d.name}想睡覺了 😴\n明天再一起出去玩吧！`);return;}
        m.close();d.out=true;d.away=false;const D=G.dog,p=G.player;G.dog={x:D.x,y:D.y,trail:[],face:D.face,ph:0,last:[p.tx,p.ty]};
        SND.fx('bark');addEmo('💕',D.x*T+16,D.y*T,2);toast(`${d.name}要跟你一起出去囉！🦮\n回到家就會留在家裡`);return;}
      if(x.k==='feed'){if(d.fed===S.total){toast(`${d.name}已經吃飽了 😋`);return;}if(!(S.dogfood>0)){SND.fx('error');await say(null,'狗狗飼料吃完了！\n去城鎮的雜貨店買吧 🛒');return;}
        S.dogfood--;d.fed=S.total;SND.fx('feed');addEmo('💕',G.player.px+16,G.player.py-6,2);toast(`${d.name}吃得好開心！🍖（飼料還有 ${S.dogfood} 份）`);m.draw();return;}
      if(x.k==='pet'){SND.fx('pet');addEmo('❤️',(G.dog?G.dog.x:G.player.tx)*T+16,(G.dog?G.dog.y:G.player.ty)*T,3);
        if(d.pat===S.total){toast(`${d.name}搖搖尾巴 🐕`);return;}
        if(d.fed!==S.total){toast(`${d.name}肚子餓餓的…先餵飯吧 🍖`);return;}
        d.pat=S.total;d.h=Math.min(PET_MAX,d.h+1);m.draw();toast(`${d.name}好開心！愛心 +1 ❤️`);
        if(d.h>=PET_MAX&&!d.full){d.full=1;m.close();SND.fx('fanfare');await banner({icon:'🐶',title:`${d.name}最喜歡你了！`,lines:['愛心全滿了 ❤️❤️❤️❤️❤️','你們是最好的朋友！']});if(typeof eventSticker==='function')await eventSticker('dog');}
        return;}
      await say(null,d.fed!==S.total?`${d.name}看著你，肚子咕嚕咕嚕叫…🍖`:d.h<4?`${d.name}歪著頭看你 🐶`:d.h<8?`${d.name}開心地繞著你轉圈圈！🐕`:`${d.name}撲到你身上舔你的臉！❤️`);}}));}

/* ---------- 阿福伯送小狗 ---------- */
async function puppyEvent(){await say('afu','你常常來幫忙，旺財也好喜歡你 🐕');await say('afu','跟你說喔，旺財生了小狗狗！🐶🐶🐶\n送你一隻，帶回家養吧！');
  SND.fx('fanfare');await banner({icon:'🐶',title:'得到一隻小狗狗！',lines:['幫牠取個名字吧！']});
  const name=await askDogName();S.pets=[{t:'dog',name,h:0,fed:-1,pat:-1,gift:null,full:0}];S.dogfood=(S.dogfood||0)+DOGFOOD_PACK;
  await say('afu',`「${name}」！好可愛的名字！\n這包狗狗飼料先給你，吃完了雜貨店有賣喔 🦴`);
  await say('afu',`${name}會住在你家，狗狗床阿福伯已經幫你放好了 🛏️\n天氣好的時候牠會在你家的農場玩，想帶牠出去就跟牠說喔！`);
  dogSpawn();}
async function askDogName(){
  const opts=[...DOG_NAMES].sort(()=>Math.random()-0.5).slice(0,5);
  const it=await pickMenu({title:'🐶 幫小狗取名字',cols:3,items:[...opts.map(n=>({icon:'🐶',label:n,n})),{icon:'✏️',label:'自己取',k:'own',sub:'請爸爸媽媽幫忙打字'}]});
  if(it&&it.k==='own'){let s=null;try{s=prompt('小狗叫什麼名字呢？（最多 6 個字）','');}catch(e){}s=(s||'').trim().slice(0,6);if(s)return s;}
  return it&&it.n?it.n:opts[0];}

/* ---------- 每天早上 ---------- */
function petAdvance(X){const d=pet();
  if(!d){if(S.nb.h>=5&&!S.pupTold){S.pupTold=1;X.push('🐶 阿福伯好像有好消息要跟你說喔！去東邊的農場找他吧');}return;}
  if(d.gift===null&&d.h>=4&&d.fed===S.total-1&&Math.random()<0.15+d.h*0.03)d.gift=pick(DOG_GIFTS.filter(id=>ITEMS[id]));
  d.out=false;d.away=false;
  if(badWx())X.push(`🐶 ${S.weather==='rain'?'下雨':'下雪'}了，${d.name}今天待在家裡的狗狗床上`);}

/* ---------- 雜貨店：狗狗飼料 ---------- */
async function buyDogFood(m){const r=await ask('grocer',`狗狗飼料一包 ${DOGFOOD_PACK} 份（可以吃 ${DOGFOOD_PACK} 天）\n💰${DOGFOOD_PRICE}，要買嗎？`,['買！','不要'],1);if(r!==0)return;
  if(S.money<DOGFOOD_PRICE){SND.fx('error');toast('錢不夠喔 💦');return;}S.money-=DOGFOOD_PRICE;S.dogfood=(S.dogfood||0)+DOGFOOD_PACK;SND.fx('coin');toast(`買了狗狗飼料！現在有 ${S.dogfood} 份 🦴`);if(m)m.draw();}
