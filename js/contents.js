/* Contents list: marks the section being read. */
(() => {
const links=[...document.querySelectorAll('.contents a')],here=document.querySelector('.here'),parts=links.map(a=>document.getElementById(a.hash.slice(1)));
let now=-1,raf=0;
function mark(){raf=0;
  let i=0;parts.forEach((p,j)=>{if(p.getBoundingClientRect().top<innerHeight*.35)i=j});
  /* the last sections are short, so the end of the page counts as the last one */
  if(scrollY+innerHeight>document.documentElement.scrollHeight-8)i=parts.length-1;
  if(i===now&&here.style.opacity)return;now=i;
  links.forEach((a,j)=>j===i?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
  const li=links[i].parentElement;here.style.transform=`translateY(${li.offsetTop+(li.offsetHeight-18)/2}px)`;here.style.opacity=1;
}
const ask=()=>{raf||=requestAnimationFrame(mark)};
addEventListener('scroll',ask,{passive:true});addEventListener('resize',()=>{now=-1;ask()});document.fonts.ready.then(()=>{now=-1;ask()});mark();
})();
