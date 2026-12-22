'use strict';
/* =====================================================================
   v1.8：8 個小遊戲（給 4～6 歲）
   - 只要方向鍵＋O，或是直接用手指點；沒有失敗，慢慢玩也可以
   - 每個小遊戲每天第一次玩完，可以抽一張貼紙
   ===================================================================== */
const MW=480,MH=300;
const MINI={};
const mTxt=(c,t,x,y,size=16,col='#3b2a1a',al='center')=>{c.save();c.font=`bold ${size}px sans-serif`;c.textAlign=al;c.textBaseline='middle';c.lineWidth=4;c.strokeStyle='rgba(255,255,255,.9)';c.strokeText(t,x,y);c.fillStyle=col;c.fillText(t,x,y);c.restore();};
const mBg=(c,a,b)=>{const g=c.createLinearGradient(0,0,0,MH);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,MW,MH);};
const near=(x,y,ax,ay,r)=>Math.hypot(x-ax,y-ay)<=r;
const cursorRing=(c,x,y,r)=>{c.save();c.strokeStyle='#ff7a45';c.lineWidth=3;c.setLineDash([6,4]);c.lineDashOffset=-G.time*20;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke();c.restore();
  emo(c,'👆',x+r*0.6,y+r*0.75+Math.sin(G.time*6)*3,20);};
function gridMove(i,b,cols,n){const r=Math.floor(i/cols),k=i%cols,rows=Math.ceil(n/cols);
  if(b==='left')return r*cols+(k+cols-1)%cols;if(b==='right')return r*cols+(k+1)%cols;if(b==='up')return((r+rows-1)%rows)*cols+k;if(b==='down')return((r+1)%rows)*cols+k;return i;}

/* ---------- 1. 盪鞦韆（西邊公園）：盪到後面最高的時候按 O 推一下 ---------- */
MINI.swing={n:'盪鞦韆',e:'🛝',hint:'鞦韆盪到「後面」、小手發光的時候按 O，就能盪得更高！',
  init(){this.amp=0.18;this.t=0;this.pushes=0;this.msg='';this.mt=0;this.top=0;},
  ang(){return this.amp*Math.sin(this.t*2.3);},
  ready(){return Math.sin(this.t*2.3)<-0.75;},
  update(dt){this.t+=dt;this.mt-=dt;if(this.amp>=1.05&&!this.fin){this.top+=dt;if(this.top>2.6)this.finish();}},
  press(){if(this.amp>=1.05)return;const good=this.ready();this.amp=Math.min(1.08,this.amp+(good?0.15:0.05));this.msg=good?pick(['好棒！','推得好！','高一點！']):'嘿咻～';this.mt=0.9;SND.fx(good?'harvest':'select');},
  key(b){if(b==='O')this.press();},tap(){this.press();},
  draw(c){mBg(c,'#a9dcff','#e8f7ff');c.fillStyle='#8bd17c';c.fillRect(0,250,MW,50);
    const px=240,py=40,L=170,a=this.ang(),sx=px+Math.sin(a)*L,sy=py+Math.cos(a)*L;
    line(c,150,40,330,40,'#8a5a3b',10);line(c,150,40,120,262,'#8a5a3b',8);line(c,330,40,360,262,'#8a5a3b',8);
    line(c,px-16,py,sx-16,sy,'#6d6d6d',3);line(c,px+16,py,sx+16,sy,'#6d6d6d',3);
    c.save();c.translate(sx,sy);c.rotate(-a);box(c,-24,-4,48,9,3,'#e5534b');c.restore();
    drawChar(c,sx,sy+4,playerLook(),'down',0,false,1.25);
    if(this.ready()&&this.amp<1.05){c.save();c.globalAlpha=0.7+0.3*Math.sin(G.time*14);emo(c,'🤚',sx+(Math.sin(a)<0?-42:42),sy-30,30);c.restore();}
    for(let i=0;i<5;i++)emo(c,this.amp>=0.2+i*0.2?'⭐':'☆',430,240-i*40,26);mTxt(c,'高度',430,268,13);
    if(this.mt>0)mTxt(c,this.msg,240,20,22,'#e5534b');if(this.amp>=1.05)mTxt(c,'盪到最高了！好厲害！',240,150,24,'#e5534b');}};

/* ---------- 2. 沙坑挖寶（西邊公園）：挖挖看，找到 3 個寶物 ---------- */
MINI.dig={n:'沙坑挖寶',e:'⛏️',hint:'選一堆沙子按 O 挖挖看，找出 3 個藏起來的寶物！',
  init(){this.cur=0;const tr=pick([['🐚','⭐','💎'],['🦖','🧸','🐚'],['💎','🪀','⭐'],['🧸','🦀','🐚']]);const spots=[...Array(12).keys()].sort(()=>Math.random()-0.5).slice(0,3);
    this.cells=Array.from({length:12},(_,i)=>({d:0,t:spots.includes(i)?tr[spots.indexOf(i)]:null}));this.found=0;this.pop=[];},
  pos(i){return[78+(i%4)*108,92+Math.floor(i/4)*76];},
  dig(i){const s=this.cells[i];if(s.d>=2)return;s.d++;SND.fx('dig');addBitsM(this,...this.pos(i),'#e7c88f');if(s.d===2){if(s.t){this.found++;SND.fx('fanfare');this.pop.push({e:s.t,i,t:1.2});if(this.found>=3)setTimeout(()=>this.finish(),900);}else{this.pop.push({e:'💨',i,t:0.7});}}},
  key(b){if(b==='O')this.dig(this.cur);else this.cur=gridMove(this.cur,b,4,12);},
  tap(x,y){for(let i=0;i<12;i++){const[cx,cy]=this.pos(i);if(near(x,y,cx,cy,40)){this.cur=i;this.dig(i);}}},
  update(dt){for(const p of this.pop)p.t-=dt;this.pop=this.pop.filter(p=>p.t>0);updBitsM(this,dt);},
  draw(c){mBg(c,'#f3dfb3','#e8cf98');box(c,20,40,440,228,20,'#f1d6a0');c.strokeStyle='#c49a5a';c.lineWidth=6;rrp(c,20,40,440,228,20);c.stroke();
    this.cells.forEach((s,i)=>{const[x,y]=this.pos(i);if(s.d<2){ell(c,x,y+10,36-s.d*8,18-s.d*5,'#d9b26f');ell(c,x,y+4,30-s.d*8,15-s.d*4,'#e9c98b');}
      else{ell(c,x,y+8,32,13,'#c49a5a');if(s.t)emo(c,s.t,x,y,30);}});
    const[cx,cy]=this.pos(this.cur);cursorRing(c,cx,cy+4,38);drawBitsM(this,c);
    for(const p of this.pop){const[x,y]=this.pos(p.i);emo(c,p.e,x,y-30-(1.2-p.t)*30,p.e==='💨'?20:36);}
    mTxt(c,`找到的寶物 ${this.found}/3`,240,20,18);}};

/* ---------- 3. 許願池（城鎮噴水池）：小手到中間的時候按 O 丟硬幣 ---------- */
MINI.wish={n:'許願池',e:'🪙',hint:'小手移到中間 ✨ 的時候按 O，把硬幣丟進許願池！一共 5 個硬幣',
  init(){this.t=0;this.left=5;this.coin=null;this.wins=0;this.fx=[];this.msg='';this.mt=0;},
  hx(){return 240+Math.sin(this.t*1.6)*170;},
  toss(){if(this.coin||this.left<=0)return;this.left--;this.coin={x:this.hx(),y:46,vy:-80,tx:this.hx()};SND.fx('select');},
  key(b){if(b==='O')this.toss();},tap(){this.toss();},
  update(dt){this.mt-=dt;if(!this.coin)this.t+=dt;const k=this.coin;if(k){k.vy+=420*dt;k.y+=k.vy*dt;if(k.y>=196){const d=Math.abs(k.x-240),good=d<55;this.coin=null;
      this.fx.push({x:k.x,y:200,t:1,good});if(good){this.wins++;SND.fx('fanfare');this.msg=pick(['願望會實現喔！✨','許願成功！🌟','好準！✨']);}else{SND.fx('splash');this.msg='撲通～也很棒喔！';}this.mt=1.2;
      if(this.left<=0)setTimeout(()=>this.finish(),1300);}}
    for(const f of this.fx)f.t-=dt*0.8;this.fx=this.fx.filter(f=>f.t>0);},
  draw(c){mBg(c,'#bfe6ff','#e5f6ff');c.fillStyle='#d9cbb0';c.fillRect(0,230,MW,70);
    ell(c,240,214,200,46,'#9e9e9e');ell(c,240,208,186,38,'#6fb7e6');ell(c,240,204,160,28,'#8fd0f5');
    box(c,232,120,16,84,4,'#c9d6df');ell(c,240,120,34,9,'#b0bec5');for(let i=0;i<6;i++){const a=G.time*3+i;circ(c,240+Math.sin(a)*24,112-Math.abs(Math.cos(a))*24,3,'#bfe8ff');}
    c.save();c.globalAlpha=0.5+0.4*Math.sin(G.time*6);ell(c,240,206,55,13,'rgba(255,240,150,.7)');c.restore();emo(c,'✨',240,184,18);
    for(const f of this.fx){c.save();c.globalAlpha=f.t;c.strokeStyle=f.good?'#ffd54a':'#fff';c.lineWidth=3;c.beginPath();c.ellipse(f.x,f.y,(1-f.t)*60+8,(1-f.t)*16+3,0,0,7);c.stroke();if(f.good)emo(c,'🌟',f.x,f.y-40-(1-f.t)*30,26);c.restore();}
    if(!this.coin&&this.left>0){emo(c,'✋',this.hx(),40,34);emo(c,'🪙',this.hx(),56,20);}
    if(this.coin)emo(c,'🪙',this.coin.x,this.coin.y,22);
    for(let i=0;i<5;i++)emo(c,i<this.left?'🪙':'⚪',20+i*24,20,16);mTxt(c,`許願成功 ${this.wins} 次`,400,20,16);
    if(this.mt>0)mTxt(c,this.msg,240,92,20,'#e5534b');}};

/* ---------- 4. 水果分類（雜貨店）：一樣顏色的水果放進一樣顏色的籃子 ---------- */
const FRUITS={red:['🍎','🍓','🍒'],yellow:['🍌','🍋','🍍'],green:['🍏','🥝','🍐']};
const BASK=[['red','#e5534b','紅色'],['yellow','#ffd54a','黃色'],['green','#6bc56b','綠色']];
MINI.fruit={n:'水果分類',e:'🍎',hint:'看水果是什麼顏色，放進一樣顏色的籃子！（← ↓ → 或直接點籃子）',
  init(){this.n=0;this.goal=8;this.next();this.fly=null;this.shake=0;this.hintT=0;this.cnt=[0,0,0];this.miss=0;},
  next(){const col=pick(['red','yellow','green']);this.f={col,e:pick(FRUITS[col])};this.miss=0;},
  put(bi){if(this.fly||this.n>=this.goal)return;if(BASK[bi][0]===this.f.col){this.fly={e:this.f.e,bi,t:0};SND.fx('harvest');}
    else{this.shake=0.5;this.miss++;SND.fx('error');this.hintT=1.6;}},
  key(b){if(b==='left')this.put(0);else if(b==='down'||b==='O'||b==='up')this.put(1);else if(b==='right')this.put(2);},
  tap(x,y){if(y>150)this.put(x<170?0:x<310?1:2);},
  update(dt){this.shake-=dt;this.hintT-=dt;const f=this.fly;if(f){f.t+=dt*2.4;if(f.t>=1){this.cnt[f.bi]++;this.fly=null;this.n++;if(this.n>=this.goal)setTimeout(()=>this.finish(),700);else this.next();}}},
  draw(c){mBg(c,'#fff3dc','#f5e2bd');
    BASK.forEach(([k,col,nm],i)=>{const x=100+i*140,y=238,hl=this.hintT>0&&this.miss>=1&&k===this.f.col;
      if(hl){c.save();c.globalAlpha=0.5+0.5*Math.sin(G.time*12);ell(c,x,y,70,40,'rgba(255,230,120,.8)');c.restore();}
      box(c,x-52,y-26,104,50,12,'#b8834f');box(c,x-46,y-20,92,10,4,col);c.strokeStyle='#8a5a32';c.lineWidth=3;c.beginPath();c.arc(x,y-26,44,Math.PI,0);c.stroke();
      for(let j=0;j<Math.min(this.cnt[i],6);j++)emo(c,FRUITS[k][j%3],x-30+j*12,y-30,18);mTxt(c,nm,x,y+12,14,'#5b3a24');});
    if(this.n<this.goal&&!this.fly){const dx=this.shake>0?Math.sin(this.shake*60)*8:0;ell(c,240,128,46,10,'rgba(0,0,0,.08)');emo(c,this.f.e,240+dx,90,64);
      if(this.hintT>0)mTxt(c,`${this.f.e} 是${BASK.find(b=>b[0]===this.f.col)[2]}的喔～再試試看！`,240,160,16,'#e5534b');}
    const f=this.fly;if(f){const tx=100+f.bi*140,x=lerp(240,tx,f.t),y=lerp(90,210,f.t)-Math.sin(f.t*Math.PI)*60;emo(c,f.e,x,y,64-f.t*30);}
    mTxt(c,`${this.n}/${this.goal}`,440,20,18);}};

/* ---------- 5. 數雞蛋（畜牧場）：鳥巢裡有幾顆蛋？ ---------- */
MINI.egg={n:'數雞蛋',e:'🥚',hint:'數數看鳥巢裡有幾顆雞蛋，選出正確的數字！',
  init(){this.round=0;this.rounds=[[1,3],[2,5],[3,6],[4,8],[5,10]];this.newQ();},
  newQ(){const[a,b]=this.rounds[this.round];this.ans=ri(a,b);const o=new Set([this.ans]);while(o.size<3){const v=this.ans+ri(-2,2);if(v>=1&&v<=10)o.add(v);}
    this.opts=[...o].sort((x,y)=>x-y);this.sel=1;this.count=-1;this.ct=0;this.ok=false;this.wrong=0;
    this.eggs=Array.from({length:this.ans},(_,i)=>{const r=Math.floor(i/5),k=i%5,nr=Math.min(5,this.ans-r*5);return[240+(k-(nr-1)/2)*44,118+r*44];});},
  pickOpt(i){if(this.ok||this.count>=0)return;this.sel=i;if(this.opts[i]===this.ans){this.ok=true;this.count=0;this.ct=0;SND.fx('harvest');}
    else{this.wrong++;SND.fx('error');this.count=0;this.ct=0;this.teach=true;}},
  key(b){if(b==='left')this.sel=(this.sel+2)%3;else if(b==='right')this.sel=(this.sel+1)%3;else if(b==='O')this.pickOpt(this.sel);},
  tap(x,y){if(y>210)for(let i=0;i<3;i++)if(Math.abs(x-(130+i*110))<48)this.pickOpt(i);},
  update(dt){if(this.count>=0){this.ct+=dt;if(this.ct>0.45){this.ct=0;this.count++;if(this.count<=this.ans)SND.fx('select');
      if(this.count>this.ans+1){if(this.ok){this.round++;if(this.round>=this.rounds.length)this.finish();else this.newQ();}else{this.count=-1;this.teach=false;}}}}},
  draw(c){mBg(c,'#fff6e0','#f2e2c0');ell(c,240,150,190,82,'#c49a5a');ell(c,240,142,172,68,'#e9cf6a');for(let i=0;i<24;i++){const a=i/24*Math.PI*2;line(c,240+Math.cos(a)*160,142+Math.sin(a)*60,240+Math.cos(a+0.4)*180,142+Math.sin(a+0.4)*72,'#b8862f',2);}
    this.eggs.forEach(([x,y],i)=>{const hop=this.count>i&&this.count<=this.ans+1&&this.count-1===i?-8:0;ell(c,x,y+16,15,4,'rgba(0,0,0,.12)');ell(c,x,y+hop,15,19,'#fffaf0');c.strokeStyle='#d9c9a8';c.lineWidth=1.5;c.beginPath();c.ellipse(x,y+hop,15,19,0,0,7);c.stroke();
      if(this.count>i)mTxt(c,String(i+1),x,y+hop,16,'#e5534b');});
    this.opts.forEach((v,i)=>{const x=130+i*110,y=252,sel=i===this.sel;box(c,x-44,y-28,88,56,14,sel?'#ffd166':'#fffdf6');c.strokeStyle=sel?'#ff7a45':'#c9b896';c.lineWidth=sel?4:2;rrp(c,x-44,y-28,88,56,14);c.stroke();mTxt(c,String(v),x,y,30);});
    mTxt(c,`第 ${this.round+1}/5 題　有幾顆雞蛋呢？`,240,22,17);
    if(this.ok&&this.count>this.ans)mTxt(c,`答對了！${this.ans} 顆！🎉`,240,62,22,'#e5534b');
    if(!this.ok&&this.count>=0)mTxt(c,'我們一起數數看～',240,62,20,'#3f7fbf');}};

/* ---------- 6. 趕麻雀（阿福伯的稻草人）：麻雀跑出來就按牠 ---------- */
MINI.bird={n:'趕麻雀',e:'🐦',hint:'麻雀跑來偷吃菜菜！移到麻雀那邊按 O（或直接點麻雀）把牠趕走！',
  init(){this.cur=0;this.spots=Array.from({length:6},()=>({b:0,t:0}));this.time=25;this.shoo=0;this.sp=1;this.fx=[];},
  pos(i){return[110+(i%3)*130,130+Math.floor(i/3)*100];},
  hit(i){const s=this.spots[i];if(s.b>0){s.b=0;this.shoo++;SND.fx('pet');const[x,y]=this.pos(i);this.fx.push({x,y,t:1});}else SND.fx('select');},
  key(b){if(b==='O')this.hit(this.cur);else this.cur=gridMove(this.cur,b,3,6);},
  tap(x,y){for(let i=0;i<6;i++){const[cx,cy]=this.pos(i);if(near(x,y,cx,cy-10,48)){this.cur=i;this.hit(i);}}},
  update(dt){if(this.fin)return;this.time-=dt;this.sp-=dt;
    if(this.sp<=0){const free=this.spots.map((s,i)=>s.b?-1:i).filter(i=>i>=0);if(free.length){const s=this.spots[pick(free)];s.b=1;s.t=rnd(1.6,2.6);}this.sp=rnd(0.7,1.3);}
    for(const s of this.spots)if(s.b){s.t-=dt;if(s.t<=0)s.b=0;}for(const f of this.fx)f.t-=dt*1.5;this.fx=this.fx.filter(f=>f.t>0);
    if(this.time<=0)this.finish();},
  draw(c){mBg(c,'#bfe6ff','#e9f7ff');c.fillStyle='#8bd17c';c.fillRect(0,80,MW,220);
    this.spots.forEach((s,i)=>{const[x,y]=this.pos(i);box(c,x-48,y,96,26,6,'#8d5a35');emo(c,['🥬','🥕','🌽','🍅','🥦','🥔'][i],x,y-6,28);
      if(s.b)emo(c,'🐦',x+Math.sin(G.time*20)*1.5,y-34,34);});
    for(const f of this.fx){c.save();c.globalAlpha=f.t;emo(c,'🐦',f.x+(1-f.t)*90,f.y-34-(1-f.t)*90,30);emo(c,'💨',f.x-10,f.y-24,20);c.restore();}
    const[cx,cy]=this.pos(this.cur);cursorRing(c,cx,cy-14,46);emo(c,'🧑‍🌾',36,60,30);
    mTxt(c,`趕走 ${this.shoo} 隻`,240,22,18);box(c,330,14,120,14,7,'#fff');box(c,330,14,120*Math.max(0,this.time/25),14,7,'#6bc56b');mTxt(c,'⏰',318,21,14);}};

/* ---------- 7. 翻牌配對（小海的魚店）：找出兩張一樣的魚 ---------- */
MINI.memo={n:'翻牌配對',e:'🃏',hint:'翻開兩張牌，找出一樣的海洋朋友！',
  init(){const pool=['🐟','🐠','🐡','🦀','🐙','🦐','🐬','🐢'].sort(()=>Math.random()-0.5).slice(0,4);this.cards=[...pool,...pool].sort(()=>Math.random()-0.5).map(e=>({e,up:false,ok:false}));
    this.cur=0;this.open=[];this.wait=0;this.pairs=0;this.tries=0;},
  pos(i){return[96+(i%4)*96,108+Math.floor(i/4)*120];},
  flip(i){const k=this.cards[i];if(this.wait>0||k.up||k.ok)return;k.up=true;SND.fx('select');this.open.push(i);
    if(this.open.length===2){this.tries++;const[a,b]=this.open.map(j=>this.cards[j]);if(a.e===b.e){a.ok=b.ok=true;this.open=[];this.pairs++;SND.fx('harvest');if(this.pairs===4)setTimeout(()=>this.finish(),800);}else this.wait=1;}},
  key(b){if(b==='O')this.flip(this.cur);else this.cur=gridMove(this.cur,b,4,8);},
  tap(x,y){for(let i=0;i<8;i++){const[cx,cy]=this.pos(i);if(Math.abs(x-cx)<38&&Math.abs(y-cy)<50){this.cur=i;this.flip(i);}}},
  update(dt){if(this.wait>0){this.wait-=dt;if(this.wait<=0){for(const j of this.open)this.cards[j].up=false;this.open=[];}}},
  draw(c){mBg(c,'#cfefff','#a8dcf5');for(let i=0;i<10;i++)circ(c,hash(i,4)*MW,MH-((G.time*20+hash(4,i)*300)%MH),3,'rgba(255,255,255,.5)');
    this.cards.forEach((k,i)=>{const[x,y]=this.pos(i);if(k.up||k.ok){box(c,x-36,y-48,72,96,10,k.ok?'#fff6c8':'#fff');emo(c,k.e,x,y,42);}
      else{box(c,x-36,y-48,72,96,10,'#3f7fbf');box(c,x-30,y-42,60,84,8,'#5aa9e6');emo(c,'🌊',x,y,28);}
      c.strokeStyle='#2c5f8f';c.lineWidth=2;rrp(c,x-36,y-48,72,96,10);c.stroke();});
    const[cx,cy]=this.pos(this.cur);c.save();c.strokeStyle='#ff7a45';c.lineWidth=4;rrp(c,cx-41,cy-53,82,106,12);c.stroke();c.restore();
    mTxt(c,`找到 ${this.pairs}/4 對`,240,22,18);}};

/* ---------- 8. 拼圖（村長家的書架）：把拼圖放到對的位置 ---------- */
MINI.jig={n:'拼拼圖',e:'🧩',hint:'右邊的拼圖片要放在哪裡？移到那個位置按 O（或直接點）！',
  init(){this.pi=ri(0,PUZ.length-1);this.order=[0,1,2,3,4,5].sort(()=>Math.random()-0.5);this.done=[];this.cur=0;this.miss=0;this.shake=0;},
  slot(i){return[24+(i%3)*100,84+Math.floor(i/3)*75];},
  place(i){const want=this.order[this.done.length];if(want==null)return;if(i===want){this.done.push(want);this.miss=0;SND.fx('harvest');if(this.done.length===6)setTimeout(()=>this.finish(),900);}
    else{this.miss++;this.shake=0.4;SND.fx('error');}},
  key(b){if(b==='O')this.place(this.cur);else this.cur=gridMove(this.cur,b,3,6);},
  tap(x,y){for(let i=0;i<6;i++){const[sx,sy]=this.slot(i);if(x>=sx&&x<sx+100&&y>=sy&&y<sy+75){this.cur=i;this.place(i);}}},
  update(dt){this.shake-=dt;},
  piece(c,k,x,y,s=1){const cv=puzCanvas(this.pi),sw=cv.width/3,sh=cv.height/2;c.drawImage(cv,(k%3)*sw,Math.floor(k/3)*sh,sw,sh,x,y,100*s,75*s);},
  draw(c){mBg(c,'#f6e7cf','#ead3ad');box(c,16,76,316,166,12,'#c9a679');
    for(let i=0;i<6;i++){const[x,y]=this.slot(i);if(this.done.includes(i))this.piece(c,i,x,y);else{box(c,x+3,y+3,94,69,6,'#e9dcc4');c.save();c.globalAlpha=0.18;this.piece(c,i,x,y);c.restore();}
      c.strokeStyle='rgba(120,90,60,.35)';c.lineWidth=1;c.strokeRect(x,y,100,75);}
    const want=this.order[this.done.length];
    if(want!=null&&this.miss>=2){const[x,y]=this.slot(want);c.save();c.globalAlpha=0.4+0.4*Math.sin(G.time*10);c.strokeStyle='#ffd54a';c.lineWidth=6;c.strokeRect(x+3,y+3,94,69);c.restore();}
    const[cx,cy]=this.slot(this.cur);c.save();c.strokeStyle='#ff7a45';c.lineWidth=4;c.setLineDash([8,5]);c.lineDashOffset=-G.time*20;c.strokeRect(cx+2,cy+2,96,71);c.restore();
    if(want!=null){const dx=this.shake>0?Math.sin(this.shake*60)*6:0;box(c,352,106,116,91,10,'#fff');this.piece(c,want,360+dx,114);mTxt(c,'放在哪裡呢？',410,214,15);}
    mTxt(c,`${PUZ[this.pi].e} ${PUZ[this.pi].n}　${this.done.length}/6`,240,24,18);}};

/* ---------- 小小的粒子 ---------- */
function addBitsM(g,x,y,col){g.bits=g.bits||[];for(let i=0;i<10;i++)g.bits.push({x,y,vx:rnd(-60,60),vy:rnd(-90,-30),t:0.6,col});}
function updBitsM(g,dt){if(!g.bits)return;for(const b of g.bits){b.t-=dt;b.vy+=260*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;}g.bits=g.bits.filter(b=>b.t>0);}
function drawBitsM(g,c){if(g.bits)for(const b of g.bits)circ(c,b.x,b.y,3,b.col);}

/* ---------- 小遊戲的外框（UI） ---------- */
class MiniGame{
  constructor(k,res){this.k=k;this.res=res;const D=MINI[k];this.g=Object.create(D);this.g.finish=()=>{if(this.g.fin)return;this.g.fin=true;this.endT=0;SND.fx('fanfare');};this.g.init();}
  mount(){const el=this.el=document.createElement('div');el.className='panel mini';const D=MINI[this.k];
    el.innerHTML=`<div class="ptitle"><span>${D.e} ${D.n}</span><span class="sp"></span><span class="pclose" role="button">✕</span></div><div class="mwrap"><canvas></canvas></div><div class="pfoot">${D.hint}</div>`;
    uiRoot().appendChild(el);this.cv=el.querySelector('canvas');this.cv.width=MW*2;this.cv.height=MH*2;this.c=this.cv.getContext('2d');
    this.cv.addEventListener('pointerdown',e=>{e.preventDefault();SND.init();const r=this.cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*MW,y=(e.clientY-r.top)/r.height*MH;
      if(this.g.fin){this.input('O');return;}if(this.g.tap)this.g.tap(x,y);});
    el.querySelector('.pclose').addEventListener('pointerdown',e=>{e.preventDefault();this.input('X');});
    this.last=performance.now();const loop=t=>{if(!this.el)return;const dt=Math.min(0.05,(t-this.last)/1000);this.last=t;this.tick(dt);this.raf=requestAnimationFrame(loop);};this.raf=requestAnimationFrame(loop);}
  unmount(){cancelAnimationFrame(this.raf);this.el.remove();this.el=null;}
  tick(dt){const g=this.g,c=this.c;if(!g.fin||this.endT<0.6)g.update(dt);c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,MW,MH);g.draw(c);
    if(g.fin){this.endT+=dt;const a=Math.min(1,this.endT*2);c.fillStyle=`rgba(255,250,235,${0.75*a})`;c.fillRect(0,0,MW,MH);c.globalAlpha=a;
      for(let i=0;i<3;i++)emo(c,'⭐',190+i*50,120-(i===1?14:0)+Math.sin(G.time*4+i)*4,40);mTxt(c,'好棒！完成了！',240,180,28,'#e5534b');if(this.endT>0.8)mTxt(c,'按 O 繼續 ▶',240,226,16,'#7a6a55');c.globalAlpha=1;}}
  input(b){if(b==='X'){SND.fx('cancel');this.close(false);return;}if(this.g.fin){if(b==='O'&&this.endT>0.8)this.close(true);return;}if(this.g.key)this.g.key(b);}
  close(ok){UI.pop(this);this.res(ok);}
}
const playMiniUI=k=>new Promise(r=>UI.push(new MiniGame(k,r)));
async function playMini(k){const D=MINI[k];const r=await ask(null,`要玩「${D.e} ${D.n}」嗎？`,['玩！','不要'],1);if(r!==0)return;
  const ok=await playMiniUI(k);if(!ok)return;
  if(!S.mg)S.mg={};if(S.mg[k]===S.total){toast('今天已經拿過這個遊戲的貼紙了，明天再來玩吧 📒');return;}
  S.mg[k]=S.total;await giveSticker(false,`${D.e} ${D.n}的獎勵`);}
// 把小遊戲放到地圖上的東西
function addMiniActs(){const find=(mid,k,x,y)=>MAPS[mid].objs.find(o=>o.k===k&&o.x===x&&o.y===y);
  const set=(mid,k,x,y,g)=>{const o=find(mid,k,x,y);if(o)o.act=()=>playMini(g);};
  set('west','swing',5,9,'swing');set('west','sandbox',18,9,'dig');set('town','fountain',12,9,'wish');set('store','crate',9,5,'fruit');
  set('ranchH','crate',1,5,'egg');set('east','scarecrow',7,13,'bird');set('fishH','crate',1,5,'memo');set('mayorH','shelf',1,2,'jig');}
