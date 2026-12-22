'use strict';
/* =====================================================================
   v1.8：貼紙簿（一共 200 張）
   - 散裝貼紙 140 張：蔬菜、水果、動物、海洋、交通工具、天氣、節日、表情
   - 拼圖貼紙 6 幅 × 10 片 = 60 張（每一幅拼完是一張大圖）
   - 每個小遊戲「每天第一次玩」抽 1 張（可能會抽到重複的）
   - 重複的貼紙不能貼，但可以送給村民（跟村民說話的時候送）
   - 特別的事（第一次收成、節日、狗狗愛心全滿）會送一張「新的」貼紙
   ===================================================================== */
const ST_THEMES=[
  {n:'蔬菜',e:'🥕',l:'🥕🥦🌽🍅🥔🧅🧄🥒🫑🌶️🍆🥬🍠🍄🥜🎃🌰🫘'},
  {n:'水果',e:'🍎',l:'🍎🍏🍐🍊🍋🍌🍉🍇🍓🫐🍈🍒🍑🥭🍍🥥🥝🫒'},
  {n:'動物',e:'🐶',l:'🐶🐱🐭🐹🐰🦊🐻🐼🐨🐯🦁🐮🐷🐸🐵🐔🐧🐤'},
  {n:'海洋',e:'🐟',l:'🐟🐠🐡🦈🐙🦑🦐🦞🦀🐳🐋🐬🦭🐢🐚🦦⚓'},
  {n:'交通工具',e:'🚗',l:'🚗🚕🚙🚌🚎🏎️🚓🚑🚒🚐🛻🚚🚜🚲🛴🛵🚂✈️'},
  {n:'天氣',e:'🌤️',l:'☀️🌤️⛅☁️🌦️🌧️⛈️🌩️🌨️❄️☃️🌈🌪️🌙⭐🌟☔'},
  {n:'節日',e:'🎉',l:'🎉🎊🎈🎁🎂🎄🥮🧧🏮🎆🎇🎏🎐🎑🎎🎀🎋'},
  {n:'表情',e:'😊',l:'😀😄😆😊😍🥰😋😎🤩🥳😴😮🤗😂😇🙈😺'},
];
const seg=s=>s.match(/\p{Extended_Pictographic}\uFE0F?/gu);
const STICK={};const ST_LOOSE=[];
ST_THEMES.forEach((th,ti)=>{th.ids=[];seg(th.l).forEach((e,i)=>{const id=`s${ti}_${i}`;STICK[id]={e,th:ti};th.ids.push(id);ST_LOOSE.push(id);});});
const PUZ=[{n:'快樂農場',e:'🏡'},{n:'河邊釣魚',e:'🎣'},{n:'城鎮節日',e:'🎪'},{n:'星星晚上',e:'🌙'},{n:'花園蝴蝶',e:'🦋'},{n:'冬天雪人',e:'☃️'}];
const PUZ_C=5,PUZ_R=2,PUZ_W=300,PUZ_H=150;
PUZ.forEach((p,pi)=>{p.ids=[];for(let k=0;k<PUZ_C*PUZ_R;k++){const id=`p${pi}_${k}`;STICK[id]={puz:pi,k};p.ids.push(id);}});
const ST_ALL=Object.keys(STICK);   // 200 張

/* ---------- 拼圖的六幅大圖（用程式畫） ---------- */
function puzScene(c,pi){const W=PUZ_W,H=PUZ_H;c.save();
  const sky=(a,b)=>{const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,W,H);};
  const hill=(y,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(0,H);c.lineTo(0,y);for(let x=0;x<=W;x+=20)c.lineTo(x,y+Math.sin(x/40+y)*8);c.lineTo(W,H);c.fill();};
  if(pi===0){sky('#9fd8ff','#e6f6ff');circ(c,260,30,16,'#ffd54a');hill(95,'#8bd17c');
    c.fillStyle='#d9534f';c.fillRect(30,62,60,46);c.fillStyle='#a33';c.beginPath();c.moveTo(24,64);c.lineTo(60,38);c.lineTo(96,64);c.fill();box(c,50,82,20,26,2,'#fff3e0');
    for(let i=0;i<4;i++)box(c,120+i*38,112,30,26,3,'#8d5a35');for(let i=0;i<4;i++){emo(c,'🌱',128+i*38,118,12);emo(c,'🥕',144+i*38,124,12);}
    emo(c,'🐔',110,98,20);emo(c,'🐮',250,96,24);emo(c,'☁️',90,24,22);}
  else if(pi===1){sky('#bfe6ff','#eaf7ff');c.fillStyle='#9bb7c9';c.beginPath();c.moveTo(0,70);c.lineTo(60,26);c.lineTo(120,70);c.lineTo(180,20);c.lineTo(260,70);c.lineTo(300,40);c.lineTo(300,80);c.lineTo(0,80);c.fill();
    hill(70,'#7cc56b');c.fillStyle='#4aa3df';c.fillRect(0,92,W,58);for(let i=0;i<8;i++)line(c,i*40+10,110+(i%2)*14,i*40+28,110+(i%2)*14,'#9fd4f7',2);
    emo(c,'🐟',60,120,18);emo(c,'🐠',160,134,18);emo(c,'🐡',240,116,18);emo(c,'🦆',110,98,18);emo(c,'🎣',270,80,22);emo(c,'🌳',30,72,26);}
  else if(pi===2){sky('#ffe7b8','#fff6e0');box(c,0,96,W,54,0,'#d9cbb0');for(let x=0;x<W;x+=30)for(let y=96;y<150;y+=18)c.strokeRect(x+((y/18)%2)*15,y,30,18);
    for(let i=0;i<6;i++){const x=i*55;line(c,x,18,x+55,18,'#8a5a3b',1);c.fillStyle=['#ff6b6b','#ffd166','#06d6a0','#3f9ad8','#f78fb3','#a29bfe'][i];c.beginPath();c.moveTo(x+12,18);c.lineTo(x+22,34);c.lineTo(x+32,18);c.fill();}
    ell(c,150,112,40,12,'#8fb9d9');ell(c,150,108,30,8,'#bfe8ff');box(c,145,78,10,30,3,'#c9d6df');emo(c,'💦',150,70,16);
    emo(c,'🎈',40,60,24);emo(c,'🎈',262,56,24);emo(c,'🎪',80,80,28);emo(c,'🎠',230,84,28);}
  else if(pi===3){sky('#1d2a5c','#3a4a8a');for(let i=0;i<30;i++)circ(c,hash(i,3)*W,hash(5,i)*90,0.8+hash(i,i)*1.4,'#fff');
    circ(c,240,34,18,'#fff6c8');circ(c,248,30,15,'#1d2a5c');hill(100,'#2f5c45');
    c.fillStyle='#e8c38a';c.fillRect(60,84,54,40);c.fillStyle='#8a4b3b';c.beginPath();c.moveTo(54,86);c.lineTo(87,62);c.lineTo(120,86);c.fill();box(c,72,96,14,12,2,'#ffe27a');box(c,94,96,14,12,2,'#ffe27a');
    emo(c,'⭐',40,30,16);emo(c,'⭐',150,20,14);emo(c,'🦉',190,96,20);emo(c,'✨',200,50,14);}
  else if(pi===4){sky('#d8f3ff','#f7fff2');c.lineWidth=7;['#ff6b6b','#ffb347','#ffe66d','#6bd06b','#5ab0ff','#a68bff'].forEach((col,i)=>{c.strokeStyle=col;c.beginPath();c.arc(150,120,100-i*7,Math.PI,0);c.stroke();});
    hill(110,'#9be08a');for(let i=0;i<12;i++)emo(c,['🌷','🌻','🌼','🌸'][i%4],12+i*25,128+(i%2)*10,16);emo(c,'🦋',70,60,20);emo(c,'🦋',230,70,18);emo(c,'🐝',150,48,16);}
  else{sky('#cfe3f5','#f2f8ff');hill(96,'#ffffff');for(let i=0;i<40;i++)circ(c,hash(i,9)*W,hash(9,i)*H,1+hash(i,2)*1.5,'#fff');
    circ(c,150,112,20,'#fff');circ(c,150,82,14,'#fff');c.strokeStyle='#c9d6e3';c.lineWidth=1;c.beginPath();c.arc(150,112,20,0,7);c.stroke();c.beginPath();c.arc(150,82,14,0,7);c.stroke();
    circ(c,145,79,1.6,'#222');circ(c,155,79,1.6,'#222');c.fillStyle='#ff8c42';c.beginPath();c.moveTo(150,84);c.lineTo(160,86);c.lineTo(150,88);c.fill();box(c,138,90,24,5,2,'#e5534b');
    emo(c,'🌲',40,90,34);emo(c,'🌲',260,88,34);emo(c,'🌲',80,100,26);emo(c,'🧣',200,110,20);emo(c,'❄️',100,30,14);emo(c,'❄️',220,26,14);}
  c.restore();}
const PUZ_CACHE={};
function puzCanvas(pi){if(PUZ_CACHE[pi])return PUZ_CACHE[pi];const cv=document.createElement('canvas');cv.width=PUZ_W*2;cv.height=PUZ_H*2;const c=cv.getContext('2d');c.scale(2,2);puzScene(c,pi);return PUZ_CACHE[pi]=cv;}
function pieceURL(id){const s=STICK[id],cv=document.createElement('canvas'),pw=PUZ_W/PUZ_C,ph=PUZ_H/PUZ_R,k=s.k%PUZ_C,r=Math.floor(s.k/PUZ_C);cv.width=pw*2+8;cv.height=ph*2+8;
  const c=cv.getContext('2d');c.fillStyle='#fff';rrp(c,0,0,cv.width,cv.height,10);c.fill();c.drawImage(puzCanvas(s.puz),k*pw*2,r*ph*2,pw*2,ph*2,4,4,pw*2,ph*2);return cv.toDataURL();}
const stIcon=id=>STICK[id].e||pieceURL(id);
const stName=id=>{const s=STICK[id];return s.e?`${ST_THEMES[s.th].n}貼紙`:`拼圖「${PUZ[s.puz].n}」第 ${s.k+1} 片`;};
const stOwned=()=>Object.keys(S.stickers||{}).length;
const dupList=()=>Object.keys(S.sdup||{}).filter(id=>S.sdup[id]>0);
const dupCount=()=>dupList().reduce((a,id)=>a+S.sdup[id],0);

/* ---------- 抽貼紙 ---------- */
function drawSticker(fresh){const un=ST_ALL.filter(id=>!S.stickers[id]);const pool=fresh&&un.length?un:ST_ALL;const id=pick(pool);
  const dup=!!S.stickers[id];if(dup)S.sdup[id]=(S.sdup[id]||0)+1;else S.stickers[id]=1;return{id,dup};}
async function giveSticker(fresh,why){const{id,dup}=drawSticker(fresh);SND.fx('fanfare');
  const puzDone=STICK[id].puz!=null&&!dup&&PUZ[STICK[id].puz].ids.every(x=>S.stickers[x]);
  await banner({icon:stIcon(id),title:dup?'抽到一樣的貼紙了！':'得到一張新貼紙！',lines:[why||'',stName(id),dup?'重複的貼紙可以送給村民喔 🎁':`貼紙簿 ${stOwned()}/${ST_ALL.length}`].filter(Boolean)});
  if(puzDone)await banner({emoji:PUZ[STICK[id].puz].e,title:`拼圖「${PUZ[STICK[id].puz].n}」完成了！`,lines:['打開貼紙簿看看大圖吧 📒']});
  if(stOwned()===ST_ALL.length&&!S.evst.allDone){S.evst.allDone=1;await banner({emoji:'🏆',title:'貼紙簿全部收集完成！',lines:['200 張貼紙都貼滿了，太厲害了！']});}}
async function eventSticker(key,why){if(!S.evst)S.evst={};if(S.evst[key])return;S.evst[key]=1;await giveSticker(true,why);}
// 第一次收成、節日：在地圖上走的時候檢查
function stickerPoll(){if(!S||G.mode!=='game'||UI.top||G.busy||G.fishing)return;if(!S.evst)S.evst={};
  if(S.stats.harv>0&&!S.evst.harv){flow(()=>eventSticker('harv','🧺 第一次收成，好棒！'));return;}
  const f=festToday();if(f&&G.map&&G.map.id==='town'&&!S.evst['f'+festKey()]){flow(()=>eventSticker('f'+festKey(),`${FEST_INFO[f].e} ${FEST_INFO[f].n}快樂！`));}}

/* ---------- 把重複的貼紙送給村民 ---------- */
const ST_HEART={friend:()=>S.friend,yu:()=>S.pals.yu,qing:()=>S.pals.qing,afu:()=>S.nb,he:()=>S.nb};
async function stickerGiftHook(n){const id=n.id;if(!NPCS[id]||!dupList().length)return false;if(!S.sgift)S.sgift={};if(S.sgift[id]===S.total)return false;
  S.sgift[id]=S.total;
  const r=await ask(id,'哇，你有重複的貼紙耶！✨\n可以送我一張嗎？',['送一張','下次再說'],1);if(r!==0)return false;
  const it=await pickMenu({title:`🎁 要送哪一張貼紙給${NPCS[id].n}？`,cols:6,items:dupList().map(x=>({icon:stIcon(x),label:'',cnt:S.sdup[x],x}))});
  if(!it){await say(id,'沒關係～下次再說喔 😊');return true;}
  S.sdup[it.x]--;if(S.sdup[it.x]<=0)delete S.sdup[it.x];SND.fx('pet');
  const hp=ST_HEART[id]&&ST_HEART[id]();if(hp)hp.h=Math.min(10,hp.h+1);
  await say(id,pick(['好可愛的貼紙！謝謝你 😆','我要把它貼在我的本子上！❤️','哇～我好喜歡！謝謝你 😊']));return true;}
const _talkHook=talkHook;
talkHook=async function(n){if(await _talkHook(n))return true;return stickerGiftHook(n);};

/* ---------- 貼紙簿畫面 ---------- */
class StickerBook{
  constructor(){this.pg=0;}
  get pages(){return[...ST_THEMES.map((t,i)=>({k:'th',i,e:t.e,n:t.n})),{k:'puz',e:'🧩',n:'拼圖'},{k:'dup',e:'🎁',n:'重複的'}];}
  mount(){this.el=document.createElement('div');this.el.className='panel sbook';uiRoot().appendChild(this.el);this.draw();}
  unmount(){this.el.remove();}
  draw(){const P=this.pages,p=P[this.pg];
    let h=`<div class="ptitle"><span>📒 貼紙簿　${stOwned()}/${ST_ALL.length}</span><span class="sp"></span><span class="pclose" role="button">✕</span></div>`;
    h+=`<div class="stabs">${P.map((q,i)=>`<span class="stab${i===this.pg?' on':''}" data-i="${i}">${q.e}<small>${q.n}</small></span>`).join('')}</div><div class="sbody">`;
    if(p.k==='th'){const th=ST_THEMES[p.i];h+=`<div class="shead">${th.e} ${th.n}　${th.ids.filter(id=>S.stickers[id]).length}/${th.ids.length}</div><div class="sgrid">`;
      for(const id of th.ids)h+=S.stickers[id]?`<div class="st got">${STICK[id].e}</div>`:'<div class="st"><span>？</span></div>';h+='</div>';}
    else if(p.k==='puz'){h+='<div class="pgrid">';PUZ.forEach((q,i)=>{const n=q.ids.filter(id=>S.stickers[id]).length;h+=`<div class="pz"><canvas data-p="${i}"></canvas><div>${q.e} ${q.n}　${n}/10${n===10?' ✅':''}</div></div>`;});h+='</div>';}
    else{const L=dupList();h+=`<div class="shead">重複的貼紙 ${dupCount()} 張　·　跟村民說話的時候可以送給他們 🎁</div>`;
      h+=L.length?`<div class="sgrid">${L.map(id=>`<div class="st got">${STICK[id].e||`<img src="${pieceURL(id)}">`}<b>×${S.sdup[id]}</b></div>`).join('')}</div>`:'<div class="empty">現在沒有重複的貼紙</div>';}
    h+=`</div><div class="pfoot">← → 翻頁　·　玩小遊戲（每天第一次）可以抽一張貼紙</div>`;
    this.el.innerHTML=h;
    this.el.querySelectorAll('.stab').forEach(e=>e.addEventListener('pointerdown',ev=>{ev.preventDefault();this.pg=+e.dataset.i;SND.fx('select');this.draw();}));
    this.el.querySelector('.pclose').addEventListener('pointerdown',ev=>{ev.preventDefault();this.input('X');});
    this.el.querySelectorAll('canvas[data-p]').forEach(cv=>{const pi=+cv.dataset.p,c=cv.getContext('2d');cv.width=PUZ_W;cv.height=PUZ_H;c.drawImage(puzCanvas(pi),0,0,PUZ_W,PUZ_H);
      const pw=PUZ_W/PUZ_C,ph=PUZ_H/PUZ_R;PUZ[pi].ids.forEach((id,k)=>{const x=(k%PUZ_C)*pw,y=Math.floor(k/PUZ_C)*ph;if(!S.stickers[id]){c.fillStyle='#e9e1d3';c.fillRect(x,y,pw,ph);c.fillStyle='#b9ab95';c.font='bold 20px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('?',x+pw/2,y+ph/2);}
        c.strokeStyle='rgba(120,90,60,.5)';c.lineWidth=1;c.strokeRect(x+0.5,y+0.5,pw-1,ph-1);});});
    const s=this.el.querySelector('.stab.on');if(s)s.scrollIntoView({block:'nearest',inline:'nearest'});}
  input(b){const n=this.pages.length;if(b==='left'||b==='up'){this.pg=(this.pg+n-1)%n;SND.fx('select');this.draw();}
    else if(b==='right'||b==='down'||b==='O'){this.pg=(this.pg+1)%n;SND.fx('select');this.draw();}
    else if(b==='X'||b==='MENU'){SND.fx('cancel');UI.pop(this);}}
}
function openStickerBook(){UI.push(new StickerBook());}
