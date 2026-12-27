/* Caret, the guide. Drops into the effort display when the reader reaches it, then reacts to the dial. */
(() => {
const {sin,cos,PI,exp,min,max,abs}=Math;
const page=document.getElementById('page'),host=document.getElementById('guide'),screen_=document.getElementById('screen'),read=document.getElementById('read'),box_=document.getElementById('effort');
const caret=SoftHardware.Caret(host),LID=[.45,.9,1,1.15,1.3];
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const lerp=(a,b,p)=>a+(b-a)*p,cl=p=>max(0,min(1,p)),seg=(t,a,b)=>cl((t-a)/(b-a)),soft=p=>.5-.5*cos(PI*p),outq=p=>1-(1-p)**4;
const REST={r:0,sx:1,sy:1,w:1,up:0,lid:1,lx:0,ly:0,a:1};
let C={...REST,x:0,y:0,s:1,a:0},S,level=1,run=0,tick=0;

function draw(){host.style.opacity=C.a;host.style.transform=`translate(${C.x}px,${C.y}px) scale(${C.s}) translate(-40px,-96px)`;caret.pose(C)}
function tidy(){box_.style.transform=''}
/* one runner: a new move takes over from wherever Caret is */
function play(ms,fn){
  cancelAnimationFrame(tick);S.stop?.(false);tidy();
  return new Promise(res=>{S.stop=res;const t0=performance.now(),id=run;
    const f=n=>{if(id!==run)return res(false);const t=max(0,n-t0);fn(min(t,ms)/1000);draw();if(t<ms)tick=requestAnimationFrame(f);else{S.stop=null;res(true)}};
    fn(0);draw();tick=requestAnimationFrame(f)});
}
const hop=(p,a,b,arc)=>({x:lerp(a.x,b.x,p),y:lerp(a.y,b.y,p)-4*arc*p*(1-p),s:lerp(a.s,b.s,p)});
const squash=(t,k=.2)=>{const v=exp(-11*t)*cos(20*t)*k;C.sy=1-v;C.sx=1+v*.7};

function box(el){const a=el.getBoundingClientRect(),b=page.getBoundingClientRect();return{x:a.left-b.left,y:a.top-b.top,w:a.width,h:a.height,cx:a.left-b.left+a.width/2}}
const dock=()=>{const r=box(read),s=box(screen_);return{x:r.x+r.w+25,y:s.y+s.h/2+26,s:.56}};
function rest(){Object.assign(C,REST,dock());C.lid=LID[level];draw()}

/* into the display, and the box takes the hit */
async function drop(){
  S.at='dock';const b=dock(),a={x:b.x+34,y:scrollY-10,s:.8,sx:1,sy:1},T=max(.34,min(.5,(b.y-a.y)/1300));let lit=false;caret.effort(null);
  await play(T*1000+900,t=>{
    const p=cl(t/T);
    if(p<1){const k=sin(PI*min(1,p*1.15));
      Object.assign(C,REST,{x:lerp(a.x,b.x,soft(p)),y:lerp(a.y,b.y,p*(.62+.38*p)),s:lerp(a.s,b.s,p),up:1.35,ly:1,lid:1.25});
      C.sy=lerp(a.sy,1,cl(p*5))+.3*max(0,k);C.sx=lerp(a.sx,1,cl(p*5))-.2*max(0,k);C.r=max(-16,min(16,(a.x-b.x)*.09))*sin(PI*p)}
    else{const k=t-T,dip=exp(-6.5*k)*sin(16*k)*22,h=exp(-9*k)*cos(17*k)*.42;box_.style.transform=`translateY(${dip}px)`;
      Object.assign(C,REST,b);C.y+=dip;C.sy=1-h;C.sx=1+h*.6;C.lid=k<.16?.12:lerp(.12,LID[level],outq(seg(k,.16,.34)));C.up=1.2*(1-outq(seg(k,.02,.3)))}
    if(!lit&&C.y-40*C.s>b.y-78){lit=true;host.classList.add('snap');caret.effort(level);requestAnimationFrame(()=>requestAnimationFrame(()=>host.classList.remove('snap')))}
  });
  if(S.at==='dock'&&!S.stop){tidy();rest()}
}
function settle(){S.at='dock';S.done=true;caret.effort(level);tidy();rest()}
const spot=()=>{const r=screen_.getBoundingClientRect();return r.top+r.height/2};
const visible=()=>{const y=spot();return y>40&&y<innerHeight*.8};
function look(){if(S.at!=='away'||S.stop)return;const y=spot();if(y<=40)settle();else if(visible())drop()}
function follow(){if(!S.done||S.at!=='away')return;if(calm()){if(spot()<innerHeight*.8)settle()}else look()}
addEventListener('scroll',follow,{passive:true});
let rz;addEventListener('resize',()=>{cancelAnimationFrame(rz);rz=requestAnimationFrame(()=>{if(S.at==='dock')rest();else follow()})});

/* called when the reader changes the effort level */
function react(i){
  const up=i>level;level=i;
  if(!S.done||S.at!=='dock'){run++;S.done=true;S.stop=null;tidy();return settle()}
  caret.effort(i);const b=dock();
  if(calm())return rest();
  const a={...C},T=.24,arc=6+i*2.5;
  play(720,t=>{const p=cl(t/T);
    if(p<1){Object.assign(C,hop(p,a,b,arc));C.up=lerp(a.up,.5+i*.12,p);C.r=(up?7:-7)*sin(PI*p);C.sx=C.sy=1;C.lid=lerp(a.lid,LID[i],p);C.ly=0;C.lx=lerp(a.lx,0,p)}
    else{const k=t-T;Object.assign(C,REST,b);squash(k);C.lid=LID[i];C.up=(.5+i*.12)*(1-outq(seg(k,.04,.34)))}});
}
async function start(){
  const id=++run;S={at:'away',stop:null,done:false};C.a=0;draw();
  await Promise.race([Promise.all([document.fonts.load('600 40px "Instrument Sans"'),document.fonts.load('28px "DM Mono"')]),new Promise(r=>setTimeout(r,900))]).catch(()=>{});
  if(id!==run)return;S.done=true;if(scrollY>200&&spot()<innerHeight*.8)settle();else follow();              /* opened further down the page: already in place */
}
window.Guide={react,get level(){return level}};
start();
})();
