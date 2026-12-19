const $ = selector => document.querySelector(selector);
const nav = [...document.querySelectorAll('nav a')];
const sections = nav.map(a => $(a.hash));
const rail = $('.rail');
const prev = $('#prev'), next = $('#next');
const category = $('#category');
const motion = matchMedia('(prefers-reduced-motion: reduce)');

function currentSection() {
  const threshold = $('.site-header').offsetHeight + 48;
  const atEnd = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const active = atEnd ? sections.length-1 : sections.findLastIndex(s => s.getBoundingClientRect().top <= threshold);
  nav.forEach((link, i) => {
    if (i === Math.max(0,active)) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
}
function limits() {
  prev.disabled = rail.scrollLeft <= 1;
  next.disabled = rail.scrollLeft >= rail.scrollWidth - rail.clientWidth - 1;
}
function move(direction, single=false) {
  const step = rail.querySelector('li:not([hidden])').getBoundingClientRect().width;
  const count = single ? 1 : Math.max(1,Math.round(rail.clientWidth / step)-1);
  rail.scrollBy({left:direction*step*count,behavior:motion.matches?'instant':'smooth'});
}
$('.controls').hidden=false;
prev.onclick=()=>move(-1);
next.onclick=()=>move(1);
rail.addEventListener('scroll',limits,{passive:true});
rail.addEventListener('keydown',e=>{
  if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
  e.preventDefault();
  const right = e.key==='ArrowRight';
  if (e.target===rail) return move(right?1:-1,true);
  const dots=[...rail.querySelectorAll('li:not([hidden]) a')];
  dots[dots.indexOf(e.target)+(right?1:-1)]?.focus();
});
category.onchange=()=>{
  for(const item of rail.children) item.hidden=category.value!=='All' && item.dataset.kind!==category.value;
  rail.scrollLeft=0;
  limits();
};

const more=$('#more');
more.hidden=false;
function showNews(open) {
  [...$('#updates').children].forEach((row,i)=>row.hidden=!open && i>=3);
  more.setAttribute('aria-expanded',String(open));
  more.firstChild.nodeValue=open?'Show less ':'View all ';
}
more.onclick=()=>showNews(more.getAttribute('aria-expanded')!=='true');
showNews(false);

$('.filters').hidden=false;
for (const button of $('.filters').children) {
  button.onclick=()=>{
    for (const other of $('.filters').children) other.setAttribute('aria-pressed',String(other===button));
    for (const card of $('.gallery').children) card.hidden=button.textContent!=='All' && button.textContent!==card.dataset.group;
  };
}

const copy=$('#copy');
copy.hidden=false;
copy.onclick=async()=>{
  const pre=$('pre');
  try {
    await navigator.clipboard.writeText(pre.textContent);
    copy.lastElementChild.textContent='Copied';
  } catch {
    const range=document.createRange();
    range.selectNodeContents(pre);
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    copy.lastElementChild.textContent='Selected for copying';
  }
  setTimeout(()=>copy.lastElementChild.textContent='Copy BibTeX',2500);
};

const aliases={ '#cv':'/cv/', '#technical':'#portfolio', '#projects':'#portfolio', '#papers':'#publications' };
function followAlias() {
  const dest=aliases[location.hash];
  if(dest) location.replace(dest);
}
followAlias();
window.addEventListener('hashchange',followAlias);
window.addEventListener('scroll',currentSection,{passive:true});
new ResizeObserver(()=>{limits();currentSection();}).observe(document.body);
currentSection();
limits();
