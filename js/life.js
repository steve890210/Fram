'use strict';
/* =====================================================================
   v1.3：讓世界動起來
   1. 村民會在原地附近（3×3 格）散步，你靠近時會停下來看你
   2. 送禮物的朋友隔天早上「走路」來農場，一格一格幫你澆水
   ===================================================================== */

/* ---------- 1. 村民散步 ---------- */
const NPC_STAY=new Set(['grocer','rancher','friend','bikeman']); // 顧店的人留在櫃檯
const NPC_STEP=0.55;   // 走一格要幾秒（比玩家慢，看起來悠閒）
function npcBusyTile(m,x,y){
  if(m.id==='farm'&&inField(x,y))return true;
  if(m.id==='east'&&typeof NF!=='undefined'&&inRect(NF,x,y))return true;
  if(m.id==='cave'&&typeof DIG!=='undefined'&&inRect(DIG,x,y))return true;
  return false;}
function npcCanGo(m,n,x,y){
  if(x<1||y<1||x>=m.w-1||y>=m.h-1)return false;
  if(Math.abs(x-n.hx)>1||Math.abs(y-n.hy)>1)return false;
  const g=m.g[y][x];if(g==='w'||g==='W'||g==='D'||g==='f')return false;
  if(m.grid[y][x]||m.warps[x+','+y])return false;
  if(m.entry&&x===m.entry[0]&&y===m.entry[1])return false;
  if(npcBusyTile(m,x,y))return false;
  const p=G.player;if((p.tx===x&&p.ty===y)||(p.moving&&p.toX===x&&p.toY===y))return false;
  if(npcAt(m,x,y)||actorAt(x,y)||itemOnGround(m,x,y))return false;
  if(G.helper&&G.helper.x===x&&G.helper.y===y)return false;
  return true;}
function nearPlayer(x,y){const p=G.player;const px=p.moving?p.toX:p.tx,py=p.moving?p.toY:p.ty;return Math.abs(px-x)+Math.abs(py-y)<=1?{px,py}:null;}
function updNpcs(dt){const m=G.map;if(!m||!S)return;
  for(const n of activeNpcs(m)){
    if(n.hx==null){n.hx=n.x;n.hy=n.y;n.wt=rnd(1,4);n.ph=0;}
    if(n.mv){n.mt+=dt/NPC_STEP;n.ph+=dt*3;if(n.mt>=1){n.mv=false;n.ox=n.oy=null;}continue;}
    if(UI.top||G.busy)continue;
    if(typeof npcWalk==='function'&&npcWalk(m,n,dt))continue;   // v1.8：照行程表走去別的地方
    if(NPC_STAY.has(n.id))continue;
    const np=nearPlayer(n.x,n.y);
    if(np){const dx=np.px-n.x,dy=np.py-n.y;if(dx||dy)n.face=dx>0?'right':dx<0?'left':dy>0?'down':'up';n.wt=Math.max(n.wt,1.5);continue;}
    n.wt-=dt;if(n.wt>0)continue;n.wt=rnd(2,5);
    const d=pick(['up','down','left','right']);
    if(Math.random()<0.35){n.face=d;continue;}           // 只是轉頭看看
    // 離家太遠就往回走
    let[dx,dy]=DIRV[d];if(Math.abs(n.x-n.hx)+Math.abs(n.y-n.hy)>=2&&Math.random()<0.6){dx=Math.sign(n.hx-n.x);dy=dx?0:Math.sign(n.hy-n.y);}
    const nx=n.x+dx,ny=n.y+dy;n.face=dx>0?'right':dx<0?'left':dy>0?'down':'up';
    if(npcCanGo(m,n,nx,ny)){n.ox=n.x;n.oy=n.y;n.x=nx;n.y=ny;n.mt=0;n.mv=true;}}}
function npcDrawPos(n){if(!n.mv)return[n.x*T,n.y*T];const k=Math.min(1,n.mt);return[lerp(n.ox,n.x,k)*T,lerp(n.oy,n.y,k)*T];}
function drawNpc(c,n){const[x,y]=npcDrawPos(n);drawChar(c,x+16,y+30,NPCS[n.id].look,n.face,n.ph||0,!!n.mv);}
function npcSortY(n){return npcDrawPos(n)[1]+T;}

/* ---------- 2. 朋友走路來澆水 ----------
   早上 6 點到下午 6 點之間，你到農場時朋友會走過來，一格一格慢慢澆水（小朋友才搶得贏）。
   澆完會在田邊晃一晃，到中午 12 點才回家；下午 6 點還沒澆完，就趕快澆完回家吃晚飯。 */
const HELP_STEP=0.6,HELP_POUR=1.2,HELP_NEXT=1.0,HELP_NOON=12*60,HELP_END=18*60;
const IDLE_AREA={x:3,y:6,w:9,h:9};
const nowMin=()=>S&&S.clock!=null?S.clock:DAY_START;
function helperToday(){return S&&S.helper&&S.helper.day===S.total&&!S.helper.done?S.helper:null;}
function helperActive(){const h=S&&S.helper;return h&&h.day===S.total&&!h.left?h:null;}
function needWater(){const out=[];S.field.forEach((t,i)=>{if(t.c&&!t.r&&!t.w)out.push([FIELD.x+i%FIELD.w,FIELD.y+Math.floor(i/FIELD.w)]);});return out;}
function helperFree(m,x,y,h){if(x<0||y<0||x>=m.w||y>=m.h)return false;const g=m.g[y][x];if(g==='w'||g==='W')return false;
  const o=m.grid[y][x];if(o&&o.solid&&(!o.when||o.when()))return false;if(m.warps[x+','+y])return false;
  if(npcAt(m,x,y)||actorAt(x,y))return false;return true;}
// 找最近的一棵要澆水的菜，回傳路徑（走到它旁邊）
function helperPath(m,h,goals,onTile){const key=(x,y)=>x+','+y,start=[h.x,h.y],prev={[key(...start)]:null},q=[start];
  const want=new Map();for(const[gx,gy]of goals){if(onTile)want.set(key(gx,gy),[gx,gy]);else for(const[dx,dy]of Object.values(DIRV))want.set(key(gx+dx,gy+dy),[gx,gy]);}
  while(q.length){const[x,y]=q.shift();const k=key(x,y);
    if(want.has(k)){const path=[];let c=k;while(prev[c]!==null){const[a,b]=c.split(',').map(Number);path.unshift([a,b]);c=prev[c];}return{path,crop:want.get(k)};}
    for(const[dx,dy]of Object.values(DIRV)){const nx=x+dx,ny=y+dy,nk=key(nx,ny);if(nk in prev||!helperFree(m,nx,ny,h))continue;prev[nk]=k;q.push([nx,ny]);}}
  return null;}
function helperShouldCome(){const h=helperActive();if(!h)return null;const t=nowMin();
  if(!h.done&&t<HELP_END)return h;if(h.done&&t<HELP_NOON)return h;return null;}
function spawnHelper(){const h=helperShouldCome();if(!h||G.map.id!=='farm'||G.helper)return;
  const p=G.player;const start=[[12,1],[11,1],[12,2],[11,2]].find(([x,y])=>!(p.tx===x&&p.ty===y)&&!(p.moving&&p.toX===x&&p.toY===y));
  G.helper={k:h.k,x:start[0],y:start[1],ox:start[0],oy:start[1],mt:1,mv:false,face:'down',ph:0,path:[],crop:null,wait:2,state:h.done?'idle':'in',n:0};
  if(!h.done)toast(`${NPCS[h.k].n}來幫你澆水了！💧`);}
function helperLeave(H,m,msg){H.state='bye';H.crop=null;if(msg)toast(msg);
  const r=helperPath(m,H,[[12,1],[11,1]],true);H.path=r?r.path:[];H.wait=1;}
// 不在農場時，時間到了也要處理
function helperTick(){const h=helperActive();if(!h)return;const t=nowMin();
  if(!h.done&&t>=HELP_END&&!(G.helper&&G.map.id==='farm')){for(const f of S.field)if(f.c&&!f.r&&!f.w)f.w=true;h.done=true;h.left=true;}
  if(h.done&&t>=HELP_NOON&&!(G.helper&&G.map.id==='farm'))h.left=true;
  if(!G.helper&&G.map&&G.map.id==='farm'&&!UI.top&&!G.busy)spawnHelper();}
function updHelper(dt){if(S&&G.mode==='game')helperTick();const H=G.helper;if(!H)return;const m=G.map;if(m.id!=='farm'){G.helper=null;return;}
  if(H.mv){H.mt+=dt/HELP_STEP;H.ph+=dt*3;if(H.mt>=1){H.mv=false;}return;}
  if(UI.top||G.busy)return;
  const h=S.helper,t=nowMin(),nm=NPCS[H.k].n;
  if(H.state!=='bye'){
    if(!h.done&&t>=HELP_END){for(const f of S.field)if(f.c&&!f.r&&!f.w)f.w=true;h.done=true;SND.fx('water');return helperLeave(H,m,`${nm}：天快黑了，我把剩下的澆完囉！要回家吃晚飯了 👋`);}
    if(h.done&&t>=HELP_NOON)return helperLeave(H,m,`${nm}：中午了，我要回家吃飯囉！明天見 👋`);}
  H.wait-=dt;if(H.wait>0)return;
  if(H.state==='water'){ // 澆下去
    const[cx,cy]=H.crop,f=fieldAt(cx,cy);
    if(f&&f.c&&!f.r&&!f.w){f.w=true;H.n++;SND.fx('water');addBits('#6cc4f0',cx*T+16,cy*T+10,10,30,60);}
    H.crop=null;H.state='in';H.wait=HELP_NEXT;return;}
  if(H.state==='bye'){ // 走回入口後消失
    if(!H.path.length){addEmo('👋',H.x*T+16,H.y*T,2);h.left=true;G.helper=null;return;}
    return stepHelper(H,m);}
  if(H.state==='idle'){ // 在田邊晃一晃
    if(H.path.length)return stepHelper(H,m);
    H.wait=rnd(1.5,3.5);const inA=inRect(IDLE_AREA,H.x,H.y);
    if(!inA){const r=helperPath(m,H,[[7,7],[10,9],[3,9]],true);H.path=r?r.path:[];return;}
    if(Math.random()<0.4){H.face=pick(['up','down','left','right']);return;}
    const[dx,dy]=DIRV[pick(['up','down','left','right'])],nx=H.x+dx,ny=H.y+dy;
    if(inRect(IDLE_AREA,nx,ny))H.path=[[nx,ny]];return;}
  if(!H.path.length){
    const goals=needWater();
    if(!goals.length){h.done=true;
      if(t<HELP_NOON){H.state='idle';H.wait=1.5;toast(H.n?`${nm}：澆好了！我在這邊玩一下喔 😊`:`${nm}：你的菜都澆好了耶！我在這邊玩一下 😊`);return;}
      return helperLeave(H,m,H.n?`${nm}：澆好了！明天見 👋💧`:`${nm}：你的菜都澆好了耶！我先回家囉 👋`);}
    const r=helperPath(m,H,goals);
    if(!r){H.wait=1;return;}         // 被擋住了，等一下再找
    H.path=r.path;H.crop=r.crop;
    if(!H.path.length){faceTo(H,H.crop);H.state='water';H.wait=HELP_POUR;return;}}
  stepHelper(H,m);}
function faceTo(H,[x,y]){const dx=x-H.x,dy=y-H.y;H.face=dx>0?'right':dx<0?'left':dy>0?'down':'up';}
function stepHelper(H,m){const[nx,ny]=H.path[0];const p=G.player;
  if((p.tx===nx&&p.ty===ny)||(p.moving&&p.toX===nx&&p.toY===ny)||!helperFree(m,nx,ny,H)){H.path=[];H.wait=0.8;if(H.state==='in')H.crop=null;return;}
  H.path.shift();faceTo(H,[nx,ny]);H.ox=H.x;H.oy=H.y;H.x=nx;H.y=ny;H.mt=0;H.mv=true;
  if(!H.path.length&&H.crop&&H.state==='in'){H.state='water';H.wait=HELP_POUR;}}
function helperDrawPos(H){const k=H.mv?Math.min(1,H.mt):1;return[lerp(H.ox,H.x,k)*T,lerp(H.oy,H.y,k)*T];}
function drawHelper(c,H){const[x,y]=helperDrawPos(H);let face=H.face;if(H.state==='water'&&!H.mv&&H.crop)faceTo(H,H.crop),face=H.face;
  drawChar(c,x+16,y+30,NPCS[H.k].look,face,H.ph,H.mv);
  if(H.state==='water'&&!H.mv){const[dx,dy]=DIRV[face];emo(c,'🚿',x+16+dx*14,y+12+dy*8,12);}}
// 晚上睡覺前：如果今天沒去農場，朋友還是會悄悄澆完
function beforeAdvance(){const h=helperToday();if(!h)return;for(const t of S.field)if(t.c&&!t.r&&!t.w)t.w=true;h.done=true;}
// 早上決定今天誰來（兩個都送禮時輪流）
function pickHelper(){if(S.weather==='rain'){S.helper=null;return null;}const c=['yu','qing'].filter(k=>S.pals[k].last===S.total-1);if(!c.length){S.helper=null;return null;}
  let k=c[0];if(c.length>1){k=S.helpRot==='yu'?'qing':'yu';}S.helpRot=k;S.helper={k,day:S.total,done:false,left:false};return k;}
async function talkHelper(){const H=G.helper;if(!H)return;H.wait=Math.max(H.wait,1);
  await say(H.k,H.state==='idle'?pick(['我在這邊看你種菜 😊','你的農場好漂亮喔！','中午我就要回家吃飯囉～','我們一起照顧菜菜吧！🌱']):pick(['早安！我來幫你澆水囉 💧','你的菜長得好好喔！🌱','澆水澆水～菜菜快長大！💦','我們比賽誰澆得多！💧']));}
