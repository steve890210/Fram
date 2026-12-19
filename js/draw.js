'use strict';
/* ================= 繪圖基本工具 ================= */
function rrp(c,x,y,w,h,r){r=Math.max(0,Math.min(r,w/2,h/2));c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
function box(c,x,y,w,h,r,col){c.fillStyle=col;rrp(c,x,y,w,h,r);c.fill();}
function circ(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,Math.max(0,r),0,Math.PI*2);c.fill();}
function ell(c,x,y,rx,ry,col,rot=0){c.fillStyle=col;c.beginPath();c.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),rot,0,Math.PI*2);c.fill();}
function line(c,x1,y1,x2,y2,col,w){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();}
function emo(c,ch,x,y,size){c.save();c.font=`${size}px ${EMOJI_FONT}`;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#000';c.fillText(ch,x,y);c.restore();}
function star(c,x,y,r,col){c.fillStyle=col;c.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,rr=i%2?r*0.35:r;c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr);}c.closePath();c.fill();}

/* ================= 角色（2 頭身） ================= */
function drawChar(c,x,y,o,face,phase,moving,scale){
  c.save();c.translate(x,y);if(scale&&scale!==1)c.scale(scale,scale);if(o.ht||o.wd)c.scale(o.wd||1,o.ht||1);   // v1.7：大人高一點、小孩矮一點
  const sw=moving?Math.sin(phase*Math.PI*2):0, bob=moving?Math.abs(sw)*1.3:0;
  const side=face==='left'||face==='right', skin=o.skin||'#ffe0c7', shoe=o.shoe||'#6b4a33';
  const K=o.costume?COSTUME[o.costume]:null;
  ell(c,0,-1,9,3,'rgba(0,0,0,.18)');
  const leg=(lx,ly)=>{if(o.shorts){box(c,lx+0.6,ly,4.8,5.5,2,skin);box(c,lx,ly+3.6,6,3.4,1.7,shoe);}else box(c,lx,ly,6,7,2.5,shoe);};
  if(side){leg(-3+sw*3,-8);leg(-3-sw*3,-8);}
  else{leg(-6.5,-8-(sw>0?sw*1.6:0));leg(0.5,-8-(sw<0?-sw*1.6:0));}
  c.translate(0,-bob);
  if(o.dress){c.fillStyle=o.bottom;c.beginPath();c.moveTo(-7,-15);c.lineTo(7,-15);c.lineTo(10.5,-5);c.quadraticCurveTo(0,-2.5,-10.5,-5);c.closePath();c.fill();box(c,-7.5,-20.5,15,8.5,4,o.top);}
  else{box(c,-8,-20.5,16,10.5,5,o.top);box(c,-8,-12,16,6.5,2.5,o.bottom);}
  if(o.bib&&face!=='up'){box(c,-5,-18.5,10,7.5,2,o.bottom);circ(c,-3,-16.6,0.9,'#ffd166');circ(c,3,-16.6,0.9,'#ffd166');}
  if(o.apron&&face!=='up'){box(c,-6,-17,12,12,3,o.apron);}
  if(o.knit){box(c,-8.7,-20.7,17.4,12.9,5,o.top);box(c,-8.7,-10.2,17.4,2.6,1.2,'rgba(0,0,0,.16)');
    if(face!=='up'){ell(c,0,-20.2,4.6,1.5,'rgba(0,0,0,.14)');const p=o.knit;
      if(p==='flower')for(const[fx,fy]of[[-4,-16],[3.5,-13.5],[-3,-11.8]]){for(let i=0;i<5;i++){const a=i/5*Math.PI*2;circ(c,fx+Math.cos(a)*1.4,fy+Math.sin(a)*1.4,1.1,'#fff');}circ(c,fx,fy,0.8,'#ffd166');}
      if(p==='seeds')for(const[fx,fy]of[[-5,-17],[0,-16],[5,-17],[-3,-13],[3,-13],[0,-11.5]])ell(c,fx,fy,0.6,0.9,'#ffe08a');
      if(p==='sun'){for(let i=0;i<8;i++){const a=i/8*Math.PI*2;circ(c,Math.cos(a)*3,-14.5+Math.sin(a)*3,1.5,'#f5a623');}circ(c,0,-14.5,2,'#7a4b25');}
      if(p==='stripe'){box(c,-8.7,-17.5,17.4,1.8,0.8,o.stripeC);box(c,-8.7,-13.8,17.4,1.8,0.8,o.stripeC);box(c,-8.7,-10.2,17.4,2.6,1.2,'#e5534b');}
      if(p==='ribs')for(const rx of[-5,-1.7,1.7,5])line(c,rx,-19,rx,-10.5,'rgba(0,0,0,.16)',1);
      if(p==='pine')for(const[fx,fy]of[[-4,-15],[4,-15],[0,-12]]){ell(c,fx,fy,1.6,2.3,'#6e4520');ell(c,fx,fy-0.6,1,1.2,'#c48a55');}
      if(p==='dots')for(const[fx,fy]of[[-5,-17],[0,-15.5],[5,-17],[-4,-12.5],[4,-12.5]])circ(c,fx,fy,1.2,o.dotC);
      if(p==='jack'){c.fillStyle='#3b2a20';for(const ex of[-3.6,3.6]){c.beginPath();c.moveTo(ex-2,-14.5);c.lineTo(ex+2,-14.5);c.lineTo(ex,-17.5);c.closePath();c.fill();}
        c.beginPath();c.moveTo(-5,-12.5);c.lineTo(-2.5,-11);c.lineTo(0,-12.5);c.lineTo(2.5,-11);c.lineTo(5,-12.5);c.lineTo(3,-10.2);c.lineTo(-3,-10.2);c.closePath();c.fill();}
      if(p==='stars')for(const[fx,fy]of[[-4.5,-17],[3.5,-15.5],[-1.5,-12.5],[5,-11.5],[-5.5,-11]])star(c,fx,fy,1.8,'#f5c542');
      if(p==='stripe2')for(const yy of[-17.6,-14.2,-10.8])box(c,-8.7,yy,17.4,1.7,0.8,o.stripeC);}}
  if(o.sailor&&face!=='up'){c.fillStyle='#2d4a8a';c.beginPath();c.moveTo(-7.5,-20.4);c.lineTo(7.5,-20.4);c.lineTo(0,-14.5);c.closePath();c.fill();ell(c,0,-15.2,1.6,1.2,'#e5534b');}
  if(o.coat){box(c,-8.6,-20.6,17.2,13.4,5,o.top);if(o.trim){box(c,-8.6,-9.4,17.2,2.4,1,'#fff');if(face!=='up')box(c,-1.2,-20.2,2.4,11,1,'#fff');}
    if(o.tang&&face!=='up')for(const yy of[-17.5,-14,-10.5]){line(c,-2.8,yy,2.8,yy,'#f5c542',1.2);circ(c,0,yy,1,'#f5c542');}if(face!=='up'){line(c,0,-19,0,-8,'rgba(0,0,0,.18)',1);circ(c,-2,-16.5,0.9,'#fff');circ(c,-2,-12.5,0.9,'#fff');}}
  if(K&&K.body)K.body(c,face);
  if(o.fishpin&&face!=='up')drawItem(c,'f_small',4.5,-15.5,8);
  if(o.vest){if(face==='up')box(c,-8,-20.3,16,10,4,o.vest);else if(!side){box(c,-8,-20.3,5.4,10,3,o.vest);box(c,2.6,-20.3,5.4,10,3,o.vest);box(c,-7,-14,3,2.4,1,'rgba(0,0,0,.18)');box(c,4,-14,3,2.4,1,'rgba(0,0,0,.18)');}else box(c,-5,-20.3,10,10,3,o.vest);}
  const sr=o.tee?3:3.6,sy=o.tee?-16.6:-15.5;
  if(side){const k=face==='left'?1:-1;if(o.tee)circ(c,k+sw*-3.5,-13.5,2.9,skin);circ(c,k+sw*-3.5,o.tee?-16:-15,o.tee?3:3.4,o.top);circ(c,k+sw*-3.5,-11.5,2.9,skin);}
  else{if(o.tee){circ(c,-9.8,-14+sw*0.5,2.9,skin);circ(c,9.8,-14-sw*0.5,2.9,skin);}circ(c,-9.5,sy,sr,o.top);circ(c,9.5,sy,sr,o.top);circ(c,-10,-12+sw,2.8,skin);circ(c,10,-12-sw,2.8,skin);}
  const hy=-31, hair=o.hair;
  if(o.hood)circ(c,0,hy+2,14.5,o.top);
  if(o.bear){circ(c,-10.5,hy-11,4.2,o.top);circ(c,10.5,hy-11,4.2,o.top);circ(c,-10.5,hy-11,2.1,'#e8b08a');circ(c,10.5,hy-11,2.1,'#e8b08a');}
  if(K)circ(c,0,hy+2,14.8,K.hood);
  if(o.style==='girl'&&face!=='up'){circ(c,-12.5,hy+4,4.8,hair);circ(c,12.5,hy+4,4.8,hair);}
  const hs=o.hs;   // v1.7：每個村民不同的髮型
  if(hs==='long')box(c,-13,hy-4,26,face==='up'?22:20,7,hair);
  if(hs==='bob')box(c,-13.2,hy-4,26.4,face==='up'?15:14,6,hair);
  if(hs==='pony'){if(face==='up')ell(c,0,hy+9,4,8,hair);else if(side)ell(c,face==='left'?11:-11,hy+3,3.6,8,hair,face==='left'?-0.35:0.35);else ell(c,12,hy+2,3.4,7.5,hair,-0.3);circ(c,face==='up'?0:side?(face==='left'?9:-9):9,hy-6,2.2,o.bow||'#e5534b');}
  if(hs==='curly'&&face!=='up')for(const[cx,cy]of[[-12.5,2],[12.5,2],[-12,7],[12,7]])circ(c,cx,hy+cy,4.6,hair);
  if(o.style==='bald'){circ(c,0,hy,12.5,skin);circ(c,-11.5,hy+1,4,hair);circ(c,11.5,hy+1,4,hair);}
  else circ(c,0,hy,12.5,hair);
  if(o.style==='bun')circ(c,0,hy-12,5.2,hair);
  if(hs==='curly')for(let i=0;i<9;i++){const a=Math.PI*(0.95+i*0.1375);circ(c,Math.cos(a)*12.6,hy+Math.sin(a)*12.6,4.4,hair);}
  if(face!=='up'){
    const fx=face==='left'?-2.6:face==='right'?2.6:0;
    if(o.style!=='bald'){ell(c,fx,hy+3.6,face==='down'?10.6:9.6,8.6,skin);
      if(hs==='buzz')ell(c,fx*0.5,hy-6.4,10.4,3.4,hair);
      else if(hs==='side'){ell(c,fx*0.5-2,hy-4.4,10.6,5.6,hair,-0.18);}
      else if(hs==='bang'){ell(c,fx*0.5,hy-3.8,11.4,5.8,hair);box(c,fx*0.5-10,hy-4.5,20,2.6,1.3,hair);}
      else ell(c,fx*0.5,hy-4.6,11.2,5.4,hair);
      if(hs==='spiky')for(const[sx,sh]of[[-8,6],[-3,8],[2.5,8.5],[7.5,6]]){c.fillStyle=hair;c.beginPath();c.moveTo(sx-3.4+fx*0.4,hy-7);c.lineTo(sx+fx*0.4,hy-7-sh-4);c.lineTo(sx+3.4+fx*0.4,hy-7);c.closePath();c.fill();}
      if(hs==='pomp')ell(c,fx*0.5-1,hy-11.5,9,4.6,hair,-0.15);}
    const ex=face==='down'?[-4.3,4.3]:face==='left'?[-7,-1.2]:[1.2,7];
    // v1.7：眼睛、眉毛、雀斑、嘴巴、鬍子都可以不一樣
    const ey=o.eyes;
    for(const e of ex){if(ey==='happy'){c.strokeStyle='#2b2b33';c.lineWidth=1.2;c.beginPath();c.arc(e,hy+3.8,1.9,1.15*Math.PI,1.85*Math.PI);c.stroke();}
      else if(ey==='dot')circ(c,e,hy+3,1.3,'#2b2b33');
      else if(ey==='big'){ell(c,e,hy+3,2.1,2.7,'#2b2b33');circ(c,e+0.7,hy+2,0.85,'#fff');circ(c,e-0.6,hy+4,0.45,'#fff');}
      else if(ey==='sleepy'){box(c,e-1.9,hy+2.6,3.8,1.3,0.6,'#2b2b33');}
      else{ell(c,e,hy+3,1.7,2.2,'#2b2b33');circ(c,e+0.6,hy+2.2,0.65,'#fff');}
      if(o.lash){line(c,e+(e<0?-1.6:1.6),hy+1.4,e+(e<0?-2.8:2.8),hy+0.4,'#2b2b33',0.8);}
      if(o.brow){const t=o.brow==='thick'?1.6:0.9,cl=o.browc||hair;line(c,e-1.8,hy-0.6+(o.brow==='up'?-0.5:0),e+1.8,hy-0.6+(o.brow==='down'?0.6:0)*(e<0?1:-1),cl,t);}}
    if(!o.noBlush){ell(c,ex[0]-1.3,hy+6.6,2.2,1.3,'rgba(255,110,110,.42)');ell(c,ex[1]+1.3,hy+6.6,2.2,1.3,'rgba(255,110,110,.42)');}
    if(o.freckle)for(const e of ex)for(const[dx,dy]of[[-1.2,6],[0.4,6.8],[1.6,5.8]])circ(c,e+dx,hy+dy,0.45,'#c47a4a');
    const mx=(ex[0]+ex[1])/2;
    if(o.beard){for(const sd of[-1,1])ell(c,mx+sd*7.2,hy+6.5,1.8,3.6,o.beard,sd*0.25);ell(c,mx,hy+9.8,5.6,2.8,o.beard);}
    if(o.mouth==='grin'){c.fillStyle='#8a3b35';c.beginPath();c.arc(mx,hy+6.4,2.3,0,Math.PI);c.closePath();c.fill();box(c,mx-1.6,hy+6.3,3.2,0.9,0.3,'#fff');}
    else if(o.mouth==='o')ell(c,mx,hy+7.2,1.1,1.4,'#8a3b35');
    else if(o.mouth==='flat')line(c,mx-1.6,hy+7,mx+1.6,hy+7,'#8a4b3c',1.1);
    else{c.strokeStyle='#8a4b3c';c.lineWidth=1.1;c.beginPath();c.arc(mx,hy+6.6,1.7,0.15*Math.PI,0.85*Math.PI);c.stroke();}
    if(o.mustache){ell(c,mx-2.2,hy+6.6,2.6,1.3,o.must||'#4a3426');ell(c,mx+2.2,hy+6.6,2.6,1.3,o.must||'#4a3426');}
    if(o.glasses){c.strokeStyle='#3a3a3a';c.lineWidth=0.9;for(const e of ex){c.beginPath();c.arc(e,hy+3,2.9,0,Math.PI*2);c.stroke();}line(c,ex[0]+2.9,hy+3,ex[1]-2.9,hy+3,'#3a3a3a',0.9);}
  }
  if(hs==='braids')for(const sd of[-1,1]){if(side&&sd===(face==='left'?1:-1))continue;for(const[dy,r]of[[5,3],[9.2,2.7],[13,2.4]])circ(c,sd*12,hy+dy,r,hair);circ(c,sd*12,hy+15.6,1.8,o.bow||'#ff6f91');}
  if(o.style==='girl'){
    if(face==='up'){circ(c,-12.5,hy+4,4.8,hair);circ(c,12.5,hy+4,4.8,hair);}
    circ(c,-11.5,hy+0.5,2,o.bow||'#ff6f91');circ(c,11.5,hy+0.5,2,o.bow||'#ff6f91');
  }
  if(K){const fx2=face==='left'?-1.2:face==='right'?1.2:0;
    if(o.costume==='sheep')for(let i=0;i<9;i++){const a=Math.PI+i/8*Math.PI;circ(c,Math.cos(a)*13.5,hy-1+Math.sin(a)*13.5,4,'#ffffff');}
    if(face==='up')circ(c,0,hy,13.6,K.hood);else ell(c,fx2,hy-6.4,12.8,6.4,K.hood);
    if(o.costume==='chick'){circ(c,-2.5,hy-15,2.6,'#e63946');circ(c,1.2,hy-16,2.8,'#e63946');circ(c,4.4,hy-14.6,2.2,'#e63946');
      if(face!=='up'){c.fillStyle='#f4a261';c.beginPath();c.moveTo(fx2*3-3,hy-4.5);c.lineTo(fx2*3+3,hy-4.5);c.lineTo(fx2*3,hy-1.5);c.closePath();c.fill();}}
    if(o.costume==='cow'){ell(c,-8,hy-15,1.8,3.4,'#e9d8a6',-0.4);ell(c,8,hy-15,1.8,3.4,'#e9d8a6',0.4);ell(c,-14.5,hy-5,3.6,2,'#333',-0.3);ell(c,14.5,hy-5,3.6,2,'#fff',0.3);ell(c,4,hy-9,3.4,2.4,'#333');}
    if(o.costume==='sheep'){ell(c,-14,hy-3,3.4,2,'#4a4a4a',-0.5);ell(c,14,hy-3,3.4,2,'#4a4a4a',0.5);}}
  if(o.hat==='helmet'){c.fillStyle=o.hatc;c.beginPath();c.arc(0,hy-3,13.6,Math.PI,0);c.fill();ell(c,0,hy-3,15.5,2.6,o.hatc);ell(c,0,hy-3,15.5,2.6,'rgba(0,0,0,.15)');
    if(face!=='up'){circ(c,face==='left'?-5:face==='right'?5:0,hy-10,3.6,'#555');circ(c,face==='left'?-5:face==='right'?5:0,hy-10,2.6,'#fff6b0');}}
  if(o.hat==='bikehelmet'){c.fillStyle=o.hatc;c.beginPath();c.arc(0,hy-3.5,13.4,Math.PI,0);c.fill();for(const vx of[-5,0,5])box(c,vx-1,hy-14,2,8,1,'rgba(255,255,255,.7)');
    line(c,-12.5,hy-3.5,12.5,hy-3.5,'rgba(0,0,0,.18)',1.6);}
  if(o.hat==='party'){c.fillStyle=o.hatc;c.beginPath();c.moveTo(-6.5,hy-9);c.lineTo(6.5,hy-9);c.lineTo(1,hy-27);c.closePath();c.fill();
    for(const[dx,dy]of[[-2,-12],[2,-16],[-0.5,-21]])circ(c,dx,hy+dy,1.2,'#fff');circ(c,1,hy-27,2.8,'#fff');}
  if(o.hat==='santa'){c.fillStyle='#c0392b';c.beginPath();c.moveTo(-11,hy-6);c.quadraticCurveTo(-2,hy-26,13,hy-15);c.lineTo(11,hy-6);c.closePath();c.fill();
    box(c,-12.5,hy-8.5,25,5,2.5,'#fff');circ(c,13.5,hy-14.5,3.2,'#fff');}
  if(o.hat==='sailor'){ell(c,0,hy-7.5,11.5,5,'#ffffff');ell(c,0,hy-9.5,9,3.6,'#f2f2f2');box(c,-9.6,hy-8,19.2,2.4,1,'#2d4a8a');}
  if(o.hat==='rain'){ell(c,0,hy-4,16.5,4.6,o.hatc);ell(c,0,hy-3.2,16.5,2.4,'rgba(0,0,0,.12)');c.fillStyle=o.hatc;c.beginPath();c.arc(0,hy-5,11.2,Math.PI,0);c.fill();line(c,-8,hy-12,8,hy-12,'rgba(0,0,0,.12)',1.4);}
  if(o.hat==='straw'){ell(c,0,hy-6,17,4.6,'#e9c46a');ell(c,0,hy-10,10,6.5,'#f1d27a');c.fillStyle='#e76f51';c.fillRect(-9.6,hy-9,19.2,2.6);}
  if(o.hat==='cap'){c.fillStyle=o.capc;c.beginPath();c.arc(0,hy-3,12.9,Math.PI,0);c.fill();
    const vz=face==='down'?[0,9,2.6]:face==='left'?[-11,6,2.2]:face==='right'?[11,6,2.2]:null;if(vz){ell(c,vz[0],hy-3,vz[1],vz[2],o.capc);ell(c,vz[0],hy-3,vz[1],vz[2],'rgba(0,0,0,.2)');}circ(c,0,hy-15.6,1.4,'rgba(0,0,0,.15)');}
  if(o.hat==='bucket'){ell(c,0,hy-5,16,4.2,o.hatc);c.fillStyle=o.hatc;c.beginPath();c.arc(0,hy-5,10.5,Math.PI,0);c.fill();c.fillStyle='rgba(0,0,0,.14)';c.fillRect(-10.4,hy-8,20.8,2.4);}
  if(o.hat==='beanie'){c.fillStyle=o.hatc;c.beginPath();c.arc(0,hy-2.5,13.2,Math.PI,0);c.fill();box(c,-13.4,hy-5,26.8,5,2.5,o.hatc);box(c,-13.4,hy-5,26.8,5,2.5,'rgba(255,255,255,.28)');if(!o.nopom)circ(c,0,hy-16,3.8,'#ffffff');if(o.topper==='leaf'){line(c,0,hy-15,0,hy-18,'#6b4a33',1.6);ell(c,3.2,hy-18.5,3.6,1.7,'#5fae55',-0.5);}if(o.topper==='stem')box(c,-1.4,hy-19.5,2.8,5,1,'#6b4a33');}
  if(o.hat==='mush'){c.fillStyle='#e5534b';c.beginPath();c.arc(0,hy-3,15,Math.PI,0);c.fill();ell(c,0,hy-3,15,2.6,'#f6e7d7');for(const[mx,my,mr]of[[-7,-9,2.4],[1,-13.5,2.8],[8,-8,2.1],[-1,-6.5,1.7]])circ(c,mx,hy+my,mr,'#fff');}
  if(o.hat==='cowboy'){ell(c,0,hy-6,18,4,'#8d5a3b');box(c,-8.5,hy-17,17,11.5,4,'#a0693f');c.fillStyle='#5b3a24';c.fillRect(-8.5,hy-8.5,17,2.4);}
  if(o.flower&&face!=='up'){for(let i=0;i<5;i++){const a=i/5*Math.PI*2;circ(c,9+Math.cos(a)*2.4,hy-8+Math.sin(a)*2.4,1.8,'#ff8fb1');}circ(c,9,hy-8,1.4,'#ffd166');}
  c.restore();
}

const COSTUME={
  chick:{hood:'#ffd84d',body:(c,f)=>{if(f!=='up'){ell(c,-6,-14,2.4,3.6,'#f2b705');ell(c,6,-14,2.4,3.6,'#f2b705');}}},
  cow:{hood:'#ffffff',body:(c,f)=>{ell(c,-3,-16,2.8,2.2,'#333');ell(c,4,-12,2.4,1.9,'#333');ell(c,-5,-9.5,2,1.5,'#333');}},
  sheep:{hood:'#f4f1ea',body:(c,f)=>{for(const[x,y]of[[-5,-17],[0,-18],[5,-17],[-6,-12],[0,-11.5],[6,-12]])circ(c,x,y,3,'#ffffff');}},
};
/* ================= 動物 ================= */
function drawAnimal(c,t,x,y,flip,ph,moving,ref,col){
  c.save();c.translate(x,y);if(flip)c.scale(-1,1);
  const b=moving?Math.abs(Math.sin(ph*Math.PI*2))*1.4:0;
  switch(t){
    case 'chicken':
      ell(c,0,-1,7,2.5,'rgba(0,0,0,.15)');line(c,-2,-5,-2,-1,'#e8a33d',1.5);line(c,2,-5,2,-1,'#e8a33d',1.5);c.translate(0,-b);
      ell(c,5.5,-12,3.5,4.5,'#f1f1f1');ell(c,0,-9,8,6.5,'#fff');ell(c,1.5,-9,4.5,3.2,'#ececec');circ(c,-5.5,-15,4.6,'#fff');
      circ(c,-6.5,-19.6,1.7,'#e63946');circ(c,-4.4,-19.4,1.5,'#e63946');
      c.fillStyle='#f4a261';c.beginPath();c.moveTo(-9.8,-16);c.lineTo(-13,-14.6);c.lineTo(-9.8,-13.4);c.fill();
      circ(c,-7,-15.6,0.95,'#222');ell(c,-8.6,-12.4,1,1.6,'#e63946');break;
    case 'cow':{
      ell(c,0,-1,14,3.5,'rgba(0,0,0,.15)');const lg=moving?Math.sin(ph*Math.PI*2)*1.5:0;
      for(const lx of[-9,-4,4,9]){const o=(lx<0?lg:-lg)*0.6;box(c,lx-1.8,-8+o,3.6,8,1.5,'#f3f3f3');box(c,lx-1.8,-2+o,3.6,2,1,'#5a5a5a');}
      c.translate(0,-b*0.5);ell(c,0,-13,13.5,8.5,'#fff');ell(c,4,-15,4.5,3.2,'#333');ell(c,-3,-10,3.2,2.6,'#333');ell(c,9,-10,2.6,2.2,'#333');
      line(c,13,-15,15.5,-7,'#555',1.3);circ(c,15.5,-6.5,1.6,'#555');
      ell(c,-8.8,-20,2.8,1.6,'#fff');ell(c,-11.2,-22.6,1.2,2.2,'#e9d8a6');ell(c,-15.6,-22.6,1.2,2.2,'#e9d8a6');
      ell(c,-13.5,-16,6,6.5,'#fff');ell(c,-15,-12,4.8,3.2,'#f6b8c0');circ(c,-16.5,-12.3,0.8,'#a0525e');circ(c,-13.5,-12.3,0.8,'#a0525e');
      circ(c,-14.6,-17.4,1.1,'#222');ell(c,-17.8,-18.8,2.4,1.4,'#fff');break;}
    case 'sheep':{
      ell(c,0,-1,12,3.2,'rgba(0,0,0,.15)');for(const lx of[-7,-3,3,7])box(c,lx-1.5,-8,3,8,1.3,'#4a4a4a');
      c.translate(0,-b*0.5);const f=ref?(ref.ready?1:0.5+0.15*(ref.wd||0)):1, wc='#f7f5f0';
      ell(c,0,-12,8+5*f,5+3.5*f,'#ece8e0');
      for(const[px,py]of[[-8,-13],[-3,-17],[3,-17],[8,-14],[6,-9],[0,-8],[-6,-9]])circ(c,px*(0.6+0.4*f),py+(1-f)*2,3+3*f,wc);
      const hx=-10-3*f;ell(c,hx,-15,4.6,5.6,'#4a4a4a');ell(c,hx-3,-16.5,2.4,1.2,'#4a4a4a');ell(c,hx+3,-17.5,2.4,1.2,'#4a4a4a');
      circ(c,hx-1.4,-16,0.9,'#fff');circ(c,hx,-20,1.5+2*f,wc);break;}
    case 'rabbit':{
      const hb=moving?Math.abs(Math.sin(ph*Math.PI*2))*4:0;ell(c,0,-1,7,2.5,'rgba(0,0,0,.15)');c.translate(0,-hb);
      ell(c,1,-6,6.5,5.2,col);circ(c,7,-7,2.2,'#fff');circ(c,-4.5,-10,4.2,col);
      ell(c,-6,-17,1.6,4.6,col,-0.15);ell(c,-3,-17,1.6,4.6,col,0.15);ell(c,-6,-17,0.7,3,'#f7b6c8',-0.15);ell(c,-3,-17,0.7,3,'#f7b6c8',0.15);
      circ(c,-6,-10.5,0.9,'#222');circ(c,-8.4,-9.2,0.7,'#f48fb1');break;}
    case 'squirrel':{
      ell(c,0,-1,6,2.2,'rgba(0,0,0,.15)');c.translate(0,-b);ell(c,6,-12,4.5,8,'#c7773a',0.35);circ(c,8,-19,3.6,'#c7773a');
      ell(c,0,-6,5,5,'#b5651d');ell(c,-1.5,-5,2.5,3,'#f1d1a8');circ(c,-4,-11.5,3.8,'#b5651d');
      c.fillStyle='#b5651d';c.beginPath();c.moveTo(-5,-14.5);c.lineTo(-4,-18);c.lineTo(-2.5,-14.5);c.fill();
      circ(c,-5.4,-12,0.9,'#222');circ(c,-7.6,-11,0.6,'#3a2a1a');break;}
    case 'dog':{
      const lg=moving?Math.sin(ph*Math.PI*2)*1.4:0;ell(c,0,-1,10,3,'rgba(0,0,0,.15)');
      for(const lx of[-6,-2,3,7])box(c,lx-1.4,-7+(lx<0?lg:-lg)*0.6,2.8,7,1.2,'#c98d4f');
      c.translate(0,-b*0.6);const wag=Math.sin(G.time*10)*0.5;c.save();c.translate(8,-10);c.rotate(-0.8+wag);box(c,-1.2,-7,2.4,7,1.2,'#c98d4f');c.restore();
      ell(c,1,-9,9,5.5,'#d9a066');ell(c,2,-8,5,3,'#f1d1a8');circ(c,-7,-13,5.4,'#d9a066');ell(c,-11,-11,3,2.3,'#f1d1a8');circ(c,-13.2,-11.6,1.2,'#2b2b33');
      ell(c,-6,-17.5,2.2,3.6,'#a86e35',0.4);circ(c,-8.4,-14,0.95,'#222');box(c,-6,-9.4,5,1.6,0.8,'#e5534b');break;}
    case 'bird':{
      const hb=moving?Math.abs(Math.sin(ph*Math.PI*2))*3:0;ell(c,0,-1,5,2,'rgba(0,0,0,.15)');c.translate(0,-hb);
      line(c,-1,-2,-1,0,'#e8a33d',1);line(c,1.5,-2,1.5,0,'#e8a33d',1);
      ell(c,4.5,-7,3,1.6,'#3d8fd1',-0.3);circ(c,0,-6,4.6,'#5aa9e6');ell(c,-1,-4.5,3,2.4,'#e6f4ff');ell(c,1.5,-6.5,2.8,2,'#3d8fd1');
      c.fillStyle='#f4a261';c.beginPath();c.moveTo(-4.3,-7.4);c.lineTo(-7,-6.4);c.lineTo(-4.3,-5.6);c.fill();circ(c,-2.4,-7.4,0.8,'#222');break;}
  }
  c.restore();
}

/* ================= 物品圖示 ================= */
function drawCoin(c,x,y,r){circ(c,x,y+r*0.08,r,'#c98a12');circ(c,x,y,r*0.94,'#f5c542');circ(c,x,y,r*0.66,'#ffd96a');
  c.strokeStyle='#d99a1e';c.lineWidth=r*0.12;c.beginPath();c.arc(x,y,r*0.66,0,Math.PI*2);c.stroke();star(c,x,y,r*0.42,'#e7a91e');circ(c,x-r*0.42,y-r*0.45,r*0.13,'#fff');}
function drawItem(c,id,x,y,size){
  const d=ITEMS[id]; if(!d){emo(c,'❓',x,y,size*0.8);return;}
  if(d.e){emo(c,d.e,x,y+size*0.04,size*0.84);return;}
  if(d.draw==='seed'){
    c.save();c.translate(x,y);const k=size/32;c.scale(k,k);
    box(c,-11,-9,22,22,6,'#ecd6a4');box(c,-11,-9,22,6,3,'#d4b273');line(c,-7,-11,7,-11,'#a37b3c',2.6);
    c.restore();drawItem(c,d.of,x,y+size*0.12,size*0.52);return;
  }
  c.save();c.translate(x,y);const k=size/32;c.scale(k,k);
  switch(d.draw){
    case 'cabbage':circ(c,0,1,13,'#8fd16f');circ(c,0,2,9,'#b7e79a');c.strokeStyle='#5fae4c';c.lineWidth=1.6;
      c.beginPath();c.arc(-4,3,9,-1.2,0.6);c.stroke();c.beginPath();c.arc(5,2,8,2.4,4.2);c.stroke();break;
    case 'spinach':line(c,0,4,0,13,'#6aa84f',3);
      for(const[a,col]of[[-0.65,'#2f7d3a'],[0.65,'#2f7d3a'],[0,'#3c9447']]){c.save();c.translate(0,4);c.rotate(a);ell(c,0,-9,5.5,10,col);line(c,0,0,0,-15,'#a8d995',1.2);c.restore();}break;
    case 'radish':
      for(const a of[-0.5,0,0.5]){c.save();c.translate(0,-4);c.rotate(a);ell(c,0,-7,3.5,8,'#4caf50');c.restore();}
      c.fillStyle='#f7f4ee';c.beginPath();c.moveTo(-7,-4);c.quadraticCurveTo(-8,8,0,15);c.quadraticCurveTo(8,8,7,-4);c.closePath();c.fill();
      c.strokeStyle='#cfc8ba';c.lineWidth=1;c.stroke();line(c,-3,3,-1,3,'#d8d2c6',1);line(c,1,8,3,8,'#d8d2c6',1);break;
    case 'wool':for(const[px,py,r]of[[-7,2,8],[0,-4,9],[7,2,8],[0,5,8]])circ(c,px,py+1,r,'#ddd6c8');
      for(const[px,py,r]of[[-7,2,8],[0,-4,9],[7,2,8],[0,5,8]])circ(c,px,py,r,'#f6f2ea');circ(c,-2,-6,3,'#fff');break;
    case 'fish':{const col=d.col,rx=d.long?15:12,ry=d.long?4.4:d.slim?5.2:d.fat?9:7.5,tx=rx-4;c.fillStyle=col;c.beginPath();c.moveTo(tx,0);c.lineTo(tx+7,-ry-0.5);c.lineTo(tx+7,ry+0.5);c.closePath();c.fill();
      ell(c,-2,0,rx,ry,col);if(d.stripe)for(const sx of[-4,1,6])ell(c,sx-2,0,1.4,ry*0.8,d.stripe);if(d.spots)for(const[sx,sy]of[[-2,-3],[3,1],[-6,2],[6,-2]])circ(c,sx,sy,1.3,d.spots);
      ell(c,-3,ry*0.35,rx*0.65,ry*0.4,'rgba(255,255,255,.35)');if(!d.long)ell(c,1,-ry+1,4,2,col);
      circ(c,-rx+3,-1.5,1.9,'#222');circ(c,-rx+3.6,-2.1,0.6,'#fff');if(d.sparkle){star(c,9,-10,4,'#ffffff');star(c,-10,-9,3,'#ffffff');}
      if(d.whisk){line(c,-rx-1,1,-rx-5,4,'#333',1);line(c,-rx-1,0,-rx-5,-2,'#333',1);}
      if(d.gold){star(c,9,-11,5,'#fff6b0');star(c,-12,-9,3,'#fff6b0');}break;}
    case 'tadpole':c.fillStyle='#3d3a4a';c.beginPath();c.moveTo(2,0);c.quadraticCurveTo(10,-7,16,-2);c.quadraticCurveTo(10,1,16,4);c.quadraticCurveTo(9,6,2,2);c.fill();circ(c,-3,1,8,'#3d3a4a');circ(c,-6,-1,2,'#fff');circ(c,-6.4,-1.2,1,'#222');circ(c,-1,-3,2,'rgba(255,255,255,.25)');break;
    case 'bamboo':c.fillStyle='#caa45c';c.beginPath();c.moveTo(-8,13);c.quadraticCurveTo(-7,-6,0,-14);c.quadraticCurveTo(7,-6,8,13);c.closePath();c.fill();
      c.strokeStyle='#8f6b2e';c.lineWidth=1.5;for(const yy of[-4,3,9]){c.beginPath();c.moveTo(-6,yy+2);c.lineTo(6,yy-2);c.stroke();}ell(c,0,-13,2,3,'#9ccc65');break;
    case 'berry':ell(c,5,-10,6,3,'#4caf50',-0.5);for(const[px,py]of[[-5,0],[3,-2],[-1,6],[6,6],[-7,8]]){circ(c,px,py,5,'#8e3fb0');circ(c,px-1.5,py-1.5,1.5,'rgba(255,255,255,.5)');}break;
    case 'pea':c.save();c.rotate(-0.5);ell(c,0,0,13,6.5,'#6dbb45');ell(c,0,-1.5,11,3.6,'#8fd16f');for(const px of[-6,0,6])circ(c,px,-0.5,3,'#b7e79a');c.restore();line(c,9,-8,13,-12,'#4f8f43',1.6);break;
    case 'ore':ell(c,0,2,14,11,'rgba(0,0,0,.12)');c.fillStyle=d.col;c.beginPath();c.moveTo(-13,4);c.lineTo(-9,-8);c.lineTo(1,-12);c.lineTo(11,-6);c.lineTo(13,5);c.lineTo(4,10);c.lineTo(-7,10);c.closePath();c.fill();
      c.fillStyle='rgba(255,255,255,.22)';c.beginPath();c.moveTo(-9,-8);c.lineTo(1,-12);c.lineTo(-2,-3);c.closePath();c.fill();
      if(d.fleck)for(const[px,py,r]of[[-4,-3,2.6],[5,-4,2],[2,4,2.8],[-7,4,1.8],[8,2,1.6]])star(c,px,py,r+0.6,d.fleck);break;
    case 'mash':ell(c,0,6,13,6,'#e9eef2');ell(c,0,4,12,4.5,'#cfd8dc');ell(c,0,1,9,6,'#f6e3a1');ell(c,-2,-2,4,2.5,'#fff3c4');box(c,1,-4,4,3,1,'#ffd166');break;
    case 'jelly':ell(c,0,10,13,3,'#e9eef2');c.fillStyle='#8e44ad';c.beginPath();c.moveTo(-10,9);c.quadraticCurveTo(-11,-10,0,-11);c.quadraticCurveTo(11,-10,10,9);c.closePath();c.fill();
      ell(c,-4,-4,2.5,5,'rgba(255,255,255,.35)');circ(c,3,-12,2.4,'#5fae55');break;
    case 'zongzi':c.fillStyle='#5a8f3a';c.beginPath();c.moveTo(0,-13);c.lineTo(12,10);c.lineTo(-12,10);c.closePath();c.fill();c.fillStyle='#7cb65a';c.beginPath();c.moveTo(0,-13);c.lineTo(5,10);c.lineTo(-6,10);c.closePath();c.fill();
      line(c,-8,2,8,2,'#c8a46a',2);line(c,-4,-5,4,-5,'#c8a46a',2);break;
    case 'pinecone':ell(c,0,1,9.5,13,'#9b6a3c');for(let r=0;r<4;r++)for(let i=-1;i<=1;i++)ell(c,i*5+(r%2)*2.5-1.2,-7+r*5,2.6,2,'#6e4520');ell(c,0,-13,3,2,'#6e4520');break;
  }
  c.restore();
}

/* ================= 樹、地面、建築 ================= */
const PALS=[
  {g:'#a3d672',g2:'#87c25b',p:'#e8cf98',p2:'#d4b67b',w:'#5bb8e8',w2:'#a4dcf6',s:'#efdcaa',tree:['#7cc96a','#5fb35a']},
  {g:'#86c95a',g2:'#6cb247',p:'#e8cf98',p2:'#d4b67b',w:'#4cb0e6',w2:'#9bd6f5',s:'#efdcaa',tree:['#4fae58','#3d9a4c']},
  {g:'#c4c46c',g2:'#a9a952',p:'#e5c891',p2:'#cfae74',w:'#5aaedc',w2:'#a0d2ee',s:'#ead6a3',tree:['#eaa040','#d9743a']},
  {g:'#eef5f8',g2:'#d3e3ec',p:'#e1dad1',p2:'#cbc1b4',w:'#7cbfe0',w2:'#c4e6f6',s:'#e6e0d6',tree:['#6f9f80','#5b8f6f']},
];
function pal(){return PALS[S?S.season:0];}
function season(){return S?S.season:0;}

function drawTree(c,tx,ty){
  const x=tx*T+16,y=ty*T+29,v=hash(tx,ty),P=pal(),s=season(),sz=0.92+v*0.22;
  ell(c,x,y,11,4,'rgba(0,0,0,.18)');box(c,x-3.5,y-14,7,14,2,'#8a5a3b');
  const[c1,c2]=P.tree,alt=s===2&&v>0.5?'#e58a3a':c1;
  circ(c,x-8*sz,y-17,9*sz,c2);circ(c,x+8*sz,y-17,9*sz,c2);circ(c,x,y-26*sz,12*sz,alt);circ(c,x-5,y-20,8.5*sz,alt);circ(c,x+6,y-21,8.5*sz,alt);
  circ(c,x-4,y-30*sz,4*sz,'rgba(255,255,255,.18)');
  if(s===0&&v>0.45)for(let i=0;i<6;i++)circ(c,x+Math.cos(i*1.7+v*9)*9,y-22+Math.sin(i*2.3)*7,1.8,'#ffc4dc');
  if(s===3){ell(c,x,y-34*sz,9*sz,4,'#fff');ell(c,x-9*sz,y-24,5,2.5,'#fff');ell(c,x+9*sz,y-24,5,2.5,'#fff');}
}

function drawTile(c,m,x,y){
  const v=m.g[y][x],px=x*T,py=y*T,P=pal();
  switch(v){
    case 'g':case 'f':{
      c.fillStyle=P.g;c.fillRect(px,py,T,T);const h=hash(x,y),h2=hash(x+57,y+13);
      if(h<0.42){c.strokeStyle=P.g2;c.lineWidth=1.5;const tx=px+6+h2*18,ty=py+9+h*30;c.beginPath();c.moveTo(tx,ty+5);c.lineTo(tx-2,ty);c.moveTo(tx+3,ty+5);c.lineTo(tx+3,ty-1);c.moveTo(tx+6,ty+5);c.lineTo(tx+8,ty+1);c.stroke();}
      if(season()!==3&&h>0.95){circ(c,px+8+h2*14,py+20,2.3,['#ffffff','#ffd6e7','#fff3a0'][Math.floor(h2*3)]);circ(c,px+8+h2*14,py+20,0.9,'#f5a623');}
      break;}
    case 'p':{c.fillStyle=P.p;c.fillRect(px,py,T,T);const h=hash(x,y);if(h<0.6){circ(c,px+6+h*20,py+8+hash(y,x)*16,1.6,P.p2);circ(c,px+22-h*10,py+24,1.2,P.p2);}break;}
    case 'P':{c.fillStyle='#ddd3c3';c.fillRect(px,py,T,T);c.strokeStyle='#c8bca8';c.lineWidth=1;c.strokeRect(px+0.5,py+0.5,15,15);c.strokeRect(px+16.5,py+0.5,15,15);c.strokeRect(px+0.5,py+16.5,15,15);c.strokeRect(px+16.5,py+16.5,15,15);break;}
    case 'w':case 'b':{
      c.fillStyle=P.w;c.fillRect(px,py,T,T);
      const up=y>0?m.g[y-1][x]:'w';if(up!=='w'&&up!=='b'){c.fillStyle=P.w2;c.fillRect(px,py,T,4);}
      c.strokeStyle='rgba(255,255,255,.45)';c.lineWidth=1.4;const t=G.time,h=hash(x,y);
      const ox=px+6+h*14+Math.sin(t*1.5+x)*3,oy=py+12+h*10;c.beginPath();c.moveTo(ox,oy);c.quadraticCurveTo(ox+3,oy-3,ox+6,oy);c.quadraticCurveTo(ox+9,oy+3,ox+12,oy);c.stroke();
      if(v==='b'){c.fillStyle='#ba8450';c.fillRect(px,py,T,T);c.fillStyle='#93622f';for(let i=0;i<4;i++)c.fillRect(px,py+i*8+7,T,1.5);
        const l=m.g[y][x-1],r=m.g[y][x+1];c.fillStyle='#74491f';if(l!=='b')c.fillRect(px,py,3,T);if(r!=='b')c.fillRect(px+T-3,py,3,T);}
      break;}
    case 's':{c.fillStyle=P.s;c.fillRect(px,py,T,T);const h=hash(x,y);circ(c,px+8+h*16,py+10+h*12,1.1,'rgba(160,130,80,.45)');break;}
    case 'F':case 'D':{
      c.fillStyle='#e3b77f';c.fillRect(px,py,T,T);c.fillStyle='#cf9e64';for(let i=0;i<4;i++)c.fillRect(px,py+i*8+7,T,1);
      c.fillRect(px+((y%2)?10:22),py,1,T);
      if(v==='D'){box(c,px+3,py+5,26,20,5,'#c0504d');box(c,px+6,py+8,20,14,3,'#d9706a');}break;}
    case 'r':{c.fillStyle='#c4b294';c.fillRect(px,py,T,T);const h=hash(x,y);c.fillStyle='#a8957a';circ(c,px+6+h*18,py+8+hash(y,x)*16,2,'#a8957a');circ(c,px+24-h*10,py+24,1.4,'#9b8a70');if(h<0.3)ell(c,px+16,py+18,4,2.5,'#b3a184');break;}
    case 'C':{c.fillStyle='#5c5049';c.fillRect(px,py,T,T);const h=hash(x,y);circ(c,px+6+h*18,py+9+hash(y,x)*14,1.6,'#4a403a');circ(c,px+22-h*8,py+24,1.2,'#6d6058');break;}
    case 'S':{c.fillStyle='#ecd793';c.fillRect(px,py,T,T);c.strokeStyle='#d6bb62';c.lineWidth=1;const h=hash(x,y);
      for(let i=0;i<4;i++){const sx=px+4+((h*97+i*31)%24),sy=py+4+((h*53+i*17)%22);c.beginPath();c.moveTo(sx,sy);c.lineTo(sx+5,sy+(i%2?2:-2));c.stroke();}break;}
    case 'W':{
      if(y===1&&x>0&&x<m.w-1){c.fillStyle=m.wall;c.fillRect(px,py,T,T);c.fillStyle='rgba(255,255,255,.22)';c.fillRect(px+4,py,6,T-6);c.fillRect(px+20,py,6,T-6);
        c.fillStyle='#a8774c';c.fillRect(px,py+T-6,T,6);}
      else if(y===0){c.fillStyle='#6a462d';c.fillRect(px,py,T,T);c.fillStyle='#7d5638';c.fillRect(px,py+T-6,T,6);}
      else{c.fillStyle='#5b3c27';c.fillRect(px,py,T,T);}
      break;}
  }
}

const FIELD={x:4,y:8,w:6,h:6};
function drawFieldTile(c,x,y,t){
  const px=x*T,py=y*T;
  if(!t||t.s===0){c.fillStyle='#c9a46c';c.fillRect(px+1,py+1,T-2,T-2);const h=hash(x,y);circ(c,px+8+h*14,py+10+h*10,1.4,'#b38c55');circ(c,px+20,py+22-h*8,1.2,'#b38c55');
    if(season()===3){circ(c,px+6+h*18,py+7,2,'#f4f8fa');circ(c,px+24-h*10,py+25,2.4,'#f4f8fa');}return;}
  c.fillStyle=t.w?'#6b4426':'#94643a';c.fillRect(px+1,py+1,T-2,T-2);
  c.fillStyle=t.w?'#57351c':'#7d522f';for(let i=0;i<3;i++)box(c,px+4,py+6+i*9,24,3,1.5,c.fillStyle);
  if(t.w){circ(c,px+9,py+12,1.2,'rgba(150,210,255,.6)');circ(c,px+22,py+21,1.2,'rgba(150,210,255,.6)');}
}
function leaf(c,x,y,rx,ry,rot,col){c.save();c.translate(x,y);c.rotate(rot);ell(c,0,-ry*0.6,rx,ry,col);c.restore();}
function drawCrop(c,x,y,t){
  const cx=x*T+16,cy=y*T+24;
  if(t.s===2&&!t.c){line(c,cx-4,cy,cx-6,cy-9,'#9a7a4a',1.6);line(c,cx,cy,cx+1,cy-11,'#9a7a4a',1.6);line(c,cx+4,cy,cx+7,cy-8,'#9a7a4a',1.6);ell(c,cx+1,cy-12,3,1.5,'#b4935e');return;}
  if(!t.c)return;const cd=CROPS[t.c];const st=t.r?3:t.g===0?0:(t.g/cd.days<0.5?1:2);
  if(st===0){circ(c,cx-5,cy-2,1.6,'#3b2a1a');circ(c,cx,cy-4,1.6,'#3b2a1a');circ(c,cx+5,cy-2,1.6,'#3b2a1a');return;}
  if(st===1){line(c,cx,cy,cx,cy-5,'#5a9a3c',1.4);leaf(c,cx-1,cy-5,2.4,4,-0.9,cd.leaf);leaf(c,cx+1,cy-5,2.4,4,0.9,cd.leaf);return;}
  if(cd.tall){box(c,cx-1.6,cy-24,3.2,25,1.5,'#6dbb45');leaf(c,cx,cy-8,2.6,8,-1,'#7cc950');leaf(c,cx,cy-14,2.6,8,1,'#7cc950');leaf(c,cx,cy-20,2.4,7,-0.8,'#7cc950');
    if(st===3)drawItem(c,t.c,cx+5,cy-14,16);}
  else{const sc=st===3?1.15:1;leaf(c,cx,cy,3.5*sc,8*sc,-0.9,cd.leaf);leaf(c,cx,cy,3.5*sc,8*sc,0.9,cd.leaf);leaf(c,cx,cy,3.5*sc,9*sc,0,cd.leaf);
    if(cd.ground){leaf(c,cx,cy,3,7,-1.8,cd.leaf);leaf(c,cx,cy,3,7,1.8,cd.leaf);}
    if(st===3)drawItem(c,t.c,cx,cd.ground?cy-4:cy-9,cd.ground?20:16);}
  if(st===3&&((G.time*1.3+x*0.7+y*0.3)%3)<0.35)star(c,cx+8,cy-16,3.5,'#fff7b0');
}

function drawBuilding(c,o){
  const x=o.x*T,y=o.y*T,w=o.w*T,h=o.h*T,wallTop=y+T*1.15,s=season();
  c.fillStyle='rgba(0,0,0,.13)';c.fillRect(x+4,y+h-3,w,5);
  box(c,x+3,wallTop,w-6,y+h-wallTop,4,o.wall);
  c.strokeStyle='rgba(0,0,0,.07)';c.lineWidth=1;for(let yy=wallTop+8;yy<y+h-2;yy+=8){c.beginPath();c.moveTo(x+5,yy);c.lineTo(x+w-5,yy);c.stroke();}
  const rt=y-T*0.55,rb=wallTop+6,inset=T*0.65;
  if(o.chimney){box(c,x+w-T*1.4,rt-8,10,18,2,'#a35d3d');}
  c.fillStyle=o.roof;c.beginPath();c.moveTo(x-6,rb);c.lineTo(x+w+6,rb);c.lineTo(x+w-inset,rt);c.lineTo(x+inset,rt);c.closePath();c.fill();
  c.strokeStyle='rgba(255,255,255,.2)';c.lineWidth=2;
  for(let i=1;i<4;i++){const k=i/4,yy=lerp(rt,rb,k),xl=lerp(x+inset,x-6,k),xr=lerp(x+w-inset,x+w+6,k);c.beginPath();c.moveTo(xl+2,yy);c.lineTo(xr-2,yy);c.stroke();}
  if(s===3){c.fillStyle='rgba(255,255,255,.92)';c.beginPath();c.moveTo(x+inset-2,rt);c.lineTo(x+w-inset+2,rt);c.lineTo(x+w-inset+6,rt+9);c.lineTo(x+inset-6,rt+9);c.closePath();c.fill();}
  c.fillStyle='rgba(0,0,0,.16)';c.fillRect(x-6,rb-3,w+12,3);
  const wy=wallTop+(y+h-wallTop)*0.2;
  for(const wx of o.windows||[]){const px=x+wx*T+6;box(c,px,wy,20,16,3,'#fff');box(c,px+2,wy+2,16,12,2,'#9fd8f2');c.fillStyle='#fff';c.fillRect(px+9,wy+2,2,12);c.fillRect(px+2,wy+7,16,2);
    if(o.flowerbox){box(c,px-1,wy+16,22,4,1.5,'#9b6a3c');if(s!==3){circ(c,px+4,wy+15,2,'#ff7aa2');circ(c,px+10,wy+15,2,'#ffd166');circ(c,px+16,wy+15,2,'#ff7aa2');}}}
  const dx=o.door[0]*T,dy=y+h;
  if(o.barnDoor){box(c,dx+2,dy-28,28,28,3,'#f4efe6');c.strokeStyle='#c0504d';c.lineWidth=2.5;c.strokeRect(dx+5,dy-25,22,22);line(c,dx+5,dy-25,dx+27,dy-3,'#c0504d',2.5);line(c,dx+27,dy-25,dx+5,dy-3,'#c0504d',2.5);}
  else{box(c,dx+5,dy-27,22,27,5,o.doorC||'#8a5a3b');c.fillStyle='rgba(255,255,255,.15)';c.fillRect(dx+8,dy-24,7,21);circ(c,dx+22,dy-13,1.8,'#f5c542');}
  if(o.sign){const sy=dy-48;box(c,dx+3,sy,26,18,4,'#5b3a24');box(c,dx+4.5,sy+1.5,23,15,3,'#f7e3b5');emo(c,o.sign,dx+16,sy+9.5,13);}
}

function drawObj(c,o){
  const x=o.x*T,y=o.y*T,w=o.w*T,h=o.h*T,s=season();
  switch(o.k){
    case 'tree':drawTree(c,o.x,o.y);break;
    case 'bush':{const col=s===3?'#cddde5':s===2?'#c98a3a':'#5fae55';ell(c,x+16,y+28,12,4,'rgba(0,0,0,.15)');circ(c,x+9,y+21,8,col);circ(c,x+23,y+21,8,col);circ(c,x+16,y+15,9,col);circ(c,x+12,y+13,3,'rgba(255,255,255,.22)');
      if(s===1){circ(c,x+10,y+20,1.8,'#e63946');circ(c,x+20,y+16,1.8,'#e63946');circ(c,x+22,y+23,1.8,'#e63946');}break;}
    case 'rock':ell(c,x+16,y+27,12,4,'rgba(0,0,0,.15)');ell(c,x+16,y+20,12,9,'#a7a9ac');ell(c,x+12,y+16,6,4,'#c4c6c9');if(s===3)ell(c,x+16,y+13,8,3,'#fff');break;
    case 'building':drawBuilding(c,o);break;
    case 'flowers':if(s===3)break;for(let i=0;i<o.w*o.h*3;i++){const hx=hash(o.x*7+i,o.y*3+i),hy=hash(o.y+i*5,o.x+i);const fx=x+4+hx*(w-8),fy=y+6+hy*(h-10);
      const col=['#ff7aa2','#ffd166','#ffffff','#b28dff'][i%4];for(let k=0;k<5;k++){const a=k/5*Math.PI*2;circ(c,fx+Math.cos(a)*2.2,fy+Math.sin(a)*2.2,1.7,col);}circ(c,fx,fy,1.2,'#f59e0b');}break;
    case 'shipbox':ell(c,x+16,y+29,13,3.5,'rgba(0,0,0,.15)');box(c,x+3,y+9,26,20,3,'#c48a4a');box(c,x+1,y+5,30,7,3,'#9a6533');
      c.fillStyle='#a8743d';c.fillRect(x+3,y+18,26,2);drawCoin(c,x+16,y+21,5);break;
    case 'fountain':{const fz=s===3;ell(c,x+32,y+44,31,15,'#b8c2c8');ell(c,x+32,y+43,26,11,fz?'#d4ecf7':'#7cc7ef');box(c,x+28,y+16,8,26,3,'#cfd8dc');ell(c,x+32,y+17,11,4.5,'#cfd8dc');ell(c,x+32,y+16,8,3,fz?'#d4ecf7':'#7cc7ef');
      if(!fz)for(let i=0;i<6;i++){const a=(G.time*1.5+i/6)%1,ang=i/6*Math.PI*2;circ(c,x+32+Math.cos(ang)*a*16,y+14-Math.sin(a*Math.PI)*10+a*24,1.6,'rgba(255,255,255,.85)');}break;}
    case 'lamp':{line(c,x+16,y+29,x+16,y-6,'#4a4f57',3);box(c,x+10,y-16,12,13,3,'#4a4f57');const lit=DARK_FEST.has(festToday());box(c,x+12,y-14,8,9,2,lit?'#ffe07a':'#fff4cc');
      if(lit){c.fillStyle='rgba(255,224,122,.25)';c.beginPath();c.arc(x+16,y-10,16,0,Math.PI*2);c.fill();}break;}
    case 'bench':box(c,x+2,y+8,28,5,2,'#a0693f');box(c,x+2,y+16,28,6,2,'#b97d4a');c.fillStyle='#6b4a33';c.fillRect(x+5,y+22,3,7);c.fillRect(x+24,y+22,3,7);break;
    case 'sign':line(c,x+16,y+29,x+16,y+14,'#6b4a33',3);box(c,x+3,y+2,26,16,3,'#8a5a3b');box(c,x+5,y+4,22,12,2,'#f7e3b5');emo(c,o.e,x+16,y+10.5,10);break;
    case 'kitchen':box(c,x+1,y+2,w-2,28,3,'#d9a066');box(c,x+1,y+2,w-2,6,3,'#f2efe8');box(c,x+3,y+3,26,24,2,'#3f444c');
      circ(c,x+10,y+11,4.2,'#666');circ(c,x+22,y+11,4.2,'#666');box(c,x+16,y-2,13,11,4,'#e5534b');box(c,x+14,y-3,17,3,1.5,'#c0392b');
      box(c,x+35,y+12,24,14,2,'#c98b55');circ(c,x+47,y+19,1.5,'#7a4b25');break;
    case 'shelf':box(c,x+2,y-12,28,42,3,'#8a5a3b');box(c,x+4,y-10,24,38,2,'#6b4428');
      for(let r=0;r<3;r++){c.fillStyle='#8a5a3b';c.fillRect(x+4,y+1+r*12,24,2);for(let i=0;i<5;i++){const hc=hash(o.x+i,r);box(c,x+5+i*4.6,y-8+r*12,3.8,9,1,['#e5534b','#3f9ad8','#f5c542','#7cc576','#b28dff'][Math.floor(hc*5)]);}}break;
    case 'calendar':box(c,x+7,y+4,18,20,2,'#fff');box(c,x+7,y+4,18,6,2,'#e5534b');for(let i=0;i<3;i++)for(let j=0;j<3;j++)circ(c,x+11+i*5,y+14+j*3.5,0.9,'#999');break;
    case 'window':box(c,x+6,y+5,20,18,3,'#fff');box(c,x+8,y+7,16,14,2,'#a8dcf3');c.fillStyle='#fff';c.fillRect(x+15,y+7,2,14);c.fillRect(x+8,y+13,16,2);break;
    case 'wardrobe':box(c,x+2,y-16,28,46,3,'#b07a4a');box(c,x+4,y-14,11,42,2,'#c48a55');box(c,x+17,y-14,11,42,2,'#c48a55');circ(c,x+13,y+6,1.5,'#f5c542');circ(c,x+19,y+6,1.5,'#f5c542');break;
    case 'bed':box(c,x+2,y+1,28,62,4,'#a0693f');box(c,x+5,y+4,22,11,4,'#fff');box(c,x+3,y+17,26,44,4,'#7fb7e6');
      c.fillStyle='#a9d1f2';for(let i=0;i<3;i++)c.fillRect(x+3,y+24+i*12,26,3);break;
    case 'toolbox':ell(c,x+16,y+28,12,3,'rgba(0,0,0,.15)');box(c,x+5,y+12,22,16,3,'#e5534b');box(c,x+5,y+12,22,5,2,'#c0392b');c.strokeStyle='#555';c.lineWidth=2;c.beginPath();c.arc(x+16,y+12,5,Math.PI,0);c.stroke();box(c,x+14,y+17,4,3,1,'#f5c542');break;
    case 'chest':ell(c,x+16,y+29,13,3,'rgba(0,0,0,.15)');box(c,x+3,y+9,26,20,4,'#b5793f');box(c,x+3,y+9,26,7,4,'#9a6533');c.fillStyle='#7a4b25';c.fillRect(x+8,y+9,3,20);c.fillRect(x+21,y+9,3,20);box(c,x+14,y+15,4,5,1,'#f5c542');break;
    case 'table':ell(c,x+32,y+29,26,4,'rgba(0,0,0,.12)');box(c,x+4,y+4,56,18,4,'#c98b55');box(c,x+4,y+4,56,4,3,'#dba06a');c.fillStyle='#8a5a3b';c.fillRect(x+8,y+22,4,8);c.fillRect(x+52,y+22,4,8);
      box(c,x+28,y-2,8,9,3,'#7fb7e6');emo(c,s===3?'🎄':'🌷',x+32,y-7,12);break;
    case 'rug':box(c,x+2,y+2,w-4,h-4,12,'#f2a65a');box(c,x+7,y+7,w-14,h-14,9,'#f7c88a');break;
    case 'plant':box(c,x+10,y+18,12,11,3,'#c0704d');circ(c,x+16,y+12,7,'#5fae55');circ(c,x+11,y+15,5,'#4f9a48');circ(c,x+21,y+15,5,'#4f9a48');break;
    case 'counter':box(c,x,y+4,w,26,3,'#c98b55');box(c,x,y+2,w,7,3,'#e2b07a');c.fillStyle='#b07848';for(let i=1;i<o.w;i++)c.fillRect(x+i*T,y+10,1.5,20);
      (o.goods||[]).forEach((g,i)=>emo(c,g,x+16+i*T*((o.w-1)/Math.max(1,o.goods.length-1)),y+1,13));break;
    case 'goods':for(let i=0;i<o.w;i++){box(c,x+i*T+2,y+4,T-4,24,2,'#8a5a3b');c.fillStyle='#6b4428';c.fillRect(x+i*T+4,y+15,T-8,2);
      emo(c,o.items[(i*2)%o.items.length],x+i*T+11,y+10,9);emo(c,o.items[(i*2+1)%o.items.length],x+i*T+21,y+10,9);emo(c,o.items[(i+2)%o.items.length],x+i*T+16,y+22,9);}break;
    case 'frames':for(let i=0;i<o.w;i++){const rb=S?S.rubbings.slice(-o.w):[],id=rb[i],fx=x+i*T;box(c,fx+3,y+5,26,20,2,'#8a5a3b');box(c,fx+5,y+7,22,16,1.5,'#fbf6ea');
      if(id){c.save();c.translate(fx+16,y+15);c.scale(0.55,0.55);const d=ITEMS[id];if(d.e){c.globalAlpha=0.85;emo(c,d.e,0,0,24);}else drawItem(c,id,0,0,32);c.restore();}
      else{c.fillStyle='rgba(0,0,0,.18)';c.font='bold 10px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('?',fx+16,y+15);}}break;
    case 'tank':box(c,x+2,y-2,28,60,4,'#5b6b78');box(c,x+4,y,24,56,3,'#8fd3f2');for(let i=0;i<3;i++){const fy=y+10+i*16,fx=x+8+((G.time*8+i*13)%16);ell(c,fx,fy,4,2.4,['#f5a623','#e5534b','#f5c542'][i]);}
      circ(c,x+10,y+48,2,'#5fae55');circ(c,x+22,y+50,2.5,'#5fae55');break;
    case 'trough':{const fed=o.home==='coop'?S&&S.coopFed:S&&S.barnFed;box(c,x+2,y+12,w-4,16,4,'#9b6a3c');box(c,x+5,y+14,w-10,8,3,fed?(o.home==='coop'?'#e8c27a':'#e9cf6a'):'#5a3a20');
      if(fed)for(let i=0;i<o.w*4;i++)circ(c,x+8+i*((w-16)/(o.w*4)),y+15+hash(i,o.x)*4,1.4,o.home==='coop'?'#c9973e':'#c7ad44');break;}
    case 'nest':box(c,x+4,y+8,24,16,3,'#a0693f');ell(c,x+16,y+12,9,4,'#e9cf6a');break;
    case 'hay':ell(c,x+w/2,y+27,w/2-2,4,'rgba(0,0,0,.12)');ell(c,x+w/2,y+18,w/2-3,12,'#e9cf6a');ell(c,x+w/2-4,y+13,w/4,6,'#f3dc85');c.strokeStyle='#c9ad44';c.lineWidth=1;for(let i=0;i<5;i++){c.beginPath();c.moveTo(x+8+i*(w-16)/4,y+12);c.lineTo(x+10+i*(w-16)/4,y+24);c.stroke();}break;
    case 'desk':box(c,x+2,y+6,w-4,22,3,'#9a6533');box(c,x+2,y+4,w-4,6,3,'#b5793f');box(c,x+14,y,14,8,1,'#fff');emo(c,'🖋️',x+w-18,y+2,10);break;
    case 'crate':box(c,x+3,y+10,26,19,3,'#b5793f');c.fillStyle='#8a5a3b';c.fillRect(x+3,y+18,26,2);emo(c,o.e,x+16,y+9,14);break;
    case 'snowspot':{const key=festKey(),st=S&&S.fest[key]?3:(S?S.snow:0);ell(c,x+16,y+28,13,4,'rgba(0,0,0,.12)');
      if(st===0){ell(c,x+16,y+22,13,8,'#fff');ell(c,x+12,y+19,6,3,'#eef6fb');break;}
      circ(c,x+16,y+18,11,'#fff');c.strokeStyle='#d6e4ee';c.lineWidth=1;c.beginPath();c.arc(x+16,y+18,11,0,Math.PI*2);c.stroke();
      if(st>=2){circ(c,x+16,y+2,8,'#fff');c.beginPath();c.arc(x+16,y+2,8,0,Math.PI*2);c.stroke();}
      if(st>=3){circ(c,x+13,y,1.2,'#222');circ(c,x+19,y,1.2,'#222');c.fillStyle='#f28c28';c.beginPath();c.moveTo(x+16,y+2);c.lineTo(x+22,y+4);c.lineTo(x+16,y+4.5);c.fill();
        box(c,x+9,y-9,14,3,1,'#333');box(c,x+11,y-17,10,9,2,'#333');box(c,x+8,y+8,16,4,2,'#e5534b');box(c,x+18,y+9,4,9,2,'#e5534b');}
      break;}
    default:if(typeof drawObjExtra==='function')drawObjExtra(c,o);
  }
}
