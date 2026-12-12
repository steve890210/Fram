'use strict';
/* ================= 雲端存檔（Google Firebase） =================
   - 大人用 Google 帳號登入一次，之後每次存檔（包含睡覺自動存檔）都會同時上傳到雲端。
   - 換一台裝置：登入同一個 Google 帳號 →「☁️ 雲端存檔」→「從雲端讀取」。
   - 沒有網路時照常存在這台裝置裡，連上網路後再上傳。
   - 安全規則（在 Firebase 控制台設定）：每個人只能讀寫 users/<自己的 uid>/ 底下的資料。
   下面這段設定是公開的網頁設定，不是密碼。 */
const FB_CONFIG={apiKey:'AIzaSyDwSemZa438xsPZxLt8aJ-zQUThtJMkjpk',authDomain:'xiaonong-farm.firebaseapp.com',projectId:'xiaonong-farm',
  storageBucket:'xiaonong-farm.firebasestorage.app',messagingSenderId:'985414358188',appId:'1:985414358188:web:fea1d8e838d7bf808cfb09'};
const FB_VER='10.12.2';
const Cloud={ready:false,failed:false,user:null,loading:null,auth:null,db:null,
  load(){
    if(this.loading)return this.loading;
    this.loading=new Promise(res=>{const libs=['app','auth','firestore'];let i=0;
      const next=()=>{if(i>=libs.length){try{firebase.initializeApp(FB_CONFIG);this.auth=firebase.auth();this.db=firebase.firestore();
          this.db.enablePersistence({synchronizeTabs:true}).catch(()=>{});
          this.auth.onAuthStateChanged(u=>{this.user=u;});
          /* 先在背景載入 Google 登入小幫手，這樣按下登入時視窗能馬上打開，不會被手機擋掉 */
          this.auth.getRedirectResult().catch(()=>{});this.ready=true;}catch(e){console.warn(e);this.failed=true;}res(this.ready);return;}
        const s=document.createElement('script');s.src=`https://www.gstatic.com/firebasejs/${FB_VER}/firebase-${libs[i]}-compat.js`;
        s.onload=()=>{i++;next();};s.onerror=()=>{this.failed=true;this.loading=null;res(false);};document.head.appendChild(s);};
      next();});
    return this.loading;},
  async waitUser(){await this.load();if(!this.ready)return null;await new Promise(r=>{const off=this.auth.onAuthStateChanged(()=>{off();r();});});return this.user;},
  /* 一定要在手指點下去的同一瞬間呼叫（中間不能有 await），不然手機會把登入視窗當成廣告擋掉 */
  signIn(){if(!this.ready)return Promise.reject(Object.assign(new Error('no-net'),{code:'no-net'}));const p=new firebase.auth.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});
    return this.auth.signInWithPopup(p).then(r=>{this.user=r.user;return r.user;});},
  async signOut(){if(this.auth)await this.auth.signOut();this.user=null;},
  col(){return this.db.collection('users').doc(this.user.uid).collection('slots');},
  async upload(i,d){if(!this.user)return false;await this.col().doc(String(i)).set({data:JSON.stringify(d),savedAt:d.savedAt||Date.now(),
    year:d.year,season:d.season,day:d.day,money:d.money,gender:d.gender,outfit:d.outfit||0,ver:GAME_VERSION});return true;},
  async list(){const out={};const snap=await this.col().get();snap.forEach(doc=>{out[doc.id]=doc.data();});return out;},
  async remove(i){await this.col().doc(String(i)).delete();},
  /* 存檔後自動上傳；沒網路時 Firestore 會先排隊，連上網再送出 */
  autoUpload(i,d){if(!this.user)return;const p=this.upload(i,d);
    if(!navigator.onLine){toast('☁️ 現在沒網路，連上網路後會自動上傳');return;}
    Promise.race([p,wait(8000).then(()=>'slow')]).then(r=>{if(r==='slow')toast('☁️ 網路比較慢，稍後會自動上傳');else toast('☁️ 雲端也存好了');}).catch(()=>toast('☁️ 雲端上傳失敗，下次存檔會再試'));}
};
const fmtTime=ts=>{const d=new Date(ts);return `${d.getMonth()+1}/${d.getDate()} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;};
const cloudDesc=c=>`${c.gender==='boy'?'👦':'👧'} 第${c.year}年 ${SEASON_EMOJI[c.season]}${SEASON_SHORT[c.season]} ${c.day}日　${coin()}${c.money}`;
const maskMail=m=>m?m.replace(/^(.{2}).*(@.*)$/,'$1***$2'):'';

async function cloudMenu(){
  toast('☁️ 連線中…');const ok=await Cloud.load();if(ok)await Cloud.waitUser();
  if(!ok){SND.fx('error');toast('沒有網路，暫時連不到雲端');return;}
  UI.push(new Menu({title:'☁️ 雲端存檔',cols:2,
    head:()=>Cloud.user?`已登入：${Cloud.user.displayName||''}（${maskMail(Cloud.user.email)}）`:'登入 Google 帳號後，存檔會自動備份到雲端，換一台裝置也能接著玩',
    items:()=>Cloud.user?[{icon:'⬇️',label:'從雲端讀取',sub:'把雲端的進度拿到這台',k:'get'},{icon:'⬆️',label:'上傳到雲端',sub:'把這台的存檔放到雲端',k:'put'},
        {icon:'🗑️',label:'刪除雲端存檔',k:'del',danger:true},{icon:'🚪',label:'登出',k:'out'}]
      :[{icon:'🔑',label:'用 Google 登入',sub:'大人登入一次就好',k:'in'}],
    foot:()=>Cloud.user?'登入後，每次存檔（包含睡覺）都會自動上傳 ☁️':'網頁版和主畫面 App 都可以用同一個 Google 帳號登入',
    onSelect:async(x,i,m)=>{
      if(x.k==='in'){UI.push(new LoginScreen(async()=>{m.draw();
          const r=await ask(null,'登入成功！☁️\n要把這台裝置現在的存檔都上傳到雲端嗎？\n（雲端原本的同一格存檔會被蓋掉）',['上傳','先不要'],1);
          if(r===0)await uploadAll();m.draw();}));return;}
      if(x.k==='out'){const r=await ask(null,'要登出雲端存檔嗎？\n這台裝置的存檔不會不見。',['登出','不要'],1);if(r===0){await Cloud.signOut();toast('已登出');}m.draw();return;}
      if(x.k==='get')return cloudGet();if(x.k==='put')return cloudPut();if(x.k==='del')return cloudDel();}}));}
/* 登入畫面：用真正的按鈕，點下去的同一瞬間打開 Google 登入視窗 */
class LoginScreen{
  constructor(done){this.done=done;this.busy=false;}
  mount(){const el=this.el=document.createElement('div');el.className='panel';
    el.innerHTML=`<div class="ptitle"><span>🔑 用 Google 登入</span><span class="sp"></span><span class="pclose" role="button" aria-label="關閉">✕</span></div>
      <div class="login"><p>請大人按下面的按鈕，選擇 Google 帳號登入。<br>登入一次就好，之後存檔會自動備份到雲端 ☁️</p>
      <button type="button" class="gbtn" id="gLogin"><span class="g">G</span> 用 Google 帳號登入</button>
      <p class="lmsg" aria-live="polite"></p></div>`;
    uiRoot().appendChild(el);this.msg=el.querySelector('.lmsg');
    el.querySelector('#gLogin').addEventListener('click',()=>this.go());
    el.querySelector('.pclose').addEventListener('pointerdown',ev=>{ev.preventDefault();this.close();});}
  go(){if(this.busy)return;if(!Cloud.ready){this.msg.textContent='沒有網路，暫時連不到雲端';return;}
    this.busy=true;this.msg.classList.remove('err');this.msg.textContent='請在跳出來的視窗選擇 Google 帳號…';
    Cloud.signIn().then(()=>{SND.fx('fanfare');this.close();this.done&&this.done();})
      .catch(e=>{this.busy=false;console.warn(e);const c=e&&e.code||'';SND.fx('error');this.msg.classList.add('err');
        this.msg.textContent=c==='auth/popup-blocked'?'登入視窗被擋住了。請直接用手指點一下上面的按鈕再試一次。'
          :c==='auth/popup-closed-by-user'||c==='auth/cancelled-popup-request'?'登入取消了，可以再按一次。'
          :c==='auth/unauthorized-domain'?'這個網址還沒有被允許登入，請跟我說。'
          :'登入沒有成功，請確認有網路再試一次。（'+c+'）';});}
  input(b){if(b==='X'||b==='MENU')this.close();else if(b==='O')this.go();}
  close(){UI.pop(this);}
  unmount(){this.el.remove();}
}
async function uploadAll(){let n=0;for(const i of[1,2,3]){const d=readSlot(i);if(d){try{await Cloud.upload(i,d);n++;}catch(e){}}}toast(n?`上傳了 ${n} 個存檔 ☁️`:'這台沒有存檔可以上傳');}
async function fetchCloud(){toast('☁️ 讀取雲端…');try{return await Promise.race([Cloud.list(),wait(10000).then(()=>{throw new Error('timeout');})]);}
  catch(e){SND.fx('error');toast('讀不到雲端存檔，請確認有網路');return null;}}
async function cloudGet(){const cl=await fetchCloud();if(!cl)return;
  const it=await pickMenu({title:'⬇️ 從雲端讀取',cols:1,items:[1,2,3].map(i=>{const c=cl[i],l=readSlot(i);
    return{icon:c?'☁️':'📄',label:`雲端 存檔 ${i}`+(c?`（${fmtTime(c.savedAt)} 存的）`:''),sub:(c?cloudDesc(c):'（雲端是空的）')+`<br>這台：${l?slotDesc(l):'（空的）'}`,i,c,l,dis:!c,why:'雲端這一格是空的'};})});
  if(!it)return;
  const newer=it.l&&(it.l.savedAt||0)>(it.c.savedAt||0);
  const r=await ask(null,newer?`⚠️ 這台的存檔 ${it.i} 比雲端的還新喔！\n確定要用雲端的進度蓋掉嗎？`:`要用雲端的存檔 ${it.i} 開始玩嗎？`+(it.l?'\n（這台的存檔 '+it.i+' 會被換成雲端的）':''),newer?['蓋掉','不要']:['開始玩','不要'],1);
  if(r!==0)return;let d;try{d=JSON.parse(it.c.data);}catch(e){toast('雲端存檔壞掉了，讀不出來');return;}
  if(!store.set(SLOT_KEY(it.i),d)){toast('這個瀏覽器不能存資料');return;}
  SND.fx('fanfare');UI.clear();S=normalize(d);G.slot=it.i;enterGame();toast('已讀取雲端存檔 ☁️');}
async function cloudPut(){const cl=await fetchCloud();if(!cl)return;
  const it=await pickMenu({title:'⬆️ 上傳到雲端',cols:1,items:[1,2,3].map(i=>{const c=cl[i],l=readSlot(i);
    return{icon:l?charURL(playerLook(l.gender,l.outfit||0),'down'):'📄',label:`這台 存檔 ${i}`,sub:(l?slotDesc(l):'（空的）')+`<br>雲端：${c?cloudDesc(c)+'（'+fmtTime(c.savedAt)+'）':'（空的）'}`,i,c,l,dis:!l,why:'這一格是空的'};})});
  if(!it)return;
  if(it.c&&(it.c.savedAt||0)>(it.l.savedAt||0)){const r=await ask(null,`⚠️ 雲端的存檔 ${it.i} 比這台還新喔！\n確定要用這台的蓋掉雲端嗎？`,['蓋掉','不要'],1);if(r!==0)return;}
  try{await Promise.race([Cloud.upload(it.i,it.l),wait(10000).then(()=>{throw new Error('timeout');})]);SND.fx('confirm');toast(`存檔 ${it.i} 上傳好了 ☁️`);}
  catch(e){toast('上傳失敗，請確認有網路');}}
async function cloudDel(){const cl=await fetchCloud();if(!cl)return;
  const it=await pickMenu({title:'🗑️ 刪除雲端存檔',cols:1,items:[1,2,3].map(i=>{const c=cl[i];return{icon:c?'☁️':'📄',label:`雲端 存檔 ${i}`,sub:c?cloudDesc(c):'（空的）',i,dis:!c,why:'雲端這一格是空的'};})});
  if(!it)return;const r=await ask(null,`確定要刪除 雲端的存檔 ${it.i} 嗎？\n這台裝置的存檔不會被刪掉。`,['刪除','不要'],1);if(r!==0)return;
  try{await Cloud.remove(it.i);toast('已刪除雲端存檔');}catch(e){toast('刪除失敗，請確認有網路');}}
/* 開遊戲後在背景連線，讓已登入的人存檔時能自動上傳 */
setTimeout(()=>{if(navigator.onLine)Cloud.load();},1500);
addEventListener('online',()=>Cloud.load());
