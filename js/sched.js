'use strict';
/* =====================================================================
   v1.8：村民的一天（行程表）
   規則：同一個人、同一個時間，只會在「一個地方」——不會有分身。
   - 每個人有自己的行程表（幾點在哪張地圖的哪一格）
   - 商店中午 12:00～13:00 午休（小海 9:00 才開店，早上去後山釣魚）
   - 兩位爸爸 8:00～17:00 去上班（不在地圖上）
   - 節日：白天的節日大家去廣場（店還是開著）；晚上的節日連老闆都會去
   - 下雨天小孩待在家
   - 朋友來幫忙澆水那天：從早上 6:00 出門，到「回家」之前都不在家
   - 你在同一張地圖時，會看到他們走到門口離開、從門口走進來
   ===================================================================== */
const H=(h,m=0)=>h*60+m;
const P=(map,x,y,face='down',where)=>({map,x,y,face,where});
const SCHED={
  mom:[[0,P('house',3,3)],[H(14),P('town',11,8,'down','城鎮廣場，在買東西')],[H(16),P('house',3,3)]],
  dad:[[0,P('house',7,4)],[H(6),P('farm',10,9,'left','我們家的田旁邊')],[H(12),P('house',7,4,'down','家裡吃午餐')],[H(13),P('farm',10,9,'left','我們家的田旁邊')],[H(18),P('house',7,4)]],
  mayor:[[0,P('mayorH',5,3)],[H(9),P('town',14,8,'down','城鎮廣場散步')],[H(11),P('mayorH',5,3)],[H(15),P('town',14,8,'down','城鎮廣場散步')],[H(17),P('mayorH',5,3)]],
  grocer:[[0,P('store',5,2)],[H(12),P('town',10,12,'down','城鎮廣場吃午餐')],[H(13),P('store',5,2)]],
  rancher:[[0,P('ranchH',5,2)],[H(12),P('town',15,12,'down','城鎮廣場吃午餐')],[H(13),P('ranchH',5,2)]],
  bikeman:[[0,P('bikeshop',5,2)],[H(12),P('west',11,10,'down','西邊住宅區的公園吃午餐')],[H(13),P('bikeshop',5,2)]],
  friend:[[0,P('fishH',5,2)],[H(6),P('mountain',9,10,'down','後山的河邊釣魚')],[H(9),P('fishH',5,2)],[H(12),P('town',16,11,'down','城鎮廣場吃午餐')],[H(13),P('fishH',5,2)]],
  yu:[[0,P('yuhome',5,4)],[H(9),P('west',7,10,'down','西邊住宅區的公園玩')],[H(12),P('yuhome',5,4,'down','家裡吃午餐')],[H(14),P('west',17,10,'right','公園的沙坑旁邊')],[H(17),P('yuhome',5,4)]],
  qing:[[0,P('qinghome',5,4)],[H(9),P('west',4,11,'down','西邊住宅區的公園玩')],[H(12),P('qinghome',5,4,'down','家裡吃午餐')],[H(14),P('town',15,9,'down','城鎮廣場玩')],[H(17),P('qinghome',5,4)]],
  yudad:[[0,P('yuhome',2,4,'right')],[H(8),'off'],[H(17),P('yuhome',2,4,'right')]],
  qingdad:[[0,P('qinghome',2,4,'right')],[H(8),'off'],[H(17),P('qinghome',2,4,'right')]],
  yumom:[[0,P('yuhome',7,3)],[H(14),P('west',8,11,'down','公園陪小宇玩')],[H(16),P('yuhome',7,3)]],
  qingmom:[[0,P('qinghome',7,3)],[H(14),P('town',16,9,'down','城鎮廣場陪小晴玩')],[H(16),P('qinghome',7,3)]],
  afu:[[0,P('ehouse',3,5)],[H(6),P('east',10,10,'left','他家的田旁邊')],[H(12),P('ehouse',3,5,'down','家裡吃午餐')],[H(14),P('east',10,10,'left','他家的田旁邊')],[H(17),P('ehouse',3,5)]],
  he:[[0,P('ehouse',7,4)],[H(6),P('east',11,11,'left','阿福伯的田旁邊')],[H(12),P('ehouse',7,4,'down','家裡吃午餐')],[H(14),P('west',14,9,'down','西邊住宅區的公園玩')],[H(17),P('ehouse',7,4)]],
};
const SHOPKEEP={grocer:'store',rancher:'ranchH',bikeman:'bikeshop',friend:'fishH'};
const KIDS=new Set(['yu','qing','he']);
// 節日在廣場的位置（避開噴水池、雪人、村長）
const FEST_SPOT={mom:[9,9],dad:[9,11],yu:[15,9],qing:[16,9],yudad:[15,11],yumom:[16,11],qingdad:[11,12],qingmom:[14,12],afu:[10,8],he:[11,8],
  grocer:[15,8],rancher:[16,8],bikeman:[9,12],friend:[16,12],mayor:[10,10]};
const FEST_DAY=[H(9),H(17)],FEST_NIGHT=[H(18),H(21,30)];
const MAP_N={house:'家裡',farm:'我們家的農場',town:'城鎮',store:'雜貨店',ranchH:'畜牧場',fishH:'小海的魚店',mayorH:'村長家',mountain:'後山',
  west:'西邊住宅區',bikeshop:'輪輪車行',yuhome:'小宇家',qinghome:'小晴家',east:'阿福伯的農場',ehouse:'阿福伯家',coop:'雞舍',barn:'牛羊屋',mineout:'礦山',cave:'礦坑'};

/* ---------- 現在應該在哪裡 ---------- */
function npcPlace(id,t){if(!S)return null;t=t==null?(S.clock==null?DAY_START:S.clock):t;
  const Hh=S.helper;if(Hh&&Hh.k===id&&Hh.day===S.total&&!Hh.left)return 'helper';      // 去你家農場幫忙澆水
  const f=festToday();
  if(f){const night=DARK_FEST.has(f),[a,b]=night?FEST_NIGHT:FEST_DAY,sp=FEST_SPOT[id];
    if(id==='mayor')return P('town',10,10,'down','城鎮廣場主持節日');
    if(sp&&t>=a&&t<b&&(night||!SHOPKEEP[id]))return P('town',sp[0],sp[1],'down','城鎮廣場過節');}
  const L=SCHED[id];if(!L)return null;
  if(S.weather==='rain'&&KIDS.has(id))return L[0][1];                                    // 下雨天小孩在家
  let cur=L[0][1];for(const[s,p]of L)if(t>=s)cur=p;return cur;}
const placeKey=p=>!p?'-':typeof p==='string'?p:`${p.map},${p.x},${p.y}`;

/* ---------- 村民本人（每個人只有一份） ---------- */
const ENT={};
function npcEnt(id){return ENT[id]||(ENT[id]={id,map:null,x:0,y:0,face:'down',goal:'',path:null});}
function schedNpcs(m){if(!S)return[];const r=[];for(const id in SCHED){const e=npcEnt(id);if(e.map===m.id)r.push(e);}return r;}
function npcHere(id){const e=ENT[id];return!!(e&&G.map&&e.map===G.map.id);}
function placeEnt(e,p){e.path=null;e.after=null;e.mv=false;e.ox=e.oy=null;e.hx=null;e.goal=placeKey(p);
  if(!p||typeof p==='string'){e.map=null;return;}e.map=p.map;e.x=p.x;e.y=p.y;e.face=p.face;}
// 換地圖、讀檔時：大家直接站到現在該在的位置
function schedSnap(){if(!S)return;for(const id in SCHED)placeEnt(npcEnt(id),npcPlace(id));}

/* ---------- 地圖之間怎麼走（找下一張地圖、找門口） ---------- */
let MAP_LINKS=null;
function mapLinks(){if(MAP_LINKS)return MAP_LINKS;MAP_LINKS={};for(const m of Object.values(MAPS)){MAP_LINKS[m.id]=new Set();for(const w of Object.values(m.warps))MAP_LINKS[m.id].add(w.to);}return MAP_LINKS;}
function nextHop(from,to){if(from===to)return to;const L=mapLinks(),prev={[from]:null},q=[from];
  while(q.length){const c=q.shift();if(c===to)break;for(const n of L[c]||[])if(!(n in prev)){prev[n]=c;q.push(n);}}
  if(!(to in prev))return null;let c=to;while(prev[c]!==from)c=prev[c];return c;}
function warpToward(m,dest){const hop=nextHop(m.id,dest);if(!hop)return null;for(const[k,w]of Object.entries(m.warps))if(w.to===hop){const[x,y]=k.split(',').map(Number);return[x,y];}return null;}
function npcPass(m,x,y){if(x<0||y<0||x>=m.w||y>=m.h)return false;const g=m.g[y][x];if(g==='w'||g==='W'||g==='f')return false;
  const o=m.grid[y][x];if(o&&o.solid&&!(o.door&&o.door[0]===x&&o.door[1]===y))return false;return!npcBusyTile(m,x,y);}
function findPath(m,sx,sy,tx,ty){if(sx===tx&&sy===ty)return[];const key=(x,y)=>y*m.w+x,prev=new Map([[key(sx,sy),-1]]),q=[[sx,sy]];
  while(q.length){const[x,y]=q.shift();if(x===tx&&y===ty)break;
    for(const[dx,dy]of Object.values(DIRV)){const nx=x+dx,ny=y+dy,k=key(nx,ny);if(prev.has(k))continue;
      if(!(nx===tx&&ny===ty)&&!npcPass(m,nx,ny))continue;if(nx<0||ny<0||nx>=m.w||ny>=m.h)continue;prev.set(k,key(x,y));q.push([nx,ny]);}}
  if(!prev.has(key(tx,ty)))return null;const out=[];let k=key(tx,ty);while(k!==key(sx,sy)){out.unshift([k%m.w,Math.floor(k/m.w)]);k=prev.get(k);}return out;}
const destMap=p=>typeof p==='string'?'town':p.map;   // 上班、去幫忙澆水：都是往城鎮的方向出門

/* ---------- 每一格：時間到了就換地方 ---------- */
function updSched(){if(!S||G.mode!=='game'||!G.map)return;const m=G.map;
  for(const id in SCHED){const e=npcEnt(id),p=npcPlace(id),k=placeKey(p);if(k===e.goal)continue;
    const seen=e.map===m.id;e.goal=k;
    if(seen&&p&&typeof p!=='string'&&p.map===m.id){const pa=findPath(m,e.x,e.y,p.x,p.y);if(pa){e.path=pa;e.after=null;e.hx=null;e.dest=p;}else placeEnt(e,p);continue;}
    if(seen){const ex=warpToward(m,destMap(p)),pa=ex&&findPath(m,e.x,e.y,ex[0],ex[1]);if(pa){e.path=pa;e.after=p;e.hx=null;}else placeEnt(e,p);continue;}
    if(p&&typeof p!=='string'&&p.map===m.id){const from=e.map||'town',en=warpToward(m,from),pa=en&&findPath(m,en[0],en[1],p.x,p.y);
      if(pa&&!(G.player.tx===en[0]&&G.player.ty===en[1])){e.map=m.id;e.x=en[0];e.y=en[1];e.path=pa;e.after=null;e.hx=null;e.dest=p;e.mv=false;}else placeEnt(e,p);continue;}
    placeEnt(e,p);}}
// 走路（life.js 的 updNpcs 會呼叫）：回傳 true 表示這個人正在趕路
function npcWalk(m,n,dt){if(!n.path)return false;if(n.mv)return true;
  if(!n.path.length){const a=n.after;n.path=null;if(a!==null&&a!==undefined){placeEnt(n,a);}else if(n.dest){n.face=n.dest.face;n.hx=null;}n.wt=rnd(1,3);return true;}
  const[nx,ny]=n.path[0],p=G.player;
  const blocked=(p.tx===nx&&p.ty===ny)||(p.moving&&p.toX===nx&&p.toY===ny)||activeNpcs(m).some(o=>o!==n&&((o.x===nx&&o.y===ny)||(o.mv&&o.ox===nx&&o.oy===ny)))||actorAt(nx,ny)||helperAt(nx,ny);
  if(blocked){n.stuck=(n.stuck||0)+dt;if(n.stuck>3){n.stuck=0;const a=n.after;if(a!==null&&a!==undefined)placeEnt(n,a);else{const[lx,ly]=n.path[n.path.length-1];n.path=null;n.x=lx;n.y=ly;if(n.dest)n.face=n.dest.face;n.hx=null;}}return true;}
  n.stuck=0;n.path.shift();n.face=nx>n.x?'right':nx<n.x?'left':ny>n.y?'down':'up';n.ox=n.x;n.oy=n.y;n.x=nx;n.y=ny;n.mt=0;n.mv=true;return true;}

/* ---------- 商店休息中 ---------- */
function shopClosed(id){const p=npcPlace(id);if(!p||typeof p==='string')return '休息中';if(p.map===SHOPKEEP[id])return null;
  const t=S.clock,f=festToday();
  if(f&&DARK_FEST.has(f)&&p.map==='town'&&t>=FEST_NIGHT[0])return 'fest';
  if(id==='friend'&&t<H(9))return 'fish';return 'lunch';}
function closedMsg(id){const r=shopClosed(id),n=NPCS[id].n;
  return r==='fish'?`🎣 ${n}一大早去後山釣魚了\n9:00 才會回來開店喔！`:r==='fest'?`🎉 ${n}去城鎮廣場過節了！\n今天晚上店休息喔`:`🍱 現在是午餐時間\n${n}去吃飯了，13:00 回來喔！`;}
function signText(id){const r=shopClosed(id);return r==='fish'?['🎣','9:00']:r==='fest'?['🎉','休息']:['🍱','13:00'];}
function drawShutSign(c,o){const[e,t]=signText(o.who),x=o.x*T+16,y=o.y*T+(o.out?-2:4);
  line(c,x-8,y-4,x-3,y-10,'#8a5a3b',1);line(c,x+8,y-4,x+3,y-10,'#8a5a3b',1);box(c,x-13,y-5,26,17,3,'#fff6df');c.strokeStyle='#8a5a3b';c.lineWidth=1.2;rrp(c,x-13,y-5,26,17,3);c.stroke();
  emo(c,e,x-6,y+3,9);c.fillStyle='#5b3a24';c.font='bold 6px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(t,x+6,y+3.5);}
function addShutSigns(){
  for(const[id,room]of Object.entries(SHOPKEEP)){const r=MAPS[room];addObj(r,{k:'shutsign',who:id,x:5,y:3,solid:false,when:()=>!!S&&!!shopClosed(id)});
    const out=r.warps[r.entry[0]+','+(r.h-1)].to,om=MAPS[out];
    for(const[k,w]of Object.entries(om.warps))if(w.to===room){const[x,y]=k.split(',').map(Number);addObj(om,{k:'shutsign',who:id,out:true,x,y,solid:false,when:()=>!!S&&!!shopClosed(id)});}}}

/* ---------- 問爸爸媽媽：「○○在哪裡？」 ---------- */
function whereText(id){const p=npcPlace(id),n=NPCS[id].n;
  if(p==='helper')return `${n}去我們家的農場幫忙澆水了喔 💧`;
  if(p==='off')return `${n}去上班了，傍晚 5 點會回家喔 💼`;
  if(!p)return `不知道${n}去哪裡了耶…`;
  const at=p.where||MAP_N[p.map]||'外面';return `${n}現在在${at}喔！`;}
async function findPerson(who){
  const ids=Object.keys(SCHED).filter(id=>id!==who);
  const it=await pickMenu({title:'🔍 你想找誰？',cols:5,items:ids.map(id=>({icon:portraitURL(id),label:NPCS[id].n,id}))});
  if(!it)return;await say(who,whereText(it.id));}
