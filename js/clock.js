'use strict';
/* =====================================================================
   v1.4：時間系統
   早上 6 點起床、晚上 10 點睡覺。標準一天約 20 分鐘（可在主選單改 15／20／30 分鐘）。
   打開選單、對話、釣魚時時間會停住；晚上 8 點提醒回家，10 點會自動回家睡覺（沒有懲罰）。
   ===================================================================== */
const DAY_START=6*60,DAY_END=22*60,REMIND_AT=20*60,DAY_LENS=[15,20,30];
let DAY_LEN=20;
function updClock(dt){
  if(G.mode!=='game'||!S||UI.top||G.busy||G.fishing)return;
  if(!S.tut.clock){S.tut.clock=true;flow(()=>banner({emoji:'🕰️',title:'現在有時間了！',lines:['太陽會在天上慢慢移動 ☀️','左上角可以看現在是早上、中午還是晚上','天黑了就回家睡覺吧 🌙']}));return;}
  if(S.clock==null)S.clock=DAY_START;
  S.clock=Math.min(DAY_END,S.clock+dt*(DAY_END-DAY_START)/(DAY_LEN*60));
  if(S.clock>=REMIND_AT&&S.remind!==S.total){S.remind=S.total;flow(nightRemind);return;}
  if(S.clock>=DAY_END)flow(autoSleep);
}
async function nightRemind(){SND.fx('select');
  await say(null,G.map.id==='house'?'🌙 天黑了，外面好安靜…\n媽媽說：「差不多該睡覺囉！」':'🌙 天黑了…\n媽媽說：「差不多該回家睡覺囉！」');}
async function autoSleep(){await say(null,'好睏喔…😴\n眼睛快要睜不開了，回家睡覺囉！');await doSleep();}
/* 現在是什麼時段（給 4 歲小朋友看的，不用數字） */
function dayPart(t){t=t==null?DAY_START:t;
  return t<11*60?['🌅','早上']:t<13*60?['☀️','中午']:t<17*60?['🌤️','下午']:t<19*60?['🌇','傍晚']:['🌙','晚上'];}
function clockChip(){const t=S.clock==null?DAY_START:S.clock,[e,n]=dayPart(t),k=Math.round((t-DAY_START)/(DAY_END-DAY_START)*100);
  const hh=Math.floor(t/60),mm=Math.floor(t%60/10)*10,h12=(hh+11)%12+1;
  return `<div class="chip tclock">${e} ${n} <b class="tnum">${h12}:${String(mm).padStart(2,'0')}</b></div>`;}
/* 天色：依照時間在畫面上蓋一層顏色，晚上窗戶和路燈會亮 */
const SKY_KEYS=[[DAY_START,[255,170,110,0.18]],[8*60,[255,220,170,0]],[15*60,[255,200,120,0]],[17*60,[255,160,80,0.16]],[18.5*60,[200,90,110,0.26]],[20*60,[30,40,110,0.42]],[DAY_END,[20,25,80,0.52]]];
function skyTint(t){for(let i=1;i<SKY_KEYS.length;i++){const[t1,c1]=SKY_KEYS[i];if(t<=t1){const[t0,c0]=SKY_KEYS[i-1],k=clamp((t-t0)/(t1-t0),0,1);return c0.map((v,j)=>v+(c1[j]-v)*k);}}return SKY_KEYS[SKY_KEYS.length-1][1];}
function nightLevel(t){return clamp((t-17.5*60)/(150),0,1);}
function drawDaylight(c,m){if(!S||G.mode!=='game')return;const t=S.clock==null?DAY_START:S.clock;
  if(m.id==='town'&&DARK_FEST.has(festToday()))return; // 晚上的節日本來就是夜景
  const[r,g,b,a]=skyTint(t),A=m.indoor?a*0.35:a;if(A<=0.005)return;
  const cx=G.cam.x,cy=G.cam.y;c.fillStyle=`rgba(${r|0},${g|0},${b|0},${A.toFixed(3)})`;c.fillRect(cx,cy,VW*T,VH*T);
  const n=nightLevel(t);if(n<=0||m.indoor)return;
  for(const o of m.objs){if(o.when&&!o.when())continue;
    if(o.k==='building'&&o.windows){const wallTop=o.y*T+T*1.15,wy=wallTop+(o.y*T+o.h*T-wallTop)*0.2;
      for(const wx of o.windows){const px=o.x*T+wx*T+6;c.globalAlpha=0.85*n;box(c,px+2,wy+2,16,12,2,'#ffe18a');c.globalAlpha=0.22*n;circ(c,px+10,wy+8,18,'#ffd36b');}}
    if(o.k==='lamp'){c.globalAlpha=0.9*n;box(c,o.x*T+12,o.y*T-14,8,9,2,'#ffe07a');c.globalAlpha=0.25*n;circ(c,o.x*T+16,o.y*T-10,22,'#ffd36b');}
    if(o.k==='torch'){c.globalAlpha=0.2*n;circ(c,o.x*T+16,o.y*T+10,26,'#ffb347');}}
  c.globalAlpha=1;
  // 夏天晚上有螢火蟲
  if(S.season===1&&n>0.5)for(let i=0;i<8;i++){const fx=cx+(hash(i,5)*VW*T+Math.sin(G.time*0.6+i)*24),fy=cy+(hash(5,i)*VH*T+Math.cos(G.time*0.8+i)*16);c.globalAlpha=(0.3+0.5*Math.abs(Math.sin(G.time*2+i)))*n;circ(c,fx,fy,1.8,'#e6ff8a');}
  c.globalAlpha=1;}
function dayLenNext(){DAY_LEN=DAY_LENS[(DAY_LENS.indexOf(DAY_LEN)+1)%DAY_LENS.length];saveSettings();}
