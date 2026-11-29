const $=id=>document.getElementById(id);
const I18N={
  en:{tagline:"no noise, no calls — just gentle presence. pick your buddy, tap your vibe, share the link.",buddy:"your buddy",vibe:"your vibe",room:"room code",copy:"copy link",copied:"copied!",disc:"made for two"},
  de:{tagline:"kein lärm, keine anrufe — nur ein sanftes lebenszeichen. wähle dein buddy, tippe deinen vibe, teile den link.",buddy:"dein buddy",vibe:"dein vibe",room:"raum-code",copy:"link kopieren",copied:"kopiert!",disc:"für zwei gemacht"}
};
const BUDDIES=[["🐱","kitty"],["🦊","fox"],["🐻‍❄️","polar bear"],["🐰","bunny"],["🐸","frog"],["🦆","duckling"]];
const VIBES=[["😴","sleepy"],["🍳","cooking"],["🚶","out walking"],["💻","in the zone"],["🎵","listening"],["😰","a bit stressed"],["🌙","winding down"],["☀️","feeling light"]];
let lang='en';
const t=k=>(I18N[lang]||I18N.en)[k]||k;
function applyLang(){
  document.documentElement.lang=lang;
  document.querySelectorAll('[data-i]').forEach(el=>el.textContent=t(el.dataset.i));
  document.querySelectorAll('.lang button').forEach(b=>b.classList.toggle('on',b.dataset.lang===lang));
}
document.querySelectorAll('.lang button').forEach(b=>b.onclick=()=>{lang=b.dataset.lang;applyLang();});

// state lives in the url hash: #code-buddy-vibe  e.g. #frosty-fox-happy-walk
function parseHash(){
  const h=location.hash.slice(1);
  if(!h)return null;
  const [code,...rest]=h.split('-');
  const vibeStr=rest.join('-');
  return{code,vibeStr};
}
function buildHash(){
  const code=roomCode();
  const v=$('vibes').querySelector('.sel');
  return '#'+code+'-'+(v?v.dataset.v:'sleepy');
}
const NAMES=["kafe","birch","moss","pixel","nova","fern","opal","rust","sage","wren","lumen","drift","ember","grove","halo","iris","jade","kite","lark","maple","nectar","onyx","plum","quartz","robin","sable","tulip","umber","violet","willow","yarrow","zephyr"];
function roomCode(){
  let c=localStorage.getItem('bv-code');
  if(!c){c=NAMES[Math.floor(Math.random()*NAMES.length)]+'-'+ri(10,99);localStorage.setItem('bv-code',c);}
  return c;
}
function ri(a,b){return a+Math.floor(Math.random()*(b-a+1));}

let state={buddy:0,vibe:0};
// restore from hash if present
(function(){
  const h=parseHash();
  if(h){
    // vibe index from name
    const vi=VIBES.findIndex(v=>v[1]===h.vibeStr||h.vibeStr.includes(v[1].split(' ')[0]));
    if(vi>=0)state.vibe=vi;
    localStorage.setItem('bv-vibe',h.vibeStr||'');
  }
  const bv=localStorage.getItem('bv-vibe');
  if(bv){const vi=VIBES.findIndex(v=>v[1]===bv);if(vi>=0)state.vibe=vi;}
  state.buddy=+localStorage.getItem('bv-buddy')||0;
})();

const budWrap=$('buddies'),vibWrap=$('vibes');
BUDDIES.forEach((b,i)=>{
  const el=document.createElement('button');el.className='bud';el.textContent=b[0];el.title=b[1];el.dataset.i=i;
  el.onclick=()=>{state.buddy=i;localStorage.setItem('bv-buddy',i);sync();};
  budWrap.appendChild(el);
});
VIBES.forEach((v,i)=>{
  const el=document.createElement('button');el.className='vib';el.textContent=v[0]+' '+v[1];el.dataset.v=v[1];
  el.onclick=()=>{state.vibe=i;localStorage.setItem('bv-vibe',v[1]);sync();};
  vibWrap.appendChild(el);
});
function sync(){
  budWrap.querySelectorAll('.bud').forEach((el,i)=>el.classList.toggle('sel',i===state.buddy));
  vibWrap.querySelectorAll('.vib').forEach((el,i)=>el.classList.toggle('sel',i===state.vibe));
  const b=BUDDIES[state.buddy],v=VIBES[state.vibe];
  $('status-big').textContent=b[0]+' · '+v[0];
  $('status-sub').textContent=b[1]+' is '+v[1]+' — '+new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
  $('room').textContent=roomCode();
  history.replaceState(null,'',buildHash());
}
$('copy').onclick=async()=>{
  const url=location.origin+location.pathname+buildHash();
  try{await navigator.clipboard.writeText(url);$('copy').textContent=t('copied');setTimeout(()=>{$('copy').textContent=t('copy');applyLang();},1200);}catch(e){}
};
sync();applyLang();
