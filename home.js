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
  const max=rail.scrollWidth-rail.clientWidth;
  prev.hidden=next.hidden=max<=1;
  prev.disabled=rail.scrollLeft<=1;
  next.disabled=rail.scrollLeft>=max-1;
}
function move(direction) {
  const step=rail.querySelector('.period:not([hidden])').getBoundingClientRect().width;
  rail.scrollBy({left:direction*step,behavior:motion.matches?'instant':'smooth'});
}
$('.controls').hidden=false;
prev.onclick=()=>move(-1);
next.onclick=()=>move(1);
rail.addEventListener('scroll',limits,{passive:true});
rail.addEventListener('keydown',e=>{
  if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
  e.preventDefault();
  const direction=e.key==='ArrowRight'?1:-1;
  if (e.target===rail) return move(direction);
  const periods=[...rail.querySelectorAll('.period:not([hidden])')];
  const index=periods.indexOf(e.target.closest('.period'));
  periods[index+direction]?.querySelector('.trunk').focus();
});

const previewCount=4;
function renderBranch(period,expanded=false) {
  const filter=category.value;
  const leaves=[...period.querySelectorAll('.leaf')];
  const button=period.querySelector('.branch-more');
  let shown=0;
  for (const [index,leaf] of leaves.entries()) {
    leaf.hidden=filter==='All' ? !expanded && index>=previewCount : !leaf.dataset.kind.split(' ').includes(filter);
    if(!leaf.hidden) shown++;
  }
  period.hidden=shown===0 && period.dataset.kind!==filter;
  button.hidden=filter!=='All'||leaves.length<=previewCount;
  button.setAttribute('aria-expanded',String(expanded));
  button.textContent=expanded?'Show less':'+ '+(leaves.length-previewCount)+' more';
  button.setAttribute('aria-label',button.textContent+' · '+period.querySelector('strong').textContent);
}
for(const period of rail.children){
  const toggle=period.querySelector('.branch-more');
  toggle.onclick=()=>renderBranch(period,toggle.getAttribute('aria-expanded')!=='true');
  renderBranch(period);
}
category.onchange=()=>{
  for(const period of rail.children) renderBranch(period);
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
