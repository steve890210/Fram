'use strict';
/* =====================================================================
   v1.5／v1.6：3D 畫面（three.js）
   場景是立體積木風格，人物、動物、作物沿用原本的 2D 畫法，像紙片一樣直直站著。
   遊戲規則、存檔、選單都不變，只換掉「畫地圖」這一步。
   v1.6：所有地圖都能 3D。室內（家、店、雞舍、礦坑…）預設還是 2D，
   主選單「畫面」可以切成：2D → 3D（室內 2D）→ 全部 3D。
   ===================================================================== */
const R3={sMats:new Set(),on:false,indoor:false,ready:false,loading:null,failed:false,key:'',ents:new Map(),props:new Map(),fieldKey:'',gKey:''};
const r3MapOk=m=>!!m&&(!m.indoor||R3.indoor);
function r3Want(){return R3.on&&R3.ready&&!R3.failed&&G.mode==='game'&&!!S&&r3MapOk(G.map);}
function r3Load(){if(R3.ready)return Promise.resolve(true);if(R3.failed)return Promise.resolve(false);if(R3.loading)return R3.loading;
  R3.loading=new Promise(res=>{const s=document.createElement('script');s.src='js/lib/three.min.js';
    s.onload=()=>{try{r3Init();R3.ready=true;res(true);}catch(e){console.error(e);R3.failed=true;res(false);}};
    s.onerror=()=>{R3.loading=null;res(false);};document.head.appendChild(s);});
  return R3.loading;}

/* ---------- 共用小工具 ---------- */
let r3col,r3M,r3tex,r3canvas;
const R3V={h:16.4,d:15.4};          // 攝影機：從斜上方約 45 度看
function r3Init(){
  const cv3=document.createElement('canvas');cv3.id='cv3';cv3.hidden=true;$('#screen').insertBefore(cv3,$('#cv'));R3.cv=cv3;
  const R=new THREE.WebGLRenderer({canvas:cv3,antialias:true,powerPreference:'low-power'});
  R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R3.R=R;
  cv3.addEventListener('webglcontextlost',e=>{e.preventDefault();R3.failed=true;R3.cv.hidden=true;toast('3D 畫面暫停了，先換回 2D 喔');});
  const scene=new THREE.Scene();R3.scene=scene;
  R3.cam=new THREE.PerspectiveCamera(24,VW/VH,0.1,300);
  R3.hemi=new THREE.HemisphereLight(0xdff3ff,0x6b8f4e,0.62);scene.add(R3.hemi);
  const sun=new THREE.DirectionalLight(0xfff1d6,0.95);sun.castShadow=true;
  const small=Math.min(screen.width,screen.height)<600;sun.shadow.mapSize.set(small?1024:2048,small?1024:2048);
  Object.assign(sun.shadow.camera,{left:-15,right:15,top:15,bottom:-15,near:1,far:60});sun.shadow.bias=-0.0006;sun.shadow.normalBias=0.02;
  scene.add(sun);scene.add(sun.target);R3.sun=sun;
  r3col=c=>new THREE.Color(c);
  const mats={};
  r3M=(c,o={})=>{const k=c+JSON.stringify(o);return mats[k]||(mats[k]=o.flatShading?new THREE.MeshPhongMaterial({color:r3col(c),flatShading:true,shininess:6,specular:r3col('#222222')}):new THREE.MeshLambertMaterial({color:r3col(c),...o}));};
  r3tex=cnv=>{const t=new THREE.CanvasTexture(cnv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;};
  r3canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
  R3.TG={trunk:new THREE.CylinderGeometry(0.08,0.12,0.55,7),ball:new THREE.IcosahedronGeometry(0.4,1),dot:new THREE.SphereGeometry(0.05,6,5),
    blob:new THREE.CircleGeometry(0.3,20),sg:new THREE.DodecahedronGeometry(0.16,0),rock:new THREE.DodecahedronGeometry(1,0)};
  R3.blobM=new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0.22,depthWrite:false});
  R3.winM=new THREE.MeshPhongMaterial({color:r3col('#a8dcf5'),shininess:80,emissive:r3col('#ffcf66'),emissiveIntensity:0});
  R3.lampM=new THREE.MeshPhongMaterial({color:r3col('#fff4cc'),emissive:r3col('#ffd36b'),emissiveIntensity:0});
  r3Resize();}
function r3Resize(){if(!R3.R)return;const s=$('#screen'),w=s.clientWidth,h=s.clientHeight;if(!w||!h)return;
  R3.R.setPixelRatio(Math.min(1.5,window.devicePixelRatio||1));R3.R.setSize(w,h,false);R3.cam.aspect=w/h;R3.cam.updateProjectionMatrix();}
function r3Shadow(o){o.traverse(x=>{if(x.isMesh){x.castShadow=true;x.receiveShadow=true;}});return o;}
const r3h=(x,y)=>hash(Math.round(x*7),Math.round(y*13));

/* ---------- 立牌：直立的平面（不會往後倒進牆裡），依視角拉高一點 ---------- */
const R3_LEAN=1/Math.cos(Math.atan2(R3V.h,R3V.d))*0.82;
function r3Standee(map,w,h,foot){const g=new THREE.PlaneGeometry(w,h);g.translate(0,h/2-foot*h,0);
  const mt=new THREE.MeshBasicMaterial({map,transparent:true,alphaTest:0.08,side:THREE.DoubleSide});if(R3.tint)mt.color.copy(R3.tint);R3.sMats.add(mt);
  const me=new THREE.Mesh(g,mt);me.scale.y=R3_LEAN;me.userData.own=true;me.userData.tex=map;return me;}

/* ---------- 靜態場景：地面、水、樹、房子… ---------- */
function r3GroundPaint(m){const k=2,x=R3.gctx;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,R3.gc.width,R3.gc.height);x.scale(k,k);
  for(let y=0;y<m.h;y++)for(let i=0;i<m.w;i++){if(m.g[y][i]!=='w')drawTile(x,m,i,y);}
  if(typeof renderGroundExtra==='function')renderGroundExtra(x,m);
  for(const o of m.objs){if(r3Flat(o)&&!(o.when&&!o.when()))drawObj(x,o);}
  if(m.id==='town'&&festToday()==='flower')festFlowers(x);
  R3.gtex.needsUpdate=true;R3.gKey=r3GroundSig(m);}
// 地上會變的東西（鄰居的田有沒有澆水、礦坑挖過的洞）
function r3GroundSig(m){if(m.id==='east'&&S.nf)return S.nf.t.map(t=>t.w?1:0).join('');if(m.id==='cave'&&S.mine)return S.mine.dug.join('')+'|'+S.total;return '';}
function r3Ground(m){const c=r3canvas(m.w*T*2,m.h*T*2);R3.gc=c;R3.gctx=c.getContext('2d');R3.gtex=r3tex(c);r3GroundPaint(m);
  const g=new THREE.Mesh(new THREE.PlaneGeometry(m.w,m.h),new THREE.MeshLambertMaterial({map:R3.gtex,alphaTest:0.5}));g.userData.tex=R3.gtex;g.userData.own=true;
  g.rotation.x=-Math.PI/2;g.position.set(m.w/2,0,m.h/2);g.receiveShadow=true;return g;}
const r3OuterCol=m=>m.indoor?'#2b1e16':m.id==='mineout'?'#a99a7c':pal().g;
function r3Outer(m){const sh=new THREE.Shape();sh.moveTo(-60,-60);sh.lineTo(60,-60);sh.lineTo(60,60);sh.lineTo(-60,60);sh.closePath();
  const hole=new THREE.Path();hole.moveTo(0,0);hole.lineTo(0,m.h);hole.lineTo(m.w,m.h);hole.lineTo(m.w,0);hole.closePath();sh.holes.push(hole);
  const g=new THREE.Mesh(new THREE.ShapeGeometry(sh),new THREE.MeshLambertMaterial({color:r3col(r3OuterCol(m)),side:THREE.DoubleSide}));g.rotation.x=Math.PI/2;g.position.y=-0.005;g.receiveShadow=true;return g;}
function r3Water(m){const grp=new THREE.Group(),isW=(x,y)=>x>=0&&y>=0&&x<m.w&&y<m.h&&(m.g[y][x]==='w');
  const wm=new THREE.MeshPhongMaterial({color:r3col(S.season===3?'#bfe3f2':'#5fc3ec'),transparent:true,opacity:0.82,shininess:90,specular:r3col('#ffffff')});R3.waterM=wm;
  const bedG=new THREE.BoxGeometry(1,0.3,1),wG=new THREE.PlaneGeometry(1,1),bedM=r3M('#2f6f8f'),edgeM=r3M('#8a7a62');
  for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++){if(!isW(x,y))continue;
    const b=new THREE.Mesh(bedG,bedM);b.position.set(x+0.5,-0.38,y+0.5);grp.add(b);
    const w=new THREE.Mesh(wG,wm);w.rotation.x=-Math.PI/2;w.position.set(x+0.5,-0.12,y+0.5);w.receiveShadow=true;grp.add(w);
    for(const[dx,dy]of Object.values(DIRV)){if(isW(x+dx,y+dy))continue;
      const e=new THREE.Mesh(new THREE.BoxGeometry(dx?0.02:1,0.3,dy?0.02:1),edgeM);e.position.set(x+0.5+dx*0.5,-0.15,y+0.5+dy*0.5);grp.add(e);
      for(let i=0;i<3;i++){const t=(i+0.5)/3-0.5,s=new THREE.Mesh(R3.TG.sg,r3M(r3h(x+i,y)>0.5?'#b9b2a6':'#9e978b'));
        s.position.set(x+0.5+dx*0.55+(dx?0:t),0.03,y+0.5+dy*0.55+(dy?0:t));s.scale.setScalar(0.8+r3h(x*3+i,y)*0.6);s.rotation.y=x+i;grp.add(s);}}
    if(S.season<3&&r3h(x,y)<0.3){const l=new THREE.Mesh(new THREE.CircleGeometry(0.16,12,0.3,5.6),r3M('#5fae4f'));l.rotation.x=-Math.PI/2;l.position.set(x+0.3+r3h(y,x)*0.4,-0.1,y+0.4);grp.add(l);}}
  return r3Shadow(grp);}
function r3Tree(x,y){const g=new THREE.Group(),v=hash(x,y),s=0.85+v*0.3,P=pal(),[c1,c2]=P.tree,alt=S.season===2&&v>0.5?'#e58a3a':c1,TG=R3.TG,fl={flatShading:true};
  const tr=new THREE.Mesh(TG.trunk,r3M('#8a5a3b'));tr.position.y=0.27;g.add(tr);
  for(const[dx,dy,dz,r,c]of[[0,0.78,0,1,alt],[-0.22,0.62,0.08,0.7,c2],[0.24,0.64,-0.05,0.72,c2],[0.05,1.08,0.02,0.72,alt]]){
    const b=new THREE.Mesh(TG.ball,r3M(c,fl));b.position.set(dx,dy,dz);b.scale.setScalar(r);g.add(b);}
  if(S.season===0&&v>0.4)for(let i=0;i<7;i++){const d=new THREE.Mesh(TG.dot,r3M('#ffc4dc'));const a=i*0.9+v*6;d.position.set(Math.cos(a)*0.36,0.7+Math.sin(i*2.1)*0.25,Math.sin(a)*0.36);g.add(d);}
  if(S.season===3){const sn=new THREE.Mesh(TG.ball,r3M('#ffffff',fl));sn.scale.set(0.62,0.3,0.62);sn.position.y=1.3;g.add(sn);}
  g.scale.setScalar(s);g.rotation.y=v*6.28;g.position.set(x+0.5,0,y+0.5);return r3Shadow(g);}
function r3Bush(x,y){const g=new THREE.Group(),P=pal();for(const[dx,dz,r]of[[-0.15,0,0.62],[0.16,0.05,0.55],[0,-0.12,0.5]]){const b=new THREE.Mesh(R3.TG.ball,r3M(P.tree[1],{flatShading:true}));b.scale.set(r,r*0.8,r);b.position.set(dx,0.22,dz);g.add(b);}
  if(S.season<2)for(let i=0;i<4;i++){const d=new THREE.Mesh(R3.TG.dot,r3M(['#ff8fab','#fff'][i%2]));d.position.set(Math.cos(i*1.6)*0.25,0.34,Math.sin(i*1.6)*0.2);g.add(d);}
  if(S.season===3){const sn=new THREE.Mesh(R3.TG.ball,r3M('#ffffff',{flatShading:true}));sn.scale.set(0.55,0.2,0.5);sn.position.y=0.42;g.add(sn);}
  g.position.set(x+0.5,0,y+0.5);return r3Shadow(g);}
function r3Flowers(o){const g=new THREE.Group();if(S.season===3)return g;const stem=new THREE.CylinderGeometry(0.012,0.012,0.18,4),head=new THREE.SphereGeometry(0.055,7,5);
  const cs=['#ff8fab','#ffd166','#ffffff','#b28dff','#ff6b6b'];
  for(let j=0;j<o.h;j++)for(let i=0;i<o.w;i++)for(let k=0;k<5;k++){const hx=hash(o.x+i+k*7,o.y+j),hz=hash(o.y+j+k*5,o.x+i);
    const px=o.x+i+0.15+hx*0.7,pz=o.y+j+0.15+hz*0.7;const s=new THREE.Mesh(stem,r3M('#5a9a3c'));s.position.set(px,0.09,pz);g.add(s);
    const h=new THREE.Mesh(head,r3M(cs[(i+j+k)%5]));h.position.set(px,0.19,pz);g.add(h);}
  return r3Shadow(g);}
const R3_EMO={};
function r3EmojiTex(e,bg){const ck=e+'|'+(bg||'');if(R3_EMO[ck])return R3_EMO[ck];const c=r3canvas(128,128),x=c.getContext('2d');if(bg){x.fillStyle=bg;x.beginPath();x.roundRect?x.roundRect(8,20,112,88,18):x.rect(8,20,112,88);x.fill();x.strokeStyle='#8a5a3b';x.lineWidth=8;x.stroke();}
  x.font='72px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(e,64,68);return R3_EMO[ck]=r3tex(c);}
function r3Building(o){const g=new THREE.Group();const W=o.w,D=o.h-0.35,H=0.75+o.h*0.18;
  const wall=r3M(o.wall),roof=r3M(o.roof,{flatShading:true}),dark=r3M('#'+r3col(o.roof).offsetHSL(0,0,-0.18).getHexString());
  const body=new THREE.Mesh(new THREE.BoxGeometry(W-0.1,H,D),wall);body.position.set(W/2,H/2,o.h-D/2);g.add(body);
  const rh=0.85+W*0.14,sh=new THREE.Shape();sh.moveTo(-D/2-0.25,0);sh.lineTo(D/2+0.25,0);sh.lineTo(0,rh);sh.closePath();
  const rg=new THREE.ExtrudeGeometry(sh,{depth:W-0.1,bevelEnabled:false});rg.rotateY(Math.PI/2);
  const gab=new THREE.Mesh(rg,wall);gab.position.set(0.05,H,o.h-D/2);g.add(gab);
  // 兩片斜屋頂＋一排排瓦片
  const half=D/2+0.32,len=Math.hypot(half,rh)+0.06,ang=Math.atan2(rh,half);
  for(const sd of[1,-1]){const sl=new THREE.Group();const pl=new THREE.Mesh(new THREE.BoxGeometry(W+0.3,0.09,len),roof);pl.position.z=len/2;sl.add(pl);
    for(let i=1;i<5;i++){const st=new THREE.Mesh(new THREE.BoxGeometry(W+0.32,0.05,0.07),dark);st.position.set(0,0.06,len*i/5);sl.add(st);}
    sl.position.set(W/2,H+rh,o.h-D/2);sl.rotation.x=sd>0?ang:Math.PI-ang;if(sd<0)sl.rotation.z=Math.PI;g.add(sl);}
  const ridge=new THREE.Mesh(new THREE.BoxGeometry(W+0.36,0.12,0.16),dark);ridge.position.set(W/2,H+rh+0.04,o.h-D/2);g.add(ridge);
  if(S.season===3){const sn=new THREE.Mesh(new THREE.BoxGeometry(W+0.34,0.1,0.5),r3M('#ffffff'));sn.position.set(W/2,H+rh+0.08,o.h-D/2);g.add(sn);}
  const front=o.h+0.005;
  if(o.door){const dx=o.door[0]-o.x+0.5;const dw=o.barnDoor?1.3:0.56,dh=o.barnDoor?H*0.8:0.82;
    const d=new THREE.Mesh(new THREE.BoxGeometry(dw,dh,0.06),r3M(o.barnDoor?'#8a3b30':'#8a5a3b'));d.position.set(dx,dh/2,front);g.add(d);
    if(o.barnDoor){for(const r of[1,-1]){const b=new THREE.Mesh(new THREE.BoxGeometry(dw*1.15,0.06,0.07),r3M('#f3e6cf'));b.position.set(dx,dh/2,front+0.02);b.rotation.z=Math.atan2(dh,dw)*r;g.add(b);}}
    else{const k=new THREE.Mesh(new THREE.SphereGeometry(0.035,6,5),r3M('#f2c14e'));k.position.set(dx+0.18,0.42,front+0.05);g.add(k);
      const st=new THREE.Mesh(new THREE.BoxGeometry(0.8,0.06,0.3),r3M('#c9b79c'));st.position.set(dx,0.03,front+0.15);g.add(st);}
    if(o.sign){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:r3EmojiTex(o.sign,'#fff6df')}));s.scale.set(0.42,0.42,1);s.position.set(dx,dh+0.28,front+0.1);g.add(s);}}
  for(const wx of o.windows||[]){const cx=wx+0.6;const fr=new THREE.Mesh(new THREE.BoxGeometry(0.62,0.5,0.05),r3M('#ffffff'));fr.position.set(cx,H*0.58,front);g.add(fr);
    const gl=new THREE.Mesh(new THREE.BoxGeometry(0.5,0.38,0.06),R3.winM);gl.position.set(cx,H*0.58,front+0.01);g.add(gl);
    const cr=new THREE.Mesh(new THREE.BoxGeometry(0.04,0.38,0.07),r3M('#ffffff'));cr.position.set(cx,H*0.58,front+0.02);g.add(cr);
    if(o.flowerbox){const fb=new THREE.Mesh(new THREE.BoxGeometry(0.66,0.12,0.16),r3M('#a0693f'));fb.position.set(cx,H*0.58-0.32,front+0.08);g.add(fb);
      for(let i=0;i<4;i++){const f=new THREE.Mesh(R3.TG.dot,r3M(['#ff6b6b','#ffd166','#ff8fab','#ffffff'][i]));f.scale.setScalar(1.3);f.position.set(cx-0.22+i*0.15,H*0.58-0.22,front+0.1);g.add(f);}}}
  if(o.chimney){const ch=new THREE.Mesh(new THREE.BoxGeometry(0.3,0.7,0.3),r3M('#9a6b55'));ch.position.set(W*0.78,H+rh*0.6,o.h-D*0.65);g.add(ch);}
  g.position.set(o.x,0,o.y);return r3Shadow(g);}
function r3Shipbox(o){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(0.8,0.48,0.6),r3M('#b07a45'));b.position.y=0.24;g.add(b);
  const lid=new THREE.Mesh(new THREE.BoxGeometry(0.86,0.08,0.66),r3M('#8a5a3b'));lid.position.y=0.52;g.add(lid);
  for(const dx of[-0.25,0.25]){const p=new THREE.Mesh(new THREE.BoxGeometry(0.05,0.48,0.62),r3M('#8a5a3b'));p.position.set(dx,0.24,0);g.add(p);}
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:r3EmojiTex('💰')}));s.scale.set(0.4,0.4,1);s.position.set(0,0.82,0);g.add(s);R3.coin=s;
  g.position.set(o.x+0.5,0,o.y+0.5);return r3Shadow(g);}
function r3Sign(o){const g=new THREE.Group();const p=new THREE.Mesh(new THREE.BoxGeometry(0.08,0.6,0.08),r3M('#8a5a3b'));p.position.y=0.3;g.add(p);
  const side=r3M('#c9965c'),face=new THREE.MeshLambertMaterial({map:r3EmojiTex(o.e||'📋','#e8c28a')});
  const b=new THREE.Mesh(new THREE.BoxGeometry(0.62,0.42,0.06),[side,side,side,side,face,side]);b.position.y=0.66;g.add(b);g.position.set(o.x+0.5,0,o.y+0.6);return r3Shadow(g);}
/* ---------- v1.6：其他地圖的東西 ---------- */
function r3Rock(x,y,big){const g=new THREE.Group(),v=hash(x,y),fl={flatShading:true};
  const a=new THREE.Mesh(R3.TG.rock,r3M(v>0.5?'#a7a9ac':'#9c9890',fl));a.scale.set(0.42,0.3,0.38).multiplyScalar(big?1.25:1);a.position.y=0.18;a.rotation.y=v*6;g.add(a);
  const b=new THREE.Mesh(R3.TG.rock,r3M('#c4c6c9',fl));b.scale.set(0.2,0.16,0.2);b.position.set(0.22,0.1,0.15);g.add(b);
  if(S.season===3){const sn=new THREE.Mesh(R3.TG.ball,r3M('#ffffff',fl));sn.scale.set(0.5,0.14,0.45);sn.position.y=0.36;g.add(sn);}
  g.position.set(x+0.5,0,y+0.5);return r3Shadow(g);}
function r3Lamp(o){const g=new THREE.Group();const p=new THREE.Mesh(new THREE.CylinderGeometry(0.04,0.06,1.25,8),r3M('#4a4f57'));p.position.y=0.62;g.add(p);
  const cap=new THREE.Mesh(new THREE.ConeGeometry(0.2,0.14,4),r3M('#4a4f57'));cap.position.y=1.5;cap.rotation.y=Math.PI/4;g.add(cap);
  const l=new THREE.Mesh(new THREE.BoxGeometry(0.2,0.24,0.2),R3.lampM);l.position.y=1.32;g.add(l);
  g.position.set(o.x+0.5,0,o.y+0.5);return r3Shadow(g);}
function r3Bench(o){const g=new THREE.Group(),wd=r3M('#b97d4a'),dk=r3M('#6b4a33');
  const seat=new THREE.Mesh(new THREE.BoxGeometry(0.9,0.06,0.3),wd);seat.position.set(0,0.3,0.05);g.add(seat);
  const back=new THREE.Mesh(new THREE.BoxGeometry(0.9,0.22,0.05),r3M('#a0693f'));back.position.set(0,0.48,-0.12);g.add(back);
  for(const dx of[-0.38,0.38]){const l=new THREE.Mesh(new THREE.BoxGeometry(0.06,0.3,0.3),dk);l.position.set(dx,0.15,0);g.add(l);}
  g.position.set(o.x+0.5,0,o.y+0.5);return r3Shadow(g);}
function r3Fountain(o){const g=new THREE.Group(),fz=S.season===3,st=r3M('#cfd8dc'),st2=r3M('#b8c2c8');
  const b=new THREE.Mesh(new THREE.CylinderGeometry(0.95,1,0.3,24,1,true),st2);b.position.y=0.15;g.add(b);
  const rim=new THREE.Mesh(new THREE.TorusGeometry(0.95,0.06,6,28),st);rim.rotation.x=Math.PI/2;rim.position.y=0.3;g.add(rim);
  const wm=new THREE.MeshPhongMaterial({color:r3col(fz?'#d4ecf7':'#7cc7ef'),shininess:90,specular:r3col('#ffffff')});
  const w=new THREE.Mesh(new THREE.CircleGeometry(0.93,24),wm);w.rotation.x=-Math.PI/2;w.position.y=0.22;g.add(w);
  const col=new THREE.Mesh(new THREE.CylinderGeometry(0.1,0.14,0.8,10),st);col.position.y=0.55;g.add(col);
  const bowl=new THREE.Mesh(new THREE.CylinderGeometry(0.34,0.16,0.12,16),st);bowl.position.y=0.95;g.add(bowl);
  const w2=new THREE.Mesh(new THREE.CircleGeometry(0.3,16),wm);w2.rotation.x=-Math.PI/2;w2.position.y=1.015;g.add(w2);
  if(!fz){const sp=new THREE.Mesh(new THREE.SphereGeometry(0.09,8,6),new THREE.MeshPhongMaterial({color:r3col('#bfe8ff'),transparent:true,opacity:0.8}));sp.position.y=1.12;g.add(sp);R3.spout=sp;}
  g.position.set(o.x+o.w/2,0,o.y+o.h/2);return r3Shadow(g);}
function r3Cave(o){const g=new THREE.Group(),fl={flatShading:true};
  for(let j=0;j<o.h;j++)for(let i=0;i<o.w;i++){const v=hash(o.x+i,o.y+j),r=0.7+v*0.35,b=new THREE.Mesh(R3.TG.rock,r3M(v>0.5?'#8c8178':'#7d726a',fl));
    b.scale.set(r,r*(1.1+(o.h-j)*0.25),r);b.position.set(i+0.5,0.35+(o.h-j)*0.12,j+0.5);b.rotation.y=v*5;g.add(b);}
  const dx=o.door[0]-o.x+0.5;const hole=new THREE.Mesh(new THREE.BoxGeometry(1,1,0.5),r3M('#1e1814'));hole.position.set(dx,0.5,o.h-0.05);g.add(hole);
  const top=new THREE.Mesh(new THREE.CylinderGeometry(0.5,0.5,0.5,16,1,false,0,Math.PI),r3M('#1e1814'));top.rotation.z=Math.PI/2;top.rotation.y=Math.PI/2;top.position.set(dx,1,o.h-0.05);g.add(top);
  for(const s of[-1,1]){const p=new THREE.Mesh(new THREE.BoxGeometry(0.1,1.1,0.1),r3M('#8a5a3b'));p.position.set(dx+s*0.55,0.55,o.h+0.22);g.add(p);}
  const bm=new THREE.Mesh(new THREE.BoxGeometry(1.3,0.1,0.12),r3M('#8a5a3b'));bm.position.set(dx,1.12,o.h+0.22);g.add(bm);
  g.position.set(o.x,0,o.y);return r3Shadow(g);}
// 室內家具
function r3Table(o){const g=new THREE.Group(),W=o.w-0.15;const t=new THREE.Mesh(new THREE.BoxGeometry(W,0.08,0.7),r3M('#c98b55'));t.position.y=0.5;g.add(t);
  for(const sx of[-1,1])for(const sz of[-1,1]){const l=new THREE.Mesh(new THREE.BoxGeometry(0.07,0.5,0.07),r3M('#8a5a3b'));l.position.set(sx*(W/2-0.08),0.25,sz*0.27);g.add(l);}
  g.position.set(o.x+o.w/2,0,o.y+0.5);return r3Shadow(g);}
function r3Bed(o){const g=new THREE.Group(),L=o.h-0.1;const f=new THREE.Mesh(new THREE.BoxGeometry(0.88,0.28,L),r3M('#a0693f'));f.position.y=0.14;g.add(f);
  const hb=new THREE.Mesh(new THREE.BoxGeometry(0.88,0.6,0.08),r3M('#8a5a3b'));hb.position.set(0,0.3,-L/2+0.04);g.add(hb);
  const pl=new THREE.Mesh(new THREE.BoxGeometry(0.66,0.1,0.32),r3M('#ffffff'));pl.position.set(0,0.33,-L/2+0.3);g.add(pl);
  const bl=new THREE.Mesh(new THREE.BoxGeometry(0.84,0.08,L*0.62),r3M('#7fb7e6'));bl.position.set(0,0.32,L/2-L*0.31-0.02);g.add(bl);
  g.position.set(o.x+0.5,0,o.y+o.h/2);return r3Shadow(g);}
function r3Counter(o){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(o.w,0.55,0.62),r3M('#c98b55'));b.position.y=0.275;g.add(b);
  const t=new THREE.Mesh(new THREE.BoxGeometry(o.w+0.06,0.06,0.7),r3M('#e2b07a'));t.position.y=0.58;g.add(t);
  (o.goods||[]).forEach((e,i)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:r3EmojiTex(e)}));s.scale.set(0.42,0.42,1);s.position.set(-o.w/2+0.8+i*(o.w-1.6)/Math.max(1,o.goods.length-1),0.8,0);g.add(s);});
  g.position.set(o.x+o.w/2,0,o.y+0.45);return r3Shadow(g);}
function r3Crate(o){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(0.8,0.5,0.66),r3M('#b5793f'));b.position.y=0.25;g.add(b);
  const s1=new THREE.Mesh(new THREE.BoxGeometry(0.82,0.05,0.68),r3M('#8a5a3b'));s1.position.y=0.27;g.add(s1);
  if(o.e){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:r3EmojiTex(o.e)}));s.scale.set(0.46,0.46,1);s.position.y=0.66;g.add(s);}
  g.position.set(o.x+0.5,0,o.y+0.5);return r3Shadow(g);}
function r3Hay(o){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(o.w*0.9,0.5,0.75),r3M('#e9cf6a',{flatShading:true}));b.position.y=0.25;g.add(b);
  for(let i=0;i<3;i++){const s=new THREE.Mesh(new THREE.BoxGeometry(o.w*0.92,0.04,0.04),r3M('#c9ad44'));s.position.set(0,0.12+i*0.14,0.38);g.add(s);}
  g.position.set(o.x+o.w/2,0,o.y+0.5);return r3Shadow(g);}

function r3Tank(o){const g=new THREE.Group(),L=o.h-0.15;const st=new THREE.Mesh(new THREE.BoxGeometry(0.8,0.3,L),r3M('#8a5a3b'));st.position.y=0.15;g.add(st);
  const gl=new THREE.Mesh(new THREE.BoxGeometry(0.72,0.7,L-0.1),new THREE.MeshPhongMaterial({color:r3col('#7cc7ef'),transparent:true,opacity:0.55,shininess:90}));gl.position.y=0.65;g.add(gl);
  ['🐟','🐠'].forEach((e,i)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:r3EmojiTex(e)}));s.scale.set(0.34,0.34,1);s.position.set(i?0.1:-0.1,0.6+i*0.15,(i-0.5)*0.6);g.add(s);});
  g.position.set(o.x+0.5,0,o.y+o.h/2);return r3Shadow(g);}
function r3ShutOut(o){const[e]=signText(o.who),s=new THREE.Sprite(new THREE.SpriteMaterial({map:r3EmojiTex(e,'#fff6df')}));s.scale.set(0.5,0.5,1);s.position.set(o.x+0.5,1.05,o.y+1.12);return s;}
// 還沒做成 3D 的東西：用原本的 2D 圖做成立牌
function r3Fallback(o){if(o.k==='none')return null;const pw=(o.w+2)*T,ph=(o.h+3)*T,k=2,c=r3canvas(pw*k,ph*k),x=c.getContext('2d');x.scale(k,k);x.translate(-(o.x-1)*T,-(o.y-2)*T);
  try{drawObj(x,o);}catch(e){return null;}
  const me=r3Standee(r3tex(c),o.w+2,o.h+3,0.98/(o.h+3));me.position.set(o.x+o.w/2,0,o.y+o.h-0.05);return me;}
function r3Obj(o,m){switch(o.k){case 'tree':return r3Tree(o.x,o.y);case 'bush':return r3Bush(o.x,o.y);case 'building':return r3Building(o);
  case 'shipbox':return r3Shipbox(o);case 'sign':return r3Sign(o);case 'flowers':return r3Flowers(o);
  case 'rock':return r3Rock(o.x,o.y);case 'lamp':return r3Lamp(o);case 'bench':return r3Bench(o);case 'fountain':return r3Fountain(o);case 'cave':return r3Cave(o);
  case 'table':return r3Table(o);case 'bed':return r3Bed(o);case 'counter':return r3Counter(o);case 'crate':return r3Crate(o);case 'hay':return r3Hay(o);case 'tank':return r3Tank(o);case 'shutsign':return o.out?r3ShutOut(o):r3Fallback(o);
  default:return r3Fallback(o);}}

/* ---------- 室內：後牆（窗戶、月曆貼在牆上）、左右牆、前面矮牆 ---------- */
const R3_WALLH=1.6;
const R3_FLAT=new Set(['sandbox']);   // 平放在地上的東西（2D 圖直接畫進地面）
const r3Flat=o=>o.flat||R3_FLAT.has(o.k);
const r3OnWall=(m,o)=>m.indoor&&o.y<=1&&!o.solid;
function r3Room(m){const g=new THREE.Group(),H=R3_WALLH,k=2,c=r3canvas(m.w*T*k,H*T*k),x=c.getContext('2d');x.scale(k,k);
  x.fillStyle=m.wall;x.fillRect(0,0,m.w*T,H*T);x.fillStyle='rgba(255,255,255,.22)';for(let i=0;i<m.w;i++){x.fillRect(i*T+4,0,6,H*T-8);x.fillRect(i*T+20,0,6,H*T-8);}
  x.fillStyle='#a8774c';x.fillRect(0,H*T-8,m.w*T,8);x.fillStyle='rgba(0,0,0,.12)';x.fillRect(0,0,m.w*T,4);
  x.save();x.translate(0,(H-1.3)*T-T);for(const o of m.objs)if(r3OnWall(m,o)&&!(o.when&&!o.when())){try{drawObj(x,o);}catch(e){}}x.restore();
  const tx=r3tex(c),top=r3M(m.id==='cave'?'#3e352f':'#6a462d'),side=r3M('#'+r3col(m.wall).offsetHSL(0,0,-0.12).getHexString());
  const face=new THREE.MeshLambertMaterial({map:tx});
  const back=new THREE.Mesh(new THREE.BoxGeometry(m.w,H,2),[side,side,top,top,face,side]);back.position.set(m.w/2,H/2,1);back.userData.tex=tx;back.userData.own=true;g.add(back);
  for(const sx of[0.5,m.w-0.5]){const s=new THREE.Mesh(new THREE.BoxGeometry(1,H,m.h-2),[side,side,top,top,side,side]);s.position.set(sx,H/2,2+(m.h-2)/2);g.add(s);}
  const dx=m.entry[0],fh=0.32,fm=r3M('#5b3c27');
  for(const[a,b]of[[1,dx],[dx+1,m.w-1]]){if(b<=a)continue;const f=new THREE.Mesh(new THREE.BoxGeometry(b-a,fh,1),[fm,fm,top,fm,fm,fm]);f.position.set((a+b)/2,fh/2,m.h-0.5);g.add(f);}
  return r3Shadow(g);}

/* ---------- 節日：廣場上的彩旗 ---------- */
function r3Bunting(){const g=new THREE.Group(),cols=['#ff6b6b','#ffd166','#7bdff2','#9ef01a','#b28dff'],a=new THREE.Vector3(8.5,1.45,7.5),b=new THREE.Vector3(17.5,1.45,7.5);
  const pts=[];for(let i=0;i<=20;i++){const t=i/20;pts.push(new THREE.Vector3(lerp(a.x,b.x,t),a.y-Math.sin(t*Math.PI)*0.35,a.z));}
  g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:0x6b4a33})));
  const sh=new THREE.Shape();sh.moveTo(-0.13,0);sh.lineTo(0.13,0);sh.lineTo(0,-0.26);sh.closePath();const fg=new THREE.ShapeGeometry(sh);
  for(let i=0;i<12;i++){const t=(i+0.5)/12,f=new THREE.Mesh(fg,new THREE.MeshLambertMaterial({color:r3col(cols[i%5]),side:THREE.DoubleSide}));f.position.set(lerp(a.x,b.x,t),a.y-Math.sin(t*Math.PI)*0.35,a.z);g.add(f);}
  return g;}

function r3Dispose(root){root.traverse(o=>{if(o.geometry&&!o.userData.keepGeo&&!Object.values(R3.TG).includes(o.geometry))o.geometry.dispose();if(o.userData.tex&&!o.userData.keepTex)o.userData.tex.dispose();if(o.userData.own&&o.material&&!Array.isArray(o.material)){R3.sMats.delete(o.material);o.material.dispose();}});}
function r3Build(m){if(R3.world){R3.scene.remove(R3.world);r3Dispose(R3.world);R3.sMats.clear();}
  for(const e of R3.ents.values())R3.scene.remove(e.mesh,e.blob);R3.ents.clear();R3.props.clear();R3.coin=null;R3.spout=null;R3.field=null;R3.fieldKey='';R3.cropKeep=null;
  const w=new THREE.Group();w.add(r3Outer(m),r3Ground(m),r3Water(m));
  if(m.indoor)w.add(r3Room(m));
  for(const o of m.objs){if(o.when&&!o.when())continue;if(r3Flat(o)||r3OnWall(m,o))continue;const me=r3Obj(o,m);if(me)w.add(me);}
  if(m.id==='town'&&festToday())w.add(r3Bunting());
  // 地圖外面多種幾排樹（礦山上面和左邊是石頭），看起來像森林
  if(!m.indoor){const gate=new Set();for(const k of Object.keys(m.warps)){const[x,y]=k.split(',').map(Number);gate.add(x+','+y);}
    for(let y=-4;y<m.h+4;y++)for(let x=-4;x<m.w+4;x++){if(x>=0&&y>=0&&x<m.w&&y<m.h)continue;
      const nx=clamp(x,0,m.w-1),ny=clamp(y,0,m.h-1);if(gate.has(nx+','+ny)&&(x===nx||y===ny)&&Math.abs(x-nx)+Math.abs(y-ny)<5)continue;
      if(hash(x+99,y+7)<0.55)w.add(m.id==='mineout'&&(y<0||x<0)?r3Rock(x,y,true):r3Tree(x,y));}}
  R3.world=w;R3.scene.add(w);R3.key=r3Key(m);}
// 這些東西變了就重蓋場景（季節、節日、飼料槽、魚拓）
const r3Key=m=>[m.id,S.season,festToday()||'',m.id==='coop'?S.coopFed:m.id==='barn'?S.barnFed:'',m.id==='ecoop'||m.id==='ebarn'?S.nb[(m.id==='ecoop'?'coop':'barn')+'Day']===S.total:'',m.id==='fishH'?S.rubbings.length:'',m.objs.map(o=>o.when?(o.when()?1:0):'').join('')].join('|');

/* ---------- 會變的小東西：雞蛋、山上的採集物、鄰居的菜、節日裝飾和尋寶 ---------- */
function r3PropList(m){const L=[];
  if(m.id==='coop')for(const e of S.eggs)L.push({k:'egg'+e,x:e[0],y:e[1],d:c=>drawEgg(c,e[0]*T+16,e[1]*T+24)});
  if(m.id==='mountain')for(const fr of S.forage)L.push({k:'fo'+fr.x+','+fr.y+fr.id,x:fr.x,y:fr.y,d:c=>{ell(c,fr.x*T+16,fr.y*T+27,8,3,'rgba(0,0,0,.15)');drawItem(c,fr.id,fr.x*T+16,fr.y*T+16,20);}});
  if(m.id==='east'&&S.nf)S.nf.t.forEach((t,k)=>{const fx=NF.x+k%NF.w,fy=NF.y+Math.floor(k/NF.w),days=CROPS[t.c].days,st=t.g>=days?3:t.g===0?0:(t.g/days<0.5?1:2);
    L.push({k:`nf${k}|${t.c}|${st}`,x:fx,y:fy,d:c=>drawCrop(c,fx,fy,{s:1,c:t.c,g:t.g,r:t.g>=days,w:t.w})});});
  if(m.id==='town'){const f=festToday();
    if(f&&FEST_DECO[f])for(const[x,y]of FEST_DECO_AT)L.push({k:'fd'+x+','+y+f,x,y,d:c=>emo(c,FEST_DECO[f],x*T+16,y*T+18,18)});
    if(S.hunt&&S.hunt.key===festKey()&&HUNT_FEST[f])S.hunt.spots.forEach((s,i)=>{if(!s[2])L.push({k:'hu'+i+f+s[0]+','+s[1],x:s[0],y:s[1],d:c=>drawHunt(c,f,s[0]*T+16,s[1]*T+18,i)});});}
  return L;}
function r3Props(m){const L=r3PropList(m),seen=new Set();
  for(const p of L){seen.add(p.k);if(R3.props.has(p.k))continue;
    const k=2,c=r3canvas(2*T*k,2*T*k),x=c.getContext('2d');x.scale(k,k);x.translate(-(p.x-0.5)*T,-(p.y-1)*T);try{p.d(x);}catch(e){}
    const me=r3Standee(r3tex(c),2,2,0.06);me.position.set(p.x+0.5,0,p.y+0.6);R3.world.add(me);R3.props.set(p.k,me);}
  for(const[k,me]of R3.props)if(!seen.has(k)){R3.world.remove(me);r3Dispose(me);R3.props.delete(k);}}

/* ---------- 田：一格一格凸起來的土，作物是立牌 ---------- */
const R3_SOIL={};
function r3SoilMat(t){const k=(t.s||0)+(t.w?'w':'d')+S.season;if(!R3_SOIL[k]){const c=r3canvas(64,64),x=c.getContext('2d');x.scale(2,2);drawFieldTile(x,0,0,t);R3_SOIL[k]=new THREE.MeshLambertMaterial({map:r3tex(c)});}return R3_SOIL[k];}
const R3_CROP={};
function r3CropTex(t,fx,fy){const k=`${t.c}|${t.s}|${t.r?3:t.g===0?0:(t.g/CROPS[t.c].days<0.5?1:2)}|${S.season}`;if(R3_CROP[k])return R3_CROP[k];
  const c=r3canvas(64,80),x=c.getContext('2d');x.scale(2,2);x.translate(-fx*T,13-fy*T);drawCrop(x,fx,fy,t);return R3_CROP[k]=r3tex(c);}
function r3FieldSync(m){if(m.id!=='farm')return;const key=S.field.map(t=>`${t.s}${t.c||''}${t.g}${t.w?1:0}${t.r?1:0}`).join(',')+S.season;if(key===R3.fieldKey)return;R3.fieldKey=key;
  if(R3.field){R3.world.remove(R3.field);r3Dispose(R3.field);}
  const grp=new THREE.Group(),side=r3M('#7a5030'),box=new THREE.BoxGeometry(0.94,0.14,0.94);
  S.field.forEach((t,i)=>{const fx=FIELD.x+i%FIELD.w,fy=FIELD.y+Math.floor(i/FIELD.w);
    const b=new THREE.Mesh(box,[side,side,r3SoilMat(t),side,side,side]);b.userData.keepGeo=true;b.position.set(fx+0.5,0.07,fy+0.5);b.receiveShadow=true;b.castShadow=true;grp.add(b);
    const showCrop=(t.c&&t.g>0)||(t.s===2&&!t.c);
    if(showCrop){const s=r3Standee(r3CropTex(t,fx,fy),0.62,0.78,3/40);s.userData.keepTex=true;s.position.set(fx+0.5,0.14,fy+0.62);grp.add(s);}
    else if(t.c&&t.g===0){for(const dx of[-0.15,0,0.15]){const d=new THREE.Mesh(R3.TG.dot,r3M('#3b2a1a'));d.scale.setScalar(0.6);d.position.set(fx+0.5+dx,0.15,fy+0.5+(dx?0.05:-0.05));grp.add(d);}}});
  R3.field=grp;R3.world.add(grp);}

/* ---------- 會動的東西：主角、村民、朋友、動物（用 2D 畫法畫在立牌上） ---------- */
const R3E={u:64,v:72,ox:16,oy:40,k:2.5};   // 一個立牌是 64×72 遊戲像素
function r3Ent(key,px,py,draw,lift=0){let e=R3.ents.get(key);
  if(!e){const c=r3canvas(R3E.u*R3E.k,R3E.v*R3E.k);const tx=r3tex(c);const mesh=r3Standee(tx,R3E.u/T,R3E.v/T,2/R3E.v);
    const blob=new THREE.Mesh(R3.TG.blob,R3.blobM);blob.rotation.x=-Math.PI/2;blob.scale.set(1,0.6,1);R3.scene.add(mesh,blob);e={c,x:c.getContext('2d'),tx,mesh,blob};R3.ents.set(key,e);}
  e.used=true;const x=e.x;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,e.c.width,e.c.height);x.setTransform(R3E.k,0,0,R3E.k,0,0);x.translate(R3E.ox-px,R3E.oy-py);draw(x);e.tx.needsUpdate=true;
  const wx=px/T+0.5,wz=py/T+0.55;e.mesh.position.set(wx,lift,wz);e.blob.position.set(wx,lift+0.02,wz+0.02);}
function r3Lift(px,py){const x=Math.round(px/T),y=Math.round(py/T);return G.map.id==='farm'&&inField(x,y)?0.14:0;}
function r3Ents(m){for(const e of R3.ents.values())e.used=false;
  const p=G.player;r3Ent('p',p.px,p.py,c=>drawPlayerFull(c,p),r3Lift(p.px,p.py));
  for(const n of activeNpcs(m)){const[x,y]=npcDrawPos(n);r3Ent('n:'+n.id,x,y,c=>drawNpc(c,n),r3Lift(x,y));}
  if(G.helper){const H=G.helper,[x,y]=helperDrawPos(H);r3Ent('h',x,y,c=>drawHelper(c,H),r3Lift(x,y));}
  if(G.dog&&!(S.riding&&!G.dog.home)){const[x,y]=dogDrawPos(G.dog);r3Ent('dog',x,y,c=>drawDog(c),r3Lift(x,y));}
  G.actors.forEach((a,i)=>r3Ent('a'+i,a.px,a.py,c=>drawActor(c,a),r3Lift(a.px,a.py)));
  for(const[k,e]of R3.ents)if(!e.used){R3.scene.remove(e.mesh,e.blob);R3.sMats.delete(e.mesh.material);e.tx.dispose();e.mesh.geometry.dispose();R3.ents.delete(k);}}

/* ---------- 攝影機、時間的光線 ---------- */
const R3_SKY=['#bfe6ff','#9fd8ff','#ffd9b0','#dfe9f2'];
function r3Camera(m,snap){const p=G.player,cam=R3.cam;const tx=clamp(p.px/T+0.5,Math.min(6,m.w/2),Math.max(m.w-6,m.w/2)),tz=clamp(p.py/T+0.5,Math.min(4.5,m.h/2),Math.max(m.h-3,m.h/2));
  if(snap||!R3.camT)R3.camT={x:tx,z:tz};const k=snap?1:0.12;R3.camT.x+=(tx-R3.camT.x)*k;R3.camT.z+=(tz-R3.camT.z)*k;
  const narrow=cam.aspect<1.2?1.35:1;cam.position.set(R3.camT.x,R3V.h*narrow,R3.camT.z+R3V.d*narrow);cam.lookAt(R3.camT.x,0,R3.camT.z-0.4);}
function r3Light(){const m=G.map,t=S.clock==null?DAY_START:S.clock,[r,g,b,a0]=skyTint(t),prog=clamp((t-DAY_START)/(DAY_END-DAY_START),0,1),C=R3.camT;
  const f=festToday(),darkFest=m.id==='town'&&DARK_FEST.has(f);let n=nightLevel(t),a=a0;if(darkFest){n=Math.max(n,0.85);a=Math.max(a,0.3);}
  const warm=r3col(`rgb(${r|0},${g|0},${b|0})`);let tint;
  if(m.indoor){// 室內：燈一直亮著，晚上只暗一點點（跟 2D 一樣）
    const ia=a*0.35,cave=m.id==='cave';R3.scene.background=r3col('#1a120d');R3.scene.fog=null;
    R3.hemi.intensity=Math.PI*(cave?0.68:0.7)*(1-0.25*n);R3.hemi.color=r3col(cave?'#ffd9a8':'#fff4e2');R3.hemi.groundColor=r3col('#6b4a33');
    R3.sun.intensity=Math.PI*(cave?0.6:0.6);R3.sun.color=r3col(cave?'#ffc27a':'#fff1d6').lerp(warm,clamp(ia*2,0,0.5));
    R3.sun.position.set(C.x+2.5,11,C.z+9);R3.sun.target.position.set(C.x,0,C.z);
    tint=r3col('#ffffff').lerp(r3col(cave?'#ffd9b0':'#ffe2c4'),cave?0.5:clamp(ia*2+n*0.25,0,0.5));R3.winM.emissiveIntensity=0;R3.lampM.emissiveIntensity=1;}
  else{const day=r3col(R3_SKY[S.season]),dusk=r3col('#f4a582'),night=r3col('#1b2350');
    const wx=S.weather,wk=wx==='rain'?0.78:wx==='snow'?0.9:1;   // 下雨、下雪天比較暗
    const sky=day.clone().lerp(dusk,clamp(a*2.2,0,1)*(1-n)).lerp(night,n);if(wx)sky.lerp(r3col(wx==='rain'?'#8793a6':'#e4eaf2'),(wx==='rain'?0.6:0.45)*(1-n));R3.scene.background=sky;R3.scene.fog=R3.fog||(R3.fog=new THREE.Fog(sky,26,60));R3.fog.color.copy(sky);
    R3.hemi.intensity=Math.PI*0.62*(1-0.55*n)*wk;R3.hemi.color=r3col(S.season===2?'#ffe9cf':'#dff3ff').lerp(r3col('#7d86c9'),n);R3.hemi.groundColor=r3col('#6b8f4e');
    R3.sun.intensity=Math.PI*0.95*(1-0.8*n)*(wx==='rain'?0.55:wk);R3.sun.color=r3col('#fff1d6').lerp(warm,clamp(a*2.5,0,0.8));
    R3.sun.position.set(C.x+lerp(9,-9,prog),9+5*Math.sin(prog*Math.PI),C.z+8);R3.sun.target.position.set(C.x,0,C.z);
    // 紙片人物不吃光，手動跟著天色變暗、變暖
    tint=r3col('#ffffff').lerp(r3col('#ffd3ad'),clamp(a*2,0,0.6)*(1-n)).lerp(r3col('#7880b8'),n*0.75);R3.winM.emissiveIntensity=n*0.9;R3.lampM.emissiveIntensity=darkFest?1.2:n*1.1;}
  R3.tint=tint;for(const mt of R3.sMats)mt.color.copy(tint);
  if(R3.waterM)R3.waterM.opacity=0.78+Math.sin(G.time*1.6)*0.05;
  if(R3.coin)R3.coin.position.y=0.82+Math.sin(G.time*3)*0.04;
  if(R3.spout){R3.spout.position.y=1.12+Math.abs(Math.sin(G.time*4))*0.12;}}

/* ---------- 每一格畫面 ---------- */
const R3_V=()=>new THREE.Vector3();
function r3Project(x,h,z){const v=R3_V().set(x,h,z).project(R3.cam);return[(v.x+1)/2*cv.width,(1-v.y)/2*cv.height,v.z<1];}
function r3Frame(c){const m=G.map;R3.cv.hidden=false;
  if(R3.key!==r3Key(m)){r3Build(m);r3Camera(m,true);}
  if(R3.gKey!==r3GroundSig(m))r3GroundPaint(m);
  r3FieldSync(m);r3Props(m);r3Camera(m);r3Ents(m);r3Light();R3.R.render(R3.scene,R3.cam);
  // 2D 畫布變成透明的上層：特效、表情、提示箭頭
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);const k=cv.width/(VW*T);
  for(const q of G.parts){const a=clamp(q.life/q.max*1.6,0,1);let sx,sy;
    if(q.flake){sx=(q.x-G.cam.x)*k;sy=(q.y-G.cam.y)*k;}else{const pr=r3Project(q.x/T,0.55,q.y/T+0.2);if(!pr[2])continue;[sx,sy]=pr;}
    c.setTransform(k,0,0,k,sx,sy);c.globalAlpha=q.flake?Math.min(1,q.life):a;
    if(q.k==='bit'){circ(c,0,0,q.r,q.col);if(q.glow){c.globalAlpha=a*0.3;circ(c,0,0,q.r*2.6,q.col);}}
    else if(q.k==='emo')emo(c,q.ch,0,0,11);else if(q.k==='item')drawItem(c,q.id,0,0,18);}
  c.globalAlpha=1;
  c.setTransform(k,0,0,k,0,0);weatherFx(c,m,0,0);
  if(G.fishing)r3Fishing(c,k);
  const f=festToday();if(m.id==='town'&&f==='kite'){c.setTransform(k,0,0,k,0,0);for(let i=0;i<3;i++)drawKite(c,90+i*150+Math.sin(G.time*0.8+i)*10,40+(i%2)*28+Math.cos(G.time*1.1+i)*6,['#ff6b6b','#3f9ad8','#ffd166'][i]);}
  if(G.mode==='game'&&S){const g=guideTarget();if(g){const pr=r3Project(g[0]+0.5,1.4,g[1]+0.5);c.setTransform(k,0,0,k,pr[0],pr[1]+Math.sin(G.time*5)*3*k);
    c.fillStyle='#f2694b';c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.moveTo(-8,-10);c.lineTo(8,-10);c.lineTo(0,0);c.closePath();c.stroke();c.fill();}}
  c.setTransform(1,0,0,1,0,0);}
// 釣魚：釣竿、釣線、浮標畫在上層
function r3Fishing(c,k){const f=G.fishing,p=G.player,[dx,dy]=DIRV[p.face],bite=f.ph==='bite';
  const h=r3Project(p.px/T+0.5+dx*0.28,0.55,p.py/T+0.6+dy*0.1),tip=r3Project(p.px/T+0.5+dx*0.7,0.95,p.py/T+0.6+dy*0.45),bo=r3Project(f.x+0.5,-0.1,f.y+0.5);
  const by=bo[1]+(bite?(3+Math.sin(G.time*30)*2):Math.sin(G.time*3)*1.5)*k;c.setTransform(1,0,0,1,0,0);
  c.strokeStyle='#7a4b25';c.lineWidth=2*k;c.beginPath();c.moveTo(h[0],h[1]);c.lineTo(tip[0],tip[1]);c.stroke();
  c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=0.8*k;c.beginPath();c.moveTo(tip[0],tip[1]);c.quadraticCurveTo((tip[0]+bo[0])/2,Math.max(tip[1],by)+6*k,bo[0],by);c.stroke();
  c.setTransform(k,0,0,k,bo[0],by);if(f.ph!=='cast'){c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=1;c.beginPath();c.ellipse(0,3,6+Math.sin(G.time*3)*1.5,2.5,0,0,Math.PI*2);c.stroke();}
  circ(c,0,0,3.2,'#fff');c.fillStyle='#e5534b';c.beginPath();c.arc(0,0,3.2,Math.PI,0);c.fill();
  if(bite){const e=r3Project(p.px/T+0.5,2.1,p.py/T+0.55);c.setTransform(k,0,0,k,e[0],e[1]+Math.sin(G.time*16)*2*k);emo(c,'❗',0,0,18);}
  c.setTransform(1,0,0,1,0,0);}
function r3Hide(){if(R3.cv)R3.cv.hidden=true;}

/* ---------- 主選單的 2D／3D 切換 ---------- */
// 2D → 3D（室內 2D）→ 全部 3D → 2D
const r3Label=()=>!R3.on?'2D':R3.indoor?'全部 3D':'3D（室內 2D）';
async function r3Toggle(){
  if(R3.on&&R3.indoor){R3.on=false;R3.indoor=false;saveSettings();r3Hide();toast('換成 2D 畫面了');return;}
  if(R3.on){R3.indoor=true;R3.key='';saveSettings();toast('全部都是 3D 了！屋子裡和礦坑也是 🧊');return;}
  toast('3D 畫面準備中…');const ok=await r3Load();
  if(!ok||!R3.R){R3.failed=true;toast('這台裝置不能顯示 3D，先用 2D 玩喔');return;}
  R3.on=true;R3.indoor=false;R3.key='';saveSettings();
  toast('換成 3D 畫面了！🧊 屋子裡和礦坑還是 2D 喔');}
