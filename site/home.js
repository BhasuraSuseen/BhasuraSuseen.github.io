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
const years=[...document.querySelectorAll('.year')];
const leaves=[...document.querySelectorAll('.leaf')];
const activeYear=year=>category.value==='All'||year.querySelector('.leaf:not([hidden])');

function destinations(){
  const max=rail.scrollWidth-rail.clientWidth;
  const stop=years.map((year,index)=>activeYear(year)?Math.min(max,index*year.getBoundingClientRect().width):null)
    .filter(x=>x!==null);
  return [stop.findLast(x=>x<rail.scrollLeft-2),stop.find(x=>x>rail.scrollLeft+2)];
}
function limits(){
  const [left,right]=destinations();
  rail.classList.toggle('at-end',rail.scrollLeft>=rail.scrollWidth-rail.clientWidth-2);
  prev.disabled=left===undefined;
  next.disabled=right===undefined;
}
function move(direction){
  const left=destinations()[direction];
  if(left!==undefined) rail.scrollTo({left,behavior:motion.matches?'instant':'smooth'});
}
$('.controls').hidden=false;
prev.onclick=()=>move(0);
next.onclick=()=>move(1);
rail.addEventListener('scroll',limits,{passive:true});
rail.addEventListener('keydown',e=>{
  if(e.key==='Home'||e.key==='End'){
    e.preventDefault();
    const end=e.key==='End';
    if(e.target===rail) rail.scrollLeft=end?rail.scrollWidth:0;
    else {
      const links=rail.querySelectorAll(e.target.closest('.eras')?'.eras a':'.leaf:not([hidden]) a');
      links[end?links.length-1:0].focus();
    }
    return;
  }
  if(!['ArrowLeft','ArrowRight'].includes(e.key)) return;
  e.preventDefault();
  const right=e.key==='ArrowRight';
  if(e.target===rail) return move(Number(right));
  const selector=e.target.closest('.eras')?'.eras a':'.leaf:not([hidden]) a';
  const links=[...rail.querySelectorAll(selector)];
  links[links.indexOf(e.target)+(right?1:-1)]?.focus();
});
for(const leaf of leaves){
  const detail=leaf.closest('.year').querySelector('.event-detail');
  const link=leaf.querySelector('a');
  function describe(){
    detail.textContent=link.getAttribute('aria-label');
    detail.hidden=false;
  }
  function clear(){detail.hidden=true;}
  link.addEventListener('pointerenter',describe);
  link.addEventListener('pointerleave',clear);
  link.addEventListener('focus',describe);
  link.addEventListener('blur',clear);
}
function filterYears(){
  for(const leaf of leaves){
    leaf.hidden=category.value!=='All'&&!leaf.dataset.kind.split(' ').includes(category.value);
  }
  for(const year of years) year.querySelector('.event-detail').hidden=true;
  const index=years.findIndex(activeYear);
  rail.scrollLeft=Math.max(0,index)*years[0].getBoundingClientRect().width;
  limits();
}
category.onchange=filterYears;
filterYears();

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
