'use strict';
/* ================= 基本工具 ================= */
const T=32, VW=15, VH=11, MOVE_T=0.2, BAG_MAX=24, WATER_MAX=12, FISH_PER_DAY=10;
const DIRV={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
const OPP={up:'down',down:'up',left:'right',right:'left'};
const $=s=>document.querySelector(s);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const rnd=(a,b)=>a+Math.random()*(b-a);
const ri=(a,b)=>Math.floor(rnd(a,b+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function hash(x,y){let h=(Math.imul(x|0,374761393)+Math.imul(y|0,668265263))|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296;}
function weighted(list){let s=0;for(const[,w]of list)s+=w;let r=Math.random()*s;for(const[id,w]of list){r-=w;if(r<=0)return id;}return list[0][0];}
const store={
  get(k){try{const v=localStorage.getItem(k);return v?JSON.parse(v):null}catch(e){return null}},
  set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}},
  del(k){try{localStorage.removeItem(k);return true}catch(e){return false}}
};
const EMOJI_FONT='"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji","Segoe UI Symbol",sans-serif';

/* ================= 遊戲資料 ================= */
const SEASONS=['春天','夏天','秋天','冬天'], SEASON_SHORT=['春','夏','秋','冬'], SEASON_EMOJI=['🌸','☀️','🍂','❄️'];
const CROPS={
  carrot:{n:'紅蘿蔔',s:0,cost:2,days:2,price:3,e:'🥕',leaf:'#4caf50'},
  cabbage:{n:'高麗菜',s:0,cost:3,days:3,price:5,draw:'cabbage',leaf:'#7cc56a'},
  strawberry:{n:'草莓',s:0,cost:4,days:4,price:7,e:'🍓',leaf:'#3f9b4b'},
  tomato:{n:'番茄',s:1,cost:2,days:2,price:3,e:'🍅',leaf:'#3f9b4b'},
  corn:{n:'玉米',s:1,cost:3,days:3,price:5,e:'🌽',leaf:'#6dbb45',tall:true},
  watermelon:{n:'西瓜',s:1,cost:5,days:5,price:9,e:'🍉',leaf:'#3b8f3b',ground:true},
  sweetpotato:{n:'地瓜',s:2,cost:2,days:2,price:3,e:'🍠',leaf:'#5aa04a'},
  eggplant:{n:'茄子',s:2,cost:3,days:3,price:5,e:'🍆',leaf:'#4f8f43'},
  pumpkin:{n:'南瓜',s:2,cost:5,days:5,price:9,e:'🎃',leaf:'#4f9a3c',ground:true},
  spinach:{n:'菠菜',s:3,cost:2,days:2,price:3,draw:'spinach',leaf:'#2f7d3a'},
  radish:{n:'白蘿蔔',s:3,cost:3,days:3,price:5,draw:'radish',leaf:'#4caf50'},
  napa:{n:'大白菜',s:3,cost:4,days:4,price:7,e:'🥬',leaf:'#8ccf6e'},
};
const ITEMS={};
for(const[k,v]of Object.entries(CROPS)){
  ITEMS[k]={n:v.n,cat:'crop',price:v.price,e:v.e,draw:v.draw};
  ITEMS['seed_'+k]={n:v.n+'種子',cat:'seed',price:0,noShip:true,draw:'seed',of:k};
}
Object.assign(ITEMS,{
  egg:{n:'雞蛋',cat:'animal',price:3,e:'🥚'},
  milk:{n:'牛奶',cat:'animal',price:5,e:'🥛'},
  wool:{n:'羊毛',cat:'animal',price:9,draw:'wool'},
  f_small:{n:'小魚',cat:'fish',price:2,draw:'fish',col:'#8fb3c9'},
  f_carp:{n:'鯉魚',cat:'fish',price:3,draw:'fish',col:'#e8823f'},
  f_ayu:{n:'香魚',cat:'fish',price:3,draw:'fish',col:'#93c7a0'},
  f_cat:{n:'鯰魚',cat:'fish',price:4,draw:'fish',col:'#7a7560',whisk:true},
  crab:{n:'螃蟹',cat:'fish',price:3,e:'🦀'},
  shrimp:{n:'蝦子',cat:'fish',price:2,e:'🦐'},
  f_gold:{n:'金色魚',cat:'fish',price:5,draw:'fish',col:'#f5c542',gold:true},
  flower:{n:'野花',cat:'forage',price:1,e:'🌼'},
  bamboo:{n:'竹筍',cat:'forage',price:3,draw:'bamboo'},
  berry:{n:'野莓',cat:'forage',price:2,draw:'berry'},
  sunflower:{n:'向日葵',cat:'forage',price:1,e:'🌻'},
  chestnut:{n:'栗子',cat:'forage',price:2,e:'🌰'},
  mushroom:{n:'蘑菇',cat:'forage',price:3,e:'🍄'},
  pinecone:{n:'松果',cat:'forage',price:1,draw:'pinecone'},
  orange:{n:'山橘子',cat:'forage',price:3,e:'🍊'},
  pudding:{n:'布丁',cat:'dish',price:9,e:'🍮',food:true},
  tomegg:{n:'番茄炒蛋',cat:'dish',price:7,e:'🍳',food:true},
  smilk:{n:'草莓牛奶',cat:'dish',price:13,e:'🥤',food:true},
  psoup:{n:'南瓜湯',cat:'dish',price:15,e:'🍲',food:true},
  salad:{n:'蔬菜沙拉',cat:'dish',price:9,e:'🥗',food:true},
  csoup:{n:'玉米濃湯',cat:'dish',price:11,e:'🥣',food:true},
  fsoup:{n:'魚湯',cat:'dish',price:8,e:'🍜',food:true},
  bread:{n:'麵包',cat:'snack',price:4,buy:8,e:'🍞',food:true},
  cookie:{n:'餅乾',cat:'snack',price:5,buy:10,e:'🍪',food:true},
  cake:{n:'蛋糕',cat:'snack',price:7,buy:15,e:'🍰',food:true},
  bouquet:{n:'花束',cat:'other',price:1,e:'💐'},
  medal_g:{n:'金牌',cat:'other',price:0,noShip:true,e:'🥇'},
  medal_s:{n:'銀牌',cat:'other',price:0,noShip:true,e:'🥈'},
  medal_b:{n:'銅牌',cat:'other',price:0,noShip:true,e:'🥉'},
});
const CAT_ORDER={crop:0,seed:1,animal:2,fish:3,forage:4,dish:5,snack:6,other:7};
Object.assign(ITEMS,{
  f_sakura:{n:'櫻花鮭',cat:'fish',price:4,draw:'fish',col:'#f4a3b8',spots:'#d9708f'},
  f_loach:{n:'泥鰍',cat:'fish',price:2,draw:'fish',col:'#9a8a5c',long:true,whisk:true},
  f_tilapia:{n:'吳郭魚',cat:'fish',price:2,draw:'fish',col:'#7d8f9c',stripe:'#5f707c'},
  tadpole:{n:'蝌蚪',cat:'fish',price:2,draw:'tadpole'},
  f_minnow:{n:'溪哥',cat:'fish',price:2,draw:'fish',col:'#c9d6e3',stripe:'#e07a5f'},
  f_guppy:{n:'大肚魚',cat:'fish',price:2,draw:'fish',col:'#e9a6d8',fat:true},
  f_bass:{n:'鱸魚',cat:'fish',price:4,draw:'fish',col:'#8a9a5b',stripe:'#6b7a3f'},
  turtle:{n:'小烏龜',cat:'fish',price:4,e:'🐢'},
  f_crucian:{n:'鯽魚',cat:'fish',price:2,draw:'fish',col:'#b8a56a'},
  f_eel:{n:'鰻魚',cat:'fish',price:4,draw:'fish',col:'#5d5a3c',long:true},
  f_trout:{n:'鱒魚',cat:'fish',price:4,draw:'fish',col:'#b27a9e',spots:'#6b3f5e'},
  f_maple:{n:'楓葉魚',cat:'fish',price:3,draw:'fish',col:'#e0702f',spots:'#ffd166'},
  f_silver:{n:'銀魚',cat:'fish',price:2,draw:'fish',col:'#dfe8ee',slim:true},
  f_snow:{n:'雪花魚',cat:'fish',price:4,draw:'fish',col:'#bfe3f5',sparkle:true},
  f_bighead:{n:'大頭鰱',cat:'fish',price:3,draw:'fish',col:'#8e9aa8',fat:true},
  f_smelt:{n:'公魚',cat:'fish',price:2,draw:'fish',col:'#c7d3c0',slim:true,stripe:'#9fb3a0'},
  f_ice:{n:'冰晶魚',cat:'fish',price:4,draw:'fish',col:'#9fd8f2',sparkle:true,spots:'#ffffff'},
});
/* 每季的魚：全年都有的 4 種 ＋ 各季 5 種 ＝ 每季 9 種，全部 24 種 */
const FISH_ALL=[['f_small',26],['shrimp',16],['crab',12],['f_gold',1]];
const FISH_SEASON=[
  [['f_carp',14],['f_sakura',8],['f_loach',12],['f_tilapia',14],['tadpole',12]],
  [['f_ayu',12],['f_minnow',14],['f_guppy',14],['f_bass',8],['turtle',5]],
  [['f_cat',8],['f_crucian',14],['f_eel',6],['f_trout',10],['f_maple',10]],
  [['f_silver',14],['f_snow',8],['f_bighead',12],['f_smelt',12],['f_ice',5]]];
const FISH_IDS=['f_small','shrimp','crab','f_gold',...FISH_SEASON.flat().map(f=>f[0])];
const fishSeason=id=>{const i=FISH_SEASON.findIndex(l=>l.some(f=>f[0]===id));return i;};
const RUB_GOAL=10;
const FORAGE_BY_S=[['flower','bamboo'],['berry','sunflower'],['chestnut','mushroom'],['pinecone','orange']];
const RECIPES=[
  {out:'pudding',in:['egg','milk']},{out:'tomegg',in:['tomato','egg']},{out:'smilk',in:['strawberry','milk']},
  {out:'salad',in:['cabbage','carrot']},{out:'csoup',in:['corn','milk']},{out:'psoup',in:['pumpkin','milk']},
  {out:'fsoup',in:['@fish','radish']},
];
const SNACKS=['bread','cookie','cake'];
const FEST={0:{5:'kite',12:'egghunt',18:'flower',25:'fish'},1:{6:'melon',12:'fire',20:'firefly',26:'fish'},2:{8:'moon',16:'chestnut',24:'harvest',28:'fish'},3:{6:'tangyuan',12:'snow',18:'gift',24:'snow',28:'fish'}};
const FEST_INFO={flower:{n:'花朵節',e:'🌷'},fire:{n:'煙火節',e:'🎆'},harvest:{n:'豐收節',e:'🎃'},snow:{n:'雪人節',e:'⛄'},
  kite:{n:'風箏節',e:'🪁'},egghunt:{n:'彩蛋節',e:'🥚'},fish:{n:'釣魚大賽',e:'🎣'},melon:{n:'西瓜節',e:'🍉'},firefly:{n:'螢火蟲之夜',e:'✨'},
  moon:{n:'中秋賞月',e:'🌕'},chestnut:{n:'撿栗子節',e:'🌰'},tangyuan:{n:'湯圓節',e:'🍡'},gift:{n:'禮物節',e:'🎁'}};
const DARK_FEST=new Set(['fire','moon','firefly']);
const OUTFITS={
  boy:[{n:'吊帶褲',top:'#ffffff',bottom:'#4a7bd0',bib:true},{n:'紅色帽T',top:'#e5534b',bottom:'#3b4a6b',hood:true},{n:'草帽農夫裝',top:'#f3c74f',bottom:'#5c8a3a',hat:'straw'},
    {n:'夏日短袖短褲',top:'#ffd166',bottom:'#3f9ad8',tee:true,shorts:true,hat:'cap',capc:'#3fb27f'},
    {n:'小漁夫裝',top:'#ffffff',bottom:'#5b6b78',vest:'#6aa84f',tee:true,shorts:true,hat:'bucket',hatc:'#e8d9a8'},
    {n:'暖暖毛帽外套',top:'#c0504d',bottom:'#4a5d7a',coat:true,hat:'beanie',hatc:'#f5c542'},
    {n:'釣魚大師雨衣',top:'#f5c542',bottom:'#3f9ad8',coat:true,hat:'rain',hatc:'#f5c542',fishpin:true},
    {n:'小雞裝',top:'#ffd84d',bottom:'#ffd84d',costume:'chick',shoe:'#f4a261'},
    {n:'牛牛裝',top:'#ffffff',bottom:'#ffffff',costume:'cow',shoe:'#555555'},
    {n:'羊羊裝',top:'#f4f1ea',bottom:'#f4f1ea',costume:'sheep',shoe:'#4a4a4a'}],
  girl:[{n:'粉紅吊帶裙',top:'#ffffff',bottom:'#f28cb1',bib:true,dress:true},{n:'藍色洋裝',top:'#6ab0e8',bottom:'#6ab0e8',dress:true},{n:'草帽花花洋裝',top:'#7cc576',bottom:'#7cc576',dress:true,hat:'straw',flower:true},
    {n:'夏日短袖短褲',top:'#ff9fb8',bottom:'#7ec8e3',tee:true,shorts:true,hat:'cap',capc:'#ff6f91'},
    {n:'小漁夫裝',top:'#ffffff',bottom:'#9b7fd4',vest:'#f2a65a',tee:true,shorts:true,hat:'bucket',hatc:'#f7e3b5'},
    {n:'暖暖毛帽外套',top:'#8e7cc3',bottom:'#5b4636',coat:true,hat:'beanie',hatc:'#ff8fb1'},
    {n:'釣魚大師雨衣',top:'#f5c542',bottom:'#e5534b',coat:true,hat:'rain',hatc:'#f5c542',fishpin:true},
    {n:'小雞裝',top:'#ffd84d',bottom:'#ffd84d',costume:'chick',shoe:'#f4a261'},
    {n:'牛牛裝',top:'#ffffff',bottom:'#ffffff',costume:'cow',shoe:'#555555'},
    {n:'羊羊裝',top:'#f4f1ea',bottom:'#f4f1ea',costume:'sheep',shoe:'#4a4a4a'}],
};
const OUTFIT_HINT=['一開始就有','雜貨店可以買','雜貨店可以買','節日那天回家找媽媽 🎉','跟小海變成好朋友 ❤️','冬天去田旁邊找爸爸 ❄️','收集 10 種魚拓 🖼️','養滿 6 隻雞 🐔','養 2 頭牛 🐄','養 2 隻羊 🐑'];
const OUTFIT_PRICE=[0,80,120];
const ANIMALS={chicken:{n:'雞',price:60,max:6,home:'coop',homeN:'雞舍'},cow:{n:'牛',price:150,max:10,home:'barn',homeN:'牛羊屋'},sheep:{n:'羊',price:150,max:10,home:'barn',homeN:'牛羊屋'}};
const ANIMAL_NAMES={chicken:['咕咕','小黃','米米','蛋蛋','啾啾','花花'],cow:['哞哞','花生','奶茶','豆豆','布丁','巧克力','點點','乳酪','小花','大白'],sheep:['綿綿','雲朵','棉花','白白','球球','咩咩','捲捲','糖糖','毛毛','泡泡']};
const WILD_INFO={rabbit:'兔子',squirrel:'松鼠',bird:'小鳥'};
const ANIMAL_BOOK=['chicken','cow','sheep','rabbit','squirrel','bird'];
const ANIMAL_BOOK_N={chicken:'雞',cow:'牛',sheep:'羊',rabbit:'兔子',squirrel:'松鼠',bird:'小鳥'};

/* ================= 聲音（全部用程式合成，沒有人聲） ================= */
function mkBass(ch){const a=[];for(const r of ch){for(let i=0;i<16;i++)a.push(i===0||i===8?r:(i===4||i===12?r+7:0));}return a;}
const TRACKS={
  farm:{bpm:108,wave:'triangle',bass:mkBass([48,45,41,43]),mel:[
    72,0,76,0,79,0,76,0,74,0,72,0,74,0,76,0, 72,0,76,0,79,0,84,0,81,0,79,0,0,0,0,0,
    77,0,76,0,74,0,77,0,76,0,74,0,72,0,74,0, 76,0,74,0,71,0,74,0,72,0,0,0,0,0,0,0]},
  town:{bpm:120,wave:'square',bass:mkBass([41,48,46,41]),mel:[
    77,0,81,0,84,0,81,0,79,0,77,0,76,0,74,0, 72,0,74,0,76,0,77,0,79,0,0,0,79,0,0,0,
    81,0,82,0,84,0,81,0,79,0,77,0,76,0,79,0, 77,0,76,0,74,0,76,0,77,0,0,0,0,0,0,0]},
  mountain:{bpm:84,wave:'sine',bass:mkBass([45,43,48,45]),mel:[
    69,0,72,0,76,0,0,0,74,0,72,0,69,0,0,0, 67,0,69,0,72,0,74,0,76,0,0,0,0,0,0,0,
    79,0,76,0,74,0,72,0,74,0,76,0,72,0,0,0, 69,0,67,0,69,0,72,0,69,0,0,0,0,0,0,0]},
  indoor:{bpm:76,wave:'sine',bass:mkBass([48,41,48,43]),mel:[
    84,0,79,0,76,0,79,0,81,0,79,0,76,0,0,0, 77,0,76,0,74,0,72,0,74,0,76,0,79,0,0,0,
    84,0,79,0,76,0,79,0,81,0,84,0,86,0,0,0, 84,0,81,0,79,0,74,0,72,0,0,0,0,0,0,0]},
};
TRACKS.title=TRACKS.farm;
TRACKS.fest={...TRACKS.town,bpm:140};

const SND={ctx:null,mg:null,sg:null,music:true,sfx:true,track:null,step:0,nextT:0,
  init(){
    if(this.ctx){if(this.ctx.state==='suspended')this.ctx.resume();return;}
    const AC=window.AudioContext||window.webkitAudioContext; if(!AC)return;
    try{
      this.ctx=new AC(); this.mg=this.ctx.createGain(); this.mg.connect(this.ctx.destination);
      this.sg=this.ctx.createGain(); this.sg.connect(this.ctx.destination); this.apply();
      this.nextT=this.ctx.currentTime+0.1; setInterval(()=>this.tick(),40);
    }catch(e){this.ctx=null;}
  },
  apply(){if(!this.ctx)return;this.mg.gain.value=this.music?0.15:0;this.sg.gain.value=this.sfx?0.42:0;},
  play(name){if(this.track===name)return;this.track=name;this.step=0;if(this.ctx)this.nextT=this.ctx.currentTime+0.15;},
  hz(m){return 440*Math.pow(2,(m-69)/12);},
  tick(){
    const c=this.ctx; if(!c)return;
    if(!this.track||!this.music||c.state!=='running'){this.nextT=Math.max(this.nextT,c.currentTime);return;}
    const tr=TRACKS[this.track]; if(!tr)return; const spb=30/tr.bpm;
    if(this.nextT<c.currentTime)this.nextT=c.currentTime+0.05;
    while(this.nextT<c.currentTime+0.2){
      const i=this.step%tr.mel.length, n=tr.mel[i];
      if(n)this.voice(n,this.nextT,spb*1.7,tr.wave,tr.wave==='square'?0.12:0.3);
      const b=tr.bass[i%tr.bass.length]; if(b)this.voice(b,this.nextT,spb*1.9,'sine',0.38);
      this.step++; this.nextT+=spb;
    }
  },
  voice(m,t,d,type,vol){const c=this.ctx,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=this.hz(m);
    g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+0.02);g.gain.exponentialRampToValueAtTime(0.0001,t+d);
    o.connect(g);g.connect(this.mg);o.start(t);o.stop(t+d+0.05);},
  tone(f1,f2,d,type,vol,dl=0){const c=this.ctx,t=c.currentTime+dl,o=c.createOscillator(),g=c.createGain();o.type=type;
    o.frequency.setValueAtTime(f1,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);
    g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.0001,t+d);o.connect(g);g.connect(this.sg);o.start(t);o.stop(t+d+0.03);},
  noise(d,f,q,vol,dl=0,f2){const c=this.ctx,t=c.currentTime+dl,len=Math.max(1,Math.floor(c.sampleRate*d));
    const buf=c.createBuffer(1,len,c.sampleRate),ch=buf.getChannelData(0);for(let i=0;i<len;i++)ch[i]=Math.random()*2-1;
    const s=c.createBufferSource();s.buffer=buf;const bq=c.createBiquadFilter();bq.type='bandpass';bq.frequency.setValueAtTime(f,t);
    if(f2)bq.frequency.exponentialRampToValueAtTime(f2,t+d);bq.Q.value=q;const g=c.createGain();g.gain.setValueAtTime(vol,t);
    g.gain.exponentialRampToValueAtTime(0.0001,t+d);s.connect(bq);bq.connect(g);g.connect(this.sg);s.start(t);s.stop(t+d+0.02);},
  fx(name){
    if(!this.ctx||!this.sfx||this.ctx.state!=='running')return;
    const t=(...a)=>this.tone(...a), n=(...a)=>this.noise(...a);
    switch(name){
      case 'move':t(520,0,.04,'square',.05);break;
      case 'select':t(700,0,.06,'square',.08);break;
      case 'confirm':t(660,0,.07,'square',.08);t(990,0,.1,'square',.08,.07);break;
      case 'cancel':t(500,320,.12,'square',.07);break;
      case 'error':t(240,180,.18,'square',.08);break;
      case 'till':n(.14,260,1.2,.9);t(120,70,.1,'sine',.3);break;
      case 'water':n(.4,1500,.7,.5,0,500);break;
      case 'plant':t(420,880,.13,'sine',.3);break;
      case 'harvest':[660,880,1320].forEach((f,i)=>t(f,0,.12,'triangle',.25,i*.07));break;
      case 'coin':t(1320,0,.08,'square',.07);t(1760,0,.16,'square',.07,.08);break;
      case 'cluck':t(900,620,.07,'square',.07);t(980,680,.08,'square',.07,.1);break;
      case 'moo':t(170,120,.65,'sawtooth',.1);break;
      case 'baa':t(340,300,.18,'sawtooth',.07);t(330,290,.25,'sawtooth',.07,.17);break;
      case 'pet':t(880,1320,.16,'sine',.22);t(1320,1760,.16,'sine',.15,.1);break;
      case 'splash':n(.35,900,.6,.6);break;
      case 'bite':t(1200,0,.05,'square',.12);t(1200,0,.05,'square',.12,.1);break;
      case 'catch':[523,659,784,1047].forEach((f,i)=>t(f,0,.16,'triangle',.28,i*.09));break;
      case 'fanfare':[523,659,784,1047,784,1047].forEach((f,i)=>t(f,0,.18,'triangle',.26,i*.11));break;
      case 'door':n(.07,220,2,.8);n(.07,200,2,.8,.12);break;
      case 'sleep':[784,659,523,392].forEach((f,i)=>t(f,0,.4,'sine',.2,i*.28));break;
      case 'firework':n(.7,500,.4,.18);t(200,60,.4,'sine',.1);break;
      case 'feed':n(.25,2400,.8,.35);t(600,800,.1,'triangle',.15,.1);break;
      case 'snow':n(.2,700,.8,.5);break;
      case 'bark':t(520,300,.09,'square',.08);t(560,320,.1,'square',.08,.14);break;
      case 'dig':n(.12,180,1.5,.9);t(90,60,.12,'sine',.35);n(.08,1400,2,.25,.08);break;
      case 'ride':t(880,0,.05,'triangle',.18);t(1175,0,.08,'triangle',.18,.06);break;
    }
  }
};
function loadSettings(){const s=store.get('xiaonong_settings');if(s){SND.music=s.music!==false;SND.sfx=s.sfx!==false;if(typeof DAY_LENS!=='undefined'&&DAY_LENS.includes(s.dayLen))DAY_LEN=s.dayLen;if(s.view3d&&typeof R3!=='undefined'){R3.on=true;R3.indoor=!!s.view3dIn;r3Load();}}}
function saveSettings(){store.set('xiaonong_settings',{music:SND.music,sfx:SND.sfx,dayLen:typeof DAY_LEN!=='undefined'?DAY_LEN:20,view3d:typeof R3!=='undefined'&&R3.on,view3dIn:typeof R3!=='undefined'&&R3.on&&R3.indoor});SND.apply();}

/* ================= 輸入：鍵盤＋觸控 ================= */
const Input={held:{up:0,down:0,left:0,right:0},order:[],q:[],
  press(b){SND.init();if(b in this.held){if(this.held[b])return;this.held[b]=1;this.order=this.order.filter(d=>d!==b);this.order.push(b);}this.q.push(b);},
  release(b){if(b in this.held){this.held[b]=0;this.order=this.order.filter(d=>d!==b);}},
  clear(){for(const k in this.held)this.held[k]=0;this.order=[];},
  dir(){return this.order[this.order.length-1]||null;}
};
const KEYMAP={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',Control:'O',z:'O',Z:'O',Alt:'X',x:'X',X:'X',Escape:'MENU'};
const typing=e=>!!(e.target&&e.target.closest&&e.target.closest('textarea,input'));
addEventListener('keydown',e=>{if(typing(e))return;const b=KEYMAP[e.key];if(!b)return;e.preventDefault();if(e.repeat)return;Input.press(b);},{capture:true});
addEventListener('keyup',e=>{if(typing(e))return;const b=KEYMAP[e.key];if(!b)return;e.preventDefault();Input.release(b);},{capture:true});
addEventListener('blur',()=>Input.clear());

/* 媽媽用羊毛織的衣服：每季 2 套，需要 羊毛×4 ＋ 1 個季節材料（材料決定花樣） */
const KNITS=[
  {s:0,mat:'flower',n:'小花毛衣',top:'#f7b6c8',bottom:'#6b8fd6',knit:'flower'},
  {s:0,mat:'strawberry',n:'草莓毛線裝',top:'#e5534b',bottom:'#5b4636',knit:'seeds',hat:'beanie',hatc:'#5fae55',topper:'leaf',nopom:true},
  {s:1,mat:'sunflower',n:'向日葵毛衣',top:'#ffd166',bottom:'#5c8a3a',knit:'sun'},
  {s:1,mat:'watermelon',n:'西瓜條紋毛衣',top:'#5fae55',bottom:'#e5534b',knit:'stripe',stripeC:'#2f7d3a'},
  {s:2,mat:'pumpkin',n:'南瓜毛衣',top:'#f28c28',bottom:'#5b4636',knit:'ribs',hat:'beanie',hatc:'#f28c28',topper:'stem',nopom:true},
  {s:2,mat:'mushroom',n:'蘑菇帽毛衣',top:'#c9a27a',bottom:'#6b4a33',knit:'plain',hat:'mush'},
  {s:3,mat:'pinecone',n:'松果毛衣',top:'#9b6a3c',bottom:'#4a5d7a',knit:'pine'},
  {s:3,mat:'orange',n:'橘子毛線裝',top:'#fff1d6',bottom:'#4a5d7a',knit:'dots',dotC:'#f28c28',hat:'beanie',hatc:'#f28c28',topper:'leaf',nopom:true},
];
const KNIT_BASE=OUTFITS.boy.length; // 10
for(const k of KNITS){OUTFITS.boy.push({...k});OUTFITS.girl.push({...k});OUTFIT_HINT.push(`${SEASON_EMOJI[k.s]}${SEASONS[k.s]}找媽媽做（羊毛×4＋${ITEMS[k.mat].n}）`);}
const WOOL_NEED=4;

Object.assign(ITEMS,{
  kite:{n:'風箏',cat:'other',price:0,noShip:true,e:'🪁'},
  mooncake:{n:'月餅',cat:'snack',price:4,e:'🥮',food:true},
  tangyuan:{n:'湯圓',cat:'snack',price:3,e:'🍡',food:true},
});
/* 村長送禮的節日 */
const GIFT_FEST={
  kite:{lines:['今天是「風箏節」！🪁\n你看，天上好多風箏！','送你一個風箏，可以放在家裡當收藏 🪁'],items:[['kite',1]]},
  melon:{lines:['今天是「西瓜節」！🍉\n夏天就是要吃西瓜！','送你 2 包西瓜種子，種在田裡吧 🌱'],items:[['seed_watermelon',2]]},
  moon:{lines:['今天是「中秋賞月」！🌕\n你看，月亮好圓好亮喔！','送你 2 個月餅，一起賞月吧 🥮'],items:[['mooncake',2]]},
  tangyuan:{lines:['今天是「湯圓節」！🍡\n吃湯圓，身體暖呼呼～','送你 2 碗湯圓 🍡'],items:[['tangyuan',2]]},
};
/* 在城鎮裡找東西的節日：藏 3 個，全部找到有獎金 */
const HUNT_FEST={
  egghunt:{n:'彩蛋',lines:['今天是「彩蛋節」！🥚','城鎮裡藏了 3 顆彩色的蛋，\n全部找到就有獎品喔！']},
  firefly:{n:'螢火蟲',lines:['今天是「螢火蟲之夜」！✨','城鎮裡有 3 隻螢火蟲在發光，\n走到牠前面按 O 就能找到喔！']},
  chestnut:{n:'大栗子',lines:['今天是「撿栗子節」！🌰','城鎮裡掉了 3 顆大栗子，\n全部撿起來就有獎品喔！']},
  gift:{n:'禮物盒',lines:['今天是「禮物節」！🎁','城鎮裡藏了 3 個禮物盒，\n全部找到就有驚喜喔！']},
};
const HUNT_PRIZE=8, FISHC_PRIZE=[8,5,3];
