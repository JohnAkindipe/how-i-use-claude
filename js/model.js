/* Model selection: the effort dial and its posters. */
(() => {
document.querySelectorAll('[data-term]').forEach(b=>SoftHardware.Term(b,b.dataset.term));

/* One poster, five efforts. Low is a rough first pass. From medium on, only tiny things change. */
const lights=n=>Array.from({length:n},(_,i)=>{const x=14+i*(212/(n-1)),u=(x-120)/120;return`<circle cx="${x}" cy="${150-26*u*u+20}" r="5.5" fill="${i%2?'#F6B9D0':'#FFD94F'}"/>`}).join('');
const awning=(x,y,w,a,b)=>{const n=5,s=w/n;return Array.from({length:n},(_,i)=>`<path d="M${x+i*s} ${y}h${s}v34a${s/2} ${s/2} 0 0 1 ${-s} 0Z" fill="${i%2?b:a}"/>`).join('')};
function poster(l){
  if(!l)return`<svg viewBox="0 0 240 320" aria-hidden="true"><rect width="240" height="320" fill="#fff"/><text x="120" y="62" text-anchor="middle" font-family="Instrument Sans" font-size="26" fill="#23292E">Night Market</text><circle cx="120" cy="132" r="30" fill="#FFD94F"/>${awning(70,196,100,'#F6B9D0','#fff')}<rect x="76" y="236" width="88" height="34" fill="#C9D0D6"/><text x="120" y="298" text-anchor="middle" font-family="Instrument Sans" font-size="15" fill="#23292E">Friday 6pm, Marina Road</text></svg>`;
  return`<svg viewBox="0 0 240 320" aria-hidden="true"><rect width="240" height="320" fill="#1E2B5E"/><circle cx="182" cy="${l>2?103:104}" r="42" fill="#FFD94F"/>${l>2?'<circle cx="196" cy="94" r="6" fill="#F3C93A"/>':''}
<g font-family="Instrument Sans" font-weight="700" fill="#fff" letter-spacing="-2.500"><text x="16" y="62" font-size="54">Night</text><text x="16" y="110" font-size="54">market</text></g>
<path d="M0 144Q120 196 240 144" fill="none" stroke="#fff" stroke-width="1.500"/>${lights(l>1?9:8)}
<rect x="22" y="236" width="92" height="50" fill="#0C5B4C"/><rect x="126" y="236" width="92" height="50" fill="#0C5B4C"/>${awning(16,204,104,'#F6B9D0','#fff')}${awning(120,204,104,'#FFD94F','#fff')}
${l>3?'<path d="M150 204v-9l3 3h5l3-3v9Z" fill="#23292E"/>':''}
<rect y="282" width="240" height="38" fill="#F6B9D0"/><text x="16" y="306" font-family="Instrument Sans" font-weight="600" font-size="16" fill="#23292E">Friday 6pm, Marina Road</text></svg>`;
}
const COST=[2,4,7,11,16];
const bar=l=>`<div class="cost" aria-hidden="true">${Array.from({length:16},(_,i)=>`<i class="${i<COST[l]?'':'off'}"></i>`).join('')}</div>`;
const field=document.getElementById('field'),read=document.getElementById('read'),NAMES=SoftHardware.effort;
/* medium stays put, so any difference has to show */
function show(level){
  read.textContent=NAMES[level];
  field.innerHTML=[1,level].map((l,i)=>`<figure>${poster(l)}<p>${i?(l===1?'Also medium':NAMES[l][0].toUpperCase()+NAMES[l].slice(1)):'Medium'}</p>${bar(l)}</figure>`).join('');
}
SoftHardware.Dial(document.getElementById('dial'),{name:'Effort',value:1,onchange(i){show(i);Guide.react(i)}});
show(1);
})();
