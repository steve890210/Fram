'use strict';
/* ================= 圖示快取（給選單用） ================= */
const ICON={};
function iconURL(id){if(ICON[id])return ICON[id];const cv=document.createElement('canvas');cv.width=cv.height=72;const c=cv.getContext('2d');drawItem(c,id,36,37,60);return ICON[id]=cv.toDataURL();}
let COIN_URL='';
function coin(){if(!COIN_URL){const cv=document.createElement('canvas');cv.width=cv.height=48;drawCoin(cv.getContext('2d'),24,23,20);COIN_URL=cv.toDataURL();}return `<img class="coin" src="${COIN_URL}" alt="錢">`;}
const ing=id=>`<img class="ii" src="${iconURL(id)}" alt="">`;
function charCanvas(look,face,scale,w=120,h=150){const cv=document.createElement('canvas');cv.width=w;cv.height=h;drawChar(cv.getContext('2d'),w/2,h-6,look,face,0,false,scale);return cv;}
const CHARC={};
function charURL(look,face='down'){const k=JSON.stringify(look)+face;if(!CHARC[k])CHARC[k]=charCanvas(look,face,2.6,96,120).toDataURL();return CHARC[k];}
const PORT={};
function portraitURL(id){if(!PORT[id]){const cv=document.createElement('canvas');cv.width=cv.height=96;drawChar(cv.getContext('2d'),48,48+31*2.6*(NPCS[id].look.ht||1),NPCS[id].look,'down',0,false,2.6);PORT[id]=cv.toDataURL();}return PORT[id];}
const ANIC={};
function animalURL(t){if(!ANIC[t]){const cv=document.createElement('canvas');cv.width=cv.height=96;const c=cv.getContext('2d');c.translate(48,74);c.scale(2.3,2.3);drawAnimal(c,t,0,0,false,0,false,t==='sheep'?{ready:true}:null,'#f2ebe3');ANIC[t]=cv.toDataURL();}return ANIC[t];}
function iconHTML(ic){if(!ic)return '<div class="ic"></div>';if(ITEMS[ic])return `<div class="ic"><img src="${iconURL(ic)}" alt=""></div>`;
  if(ic.startsWith('data:'))return `<div class="ic"><img src="${ic}" alt=""></div>`;return `<div class="ic">${ic}</div>`;}

/* ================= 畫面堆疊（選單、對話） ================= */
const UI={stack:[],get top(){return this.stack[this.stack.length-1]||null},
  push(s){this.stack.push(s);s.mount();},pop(s){const i=this.stack.indexOf(s);if(i<0)return;this.stack.splice(i,1);s.unmount();},
  clear(){while(this.stack.length){this.stack.pop().unmount();}}};
const uiRoot=()=>$('#ui');

class Dialog{
  constructor(sp,text,opt,res){this.sp=sp;this.chars=Array.from(text);this.n=0;this.opt=opt;this.res=res;this.sel=0;}
  mount(){const el=this.el=document.createElement('div');el.className='dialog';const nm=this.sp&&NPCS[this.sp];
    el.innerHTML=(nm?`<div class="pt"><img src="${portraitURL(this.sp)}" alt=""></div>`:'')+`<div class="tx">${nm?`<div class="nm">${nm.n}</div>`:''}<div class="bd"></div></div><div class="nx">O（Z）▶</div>`;
    this.bd=el.querySelector('.bd');this.nx=el.querySelector('.nx');
    el.addEventListener('pointerdown',e=>{e.preventDefault();if(!this.opt)this.input('O');});
    uiRoot().appendChild(el);if(this.opt){this.n=this.chars.length;this.drawOpts();}this.update();this.iv=setInterval(()=>this.tick(),30);}
  tick(){if(this.n<this.chars.length){this.n++;this.update();}}
  update(){this.bd.textContent=this.chars.slice(0,this.n).join('');this.nx.style.visibility=(this.n>=this.chars.length&&!this.opt)?'visible':'hidden';}
  drawOpts(){if(!this.ch){this.ch=document.createElement('div');this.ch.className='choice';uiRoot().appendChild(this.ch);}
    this.ch.innerHTML=this.opt.options.map((o,i)=>`<div class="opt${i===this.sel?' sel':''}" data-i="${i}">${o}</div>`).join('');
    this.ch.querySelectorAll('.opt').forEach(e=>e.addEventListener('pointerdown',ev=>{ev.preventDefault();ev.stopPropagation();this.sel=+e.dataset.i;SND.fx('confirm');this.done(this.sel);}));}
  input(b){
    if(this.opt){const n=this.opt.options.length;
      if(b==='up'||b==='left'){this.sel=(this.sel+n-1)%n;SND.fx('move');this.drawOpts();}
      else if(b==='down'||b==='right'){this.sel=(this.sel+1)%n;SND.fx('move');this.drawOpts();}
      else if(b==='O'){SND.fx('confirm');this.done(this.sel);}
      else if(b==='X'&&this.opt.cancel!=null){SND.fx('cancel');this.done(this.opt.cancel);}return;}
    if(b==='O'||b==='X'){if(this.n<this.chars.length){this.n=this.chars.length;this.update();}else{SND.fx('select');this.done();}}}
  done(v){UI.pop(this);this.res(v);}
  unmount(){clearInterval(this.iv);this.el.remove();if(this.ch)this.ch.remove();}
}
const say=(sp,text)=>new Promise(r=>UI.push(new Dialog(sp,text,null,r)));
const ask=(sp,text,options,cancel)=>new Promise(r=>UI.push(new Dialog(sp,text,{options,cancel},r)));

class Menu{
  constructor(o){this.o=o;this.sel=o.sel||0;}
  get items(){return typeof this.o.items==='function'?this.o.items():this.o.items;}
  mount(){this.el=document.createElement('div');this.el.className='panel';uiRoot().appendChild(this.el);this.draw();}
  unmount(){this.el.remove();}
  draw(){const it=this.items,cols=this.o.cols||1;if(this.sel>=it.length)this.sel=Math.max(0,it.length-1);
    let h=`<div class="ptitle"><span>${this.o.title||''}</span><span class="sp"></span><span class="pclose" role="button" aria-label="關閉">✕</span></div>`;
    if(this.o.head)h+=`<div class="phead">${this.o.head()}</div>`;
    h+=`<div class="pbody"><div class="grid${cols===1?' list':''}${this.o.gridCls?' '+this.o.gridCls:''}" style="--cols:${cols}">`;
    it.forEach((x,i)=>{h+=`<div class="cell${i===this.sel?' sel':''}${x.dis?' dis':''}${x.danger?' danger':''}" data-i="${i}">${iconHTML(x.icon)}<div class="txt"><div class="lbl">${x.label}</div>${x.sub?`<div class="sub">${x.sub}</div>`:''}</div>${x.cnt?`<span class="cnt">${x.cnt}</span>`:''}</div>`;});
    if(!it.length)h+=`<div class="empty">${this.o.empty||'這裡沒有東西'}</div>`;
    h+='</div>';if(this.o.side)h+='<div class="pside"></div>';h+='</div>';
    if(this.o.foot)h+=`<div class="pfoot">${this.o.foot(it[this.sel])||''}</div>`;
    this.el.innerHTML=h;
    if(this.o.side){const r=this.o.side(it[this.sel]);if(r)this.el.querySelector('.pside').appendChild(r);}
    this.el.querySelectorAll('.cell').forEach(e=>e.addEventListener('pointerdown',ev=>{ev.preventDefault();this.sel=+e.dataset.i;this.draw();this.input('O');}));
    this.el.querySelector('.pclose').addEventListener('pointerdown',ev=>{ev.preventDefault();this.input('X');});
    const s=this.el.querySelector('.cell.sel');if(s)s.scrollIntoView({block:'nearest'});}
  input(b){const it=this.items,cols=this.o.cols||1,n=it.length;
    if(b==='X'||(b==='MENU'&&this.o.menuClose)){SND.fx('cancel');this.close();if(this.o.onCancel)this.o.onCancel();return;}
    if(b==='O'){if(!n)return;SND.fx('select');if(this.o.onSelect)this.o.onSelect(it[this.sel],this.sel,this);return;}
    let s=this.sel;if(b==='left'){if(cols===1)return;s--;}else if(b==='right'){if(cols===1)return;s++;}else if(b==='up')s-=cols;else if(b==='down')s+=cols;else return;
    s=clamp(s,0,n-1);if(s!==this.sel){this.sel=s;SND.fx('move');this.draw();}}
  close(){UI.pop(this);if(this.o.onClose)this.o.onClose();}
}
function pickMenu(o){return new Promise(res=>{const m=new Menu({...o,onSelect:x=>{if(x.dis){SND.fx('error');if(x.why)toast(x.why);return;}m.close();res(x);},onCancel:()=>res(null)});UI.push(m);});}

class Banner{
  constructor(o,res){this.o=o;this.res=res;this.t0=performance.now();}
  mount(){const o=this.o,el=this.el=document.createElement('div');el.className='banner';
    const big=o.icon?(ITEMS[o.icon]?`<img src="${iconURL(o.icon)}" alt="">`:(o.icon.startsWith('data:')?`<img src="${o.icon}" alt="">`:o.icon)):(o.emoji||'');
    el.innerHTML=`<div class="big">${big}</div><h2>${o.title}</h2>${(o.lines||[]).map(l=>`<div class="ln">${l}</div>`).join('')}<div class="nx">按 O（Z）繼續 ▶</div>`;
    el.addEventListener('pointerdown',e=>{e.preventDefault();this.input('O');});uiRoot().appendChild(el);}
  input(b){if(b!=='O'&&b!=='X')return;if(performance.now()-this.t0<300)return;SND.fx('select');UI.pop(this);this.res();}
  unmount(){this.el.remove();}
}
const banner=o=>new Promise(r=>UI.push(new Banner(o,r)));

let toastEl=null,toastT=0;
function toast(html){if(toastEl)toastEl.remove();const el=toastEl=document.createElement('div');el.className='toast';el.innerHTML=html;uiRoot().appendChild(el);
  clearTimeout(toastT);toastT=setTimeout(()=>{el.remove();if(toastEl===el)toastEl=null;},2000);}
function fadeTo(v,dur){const el=$('#fade');el.style.transition=`opacity ${dur}s`;el.style.opacity=v;return wait(dur*1000+20);}
async function flow(fn,...a){G.busy++;try{await fn(...a);}catch(e){console.error(e);}finally{G.busy--;}}

/* ================= 整理箱（左右兩欄） ================= */
class StoreBox{
  constructor(){this.col=0;this.i=[0,0];}
  lists(){return[bagList(S.bag),bagList(S.box)];}
  mount(){this.el=document.createElement('div');this.el.className='panel';uiRoot().appendChild(this.el);this.draw();}
  unmount(){this.el.remove();}
  draw(){const L=this.lists();for(let k=0;k<2;k++)this.i[k]=clamp(this.i[k],0,Math.max(0,L[k].length-1));
    const col=(k,title,src)=>`<div class="${this.col===k?'act':''}"><h3>${title}</h3><div class="grid list" style="--cols:1">${L[k].length?L[k].map((id,i)=>
      `<div class="cell${this.col===k&&this.i[k]===i?' sel':''}" data-k="${k}" data-i="${i}">${iconHTML(id)}<div class="txt"><div class="lbl">${ITEMS[id].n}</div><div class="sub">×${src[id]}</div></div></div>`).join(''):'<div class="empty">空空的</div>'}</div></div>`;
    this.el.innerHTML=`<div class="ptitle"><span>📦 整理箱</span><span class="sp"></span><span class="pclose" role="button" aria-label="關閉">✕</span></div>
      <div class="cols2">${col(0,'🎒 包包',S.bag)}${col(1,'📦 整理箱',S.box)}</div><div class="pfoot">← → 換邊　O 把東西搬到另一邊</div>`;
    this.el.querySelectorAll('.cell').forEach(e=>e.addEventListener('pointerdown',ev=>{ev.preventDefault();this.col=+e.dataset.k;this.i[this.col]=+e.dataset.i;this.input('O');}));
    this.el.querySelector('.pclose').addEventListener('pointerdown',ev=>{ev.preventDefault();this.input('X');});
    const s=this.el.querySelector('.cell.sel');if(s)s.scrollIntoView({block:'nearest'});}
  input(b){const L=this.lists();
    if(b==='X'){SND.fx('cancel');UI.pop(this);return;}
    if(b==='left'||b==='right'){const c=b==='left'?0:1;if(c!==this.col){this.col=c;SND.fx('move');this.draw();}return;}
    if(b==='up'||b==='down'){const n=L[this.col].length;const v=clamp(this.i[this.col]+(b==='up'?-1:1),0,Math.max(0,n-1));if(v!==this.i[this.col]){this.i[this.col]=v;SND.fx('move');this.draw();}return;}
    if(b==='O'){const id=L[this.col][this.i[this.col]];if(!id)return;this.move(id);}}
  async move(id){const from=this.col===0?S.bag:S.box,to=this.col===0?S.box:S.bag;
    if(this.col===1&&!canAdd(id)){SND.fx('error');toast('包包滿了 🎒');return;}
    const n=await pickQty(id,from[id],this.col===0?'放進整理箱':'拿回包包');if(!n)return;
    to[id]=(to[id]||0)+n;from[id]-=n;if(from[id]<=0)delete from[id];SND.fx('confirm');this.draw();}
}

/* ================= 標題與角色選擇 ================= */
class TitleScreen{
  mount(){this.sel=0;this.el=document.createElement('div');this.el.id='title';uiRoot().appendChild(this.el);this.draw();}
  get opts(){return['🌱 開始新遊戲','📂 讀取存檔','☁️ 雲端存檔',...(window.UPDATE_READY?['🆕 更新到新版本']:[])];}
  draw(){const opts=this.opts;
    this.el.innerHTML=`<div class="logo">小小農場<small>種菜・養動物・去釣魚</small></div><div class="tmenu">${opts.map((o,i)=>`<div class="tbtn${i===this.sel?' sel':''}" data-i="${i}">${o}</div>`).join('')}</div><div class="tnote">↑↓ 選擇，按 O（Z 鍵）開始 · 有音樂喔 🎵</div><div class="tver">版本 ${GAME_VERSION}${window.UPDATE_READY?'　·　有新版本可以更新 🆕':''}</div>`;
    this.el.querySelectorAll('.tbtn').forEach(e=>e.addEventListener('pointerdown',ev=>{ev.preventDefault();this.sel=+e.dataset.i;this.input('O');}));}
  input(b){const n=this.opts.length;if(b==='up'||b==='down'){this.sel=(this.sel+(b==='up'?n-1:1))%n;SND.fx('move');this.draw();}
    else if(b==='O'){SND.fx('confirm');SND.play('title');if(this.sel===0)newGameFlow();else if(this.sel===1)slotMenu('load');else if(this.sel===2)cloudMenu();else applyUpdate();}}
  unmount(){this.el.remove();}
}
class GenderScreen{
  constructor(slot){this.slot=slot;this.sel=0;}
  mount(){this.el=document.createElement('div');this.el.className='gsel';uiRoot().appendChild(this.el);this.draw();}
  draw(){this.el.innerHTML=`<h2>你是男生還是女生？</h2><div class="gcards">${['boy','girl'].map((g,i)=>`<div class="gcard${i===this.sel?' sel':''}" data-i="${i}"><b>${g==='boy'?'👦 男生':'👧 女生'}</b></div>`).join('')}</div><div class="tnote">← → 選擇，按 O 決定 · X 回上一頁</div>`;
    this.el.querySelectorAll('.gcard').forEach((e,i)=>{e.insertBefore(charCanvas(playerLook(i?'girl':'boy',0),'down',3.2),e.firstChild);
      e.addEventListener('pointerdown',ev=>{ev.preventDefault();this.sel=i;this.input('O');});});}
  input(b){if(b==='left'||b==='right'){this.sel=1-this.sel;SND.fx('move');this.draw();}
    else if(b==='X'){SND.fx('cancel');UI.pop(this);}
    else if(b==='O'){SND.fx('fanfare');UI.clear();S=newState(this.sel?'girl':'boy');G.slot=this.slot;enterGame();}}
  unmount(){this.el.remove();}
}
const SLOT_KEY=i=>'xiaonong_slot_'+i;
function readSlot(i){const d=store.get(SLOT_KEY(i));return d&&d.v?d:null;}
function slotDesc(d){return `${d.gender==='boy'?'👦':'👧'} 第${d.year}年 ${SEASON_EMOJI[d.season]}${SEASON_SHORT[d.season]} ${d.day}日　${coin()}${d.money}`;}
function snapshotState(){const p=G.player;S.map=G.map.id;S.x=p.moving?p.toX:p.tx;S.y=p.moving?p.toY:p.ty;S.face=p.face;return JSON.parse(JSON.stringify(S));}
function saveSlot(i){const d=snapshotState();d.savedAt=Date.now();const ok=store.set(SLOT_KEY(i),d);if(ok){G.slot=i;if(window.Cloud)Cloud.autoUpload(i,d);}return ok;}
function slotItems(mode){return[1,2,3].map(i=>{const d=readSlot(i);return{icon:d?charURL(playerLook(d.gender,d.outfit||0),'down'):'📄',
  label:`存檔 ${i}`+(i===G.slot&&G.mode==='game'?'（現在玩的）':''),sub:d?slotDesc(d):'（空的）',i,d,dis:mode==='load'&&!d};});}
function newGameFlow(){UI.push(new Menu({title:'🌱 選一個存檔位置',cols:1,items:()=>slotItems('new'),onSelect:async(x)=>{
  if(x.d){const r=await ask(null,`存檔 ${x.i} 已經有資料了，要蓋掉重新開始嗎？`,['蓋掉','不要'],1);if(r!==0)return;}
  UI.push(new GenderScreen(x.i));}}));}
function deleteMenu(parent){UI.push(new Menu({title:'🗑️ 刪除存檔',cols:1,head:()=>'選一個要刪掉的存檔（刪掉就找不回來了）',
  items:()=>slotItems('load').map(x=>({...x,why:'這個位置是空的'})),onClose:()=>parent&&parent.draw(),
  onSelect:async(x,_,m)=>{if(!x.d){SND.fx('error');toast('這個位置是空的');return;}
    const cur=G.mode==='game'&&x.i===G.slot;
    const r=await ask(null,`確定要刪除 存檔 ${x.i} 嗎？\n刪掉之後就找不回來了喔！`+(cur?'\n（這是現在正在玩的存檔，遊戲會繼續，記得再存一次）':''),['刪除','不要'],1);if(r!==0)return;
    if(store.del(SLOT_KEY(x.i))){SND.fx('cancel');toast(`存檔 ${x.i} 已經刪除了 🗑️`);}else{SND.fx('error');toast('刪除失敗：這個瀏覽器不能存取資料');}m.draw();}}));}
function slotMenu(mode){UI.push(new Menu({title:mode==='save'?'💾 存檔':'📂 讀檔',cols:1,items:()=>[...slotItems(mode),{icon:'📦',label:'備份存檔（匯出／匯入）',sub:'把存檔變成一段文字，可以換裝置繼續玩',k:'backup'},{icon:'🗑️',label:'刪除存檔',sub:'選一個存檔把它刪掉',k:'del',danger:true}],onSelect:async(x,_,m)=>{
  if(x.k==='del'){deleteMenu(m);return;}if(x.k==='backup'){backupMenu(m);return;}
  if(mode==='save'){if(x.d&&x.i!==G.slot){const r=await ask(null,`存檔 ${x.i} 已經有資料了，要蓋掉嗎？`,['蓋掉','不要'],1);if(r!==0)return;}
    if(saveSlot(x.i)){SND.fx('confirm');toast(`存到 存檔 ${x.i} 了！💾`);}else{SND.fx('error');toast('存檔失敗：這個瀏覽器不能存資料');}m.draw();}
  else{if(!x.d){SND.fx('error');return;}
    if(G.mode==='game'){const r=await ask(null,'讀檔之後，還沒存的進度會不見喔。要讀取嗎？',['讀取','不要'],1);if(r!==0)return;}
    UI.clear();S=normalize(x.d);G.slot=x.i;enterGame();}}}));}
function showTitle(){G.mode='title';S=null;G.map=MAPS.farm;G.actors=[];G.parts=[];G.fishing=null;UI.clear();UI.push(new TitleScreen());SND.play('title');}
function enterGame(){G.mode='game';loadMap(S.map,S.x,S.y,S.face);fadeTo(0,0.3);if(!S.tut.intro)flow(intro);}

/* ================= 備份：匯出／匯入 ================= */
const BK_PREFIX='XNFARM1:';
function encodeSave(d){return BK_PREFIX+btoa(unescape(encodeURIComponent(JSON.stringify(d))));}
function decodeSave(t){t=(t||'').replace(/\s+/g,'');if(!t.startsWith(BK_PREFIX))return null;
  try{const d=JSON.parse(decodeURIComponent(escape(atob(t.slice(BK_PREFIX.length)))));return d&&d.v&&d.gender&&Array.isArray(d.field)?d:null;}catch(e){return null;}}
function backupMenu(parent){UI.push(new Menu({title:'📦 備份存檔',cols:2,items:[{icon:'📤',label:'匯出存檔',sub:'把存檔變成一段文字',k:'out'},{icon:'📥',label:'匯入存檔',sub:'貼上備份的文字',k:'in'}],
  foot:()=>'網頁版和 App 版的存檔是分開的，可以用這裡搬過去',onClose:()=>parent&&parent.draw(),
  onSelect:async(x)=>{const it=await pickMenu({title:x.k==='out'?'📤 要匯出哪一個存檔？':'📥 要匯入到哪一個位置？',cols:1,
      items:slotItems(x.k==='out'?'load':'new').map(s=>({...s,why:'這個位置是空的'}))});if(!it)return;
    UI.push(new BackupScreen(x.k,it.i));}}));}
class BackupScreen{
  constructor(mode,slot){this.mode=mode;this.slot=slot;this.sel=0;}
  mount(){const el=this.el=document.createElement('div');el.className='panel';const out=this.mode==='out';
    const code=out?encodeSave(readSlot(this.slot)):'';
    el.innerHTML=`<div class="ptitle"><span>${out?'📤 匯出':'📥 匯入到'} 存檔 ${this.slot}</span><span class="sp"></span><span class="pclose" role="button" aria-label="關閉">✕</span></div>
      <div class="bk"><p>${out?'把下面這段文字複製起來，存到 LINE、記事本或雲端。之後在「匯入存檔」貼上，就能接著玩。':'把之前匯出的文字貼在下面，再按「匯入」。'}</p>
      <textarea id="bkText" spellcheck="false" ${out?'readonly':''} placeholder="把備份的文字貼在這裡（XNFARM1: 開頭）">${code}</textarea>
      <div class="bkbtns"><div class="bkbtn" data-i="0">${out?'📋 複製':'📥 匯入'}</div><div class="bkbtn" data-i="1">關閉</div></div></div>`;
    uiRoot().appendChild(el);this.ta=el.querySelector('textarea');
    el.querySelectorAll('.bkbtn').forEach(b=>b.addEventListener('click',ev=>{ev.preventDefault();this.sel=+b.dataset.i;this.act();}));
    el.querySelector('.pclose').addEventListener('pointerdown',ev=>{ev.preventDefault();this.close();});this.draw();}
  draw(){this.el.querySelectorAll('.bkbtn').forEach((b,i)=>b.classList.toggle('sel',i===this.sel));}
  input(b){if(b==='X'||b==='MENU'){this.close();return;}if(b==='left'||b==='right'){this.sel=1-this.sel;SND.fx('move');this.draw();}if(b==='O')this.act();}
  async act(){if(this.sel===1){this.close();return;}
    if(this.mode==='out'){const t=this.ta.value;let ok=false;try{await navigator.clipboard.writeText(t);ok=true;}catch(e){}
      if(ok){SND.fx('confirm');toast('複製好了！可以貼到 LINE 或記事本 📋');}else{this.ta.focus();this.ta.select();toast('請按 Ctrl+C，或長按文字選「拷貝」');}return;}
    const d=decodeSave(this.ta.value);if(!d){SND.fx('error');toast('這段文字不是正確的存檔喔，請再檢查一次');return;}
    this.ta.blur();
    if(readSlot(this.slot)){const r=await ask(null,`存檔 ${this.slot} 已經有資料了，要用匯入的存檔蓋掉嗎？`,['蓋掉','不要'],1);if(r!==0)return;}
    if(!store.set(SLOT_KEY(this.slot),d)){SND.fx('error');toast('匯入失敗：這個瀏覽器不能存資料');return;}
    SND.fx('fanfare');const r=await ask(null,`匯入成功！（${d.gender==='boy'?'👦':'👧'} 第${d.year}年 ${SEASONS[d.season]} ${d.day}日）\n要現在讀取這個存檔嗎？`,['讀取','先不要'],1);
    if(r===0){UI.clear();S=normalize(d);G.slot=this.slot;enterGame();}else this.close();}
  close(){if(this.ta)this.ta.blur();UI.pop(this);}
  unmount(){this.el.remove();}
}

/* ================= 主選單 ================= */
function openMainMenu(){UI.push(new Menu({title:'☰ 主選單',cols:4,menuClose:true,items:()=>[
  {icon:'▶️',label:'繼續遊戲',k:'go'},{icon:'📒',label:'貼紙簿',k:'stick',sub:`${stOwned()}/${ST_ALL.length}`},{icon:'💾',label:'存檔',k:'save'},{icon:'📂',label:'讀檔',k:'load'},{icon:'☁️',label:'雲端存檔',k:'cloud'},
  {icon:SND.music?'🎵':'🔇',label:'音樂：'+(SND.music?'開':'關'),k:'mus'},{icon:SND.sfx?'🔊':'🔈',label:'音效：'+(SND.sfx?'開':'關'),k:'sfx'},{icon:'⏰',label:`一天：${DAY_LEN} 分鐘`,k:'day'},{icon:'🧊',label:`畫面：${r3Label()}`,k:'v3d'},{icon:'🚪',label:'退出遊戲',k:'exit'}],
  foot:()=>`現在玩的是 存檔 ${G.slot}　·　睡覺時會自動存檔${window.Cloud&&Cloud.user?'（☁️ 也會上傳雲端）':''}　·　版本 ${GAME_VERSION}`,
  onSelect:async(x,i,m)=>{switch(x.k){
    case 'go':m.close();break;case 'stick':openStickerBook();break;case 'save':slotMenu('save');break;case 'load':slotMenu('load');break;case 'cloud':cloudMenu();break;
    case 'v3d':await r3Toggle();m.draw();break;case 'day':dayLenNext();m.draw();toast(`遊戲裡的一天，現在大約是 ${DAY_LEN} 分鐘 ⏰`);break;case 'mus':SND.music=!SND.music;saveSettings();m.draw();break;case 'sfx':SND.sfx=!SND.sfx;saveSettings();m.draw();SND.fx('confirm');break;
    case 'exit':{const r=await ask(null,'要離開遊戲，回到標題畫面嗎？',['存檔再離開','直接離開','取消'],2);
      if(r===0){if(!saveSlot(G.slot))toast('存檔失敗：這個瀏覽器不能存資料');}if(r===0||r===1){await fadeTo(1,0.3);showTitle();fadeTo(0,0.4);}break;}}}}));}

/* ================= 地圖切換 ================= */
function loadMap(id,tx,ty,face){G.map=MAPS[id];const p=G.player;Object.assign(p,{tx,ty,px:tx*T,py:ty*T,face:face||p.face,moving:false,pendO:false});
  S.map=id;G.fishing=null;G.parts=[];G.helper=null;if(id==='town')ensureHunt();if(typeof onMapLoad==='function')onMapLoad(id);if(typeof schedSnap==='function')schedSnap();if(typeof dogSpawn==='function')dogSpawn();buildActors();let t=G.map.bgm;if(id==='town'&&festToday())t='fest';SND.play(t);snapCam();}
async function doWarp(w){G.busy++;if(G.map.indoor||MAPS[w.to].indoor)SND.fx('door');await fadeTo(1,0.18);loadMap(w.to,w.tx,w.ty,w.face);await wait(60);await fadeTo(0,0.22);G.busy--;}
function snapCam(){const m=G.map,p=G.player,vw=VW*T,vh=VH*T,mw=m.w*T,mh=m.h*T;
  G.cam.x=mw<=vw?(mw-vw)/2:clamp(p.px+16-vw/2,0,mw-vw);G.cam.y=mh<=vh?(mh-vh)/2:clamp(p.py+16-vh/2,0,mh-vh);}

/* ================= 玩家移動 ================= */
const TURN_HOLD=0.25; // 換方向時先轉身；按住超過這個秒數才開始走
function updatePlayer(dt){const p=G.player;
  if(p.moving){p.t+=dt/(typeof moveTime==='function'?moveTime():MOVE_T);p.phase+=dt*3.4;const k=Math.min(1,p.t);p.px=lerp(p.fromX,p.toX,k)*T;p.py=lerp(p.fromY,p.toY,k)*T;
    if(p.t>=1){p.moving=false;p.tx=p.toX;p.ty=p.toY;const w=G.map.warps[p.tx+','+p.ty];if(w){Input.clear();doWarp(w);return;}}}
  if(!p.moving&&!UI.top&&!G.busy&&!G.fishing){const d=Input.dir();
    if(!d)p.turnT=0;
    else if(d!==p.face){p.face=d;p.turnT=TURN_HOLD;}
    else if(p.turnT>0)p.turnT-=dt;
    else{const[dx,dy]=DIRV[d],nx=p.tx+dx,ny=p.ty+dy;if(walkable(G.map,nx,ny)){Object.assign(p,{moving:true,t:0,fromX:p.tx,fromY:p.ty,toX:nx,toY:ny});return;}}
    if(p.pendO){p.pendO=false;flow(interact);}}
  if(!p.moving){p.px=p.tx*T;p.py=p.ty*T;}}

/* ================= 互動（聰明 O 鍵） ================= */
async function interact(){
  const p=G.player,m=G.map,[dx,dy]=DIRV[p.face],fx=p.tx+dx,fy=p.ty+dy;
  if(fx<0||fy<0||fx>=m.w||fy>=m.h)return;
  if(helperAt(fx,fy)){G.helper.face=OPP[p.face];return talkHelper();}
  const n=npcAt(m,fx,fy);if(n){n.face=OPP[p.face];return talk(n);}
  if(typeof dogAt==='function'&&dogAt(fx,fy))return dogTalk();
  const a=actorAt(fx,fy);if(a)return actorAct(a);
  const gi=itemOnGround(m,fx,fy);if(gi)return pickGround(gi,fx,fy);
  const o=m.grid[fy][fx];if(o&&o.act&&(!o.when||o.when()))return o.act(o);
  if(typeof interactExtra==='function'){const r=interactExtra(m,fx,fy);if(r)return r;}
  if(m.id==='farm'&&inField(fx,fy))return fieldAct(fx,fy);
  if(m.g[fy][fx]==='w'){if(m.id==='farm')return fillWater(fx,fy);if(m.id==='mountain')return startFish(fx,fy);}
}
async function talk(n){if(typeof SHOPKEEP!=='undefined'&&SHOPKEEP[n.id]&&!npcHere(n.id))return say(null,closedMsg(n.id));   // v1.8：老闆不在＝休息中
  if(typeof talkHook==='function'&&await talkHook(n))return;switch(n.id){case 'dad':return talkDad();case 'mom':return talkMom();case 'mayor':return talkMayor();
  case 'grocer':return shopStore();case 'rancher':return shopRanch();case 'friend':return friendShop();default:if(typeof talkExtra==='function')return talkExtra(n);}}

async function intro(){await wait(350);
  await say('mom','早安～小寶貝！☀️');await say('mom','從今天開始，你就是我們家的「小農夫」了！🌱');
  await say('mom','爸爸在外面的田旁邊等你喔。\n從下面的門走出去吧 🚪');await say('mom','累了就到床上睡覺，會自動幫你存檔 😴');S.tut.intro=true;}
async function talkMom(){const f=festToday();if(f&&!S.owned.includes(3))return giftOutfit('mom',3,[`今天是${FEST_INFO[f].n} ${FEST_INFO[f].e}！`,'媽媽送你一套新衣服，過節要穿得漂漂亮亮的喔！👕']);const L=['今天也要加油喔！💪','肚子餓了嗎？廚房可以做料理喔 🍳','累了就去床上睡覺，會自動幫你存檔 😴',
  '爸爸在田旁邊，有不懂的可以問爸爸喔 👨‍🌾','衣櫃可以換衣服喔 👕','書架上有圖鑑，可以看看你收集了什麼 📖','整理箱可以放包包裝不下的東西 📦'];
  if(f)await say('mom',f==='mother'?'今天是母親節耶 💐\n寶貝要送媽媽東西嗎？媽媽好開心～':f==='father'?'今天是父親節，去田旁邊找爸爸吧 👔':`今天是${FEST_INFO[f].n} ${FEST_INFO[f].e}，去城鎮看看吧！`);if(!S.tut.seeds)return say('mom','爸爸在外面的田旁邊等你喔，從下面的門出去 🚪');
  UI.push(new Menu({title:'👩 媽媽',cols:4,items:[{icon:'💬',label:'聊天',k:'chat'},{icon:'🧶',label:'做衣服',k:'knit',sub:`羊毛×${WOOL_NEED} ＋ 1 個材料`},{icon:'🎂',label:'我的生日',k:'bday'},{icon:'🔍',label:'找人',k:'find',sub:'問媽媽某個人在哪裡'},
      ...(festToday()==='mother'&&!S.fest['mom'+festKey()]?[{icon:'💐',label:'送媽媽禮物',k:'mday'}]:[])],
    onSelect:async(x,i,m)=>{m.close();if(x.k==='find')await findPerson('mom');else if(x.k==='chat')await say('mom',pick(L));else if(x.k==='knit')await knitMenu();else await momExtra(x.k);}}));}
async function knitMenu(){const g=S.gender,list=KNITS.map((k,j)=>({...k,i:KNIT_BASE+j})).filter(k=>k.s===S.season);
  await say('mom',`媽媽可以用羊毛幫你織衣服喔 🧶\n${SEASONS[S.season]}可以做這 2 套，要 羊毛×${WOOL_NEED} 和一個材料。`);
  UI.push(new Menu({title:`🧶 媽媽做衣服 · ${SEASON_EMOJI[S.season]} ${SEASONS[S.season]}`,cols:2,
    items:()=>list.map(k=>{const own=S.owned.includes(k.i),ok=count('wool')>=WOOL_NEED&&count(k.mat)>=1;
      return{icon:charURL(playerLook(g,k.i),'down'),label:k.n,sub:own?'✅ 已經有了':`${ing('wool')}×${WOOL_NEED}（${count('wool')}）＋ ${ing(k.mat)}${ITEMS[k.mat].n}（${count(k.mat)}）`,k,own,ok,dis:own||!ok};}),
    side:x=>{if(!x)return null;const d=document.createElement('div');d.style.display='contents';d.appendChild(charCanvas(playerLook(g,x.k.i),'down',3.2));
      const t=document.createElement('div');t.innerHTML=x.own?'這套已經做好了 ✅':x.ok?'材料都有了！按 O 請媽媽做':`還需要：${count('wool')<WOOL_NEED?`羊毛 ${WOOL_NEED-count('wool')} 個 `:''}${count(x.k.mat)<1?ITEMS[x.k.mat].n+' 1 個':''}`;d.appendChild(t);return d;},
    foot:()=>'每一季媽媽會做不一樣的衣服，四季一共 8 套喔！🧶',
    onSelect:async(x,j,m)=>{if(x.own){toast('這套已經有了，去衣櫃換穿吧 👕');return;}if(!x.ok){SND.fx('error');toast('材料還不夠喔～');return;}
      const r=await ask('mom',`要用 羊毛×${WOOL_NEED} 和 ${ITEMS[x.k.mat].n}×1 做「${x.k.n}」嗎？`,['做！','等一下'],1);if(r!==0)return;
      takeItem('wool',WOOL_NEED);takeItem(x.k.mat,1);m.draw();await giftOutfit('mom',x.k.i,['好，媽媽來織織看～🧶','織好了！']);m.draw();}}));}
async function talkDad(){
  if(!S.tut.seeds){await say('dad','早安，小農夫！🌞 今天開始一起種菜吧！');await say('dad','這是 紅蘿蔔種子 🥕，送你 6 包！');
    addItem('seed_carrot',6);S.tut.seeds=true;SND.fx('fanfare');addFloatItem('seed_carrot',G.player.px+16,G.player.py-10);
    await say('dad','走到田的前面，一直按 O：\n① 先鋤地 ② 再種下種子 ③ 然後澆水 💧');await say('dad','澆完水，晚上回家睡一覺，菜菜就會慢慢長大喔！🌱');return;}
  if(festToday()==='father'&&!S.fest['dad'+festKey()])return fatherDay();
  if(S.season===3&&!S.owned.includes(5))return giftOutfit('dad',5,['冬天到了，好冷喔 ❄️','爸爸送你毛帽和外套，穿上就暖暖的！🧣']);
  for(const l of dadHint())await say('dad',l);
  if((await ask('dad','還有要問爸爸的嗎？',['🔍 找人','沒有了'],1))===0)await findPerson('dad');}
function dadHint(){const f=S.field,planted=f.filter(t=>t.c),unw=planted.filter(t=>!t.r&&!t.w),ripe=planted.filter(t=>t.r);
  if(S.day===30)return['今天是這個季節的最後一天喔！','長好的菜要快點收成，沒長好的明天會枯掉 🥀'];
  if(S.day===29)return['明天就是這個季節的最後一天了！','長好的菜記得收成喔 🧺'];
  if(ripe.length)return['有菜菜長好了！✨','面對它按 O 就可以收成喔 🧺'];
  if(unw.length&&S.water===0)return['水壺沒水了 💧','去旁邊的水池，面對水按 O 就能裝水！'];
  if(unw.length)return[`還有 ${unw.length} 棵菜菜還沒澆水喔 💧`];
  const ch=nChick()>0,bn=nBarn()>0;
  if(ch&&!S.coopFed)return['雞雞肚子餓了 🐔','去雞舍裡面的飼料槽按 O 放飼料吧！'];
  if(bn&&!S.barnFed)return['牛和羊肚子餓了 🐄🐑','去牛羊屋裡面的飼料槽按 O 放牧草吧！'];
  if(Object.keys(S.bag).some(id=>ITEMS[id].cat==='crop'))return['收成的菜菜，可以放進家門口的 出貨箱 📦','明天早上就會變成錢 💰 喔！'];
  if(!Object.keys(S.bag).some(id=>ITEMS[id].cat==='seed')&&!planted.length)return['種子用完了嗎？','往上走到城鎮 🏘️，雜貨店有賣種子喔 🌱'];
  if(!ch&&S.money>=ANIMALS.chicken.price)return['你存了好多錢！',`城鎮的畜牧場 🐮 可以買小雞喔，一隻 ${ANIMALS.chicken.price} 元！`];
  return[pick(['今天天氣真好 🌤️','往下走是後山 ⛰️，河邊可以釣魚喔 🎣','後山有可愛的小兔子 🐰，去摸摸牠吧','睡覺前記得幫菜菜澆水喔 💧','每個季節可以種的菜不一樣喔 🌱'])];}
function nextFest(){let s=S.season,d=S.day;for(let i=0;i<130;i++){d++;if(d>30){d=1;s=(s+1)%4;}const k=(FEST[s]||{})[d];if(k)return{k,s,d};}return null;}
async function talkMayor(){const f=festToday();if(f&&G.map.id==='town')return festMayor(f);
  await say('mayor','歡迎來到我們的小鎮！🏘️');const nf=nextFest();if(nf)await say('mayor',`下一個節日是 ${FEST_INFO[nf.k].e}${FEST_INFO[nf.k].n}，在${SEASONS[nf.s]} ${nf.d} 日喔！`);}
function ensureHunt(){const f=festToday();if(!HUNT_FEST[f])return;const key=festKey();if(S.hunt&&S.hunt.key===key)return;
  const m=MAPS.town,c=[];for(let y=7;y<=13;y++)for(let x=2;x<=23;x++){const g=m.g[y][x];if((g==='g'||g==='P')&&!m.grid[y][x]&&!m.warps[x+','+y]&&!(x===10&&y===10)&&!(x===16&&y===10)&&!(typeof FEST_SPOT!=='undefined'&&Object.values(FEST_SPOT).some(q=>q[0]===x&&q[1]===y)))c.push([x,y]);}
  const spots=[];for(let i=0;i<3&&c.length;i++){const[x,y]=c.splice(ri(0,c.length-1),1)[0];spots.push([x,y,0]);}S.hunt={key,spots};}
async function huntFind(i,cx,cy){const f=festToday(),H=HUNT_FEST[f];if(!H)return;S.hunt.spots[i][2]=1;const n=S.hunt.spots.filter(s=>s[2]).length;
  SND.fx('harvest');addBits(f==='firefly'?'#d9ff7a':'#ffd166',cx,cy,12,40,60);
  if(n<3){toast(`找到${H.n}了！${n}/3 ✨`);return;}
  S.fest[festKey()]=1;S.money+=HUNT_PRIZE;SND.fx('fanfare');
  await banner({emoji:FEST_INFO[f].e,title:`3 個${H.n}全部找到了！`,lines:[`村長給你獎金 ${coin()}${HUNT_PRIZE}`,'好厲害喔！🎉']});}
async function festMayor(f){const key=festKey(),done=S.fest[key];
  if(GIFT_FEST[f]){const F=GIFT_FEST[f];if(done)return say('mayor',`${FEST_INFO[f].n}快樂！${FEST_INFO[f].e}`);
    for(const l of F.lines)await say('mayor',l);const got=[];for(const[id,n]of F.items)if(addItem(id,n))got.push(`${ITEMS[id].n}×${n}`);
    S.fest[key]=1;SND.fx('fanfare');return banner({icon:F.items[0][0],title:got.length?`得到 ${got.join('、')}！`:'包包滿了，下次再給你喔',lines:[got.length?'在包包裡可以看到喔 🎒':'']});}
  if(HUNT_FEST[f]){ensureHunt();const n=S.hunt.spots.filter(s=>s[2]).length;if(done)return say('mayor','你全部都找到了，好厲害！🎉');
    for(const l of HUNT_FEST[f].lines)await say('mayor',l);return say('mayor',`現在找到 ${n}/3 個，加油！`);}
  if(f==='fish'){if(done)return say('mayor','謝謝你參加釣魚大賽！🎣');await say('mayor','今天是「釣魚大賽」！🎣\n拿一條你釣到的魚來比賽吧！');
    const fish=bagList().filter(id=>ITEMS[id].cat==='fish');if(!fish.length)return say('mayor','你的包包裡沒有魚耶～\n去後山的河邊釣一條再來吧！');
    const it=await pickMenu({title:'🎣 要拿哪一條魚去比賽？',cols:5,items:fish.map(id=>({icon:id,label:ITEMS[id].n,cnt:S.bag[id],id}))});if(!it)return;
    takeItem(it.id);const p=ITEMS[it.id].price;const k=p>=4?0:p>=3?1:2;const[md,name]=[['medal_g','金牌'],['medal_s','銀牌'],['medal_b','銅牌']][k];
    await say('mayor',`哇！好漂亮的${ITEMS[it.id].n}！`);addItem(md);S.money+=FISHC_PRIZE[k];S.fest[key]=1;SND.fx('fanfare');
    return banner({icon:md,title:`得到 ${name}！`,lines:[`獎金 ${coin()}${FISHC_PRIZE[k]}`]});}
  if(typeof festMayorExtra==='function'&&await festMayorExtra(f,key,done))return;
  if(f==='flower'){if(done)return say('mayor','花開得好漂亮呢 🌷');await say('mayor','歡迎來到「花朵節」！🌷');await say('mayor','送你一束漂亮的花 💐');
    addItem('bouquet');S.fest[key]=1;SND.fx('fanfare');return banner({icon:'bouquet',title:'得到 花束！',lines:['可以送給小海，或放進出貨箱']});}
  if(f==='fire'){if(done)return say('mayor','煙火好漂亮喔 🎆');await say('mayor','今天是「煙火節」！🎆 你看天空！');for(let i=0;i<4;i++)setTimeout(()=>addFirework(G.cam.x+rnd(80,VW*T-80),G.cam.y+rnd(30,110)),i*350);
    S.money+=5;S.fest[key]=1;SND.fx('coin');return banner({emoji:'🎆',title:'煙火節快樂！',lines:[`村長送你零用錢 ${coin()}5`]});}
  if(f==='harvest'){if(done)return say('mayor','謝謝你參加豐收節！🎃');await say('mayor','今天是「豐收節」！🎃\n拿一個你種的作物來比賽吧！');
    const crops=bagList().filter(id=>ITEMS[id].cat==='crop');if(!crops.length)return say('mayor','你的包包裡沒有作物耶～去田裡收成再來吧！');
    const it=await pickMenu({title:'🎃 要拿哪一個去比賽？',cols:4,items:crops.map(id=>({icon:id,label:ITEMS[id].n,cnt:S.bag[id],id}))});if(!it)return;
    takeItem(it.id);const p=ITEMS[it.id].price;const[md,name,prize]=p>=7?['medal_g','金牌',10]:p>=5?['medal_s','銀牌',6]:['medal_b','銅牌',3];
    await say('mayor',`哇！好棒的${ITEMS[it.id].n}！`);addItem(md);S.money+=prize;S.fest[key]=1;SND.fx('fanfare');return banner({icon:md,title:`得到 ${name}！`,lines:[`獎金 ${coin()}${prize}`]});}
  if(f==='snow'){if(done)return say('mayor','雪人好可愛喔 ⛄');await say('mayor','今天是「雪人節」！⛄');return say('mayor','廣場右邊有一堆雪，面對它一直按 O，就能堆雪人喔！');}}
async function snowAct(){const key=festKey();if(S.fest[key])return toast('好可愛的雪人 ⛄');S.snow++;SND.fx('snow');addBits('#ffffff',16*T+16,10*T+10,12,40,60);
  if(S.snow>=3){S.fest[key]=1;S.money+=5;SND.fx('fanfare');await banner({emoji:'⛄',title:'雪人做好了！',lines:[`村長送你零用錢 ${coin()}5`]});}else toast(['滾一顆大雪球！','再放上頭！'][S.snow-1]);}

/* --- 田 --- */
async function fieldAct(fx,fy){const t=fieldAt(fx,fy),cx=fx*T+16,cy=fy*T+16;
  if(t.s===2&&!t.c){t.s=1;SND.fx('till');addBits('#8a6a3a',cx,cy,8);return;}
  if(t.s===0){t.s=1;SND.fx('till');addBits('#7a5230',cx,cy,10);return;}
  if(!t.c){const seeds=bagList().filter(id=>ITEMS[id].cat==='seed');
    if(!seeds.length){SND.fx('error');toast('沒有種子了，去城鎮的雜貨店買吧 🌱');return;}
    let id;if(seeds.length===1)id=seeds[0];
    else{const it=await pickMenu({title:'🌱 要種什麼？',cols:4,items:seeds.map(s=>({icon:s,label:CROPS[ITEMS[s].of].n,sub:SEASON_EMOJI[CROPS[ITEMS[s].of].s],cnt:S.bag[s],id:s}))});if(!it)return;id=it.id;}
    const cp=ITEMS[id].of,cs=CROPS[cp].s;
    if(cs!==S.season){SND.fx('error');await say(null,`${CROPS[cp].n}是${SEASONS[cs]}的種子 ${SEASON_EMOJI[cs]}\n要等到${SEASONS[cs]}才能種喔！`);return;}
    takeItem(id);Object.assign(t,{c:cp,g:0,r:false});SND.fx('plant');addBits('#5a3a1f',cx,cy,5);return;}
  if(t.r){if(!canAdd(t.c)){SND.fx('error');toast('包包滿了 🎒 先去出貨箱賣掉一些吧');return;}
    const c=t.c;addItem(c);S.stats.harv++;S.seen.crop[c]=1;S.tut.harvested=true;addFloatItem(c,cx,cy-10);SND.fx('harvest');toast(`收成了 ${ITEMS[c].n}！`);
    Object.assign(t,{c:null,g:0,r:false});if(S.stats.harv===30)setTimeout(()=>toast('雜貨店有新衣服可以買囉！👕'),2100);return;}
  if(!t.w){if(S.water<=0){SND.fx('error');toast('水壺沒水了 💧 去水池按 O 裝水');return;}
    S.water--;t.w=true;S.tut.watered=true;SND.fx('water');addBits('#6cc4f0',cx,cy-6,10,30,60);return;}
  toast('已經澆過水了，睡一覺就會長大喔 😴');}
function fillWater(fx,fy){if(S.water>=WATER_MAX){toast('水壺已經是滿的 💧');return;}S.water=WATER_MAX;SND.fx('water');addBits('#9fdcf7',fx*T+16,fy*T+12,12,40,80);toast(`水壺裝滿了！💧 ${WATER_MAX}/${WATER_MAX}`);}

/* --- 動物 --- */
function feed(home){const has=home==='coop'?nChick()>0:nBarn()>0;
  if(!has){toast(home==='coop'?'還沒有雞喔，去城鎮的畜牧場買吧 🐔':'還沒有牛和羊喔，去城鎮的畜牧場買吧 🐄');return;}
  const k=home==='coop'?'coopFed':'barnFed';if(S[k]){toast(home==='coop'?'飼料已經放滿了 🌾':'牧草已經放滿了 🌾');return;}
  S[k]=true;SND.fx('feed');toast(home==='coop'?'放好飼料了！明天會有雞蛋喔 🥚':'放好牧草了！明天會有牛奶 🥛 喔');}
async function actorAct(a){const cx=a.px+16,cy=a.py+10;a.timer=Math.max(a.timer,2);
  if(!a.ref){S.seen.animal[a.t]=1;addEmo('❤️',cx,cy-8,3);SND.fx('pet');
    if(a.petDay!==S.total){a.petDay=S.total;if(Math.random()<0.2){const id=pick(FORAGE_BY_S[S.season]);if(addItem(id)){addFloatItem(id,cx,cy-18);toast(`${WILD_INFO[a.t]}送你 ${ITEMS[id].n}！`);return;}}}
    toast(`${WILD_INFO[a.t]}好開心！`);return;}
  const r=a.ref;
  if(a.t==='cow'&&r.ready){if(!addItem('milk')){toast('包包滿了 🎒');return;}r.ready=false;SND.fx('moo');addFloatItem('milk',cx,cy-18);toast(`${r.n}給你 牛奶 了！🥛`);return;}
  if(a.t==='sheep'&&r.ready){if(!addItem('wool')){toast('包包滿了 🎒');return;}r.ready=false;r.wd=0;SND.fx('baa');addFloatItem('wool',cx,cy-18);toast(`剪到 ${r.n} 的羊毛了！`);return;}
  SND.fx(a.t==='chicken'?'cluck':a.t==='cow'?'moo':'baa');addEmo('❤️',cx,cy-8,2);toast(`${r.n} 好開心！`);}
function pickGround(gi,fx,fy){const cx=fx*T+16,cy=fy*T+12;if(gi.kind==='hunt')return flow(huntFind,gi.i,cx,cy);
  if(gi.kind==='egg'){if(!addItem('egg')){toast('包包滿了 🎒');return;}S.eggs.splice(gi.i,1);SND.fx('harvest');addFloatItem('egg',cx,cy-8);toast('撿到 雞蛋 了！🥚');return;}
  const f=S.forage[gi.i];if(!addItem(f.id)){toast('包包滿了 🎒');return;}S.forage.splice(gi.i,1);SND.fx('harvest');addFloatItem(f.id,cx,cy-8);toast(`撿到 ${ITEMS[f.id].n} 了！`);}

/* --- 釣魚 --- */
function startFish(fx,fy){if(bagTypes()>=BAG_MAX&&!FISH_IDS.some(id=>S.bag[id])){toast('包包滿了 🎒');return;}
  if(S.fishDay!==S.total){S.fishDay=S.total;S.fishN=0;}if(S.fishN>=FISH_PER_DAY){SND.fx('error');toast('今天的魚都游走了，明天再來釣吧 🐟');return;}
  G.fishing={x:fx,y:fy,ph:'cast',t:0,wait:rnd(1.4,3.4)};SND.fx('splash');toast('等 ❗ 出現，馬上按 O！');}
function updFishing(dt){const f=G.fishing;if(!f)return;f.t+=dt;
  if(f.ph==='cast'&&f.t>0.35){f.ph='wait';f.t=0;}
  else if(f.ph==='wait'&&f.t>f.wait){f.ph='bite';f.t=0;SND.fx('bite');}
  else if(f.ph==='bite'&&f.t>1.5){G.fishing=null;SND.fx('splash');toast('魚跑掉了～再試一次！🐟');}}
async function fishO(){const f=G.fishing;if(!f)return;if(f.ph!=='bite'){toast('還沒～等 ❗ 出現再按 O');return;}
  G.fishing=null;const id=weighted([...FISH_ALL,...FISH_SEASON[S.season]]);const isNew=!S.seen.fish[id];if(!addItem(id)){toast('包包滿了 🎒');return;}
  S.seen.fish[id]=1;S.stats.fish++;S.fishN++;SND.fx('catch');addBits('#9fdcf7',f.x*T+16,f.y*T+16,14,50,90);
  await banner({icon:id,title:`釣到 ${ITEMS[id].n} 了！`,lines:[id==='f_gold'?'哇！是超稀有的金色魚 ✨':`可以賣 ${coin()}${ITEMS[id].price}`+(S.rubbings.includes(id)?'':'　還沒有這種魚的魚拓，拿去給小海吧 🖼️'),...(isNew?['✨ 第一次釣到！記錄到圖鑑了']:[]),`今天還可以釣 ${FISH_PER_DAY-S.fishN} 條`]});}

/* --- 睡覺與早晨 --- */
async function goSleep(){const r=await ask(null,'要睡覺了嗎？😴\n（睡覺會進入下一天，並自動存檔）',['睡覺','還不要'],1);if(r!==0)return;return doSleep();}
async function doSleep(){
  SND.fx('sleep');await fadeTo(1,0.7);const rep=advanceDay();loadMap('house',9,3,'down');const ok=saveSlot(G.slot);await wait(500);await fadeTo(0,0.6);
  const L=[...(rep.extra||[])];
  if(rep.newSeason){L.push(`季節變成 ${SEASON_EMOJI[S.season]} ${SEASONS[S.season]} 了！`);if(rep.auto)L.push(`田裡長好的作物自動賣掉了，得到 ${coin()}${rep.auto}`);if(rep.withered)L.push(`沒長好的 ${rep.withered} 棵枯掉了 🥀 按 O 可以清掉`);}
  if(rep.income)L.push(`出貨箱賣到 ${coin()}${rep.income}！`);
  if(rep.eggs)L.push(`雞舍有 ${rep.eggs} 顆新雞蛋 🥚`);if(rep.milk)L.push(`牛牛可以擠牛奶了 🥛`);if(rep.wool)L.push(`羊毛長好了，可以剪了 ✂️`);
  const f=festToday();if(f){L.push(`今天是 ${FEST_INFO[f].e} ${FEST_INFO[f].n}！去城鎮廣場看看吧`);if(!S.owned.includes(3))L.push('媽媽好像有東西要給你喔 🎁');}
  if(rep.newSeason&&S.season===3&&!S.owned.includes(5))L.push('冬天到了！去田旁邊找爸爸看看吧 🧣');
  if(rep.newSeason)L.push(`河裡出現${SEASONS[S.season]}的魚了 🎣`);
  if(RANCH_GIFTS.some(([i,ok])=>ok()&&!S.owned.includes(i)))L.push('牧場阿姨好像有東西要給你喔 🎁');
  if(S.rubbings.length>=RUB_GOAL&&!S.owned.includes(6))L.push('小海好像有東西要給你喔 🎁');
  else{const nf=nextFest();if(nf&&nf.s===S.season&&nf.d===S.day+1)L.push(`明天是 ${FEST_INFO[nf.k].e}${FEST_INFO[nf.k].n} 喔！`);}
  if(S.day===30)L.push('今天是這個季節的最後一天，長好的菜要記得收成！');
  if(!ok)L.push('（這個瀏覽器不能存資料，所以沒有存檔）');
  await banner({emoji:SEASON_EMOJI[S.season],title:`早安！第 ${S.year} 年 ${SEASONS[S.season]} ${S.day} 日`,lines:L.length?L:['今天也一起加油吧！🌞']});}

/* ================= 家裡的東西 ================= */
function openToolbox(){return banner({emoji:'🧰',title:'工具箱',lines:['⛏️ 鋤頭：把土鋤鬆',`💧 水壺：幫菜澆水（現在 ${S.water}/${WATER_MAX}）`,'🎣 釣竿：在後山的河邊釣魚','✨ 走到東西前面按 O，就會自動用對的工具喔！']});}
function openWardrobe(){const g=S.gender;UI.push(new Menu({title:'👕 衣櫃',cols:6,sel:S.outfit,
  items:()=>OUTFITS[g].map((o,i)=>{const own=S.owned.includes(i);return{icon:charURL(playerLook(g,i),'down'),label:o.n,sub:own?(i===S.outfit?'✅ 穿著中':''):'🔒',dis:!own,i};}),
  foot:x=>`收集了 ${S.owned.length}/${OUTFITS[g].length} 套　·　`+(x&&!S.owned.includes(x.i)?`🔒 ${x.label}：${OUTFIT_HINT[x.i]}`:(S.owned.length<OUTFITS[g].length?'灰色的衣服還沒拿到，選它可以看怎麼拿':'全部收集到了！✨')),
  onSelect:(x,_,m)=>{if(x.dis){SND.fx('error');toast('🔒 '+OUTFIT_HINT[x.i]);return;}if(x.i===S.outfit){toast('已經穿著這件了');return;}S.outfit=x.i;SND.fx('confirm');toast('換好衣服了！✨');m.draw();}}));}
async function giftOutfit(sp,i,lines){for(const l of lines)await say(sp,l);S.owned.push(i);SND.fx('fanfare');const nm=OUTFITS[S.gender][i].n;
  await banner({icon:charURL(playerLook(S.gender,i),'down'),title:`得到新衣服「${nm}」！`,lines:[sp==='mom'?'':'回家打開衣櫃就能換上喔 👕'].filter(Boolean)});
  if(sp==='mom'){const r=await ask('mom','要現在換上嗎？',['換上！','等一下'],1);if(r===0){S.outfit=i;SND.fx('confirm');toast('換好衣服了！✨');}else await say('mom','想換的時候，打開衣櫃就可以囉 👕');}}
function openCalendar(){const items=[];for(let d=1;d<=30;d++){const f=(FEST[S.season]||{})[d];items.push({icon:f?FEST_INFO[f].e:(S.bday&&S.bday.s===S.season&&S.bday.d===d?'🎂':''),label:String(d),f,d});}
  UI.push(new Menu({title:`📅 第 ${S.year} 年 ${SEASON_EMOJI[S.season]} ${SEASONS[S.season]}`,cols:10,gridCls:'days',sel:S.day-1,items,
    foot:x=>x?(x.d===S.day?'今天 · ':'')+(x.f?`${SEASONS[S.season]} ${x.d} 日是 ${FEST_INFO[x.f].e}${FEST_INFO[x.f].n}`:`${SEASONS[S.season]} ${x.d} 日`):'',
    onSelect:()=>{}}));}
function openBook(){UI.push(new Menu({title:'📖 圖鑑',cols:3,items:[{icon:'🥕',label:'作物',k:'crop'},{icon:'🐟',label:'魚',k:'fish'},{icon:'🐔',label:'動物',k:'animal'}],
  onSelect:x=>{let list;
    if(x.k==='crop')list=Object.keys(CROPS).map(id=>({seen:S.seen.crop[id],icon:id,label:ITEMS[id].n,sub:SEASON_EMOJI[CROPS[id].s]}));
    else if(x.k==='fish')list=FISH_IDS.map(id=>{const fs=fishSeason(id);return{seen:S.seen.fish[id],icon:id,label:ITEMS[id].n,sub:(fs<0?'四季':SEASON_EMOJI[fs])+(S.rubbings.includes(id)?' 🖼️':'')};});
    else list=ANIMAL_BOOK.map(t=>({seen:S.seen.animal[t],icon:animalURL(t),label:ANIMAL_BOOK_N[t]}));
    const n=list.filter(l=>l.seen).length;
    UI.push(new Menu({title:`📖 ${x.label} ${n}/${list.length}`,cols:x.k==='fish'?6:4,items:list.map(l=>l.seen?{icon:l.icon,label:l.label,sub:l.sub}:{icon:'❓',label:'？？？',dis:true}),
      foot:()=>x.k==='animal'?'買動物、或在後山摸摸野生動物，就會記錄下來':'收集到就會亮起來喔 ✨',onSelect:()=>{}}));}}));}
function itemDesc(id){const d=ITEMS[id];if(d.cat==='seed'){const cs=CROPS[d.of].s;return `${SEASON_EMOJI[cs]} ${SEASONS[cs]}種的，${CROPS[d.of].days} 天長大`;}
  if(d.noShip)return '珍貴的收藏品 ✨';return `${d.n}：可以賣 ${coin()}${d.price}`+(d.food?'　按 O 可以吃':'');}
function openBag(){UI.push(new Menu({title:'🎒 包包',cols:5,items:()=>[...bagList().map(id=>({icon:id,label:ITEMS[id].n,cnt:S.bag[id],id})),...vehicleBagItems()],empty:'包包是空的',
  head:()=>`${coin()} ${S.money}　💧 ${S.water}/${WATER_MAX}　🎒 ${bagTypes()}/${BAG_MAX}`,foot:x=>x?(x.veh?vehicleDesc(x.veh):itemDesc(x.id)):'',
  onSelect:async(x,i,m)=>{if(x.veh)return toggleRide(x.veh,m);const d=ITEMS[x.id];if(!d.food)return;const r=await ask(null,`要吃掉 ${d.n} 嗎？`,['吃掉','不要'],1);
    if(r===0){takeItem(x.id);SND.fx('pet');addEmo('❤️',G.player.px+16,G.player.py-8,3);toast('好好吃！😋');m.draw();}}}));}
function openShip(){UI.push(new Menu({title:'📦 出貨箱',cols:1,
  items:()=>bagList().filter(id=>!ITEMS[id].noShip&&ITEMS[id].price>0).map(id=>({icon:id,label:`${ITEMS[id].n} ×${S.bag[id]}`,sub:`一個 ${coin()}${ITEMS[id].price}　全部 ${coin()}${ITEMS[id].price*S.bag[id]}`,id})),
  empty:'沒有可以賣的東西喔',head:()=>'按 O 把東西放進箱子，明天早上就會變成錢 💰',foot:()=>`箱子裡的東西，明天會變成 ${coin()}${shipTotal()}`,
  onSelect:async(x,i,m)=>{const n=await pickQty(x.id,S.bag[x.id],'放進出貨箱');if(!n)return;S.ship[x.id]=(S.ship[x.id]||0)+n;takeItem(x.id,n);S.tut.shipped=true;SND.fx('coin');toast(`放了 ${n} 個 ${ITEMS[x.id].n}！📦`);m.draw();}}));}
function canCook(r){return r.in.every(i=>i==='@fish'?FISH_IDS.some(f=>S.bag[f]):count(i)>0);}
function ingHTML(i){if(i==='@fish')return `${ing('f_small')}任一種魚`;return `${ing(i)}${ITEMS[i].n}${count(i)?'':'❔'}`;}
function openKitchen(){UI.push(new Menu({title:'🍳 廚房：做料理',cols:1,
  items:()=>RECIPES.map(r=>{const ok=canCook(r);return{icon:r.out,label:ITEMS[r.out].n+(ok?'　✅':''),sub:r.in.map(ingHTML).join(' ＋ '),dis:!ok,r};}),
  foot:()=>'材料都有的時候，按 O 就能做料理！做好可以吃、送人、或賣掉',
  onSelect:async(x,i,m)=>{if(x.dis){SND.fx('error');toast('材料還不夠喔～');return;}if(!canAdd(x.r.out)){toast('包包滿了 🎒');return;}
    for(const g of x.r.in){if(g==='@fish'){const f=FISH_IDS.filter(id=>S.bag[id]).sort((a,b)=>ITEMS[a].price-ITEMS[b].price)[0];takeItem(f);}else takeItem(g);}
    addItem(x.r.out);SND.fx('harvest');m.draw();await banner({icon:x.r.out,title:`做好了 ${ITEMS[x.r.out].n}！`,lines:['媽媽說：好香喔！😋']});}}));}

/* ================= 城鎮商店 ================= */
function buy(id,price){if(S.money<price){SND.fx('error');toast('錢不夠喔 💦');return false;}if(!canAdd(id)){SND.fx('error');toast('包包滿了 🎒');return false;}
  S.money-=price;addItem(id);SND.fx('coin');toast(`買了 ${ITEMS[id].n}！`);return true;}
async function shopStore(){await say('grocer','歡迎光臨！🛒 要買什麼呢？');
  UI.push(new Menu({title:'🛒 雜貨店',cols:3,items:()=>[{icon:'🌱',label:'種子',k:'seed'},{icon:'🍞',label:'點心麵包',k:'snack'},{icon:'👕',label:'衣服',k:'cloth'},
      ...(S.pets&&S.pets.length?[{icon:'🦴',label:'狗狗飼料',k:'dog',sub:`一包 ${DOGFOOD_PACK} 份 ${coin()}${DOGFOOD_PRICE}　家裡有 ${S.dogfood||0} 份`}]:[]),{icon:'🐠',label:'觀賞用寵物',k:'orn'}],
    foot:()=>`你的錢 ${coin()}${S.money}`,onSelect:async(x,i,m)=>{if(x.k==='seed')storeSeeds();else if(x.k==='snack')storeSnacks();else if(x.k==='dog')await buyDogFood(m);else if(x.k==='orn')await say('grocer','觀賞用寵物…目前沒有賣喔 🙏\n想看小魚的話，可以去小海的魚店看看！');else storeClothes();}}));}
function storeSeeds(){const ids=Object.keys(CROPS).filter(k=>CROPS[k].s===S.season);
  UI.push(new Menu({title:`🌱 ${SEASON_EMOJI[S.season]} ${SEASONS[S.season]}的種子`,cols:3,
    items:()=>ids.map(k=>({icon:'seed_'+k,label:CROPS[k].n,sub:`${coin()}${CROPS[k].cost}　${CROPS[k].days} 天長大<br>長大賣 ${coin()}${CROPS[k].price}`,cnt:count('seed_'+k)||'',k})),
    foot:()=>`你的錢 ${coin()}${S.money}　·　按一次 O 買一包（一包種一格）`,onSelect:(x,i,m)=>{buy('seed_'+x.k,CROPS[x.k].cost);m.draw();}}));}
function storeSnacks(){UI.push(new Menu({title:'🍞 點心麵包',cols:3,items:()=>SNACKS.map(id=>({icon:id,label:ITEMS[id].n,sub:`${coin()}${ITEMS[id].buy}`,cnt:count(id)||'',id})),
  foot:()=>`你的錢 ${coin()}${S.money}　·　可以自己吃，也可以送給小海`,onSelect:(x,i,m)=>{buy(x.id,ITEMS[x.id].buy);m.draw();}}));}
const outfitOK=i=>i===1?S.stats.harv>=30:i===2?S.animals.some(a=>a.t!=='chicken'):true;
const outfitCond=i=>i===1?`收成 30 個作物 🧺（${Math.min(30,S.stats.harv)}/30）`:'養 1 頭牛或羊 🐄🐑';
const outfitState=i=>S.owned.includes(i)?'own':outfitOK(i)?'buy':'lock';
function storeClothes(){const g=S.gender;
  UI.push(new Menu({title:'👕 衣服',cols:4,
    items:()=>[1,2,...SHOP_OUTFITS].map(i=>{const st=outfitState(i);return{icon:charURL(playerLook(g,i),'down'),label:OUTFITS[g][i].n,sub:st==='own'?'✅ 已經有了':st==='buy'?`${coin()}${OUTFIT_PRICE[i]}　可以買囉！`:`🔒 ${outfitCond(i)}`,i,st};}),
    side:x=>{if(!x)return null;const d=document.createElement('div');d.style.display='contents';d.appendChild(charCanvas(playerLook(g,x.i),'down',3.2));
      const t=document.createElement('div');t.innerHTML=x.st==='lock'?`👀 試穿看看<br>${outfitCond(x.i)}`:x.st==='own'?'回家打開衣櫃就能換穿':`可以買囉！${coin()}${OUTFIT_PRICE[x.i]}`;d.appendChild(t);return d;},
    foot:()=>`你的錢 ${coin()}${S.money}`,
    onSelect:async(x,i,m)=>{if(x.st==='own'){toast('回家打開衣櫃就能換喔 👕');return;}if(x.st==='lock'){SND.fx('error');toast('還不能買～先完成條件喔');return;}
      const r=await ask('grocer',`要買「${OUTFITS[g][x.i].n}」嗎？ 💰${OUTFIT_PRICE[x.i]}`,['買！','不要'],1);if(r!==0)return;
      if(S.money<OUTFIT_PRICE[x.i]){SND.fx('error');toast('錢不夠喔 💦');return;}S.money-=OUTFIT_PRICE[x.i];S.owned.push(x.i);SND.fx('fanfare');m.draw();
      await say('grocer','謝謝！回家打開衣櫃就能換上喔 👕');}}));}
async function shopRanch(){await say('rancher','歡迎來到畜牧場！🐮\n動物每天餵飼料，就會給你雞蛋、牛奶和羊毛喔！');await ranchGifts();
  UI.push(new Menu({title:'🐮 畜牧場',cols:3,items:()=>['chicken','cow','sheep'].map(t=>{const A=ANIMALS[t],n=t==='chicken'?nChick():nBarn();
      return{icon:animalURL(t),label:A.n,sub:`${coin()}${A.price}<br>${A.homeN} ${n}/${A.max}`,t,full:n>=A.max};}),
    foot:()=>`你的錢 ${coin()}${S.money}`,
    onSelect:async(x,i,m)=>{const A=ANIMALS[x.t];if(x.full){SND.fx('error');toast(`${A.homeN}住滿了！`);return;}
      if(S.money<A.price){SND.fx('error');toast('錢不夠喔 💦');return;}
      const r=await ask('rancher',`要買一隻${A.n}嗎？ 💰${A.price}`,['買！','不要'],1);if(r!==0)return;
      const used=S.animals.map(a=>a.n),name=ANIMAL_NAMES[x.t].find(nm=>!used.includes(nm))||A.n+(S.animals.length+1);
      S.money-=A.price;S.animals.push({t:x.t,n:name,wd:0,ready:false});S.seen.animal[x.t]=1;SND.fx('fanfare');m.draw();
      await say('rancher',`牠叫「${name}」！已經送到${A.homeN}囉。\n記得每天去飼料槽按 O 餵牠喔！`);
      await ranchGifts();
      if(x.t!=='chicken'&&!S.owned.includes(2)&&S.animals.filter(a=>a.t!=='chicken').length===1)toast('雜貨店有新衣服可以買囉！👕');}}));}
async function friendShop(){await say('friend',S.friend.h<3?'嗨！我是小海 😄 我家是魚店喔 🐟':'你來啦！😄 今天要做什麼？');
  UI.push(new Menu({title:'🐟 小海的魚店',cols:5,items:[{icon:'💬',label:'聊天',k:'chat'},{icon:'🎁',label:'送禮物',k:'gift'},{icon:'🖼️',label:'做魚拓',k:'rub'},{icon:'💰',label:'賣魚',k:'sell'},{icon:'🐠',label:'觀賞用寵物',k:'orn',sub:'準備中'}],
    head:()=>`小海的好感度 ${'❤️'.repeat(Math.ceil(S.friend.h/2))}${'🤍'.repeat(5-Math.ceil(S.friend.h/2))}`,
    onSelect:async(x,i,m)=>{
      if(x.k==='orn'){await say('friend','觀賞用的小魚、小蝦和水草…\n還在準備中，下次就有囉！🐠🦐🌿');return;}
      if(x.k==='chat'){if(await rubGift())return;const h=S.friend.h;if(h>=6&&!S.owned.includes(4)){await giftOutfit('friend',4,['你真的是我的好朋友！😄','這是我們家的小漁夫裝，送給你！🎣']);return;}await say('friend',h<3?pick(['後山的河裡有很多魚喔 🎣','我最喜歡吃魚了！🐟','釣到的魚可以拿來做魚拓喔 🖼️']):
        h<7?pick(['聽說後山的河裡有金色的魚 ✨','你家的菜菜長得好好喔 🥕','下次一起去釣魚吧！🎣']):pick(['你是我最好的朋友！😄','跟你一起玩最開心了 🎉','謝謝你常常來找我 ❤️']));}
      else if(x.k==='gift'){if(S.friend.last===S.total){await say('friend','今天已經收過你的禮物了，謝謝你！\n明天再來玩吧 😊');return;}
        const list=bagList().filter(id=>ITEMS[id].cat!=='seed'&&!ITEMS[id].noShip);if(!list.length){await say('friend','包包裡沒有可以送的東西耶～');return;}
        const it=await pickMenu({title:'🎁 要送什麼給小海？',cols:5,items:list.map(id=>({icon:id,label:ITEMS[id].n,cnt:S.bag[id],id}))});if(!it)return;
        takeItem(it.id);const d=ITEMS[it.id],big=d.cat==='fish'||d.cat==='dish'||d.cat==='snack';S.friend.h=Math.min(10,S.friend.h+(big?2:1));S.friend.last=S.total;SND.fx('pet');await thanksBonus('friend');
        await say('friend',d.cat==='fish'?'哇！是魚耶！我最喜歡了 🐟':d.cat==='dish'?'好香喔！是你做的嗎？好厲害！😋':d.cat==='snack'?'是點心耶！謝謝你～ 😆':'謝謝你！我好開心 😊');if(S.friend.h>=6&&!S.owned.includes(4))await giftOutfit('friend',4,['你真的是我的好朋友！😄','這是我們家的小漁夫裝，送給你！🎣']);m.draw();}
      else if(x.k==='rub'){const have=FISH_IDS.filter(id=>S.bag[id]);if(!have.length){await say('friend','要先去後山的河邊釣魚喔 🎣\n釣到魚再拿來，我幫你做魚拓！');return;}
        const it=await pickMenu({title:`🖼️ 做魚拓（已收集 ${S.rubbings.length}/${FISH_IDS.length}）`,cols:4,items:have.map(id=>{const done=S.rubbings.includes(id);return{icon:id,label:ITEMS[id].n,sub:done?'已經做過了':'',dis:done,why:'這種魚已經做過魚拓了',cnt:S.bag[id],id};})});if(!it)return;
        takeItem(it.id);S.rubbings.push(it.id);SND.fx('fanfare');await banner({icon:it.id,title:`${ITEMS[it.id].n}的魚拓做好了！`,lines:['掛在魚店的牆上囉 🖼️',`收集了 ${S.rubbings.length}/${FISH_IDS.length} 種`+(S.rubbings.length<RUB_GOAL?`　·　再 ${RUB_GOAL-S.rubbings.length} 種有驚喜喔 🎁`:'')]});await rubGift();}
      else if(x.k==='sell'){UI.push(new Menu({title:'💰 賣魚給魚店',cols:1,items:()=>FISH_IDS.filter(id=>S.bag[id]).map(id=>({icon:id,label:`${ITEMS[id].n} ×${S.bag[id]}`,sub:`全部賣掉 ${coin()}${ITEMS[id].price*S.bag[id]}`,id})),
        empty:'包包裡沒有魚喔',foot:()=>`你的錢 ${coin()}${S.money}　·　在這裡賣魚，馬上就能拿到錢`,
        onSelect:async(y,j,mm)=>{const n=await pickQty(y.id,S.bag[y.id],'賣');if(!n)return;S.money+=ITEMS[y.id].price*n;takeItem(y.id,n);SND.fx('coin');toast(`賣掉了！得到 ${coin()}${ITEMS[y.id].price*n}`);mm.draw();}}));}}}));}
function showRubbings(){const n=S.rubbings.length;UI.push(new Menu({title:`🖼️ 魚拓收藏 ${n}/${FISH_IDS.length}`,cols:6,
  items:FISH_IDS.map(id=>{const fs=fishSeason(id);return S.rubbings.includes(id)?{icon:id,label:ITEMS[id].n,sub:fs<0?'四季':SEASON_EMOJI[fs]}:{icon:'❓',label:'？？？',sub:fs<0?'四季':SEASON_EMOJI[fs],dis:true};}),
  foot:()=>S.owned.includes(6)?'收集到 10 種，小海送了你釣魚大師雨衣！':`收集 ${RUB_GOAL} 種魚拓，小海會送你特別的衣服喔（${Math.min(n,RUB_GOAL)}/${RUB_GOAL}）`,onSelect:()=>{}}));}
async function rubGift(){if(S.rubbings.length>=RUB_GOAL&&!S.owned.includes(6)){await giftOutfit('friend',6,[`哇！你已經收集了 ${S.rubbings.length} 種魚拓了！🖼️`,'你是真正的釣魚大師！這套雨衣送給你 🎣']);return true;}return false;}
const RANCH_GIFTS=[[7,()=>nChick()>=6,['你養了 6 隻雞耶！好厲害 🐔','這套小雞裝送給你，咕咕咕～']],
  [8,()=>S.animals.filter(a=>a.t==='cow').length>=2,['你家有 2 頭牛了！🐄','這套牛牛裝送給你，哞～']],
  [9,()=>S.animals.filter(a=>a.t==='sheep').length>=2,['你家有 2 隻羊了！🐑','這套羊羊裝送給你，咩～']]];
async function ranchGifts(){for(const[i,ok,lines]of RANCH_GIFTS)if(ok()&&!S.owned.includes(i))await giftOutfit('rancher',i,lines);}

/* ================= 引導箭頭 ================= */
function guideTarget(){const t=S.tut,id=G.map.id,door=[5,8,10];
  if(!t.seeds){if(id==='house')return door;if(id==='farm')return[10,9,-32];return null;}
  if(!t.watered){if(id==='farm')return[6,10,6];if(id==='house')return door;return null;}
  if(t.harvested&&!t.shipped){if(id==='farm')return[7,5,0];if(id==='house')return door;}
  return null;}

/* ================= 繪製畫面 ================= */
const cv=$('#cv'),ctx=cv.getContext('2d');
function render(){
  if(typeof r3Want==='function'){if(r3Want()){r3Frame(ctx);return;}r3Hide();}
  const c=ctx,k=cv.width/(VW*T),m=G.map;c.setTransform(1,0,0,1,0,0);c.fillStyle=m&&m.indoor?'#2b1e16':'#3d6e46';c.fillRect(0,0,cv.width,cv.height);if(!m)return;
  const cx=G.cam.x,cy=G.cam.y;c.setTransform(k,0,0,k,-cx*k,-cy*k);
  const x0=Math.max(0,Math.floor(cx/T)),y0=Math.max(0,Math.floor(cy/T)),x1=Math.min(m.w-1,Math.ceil((cx+VW*T)/T)),y1=Math.min(m.h-1,Math.ceil((cy+VH*T)/T));
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)drawTile(c,m,x,y);
  if(m.id==='farm')for(let j=0;j<FIELD.h;j++)for(let i=0;i<FIELD.w;i++)drawFieldTile(c,FIELD.x+i,FIELD.y+j,S?S.field[j*FIELD.w+i]:null);
  if(S&&typeof renderGroundExtra==='function')renderGroundExtra(c,m);
  const f=S?festToday():null;
  if(m.id==='town'&&f)drawFestDecor(c,f);
  const L=[];
  for(const o of m.objs){if(o.when&&!o.when())continue;L.push({y:o.flat?-1:(o.y+o.h)*T,d:()=>drawObj(c,o)});}
  if(m.id==='farm'&&S)S.field.forEach((t,i)=>{if(t.c||t.s===2){const fx=FIELD.x+i%FIELD.w,fy=FIELD.y+Math.floor(i/FIELD.w);L.push({y:(fy+1)*T-2,d:()=>drawCrop(c,fx,fy,t)});}});
  for(const n of activeNpcs(m))L.push({y:npcSortY(n),d:()=>drawNpc(c,n)});
  if(G.helper){const H=G.helper;L.push({y:helperDrawPos(H)[1]+T,d:()=>drawHelper(c,H)});}
  if(G.dog&&!(S.riding&&!G.dog.home)){const D=G.dog;L.push({y:dogDrawPos(D)[1]+T-0.3,d:()=>drawDog(c)});}
  for(const a of G.actors)L.push({y:a.py+T,d:()=>drawActor(c,a)});
  if(S&&m.id==='coop')for(const e of S.eggs)L.push({y:(e[1]+1)*T-4,d:()=>drawEgg(c,e[0]*T+16,e[1]*T+24)});
  if(S&&m.id==='mountain')for(const fr of S.forage)L.push({y:(fr.y+1)*T-4,d:()=>{ell(c,fr.x*T+16,fr.y*T+27,8,3,'rgba(0,0,0,.15)');drawItem(c,fr.id,fr.x*T+16,fr.y*T+16+Math.sin(G.time*2+fr.x)*1.5,20);}});
  if(S&&typeof renderExtra==='function')renderExtra(c,m,L);
  const p=G.player;if(G.mode==='game')L.push({y:p.py+T+0.5,d:()=>drawPlayerFull(c,p)});
  L.sort((a,b)=>a.y-b.y);for(const it of L)it.d();
  if(G.fishing)drawFishing(c);
  if(m.id==='town'&&DARK_FEST.has(f)){c.fillStyle=f==='moon'?'rgba(18,22,70,.34)':'rgba(18,22,70,.42)';c.fillRect(cx,cy,VW*T,VH*T);
    if(f==='moon'){const mx=cx+VW*T-70,my=cy+52;c.fillStyle='rgba(255,246,200,.18)';c.beginPath();c.arc(mx,my,40,0,Math.PI*2);c.fill();circ(c,mx,my,24,'#fff6c8');circ(c,mx-7,my-5,4,'rgba(230,214,150,.6)');circ(c,mx+6,my+7,3,'rgba(230,214,150,.6)');
      for(let i=0;i<14;i++){const sx=cx+hash(i,7)*VW*T,sy=cy+hash(3,i)*VH*T*0.45;circ(c,sx,sy,0.6+0.6*Math.abs(Math.sin(G.time*2+i)),'#fff');}}
    if(f==='firefly')for(let i=0;i<10;i++){const fx=cx+(hash(i,9)*VW*T+Math.sin(G.time*0.7+i)*20),fy=cy+(hash(9,i)*VH*T+Math.cos(G.time*0.9+i)*14),a=0.3+0.4*Math.abs(Math.sin(G.time*2+i));c.globalAlpha=a;circ(c,fx,fy,1.6,'#e6ff8a');c.globalAlpha=1;}}
  drawDaylight(c,m);weatherFx(c,m,cx,cy);
  if(m.id==='town'&&S&&S.hunt&&S.hunt.key===festKey()&&HUNT_FEST[f])S.hunt.spots.forEach((s,i)=>{if(!s[2])drawHunt(c,f,s[0]*T+16,s[1]*T+18,i);});
  if(m.id==='town'&&f==='kite')for(let i=0;i<3;i++){const kx=cx+90+i*150+Math.sin(G.time*0.8+i)*10,ky=cy+40+(i%2)*28+Math.cos(G.time*1.1+i)*6;drawKite(c,kx,ky,['#ff6b6b','#3f9ad8','#ffd166'][i]);}
  for(const q of G.parts){const a=clamp(q.life/q.max*1.6,0,1);c.globalAlpha=q.flake?Math.min(1,q.life):a;
    if(q.k==='bit'){circ(c,q.x,q.y,q.r,q.col);if(q.glow){c.globalAlpha=a*0.3;circ(c,q.x,q.y,q.r*2.6,q.col);}}
    else if(q.k==='emo')emo(c,q.ch,q.x,q.y,11);else if(q.k==='item')drawItem(c,q.id,q.x,q.y,18);}
  c.globalAlpha=1;
  if(G.mode==='game'&&S){const g=guideTarget();if(g){const bx=g[0]*T+16,by=g[1]*T+g[2]+Math.sin(G.time*5)*3;
    c.fillStyle='#f2694b';c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.moveTo(bx-8,by-10);c.lineTo(bx+8,by-10);c.lineTo(bx,by);c.closePath();c.stroke();c.fill();}}
}
function drawHunt(c,f,x,y,i){
  if(f==='firefly'){const a=0.55+0.45*Math.abs(Math.sin(G.time*3+i));c.globalAlpha=a*0.35;circ(c,x,y-4,12,'#e6ff8a');c.globalAlpha=1;circ(c,x,y-4,4,'#f4ff9e');ell(c,x,y-7,3,1.6,'rgba(255,255,255,.7)');return;}
  ell(c,x,y+8,8,3,'rgba(0,0,0,.15)');const bob=Math.sin(G.time*2+i)*1.5;
  if(f==='egghunt'){const col=['#ff8fb1','#7bdff2','#b28dff'][i%3];ell(c,x,y-1+bob,6,7.5,col);box(c,x-6,y-2+bob,12,2.4,1,'#fff');for(const dx of[-3,0,3])circ(c,x+dx,y+3+bob,0.9,'#fff');}
  else emo(c,f==='chestnut'?'🌰':'🎁',x,y+bob,20);
  if(((G.time*1.5+i)%2.4)<0.3)star(c,x+8,y-8,3,'#fff7b0');}
function drawKite(c,x,y,col){c.fillStyle=col;c.beginPath();c.moveTo(x,y-12);c.lineTo(x+9,y);c.lineTo(x,y+12);c.lineTo(x-9,y);c.closePath();c.fill();
  line(c,x,y-12,x,y+12,'rgba(255,255,255,.6)',1);line(c,x-9,y,x+9,y,'rgba(255,255,255,.6)',1);
  c.strokeStyle='rgba(80,60,40,.6)';c.lineWidth=1;c.beginPath();c.moveTo(x,y+12);for(let k=1;k<=4;k++)c.lineTo(x+Math.sin(G.time*3+k)*4,y+12+k*6);c.stroke();
  for(let k=1;k<=3;k++)ell(c,x+Math.sin(G.time*3+k*1.3)*4,y+12+k*7,2.2,1.2,'#fff');}
function drawActor(c,a){if(a.ref&&a.ref.baby&&S.total-a.ref.born<BABY_DAYS){c.save();c.translate(a.px+16,a.py+28);c.scale(0.62,0.62);drawAnimal(c,a.t,0,0,a.flip,a.ph,a.moving,a.ref,a.col);c.restore();}
  else drawAnimal(c,a.t,a.px+16,a.py+28,a.flip,a.ph,a.moving,a.ref,a.col);
  if(a.ref&&a.ref.ready){const bx=a.px+16,by=a.py-10+Math.sin(G.time*4)*1.5;circ(c,bx,by,8,'#fff');c.fillStyle='#fff';c.beginPath();c.moveTo(bx-3,by+6);c.lineTo(bx+3,by+6);c.lineTo(bx,by+10);c.fill();
    if(a.t==='cow')emo(c,'🥛',bx,by,10);else drawItem(c,'wool',bx,by,13);}}
function drawEgg(c,x,y){ell(c,x,y+3,5,2,'rgba(0,0,0,.15)');ell(c,x,y-2,4.4,5.5,'#fff7e8');ell(c,x-1.3,y-3.6,1.3,1.9,'#fff');}
function drawFishing(c){const f=G.fishing,p=G.player,[dx,dy]=DIRV[p.face];const hx=p.px+16+dx*8,hy=p.py+16+(dy>0?2:-2);const tx=hx+dx*12,ty=hy-12+dy*6;
  const bite=f.ph==='bite',bx=f.x*T+16,by=f.y*T+16+(bite?3+Math.sin(G.time*30)*2:Math.sin(G.time*3)*1.5);
  line(c,hx,hy,tx,ty,'#7a4b25',2);c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=0.8;c.beginPath();c.moveTo(tx,ty);c.quadraticCurveTo((tx+bx)/2,Math.max(ty,by)+6,bx,by);c.stroke();
  if(f.ph!=='cast'){c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=1;c.beginPath();c.ellipse(bx,f.y*T+19,6+Math.sin(G.time*3)*1.5,2.5,0,0,Math.PI*2);c.stroke();}
  circ(c,bx,by,3.2,'#fff');c.fillStyle='#e5534b';c.beginPath();c.arc(bx,by,3.2,Math.PI,0);c.fill();
  if(bite)emo(c,'❗',p.px+16,p.py-8+Math.sin(G.time*16)*2,18);}
const FEST_DECO={harvest:'🎃',melon:'🍉',tangyuan:'🏮',fish:'🎏',moon:'🏮',dragon:'🐲',xmas:'🎄',halloween:'🎃',newyear:'🧧',children:'🎈',thanks:'🦃',nye:'🎉',mother:'💐',father:'👔'},FEST_DECO_AT=[[8,8],[17,8],[8,12],[17,12],[11,12],[14,12]];
function festFlowers(c){for(let i=0;i<34;i++){const x=8*T+hash(i,3)*10*T,y=8*T+hash(4,i)*5*T;if(x>11.8*T&&x<14.2*T&&y>8.8*T&&y<11.2*T)continue;
    const col=['#ff7aa2','#ffd166','#ffffff','#b28dff'][i%4];for(let k=0;k<5;k++){const a=k/5*Math.PI*2;circ(c,x+Math.cos(a)*2.6,y+Math.sin(a)*2.6,2,col);}circ(c,x,y,1.4,'#f59e0b');}}
function drawFestDecor(c,f){const cols=['#ff6b6b','#ffd166','#7bdff2','#9ef01a','#b28dff'];
  c.strokeStyle='#6b4a33';c.lineWidth=1;c.beginPath();c.moveTo(8*T+16,7*T-2);c.quadraticCurveTo(13*T,7*T+10,17*T+16,7*T-2);c.stroke();
  for(let i=0;i<12;i++){const t=(i+0.5)/12,x=lerp(8*T+16,17*T+16,t),y=7*T-2+Math.sin(t*Math.PI)*6;c.fillStyle=cols[i%5];c.beginPath();c.moveTo(x-4,y);c.lineTo(x+4,y);c.lineTo(x,y+8);c.closePath();c.fill();}
  if(f==='flower')festFlowers(c);
  const DECO=FEST_DECO[f];if(DECO)for(const[x,y]of FEST_DECO_AT)emo(c,DECO,x*T+16,y*T+18,18);
}

/* ================= HUD ================= */
let hudKey='';
function hudUpdate(){const show=G.mode==='game'&&S;$('#menuBtn').hidden=!show||!!UI.top;const k=show?`${S.season}|${S.day}|${S.year}|${S.money}|${S.water}|${S.fishN}|${S.fishDay}|${S.total}|${S.riding}|${Math.floor((S.clock||0)/10)}|${S.weather}`:'-';if(k===hudKey)return;hudKey=k;
  const h=$('#hud');if(!show){h.innerHTML='';return;}
  h.innerHTML=`<div class="chip">第${S.year}年 ${SEASON_EMOJI[S.season]} ${SEASON_SHORT[S.season]} ${S.day}日${weatherIcon()}</div>${clockChip()}<div class="chip">${coin()} ${S.money}</div><div class="chip">💧 ${S.water}/${WATER_MAX}</div><div class="chip">🎣 ${fishLeft()}/${FISH_PER_DAY}</div>${S.riding?`<div class="chip">🚲 騎車中</div>`:''}`;}
function fishLeft(){return S.fishDay===S.total?Math.max(0,FISH_PER_DAY-S.fishN):FISH_PER_DAY;}

/* ================= 主迴圈 ================= */
const REP={d:null,t:0,n:0};
function menuRepeat(dt){const d=Input.dir();if(d!==REP.d){REP.d=d;REP.t=0;REP.n=0.38;return;}if(!d||!UI.top)return;REP.t+=dt;if(REP.t>=REP.n){REP.n+=0.13;Input.q.push(d);}}
function route(b){const top=UI.top;if(top){if(b==='MENU'&&!(top instanceof Menu))return;top.input(b);return;}
  if(G.mode!=='game'||G.busy)return;
  if(b==='MENU'){SND.fx('select');openMainMenu();return;}
  if(G.fishing){if(b==='O')flow(fishO);else if(b==='X'){G.fishing=null;SND.fx('cancel');}return;}
  if(b==='O'){if(G.player.moving)G.player.pendO=true;else flow(interact);}
  else if(b==='X'){SND.fx('select');openBag();}}
function step(dt){menuRepeat(dt);const q=Input.q.splice(0);for(const b of q)route(b);
  if(G.mode==='title'){const m=G.map;G.cam.x=(Math.sin(G.time*0.07)*0.5+0.5)*(m.w*T-VW*T);G.cam.y=(m.h*T-VH*T)*0.45;return;}
  if(G.mode!=='game')return;updatePlayer(dt);updClock(dt);updWeather();updSched();updDog(dt);stickerPoll();updActors(dt);updNpcs(dt);updHelper(dt);updFishing(dt);festFx(dt);updParts(dt);snapCam();}
let last=performance.now();
/* ================= PS5 手把（Gamepad API，標準按鍵配置） =================
   ○＝O 確認　✕＝X 取消　OPTIONS／觸控板＝主選單　十字鍵或左類比搖桿＝走路 */
const PAD={dir:null,prev:{},on:false,blocked:false};
const PAD_BTN={1:'O',0:'X',9:'MENU',17:'MENU'};
function pollPad(){
  if(PAD.blocked||!navigator.getGamepads)return;let pads;
  try{pads=navigator.getGamepads();}catch(e){PAD.blocked=true;return;}
  const gp=Array.from(pads||[]).find(p=>p&&p.connected);
  if(!gp){if(PAD.dir){Input.release(PAD.dir);PAD.dir=null;}if(PAD.on){PAD.on=false;$('#padhint').hidden=true;toast('🎮 手把斷線了');}return;}
  if(!PAD.on){PAD.on=true;PAD.prev={};$('#padhint').hidden=false;toast('🎮 手把連接好了！○ 確認、✕ 取消');}
  const B=i=>{const b=gp.buttons[i];return!!(b&&(b.pressed||b.value>0.5));};
  let d=B(12)?'up':B(13)?'down':B(14)?'left':B(15)?'right':null;
  if(!d){const x=gp.axes[0]||0,y=gp.axes[1]||0;if(Math.max(Math.abs(x),Math.abs(y))>0.55)d=Math.abs(x)>Math.abs(y)?(x>0?'right':'left'):(y>0?'down':'up');}
  if(d!==PAD.dir){if(PAD.dir)Input.release(PAD.dir);if(d)Input.press(d);PAD.dir=d;}
  for(const[i,b]of Object.entries(PAD_BTN)){const now=B(+i);if(now&&!PAD.prev[i]){Input.q.push(b);const el=b==='O'?$('#bO'):b==='X'?$('#bX'):null;if(el){el.classList.add('on');setTimeout(()=>el.classList.remove('on'),120);}}PAD.prev[i]=now;}
}
function frame(now){const dt=Math.min(0.05,(now-last)/1000);last=now;G.time+=dt;try{pollPad();step(dt);render();hudUpdate();}catch(e){console.error(e);}requestAnimationFrame(frame);}

/* ================= 畫面大小 ================= */
function fit(){const ce=$('#center'),W=ce.clientWidth-14,H=ce.clientHeight-18,ar=VW/VH;let w=Math.max(160,Math.min(W,H*ar)),h=w/ar;w=Math.floor(w);h=Math.floor(h);
  const sc=$('#screen');sc.style.width=w+'px';sc.style.height=h+'px';sc.style.setProperty('--u',(w/100)+'px');
  const dpr=Math.min(2,window.devicePixelRatio||1);cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);if(typeof r3Resize==='function')r3Resize();}
addEventListener('resize',fit);

/* ================= 觸控按鈕 ================= */
function bindTouch(){const dp=$('#dpad');let pid=null,cur=null;const arms={up:dp.querySelector('.u'),down:dp.querySelector('.d'),left:dp.querySelector('.l'),right:dp.querySelector('.r')};
  const set=d=>{if(d===cur)return;if(cur){Input.release(cur);arms[cur].classList.remove('on');}cur=d;if(d){Input.press(d);arms[d].classList.add('on');}};
  const calc=e=>{const r=dp.getBoundingClientRect(),x=e.clientX-(r.left+r.width/2),y=e.clientY-(r.top+r.height/2);if(Math.hypot(x,y)<r.width*0.1)return cur;return Math.abs(x)>Math.abs(y)?(x>0?'right':'left'):(y>0?'down':'up');};
  dp.addEventListener('pointerdown',e=>{e.preventDefault();pid=e.pointerId;try{dp.setPointerCapture(pid);}catch(_){}set(calc(e));});
  dp.addEventListener('pointermove',e=>{if(e.pointerId===pid)set(calc(e));});
  const end=e=>{if(e.pointerId===pid){pid=null;set(null);}};['pointerup','pointercancel','lostpointercapture'].forEach(t=>dp.addEventListener(t,end));
  for(const[id,b]of[['bO','O'],['bX','X']]){const el=$('#'+id);el.addEventListener('pointerdown',e=>{e.preventDefault();el.classList.add('on');SND.init();Input.q.push(b);});
    const up=()=>el.classList.remove('on');['pointerup','pointercancel','pointerleave'].forEach(t=>el.addEventListener(t,up));}
  $('#menuBtn').addEventListener('pointerdown',e=>{e.preventDefault();SND.init();Input.q.push('MENU');});
  addEventListener('contextmenu',e=>e.preventDefault());
  addEventListener('keydown',e=>{const d={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'}[e.key];if(d)arms[d].classList.add('on');
    if(KEYMAP[e.key]==='O')$('#bO').classList.add('on');if(KEYMAP[e.key]==='X')$('#bX').classList.add('on');});
  addEventListener('keyup',e=>{const d={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'}[e.key];if(d&&cur!==d)arms[d].classList.remove('on');
    if(KEYMAP[e.key]==='O')$('#bO').classList.remove('on');if(KEYMAP[e.key]==='X')$('#bX').classList.remove('on');});}

/* ================= 啟動 ================= */
function boot(data){buildMaps();loadSettings();bindTouch();fit();requestAnimationFrame(frame);
  if(data&&data.S){S=normalize(data.S);G.slot=data.slot||1;enterGame();}else showTitle();}
/* 啟動 */
try{const hot=window.claude&&window.claude.hot;if(hot&&typeof hot.snapshot==='function')hot.snapshot(()=>G.mode==='game'&&S?{S:snapshotState(),slot:G.slot}:{});}catch(e){}
(()=>{const hot=window.claude&&window.claude.hot;if(hot&&typeof hot.ready==='function')hot.ready(boot);else boot((hot&&hot.data)||{});})();
