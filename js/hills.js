/* Hills behind the title. Drag the sun across the sky to change the time of day. */
(() => {
const {sin,PI,min,max,abs}=Math;
const head=document.querySelector('.opening'),by=head.querySelector('.byline'),band=head.querySelector('.band'),front=document.getElementById('land'),sun=document.getElementById('sun'),way=document.getElementById('way'),theme=document.querySelector('meta[name=theme-color]');
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const lerp=(a,b,p)=>a+(b-a)*p,cl=v=>max(0,min(1,v)),n1=v=>v.toFixed(1),step=p=>{p=cl(p);return p*p*p*(p*(p*6-15)+10)};
const mix=(a,b,p)=>{const f=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));a=f(a);b=f(b);return`rgb(${a.map((v,i)=>Math.round(lerp(v,b[i],p)))})`};
const css=getComputedStyle(document.documentElement),tone=n=>css.getPropertyValue('--'+n).trim(),MORNING=tone('morning'),MIDDAY=tone('sky'),EVENING=tone('evening');
const hours=t=>t<.3?'Morning':t<.72?'Midday':'Evening';
const START=.12,disc=sun.querySelector('i');
let t=START,to=t,s=0,raf=0,last=0,held=null,used=false,G;

const spot=t=>({x:lerp(G.x0,G.x1,t),y:G.top+(2*t-1)**2*G.drop});
function build(){
  const w=document.documentElement.clientWidth,hr=head.getBoundingClientRect(),m=w<700,b=Math.round(by.getBoundingClientRect().bottom-hr.top+(m?22:30)),h=b+(m?168:236),u=m?.62:1;
  /* phones: the sun passes over Caret. Wider: it crosses over the open sky on the right, down behind the hills */
  G=m?{w,x0:44,x1:w-44,top:42,drop:52}:{w,x0:w*.56,x1:w*.9,top:88,drop:(b-88)*.72};
  Object.assign(band.style,{left:`${-hr.left}px`,width:`${w}px`,height:`${h}px`});
  const wave=f=>{let d='M0 '+n1(f(0));for(let x=6;x<w+6;x+=6)d+=`L${min(x,w)} ${n1(f(min(x,w)))}`;return d+`V${h}H0Z`};
  const far=x=>b+(m?46:34)+(-26*sin(x/w*PI*1.5+2.5)-14*sin(x/w*PI*4+.6))*u-(m?0:62*step((x/w-.42)/.45)),
    mid=x=>b+(m?74:92)+(30*sin(x/w*PI*2+.5)+9*sin(x/w*PI*5))*u-(m?0:26*step((x/w-.5)/.5)),
    near=x=>b+(m?104:142)+(26*sin(x/w*PI*1.8+3.4)+8*sin(x/w*PI*6+1))*u,
    land=x=>b+(m?142:200)+20*u*sin(x/w*PI*2.3+1.1);
  front.setAttribute('viewBox',`0 0 ${w} ${h}`);
  way.setAttribute('viewBox',`0 0 ${w} ${h}`);
  front.innerHTML=`<path d="${wave(far)}" fill="var(--hill)"/><path d="${wave(mid)}" fill="var(--yellow)"/><path d="${wave(near)}" fill="var(--green)"/><path d="${wave(land)}" fill="var(--page)"/>`;
  draw();
}
function draw(){
  const v=cl(t),p=spot(v),air=v<.4?mix(MORNING,MIDDAY,step((v-.17)/.23)):v<.62?MIDDAY:mix(MIDDAY,EVENING,step((v-.62)/.34));
  band.style.backgroundColor=air;theme.content=air;
  sun.style.transform=`translate(${n1(p.x)}px,${n1(p.y)}px)`;
  sun.style.setProperty('--disc',mix('#FFF8DF','#FFE06A',v));sun.style.setProperty('--rim',mix('#D9A79C','#DE8748',v));
  const at=Math.round(to*100);if(+sun.getAttribute('aria-valuenow')!==at){sun.setAttribute('aria-valuenow',at);sun.setAttribute('aria-valuetext',hours(to))}
}
/* the way to drag it: dots run out along the sun's path behind an arrow tip, then fade. p: how far they have got, a: how solid */
function point(p,a){
  if(a<=0){if(way.innerHTML)way.innerHTML='';return}
  const r=parseFloat(getComputedStyle(sun).getPropertyValue('--r')),L=G.x1-G.x0,from=t+(r+13)/L,reach=min(.5*L,250)/L,tip=from+reach*p,P=[];
  for(let x=from,i=0;x<tip-9/L;x+=11/L,i++){const q=spot(x);P.push(`<circle cx="${n1(q.x)}" cy="${n1(q.y)}" r="2.1"/>`)}
  const q=spot(tip),b=spot(tip-.01),ang=Math.atan2(q.y-b.y,q.x-b.x)*180/PI;
  way.style.opacity=a;way.innerHTML=P.join('')+`<path d="M-9 -7.500L0 0L-9 7.500" transform="translate(${n1(q.x)} ${n1(q.y)}) rotate(${n1(ang)})"/>`;
}
function go(){if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}}
function tick(n){raf=0;const dt=min(.032,max(.001,(n-last)/1000));last=n;
  if(held!==null){t=to;s=0}else{s+=((to-t)*170-s*20)*dt;t+=s*dt}
  if(hint0){const k=(n-hint0)/1000;point(1-(1-cl(k/.6))**3,cl(k*8)*(1-cl((k-1.15)/.35)));if(k>=1.6){hint0=0;point(0,0);if(++rocks<3)wait=setTimeout(nudge,5000)}}
  if(held===null&&!hint0&&abs(to-t)<.0005&&abs(s)<.001){t=to;s=0}else raf=requestAnimationFrame(tick);
  draw()}
function hush(){hint0=0;point(0,0);clearTimeout(wait)}
function touched(){used=true;hush();sun.classList.remove('hint');sun.classList.add('moved')}

/* until it is first moved, the sun keeps giving a quick lean the way it can go (sun-lean in page.css, the slide to unlock button's own lean) under a label that says what to do. A dotted arrow shows the path, three times at most */
let hint0=0,rocks=0,wait=setTimeout(nudge,calm()?0:900);
function nudge(){if(used)return;sun.classList.add('hint');if(calm())point(1,1);else if(scrollY<200){hint0=performance.now();go()}}

sun.addEventListener('pointerdown',e=>{if(held!==null||e.button)return;held=e.pointerId;sun.setPointerCapture(held);
  /* caught mid-lean: carry on from where it is on screen */
  to=t=cl(t+(parseFloat(getComputedStyle(disc).translate)||0)/(G.x1-G.x0));s=0;sun.off=spot(t).x-e.clientX;hush();draw();sun.classList.add('held','byhand')});
sun.addEventListener('pointermove',e=>{if(e.pointerId!==held)return;const at=cl((e.clientX+sun.off-G.x0)/(G.x1-G.x0));if(abs(at-to)<.002)return;if(!used)touched();to=at;go()});
for(const k of['pointerup','pointercancel','lostpointercapture'])sun.addEventListener(k,e=>{if(e.pointerId===held){held=null;sun.classList.remove('held');if(!used){to=START;go()}}});
sun.addEventListener('keydown',e=>{sun.classList.remove('byhand');const d={ArrowRight:.05,ArrowUp:.05,ArrowLeft:-.05,ArrowDown:-.05,PageUp:.2,PageDown:-.2}[e.key],to2=e.key==='Home'?0:e.key==='End'?1:d?cl(to+d):null;if(to2===null)return;e.preventDefault();touched();to=t=to2;s=0;draw()});
let W=0;const size=()=>{const w=document.documentElement.clientWidth;if(w!==W){W=w;build();if(calm()&&!used&&sun.classList.contains('hint'))point(1,1)}};
addEventListener('resize',size);size();document.fonts.ready.then(build);
})();
