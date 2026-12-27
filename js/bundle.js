/* @ds-bundle: {"format":4,"namespace":"SoftHardware","components":[{"name":"Caret"},{"name":"Dial"},{"name":"Display"},{"name":"Console"},{"name":"Key"},{"name":"Meter"},{"name":"Switch"},{"name":"Compare"},{"name":"Term"}]} */
(function(){
'use strict';
var EFFORT=['low','medium','high','extra high','max'],ANG=[-110,-55,0,55,110];
var lerp=function(a,b,p){return a+(b-a)*p},clamp=function(v,a,b){return Math.max(a,Math.min(b,v))};
function make(html){var t=document.createElement('template');t.innerHTML=html.trim();return t.content.firstChild}

/* Caret: a drawing you pose. Everything stands on the bottom centre of the box. */
var POSE={
  rest:{},
  brace:{up:1.55,ly:-1,lid:1.2},
  squashed:{up:1.55,ly:-1,lid:.45,sx:1.3,sy:.62},
  falling:{up:1.4,ly:1,lid:1.25,sx:.84,sy:1.22},
  hop:{up:.9,ly:.9,lx:.5,r:8,sy:1.05},
  cursor:{w:0},
  look:{lx:-1,r:-5}
};
var LID=[.45,.9,1,1.15,1.3];
function Caret(host,opts){
  host.classList.add('sh-caret');host.setAttribute('aria-hidden','true');
  var serif=function(y){return '<rect class="body" x="15" y="'+y+'" width="50" height="11" rx="5.5"/>'};
  host.innerHTML='<svg width="100%" height="100%" viewBox="0 0 80 96"><g class="all"><path class="arm l"/><path class="arm r"/><g class="serifs">'+serif(4)+serif(85)+'</g><g class="stem"><path class="body" d="M23 14Q27 15 27 21V79Q27 85 23 86H57Q53 85 53 79V21Q53 15 57 14Z"/></g><g class="lids"><circle cx="34.3" cy="34" r="5" style="fill:var(--eye)"/><circle cx="45.7" cy="34" r="5" style="fill:var(--eye)"/><g class="pup"><circle cx="34.3" cy="34.5" r="2.5" style="fill:var(--pupil)"/><circle cx="45.7" cy="34.5" r="2.5" style="fill:var(--pupil)"/></g></g></g></svg>';
  var $=function(s){return host.querySelector(s)};
  function pose(p){
    var c=Object.assign({r:0,sx:1,sy:1,w:1,up:0,lid:1,lx:0,ly:0},typeof p==='string'?POSE[p]:p);
    var o=clamp(c.w*1.6-.6,0,1),hy=lerp(66,30,c.up),hx=lerp(13,20,c.up),a=function(k,v){k.setAttribute('transform',v)};
    a($('.all'),'translate(40 96) rotate('+c.r+') scale('+c.sx+' '+c.sy+') translate(-40 -96)');
    a($('.stem'),'translate(40 0) scale('+lerp(.22,1,c.w)+' 1) translate(-40 0)');
    a($('.serifs'),'translate(40 0) scale('+lerp(.12,1,c.w)+' 1) translate(-40 0)');
    a($('.lids'),'translate(0 34) scale(1 '+Math.max(.02,c.lid)+') translate(0 -34)');$('.lids').style.opacity=c.w>.7?1:0;
    a($('.pup'),'translate('+c.lx*2+' '+c.ly*2+')');
    $('.l').setAttribute('d','M29 55Q'+lerp(18,12,c.up)+' '+lerp(56,52,c.up)+' '+lerp(29,29-hx,o)+' '+lerp(55,hy,o));
    $('.r').setAttribute('d','M51 55Q'+lerp(62,68,c.up)+' '+lerp(56,52,c.up)+' '+lerp(51,51+hx,o)+' '+lerp(55,hy,o));
    $('.l').style.opacity=$('.r').style.opacity=o;
  }
  function effort(i){
    if(i==null){host.classList.remove('lit');host.style.removeProperty('--b');return}
    host.classList.add('lit');host.style.setProperty('--b','var(--effort-'+EFFORT[i].replace(' ','-')+')');pose({lid:LID[i]});
  }
  pose((opts&&opts.pose)||'rest');if(opts&&opts.effort!=null)effort(opts.effort);
  return{el:host,pose:pose,effort:effort};
}

/* Dial: five positions, by thumb, tap or keyboard. */
function Dial(host,opts){
  opts=opts||{};var L=opts.labels||EFFORT,v=opts.value==null?1:opts.value,d=null;
  host.classList.add('sh-dial');
  host.innerHTML=ANG.map(function(a,i){var r=a*Math.PI/180;return '<button type="button" class="sh-tick" tabindex="-1" aria-hidden="true" style="left:'+(108+84*Math.sin(r))+'px;top:'+(104-84*Math.cos(r))+'px"><i></i></button>'}).join('')+'<div class="sh-knob" role="slider" tabindex="0" aria-valuemin="1" aria-valuemax="5"><div class="sh-cap"></div><div class="sh-point"></div></div><span class="sh-label" aria-hidden="true"></span>';
  var k=host.querySelector('.sh-knob'),pt=host.querySelector('.sh-point'),T=[].slice.call(host.querySelectorAll('.sh-tick')),name=opts.name||'Effort';
  k.setAttribute('aria-label',name);host.lastChild.textContent=name;
  var turn=function(a){pt.style.transform='rotate('+a+'deg)'};
  function show(){k.setAttribute('aria-valuenow',v+1);k.setAttribute('aria-valuetext',L[v]);T.forEach(function(t,i){t.classList.toggle('on',i===v)})}
  function set(i,how){i=clamp(i,0,4);host.classList.toggle('now',how!=='tap');if(how!=='drag')turn(ANG[i]);if(i===v)return;v=i;show();if(opts.onchange)opts.onchange(v,L[v])}
  var at=function(e){var r=k.getBoundingClientRect();return Math.atan2(e.clientX-r.left-r.width/2,r.top+r.height/2-e.clientY)*180/Math.PI};
  k.onpointerdown=function(e){if(d||e.button)return;k.setPointerCapture(e.pointerId);d={id:e.pointerId,last:at(e),a:ANG[v]};host.classList.add('now')};
  k.onpointermove=function(e){if(!d||e.pointerId!==d.id)return;var n=at(e),x=n-d.last;if(x>180)x-=360;if(x<-180)x+=360;d.last=n;d.a=clamp(d.a+x,-170,170);var c=clamp(d.a,-110,110);turn(c+(d.a-c)*.2);set(Math.round((c+110)/55),'drag')};
  k.onpointerup=k.onpointercancel=k.onlostpointercapture=function(e){if(!d||e.pointerId!==d.id)return;d=null;host.classList.remove('now');turn(ANG[v])};
  k.onkeydown=function(e){var m={ArrowRight:v+1,ArrowUp:v+1,ArrowLeft:v-1,ArrowDown:v-1,Home:0,End:4}[e.key];if(m===undefined)return;e.preventDefault();set(m,'key')};
  T.forEach(function(t,i){t.onclick=function(){set(i,'tap')}});
  host.classList.add('now');turn(ANG[v]);show();
  return{el:host,get value(){return v},set:function(i){set(i,'tap')}};
}

/* Meter: a written value and a row of segments. */
function Meter(host,opts){
  var n=opts.segments||24;host.classList.add('sh-meter');host.setAttribute('role','meter');host.setAttribute('aria-label',opts.label);host.setAttribute('aria-valuemin','0');host.setAttribute('aria-valuemax','100');
  host.innerHTML='<p><span></span><span></span></p><div aria-hidden="true">'+Array(n+1).join('<i></i>')+'</div>';
  var s=host.querySelectorAll('span'),I=host.querySelectorAll('i');s[0].textContent=opts.label;
  function set(v){v=clamp(v,0,100);var t=Math.round(v)+'% '+(opts.unit||'used');host.setAttribute('aria-valuenow',Math.round(v));host.setAttribute('aria-valuetext',t);s[1].textContent=t;for(var i=0;i<n;i++)I[i].classList.toggle('on',i<Math.round(v/100*n))}
  set(opts.value||0);return{el:host,set:set};
}

function Switch(host,opts){
  opts=opts||{};host.classList.add('sh-switch');host.type='button';host.setAttribute('role','switch');host.appendChild(document.createElement('i'));
  var on=!!opts.on;function set(v){on=v;host.setAttribute('aria-checked',on);}
  host.addEventListener('click',function(){set(!on);if(opts.onchange)opts.onchange(on)});set(on);
  return{el:host,set:set,get on(){return on}};
}

/* Compare: the host holds .before and .after; the reader drags between them. */
function Compare(host,opts){
  opts=opts||{};host.classList.add('sh-compare');
  var r=make('<input type="range" min="0" max="100" step="1">');r.value=opts.value==null?50:opts.value;r.setAttribute('aria-label',opts.label||'Compare');
  host.appendChild(r);host.appendChild(document.createElement('i'));
  function show(){host.style.setProperty('--at',r.value+'%');r.setAttribute('aria-valuetext',r.value+'% '+(opts.beforeName||'before'))}
  r.addEventListener('input',show);show();return{el:host,set:function(v){r.value=v;show()}};
}

/* Term: tap or focus to open, tap away or Escape to close. Hover opens it with a mouse. */
var openTerm=null,count=0;
function Term(host,text){
  host.classList.add('sh-term');host.type='button';
  var tip=make('<span class="sh-tip" role="tooltip"></span>');tip.id='sh-tip-'+(++count);tip.textContent=text;
  (host.closest('.sh')||document.body).appendChild(tip);host.setAttribute('aria-describedby',tip.id);
  function place(){
    var r=host.getClientRects()[0],p=tip.offsetParent?tip.offsetParent.getBoundingClientRect():{left:-scrollX,top:-scrollY},w=tip.offsetWidth,h=tip.offsetHeight,vw=document.documentElement.clientWidth;
    var mid=r.left+r.width/2,x=clamp(mid-w/2,12,Math.max(12,vw-w-12)),y=r.top-h-10;if(y<8)y=r.bottom+10;
    tip.style.left=(x-p.left)+'px';tip.style.top=(y-p.top)+'px';tip.style.setProperty('--ox',(mid-x)+'px');
  }
  var api={open:function(){if(openTerm&&openTerm!==api)openTerm.close();openTerm=api;place();tip.classList.add('open')},close:function(){tip.classList.remove('open');if(openTerm===api)openTerm=null}};
  host.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse')api.open()});
  host.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse'&&document.activeElement!==host)api.close()});
  host.addEventListener('click',function(){api.open()});host.addEventListener('focus',api.open);host.addEventListener('blur',api.close);
  host.addEventListener('keydown',function(e){if(e.key==='Escape')api.close()});
  return api;
}
document.addEventListener('pointerdown',function(e){if(openTerm&&!(e.target.closest&&e.target.closest('.sh-term')))openTerm.close()});

window.SoftHardware={Caret:Caret,Dial:Dial,Meter:Meter,Switch:Switch,Compare:Compare,Term:Term,Key:'sh-key',Console:'sh-console',Display:'sh-display',effort:EFFORT};
})();
