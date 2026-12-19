'use strict';
/* =====================================================================
   v1.7：天氣
   每天早上睡醒算一次（每天各自獨立）：
   - 春天 1/10、夏天 1/20、秋天 1/15 會下雨 ☔：下雨天田裡的菜自動喝飽水，不用澆水
   - 冬天 1/10 會下雪 ❄️：下雪天還是要自己澆水
   - 節日不下雨；「雪人節」一定會下雪
   下雨、下雪都可以出門。
   ===================================================================== */
const RAIN_P={0:1/10,1:1/20,2:1/15};
const SNOW_P=1/10;
function rollWeather(){const f=festToday();let w=null;
  if(S.season===3)w=(f==='snow'||Math.random()<SNOW_P)?'snow':null;
  else if(!f&&Math.random()<(RAIN_P[S.season]||0))w='rain';
  S.weather=w;
  if(w==='rain'){rainWater();return '☔ 今天下雨了！田裡的菜菜都喝飽水，今天不用澆水喔';}
  if(w==='snow')return '❄️ 今天下雪了！外面白白的好漂亮，菜菜還是要記得澆水喔';
  return null;}
// 下雨天：田裡（還有阿福伯的田）都算澆過水，今天新種的也一樣
function rainWater(){for(const t of S.field)if(t.c&&!t.r)t.w=true;if(S.nf)for(const t of S.nf.t)t.w=true;}
function updWeather(){if(S&&S.weather==='rain'&&G.mode==='game')for(const t of S.field)if(t.c&&!t.r&&!t.w)t.w=true;}
const weatherIcon=()=>S&&S.weather==='rain'?' ☔':S&&S.weather==='snow'?' ❄️':'';
// 畫面上的雨、下雪天的微光（2D、3D 共用，畫在螢幕這一層）
function weatherFx(c,m,x0,y0){if(!S||!m||m.indoor||!S.weather)return;const W=VW*T,H=VH*T;
  if(S.weather==='snow'){c.fillStyle='rgba(225,235,248,.10)';c.fillRect(x0,y0,W,H);return;}
  c.fillStyle='rgba(60,75,100,.18)';c.fillRect(x0,y0,W,H);
  c.strokeStyle='rgba(215,228,255,.6)';c.lineWidth=1.1;c.beginPath();
  for(let i=0;i<80;i++){const sp=300+hash(i,3)*140,x=x0+((hash(i,1)*W+G.time*35)%W),y=y0+((hash(1,i)*(H+30)+G.time*sp)%(H+30))-15;c.moveTo(x,y);c.lineTo(x-3,y+12);}
  c.stroke();
  c.strokeStyle='rgba(215,228,255,.45)';c.lineWidth=0.8;
  for(let i=0;i<14;i++){const ph=(G.time*1.7+hash(i,9))%1,x=x0+hash(i,7)*W,y=y0+hash(7,i)*H;c.globalAlpha=1-ph;c.beginPath();c.ellipse(x,y,2+ph*6,1+ph*2,0,0,Math.PI*2);c.stroke();}
  c.globalAlpha=1;}
