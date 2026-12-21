import {mix} from './mix.js?v=3';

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
const track=rail.querySelector('ol');
const events=[...track.children];
let visible=[], stops=[];
function limits(){
  const max=rail.scrollWidth-rail.clientWidth;
  prev.disabled=rail.scrollLeft<=1;
  next.disabled=rail.scrollLeft>=max-1;
  rail.classList.toggle('at-end',next.disabled);
}
// Place the two branches independently while maintaining one reading order.
// Neighbouring events on opposite sides need only clear each other's stems.
function pack(){
  const edge={top:0,bottom:0};
  const lead=28, step=42;
  let cursor=lead;
  const viewport=rail.clientWidth;
  stops=[0];
  visible=events.filter(item=>!item.hidden);
  const widths=visible.map(item=>item.offsetWidth);
  visible.forEach((item,i)=>{
    const side=item.classList.contains('top')?'top':'bottom';
    const x=Math.max(cursor,edge[side]);
    // The right edge fades out. Start the next page with the first
    // milestone that would be clipped, including its entire label.
    if(x>stops.at(-1) && x+widths[i]>stops.at(-1)+viewport-25) stops.push(x);
    item.style.left=x+'px';
    edge[side]=x+widths[i]+18;
    cursor=x+step;
  });
  track.classList.add('packed');
  const width=Math.max(0,Math.max(edge.top,edge.bottom)-10);
  track.style.width=width+'px';
  const end=Math.max(0,width-viewport);
  stops=stops.filter(x=>x<end);
  stops.push(end);
  track.style.setProperty('--line-end',`calc(${Math.max(0,cursor-step)}px + var(--axis))`);
  limits();
}
function filterTimeline(){
  for(const item of events) item.hidden=category.value!=='All'&&!item.dataset.kind.split(' ').includes(category.value);
  rail.scrollLeft=0;
  pack();
}
function move(direction){
  const current=rail.scrollLeft;
  const left=direction>0 ? stops.find(x=>x>current+1)??stops.at(-1)
                         : stops.findLast(x=>x<current-1)??0;
  rail.scrollTo({left,behavior:motion.matches?'instant':'smooth'});
}
$('.controls').hidden=false;
prev.onclick=()=>move(-1);
next.onclick=()=>move(1);
rail.addEventListener('scroll',limits,{passive:true});
rail.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
  e.preventDefault();
  const index=visible.indexOf(e.target.closest('.event'));
  const direction=e.key==='ArrowRight'?1:-1;
  if(index<0&&e.key.startsWith('Arrow')) return move(direction);
  const i=e.key==='Home'?0:e.key==='End'?visible.length-1:index+direction;
  visible[i]?.querySelector('a').focus();
});
category.onchange=filterTimeline;
filterTimeline();
document.fonts.ready.then(pack);
new ResizeObserver(pack).observe(rail);

const more=$('#more');
more.hidden=false;
function showNews(open) {
  [...$('#updates').children].forEach((row,i)=>row.hidden=!open && i>=2);
  more.setAttribute('aria-expanded',String(open));
  more.firstChild.nodeValue=open?'Show less ':'View all ';
}
more.onclick=()=>showNews(more.getAttribute('aria-expanded')!=='true');
showNews(false);

const portfolio=$('#portfolio');
const filters=$('.filters');
const gallery=$('.gallery');
const cards=[...gallery.children];
let turn=0;
let selected='All';
function deal(){
  const next=mix(cards,card=>card.dataset.group,card=>Number(card.dataset.priority),++turn);
  // Preserve keyboard focus on the same project as the order changes.
  if(gallery.moveBefore){
    next.forEach((card,i)=>{
      if(card!==gallery.children[i])gallery.moveBefore(card,gallery.children[i]);
    });
  }else{
    const focused=gallery.querySelector(':focus');
    gallery.replaceChildren(...next);
    focused?.focus({preventScroll:true});
  }
}
filters.hidden=false;
for(const button of filters.children){
  button.onclick=()=>{
    selected=button.textContent;
    for(const other of filters.children)other.setAttribute('aria-pressed',String(other===button));
    for(const card of cards)card.hidden=selected!=='All' && selected!==card.dataset.group;
    if(selected==='All'){
      deal();
      document.dispatchEvent(new Event('die:roll'));
    }else{
      // Preserve the original reading order within each individual discipline.
      gallery.replaceChildren(...cards);
    }
  };
}
document.addEventListener('die:turn',()=>{
  if(selected!=='All'||motion.matches)return;
  // The gallery can peek above the fold on the home page. Hold its order
  // when it fills the reading area or a visitor is interacting with it.
  if(portfolio.matches(':hover')||portfolio.querySelector(':focus-visible'))return;
  if(scrollY>0&&portfolio.getBoundingClientRect().top<innerHeight*.6)return;
  deal();
});

for(const toggle of document.querySelectorAll('.paper-toggle')){
  toggle.hidden=false;
  toggle.onclick=()=>toggle.setAttribute('aria-expanded',String(toggle.getAttribute('aria-expanded')!=='true'));
}

for(const copy of document.querySelectorAll('.copy')){
copy.hidden=false;
copy.onclick=async()=>{
  const pre=copy.parentElement.querySelector('pre');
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

}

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

// Keep pointer updates inside a small patch aligned to the static dot grid.
const hoverGrid=matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
let cursor,paint;
function highlightDots(){
  paint=0;
  if(!cursor||!hoverGrid.matches)return;
  const rect=portfolio.getBoundingClientRect();
  for(const [axis,value,extent] of [['x',cursor.x-rect.left,rect.width],['y',cursor.y-rect.top,rect.height]]){
    const start=Math.max(0,Math.min(Math.round(value)-150,extent-300));
    portfolio.style.setProperty('--patch-'+axis,start+'px');
    portfolio.style.setProperty('--focus-'+axis,(value-start)+'px');
  }
  portfolio.classList.add('tracking');
}
function scheduleHighlight(){
  if(cursor&&!paint)paint=requestAnimationFrame(highlightDots);
}
function clearHighlight(){
  cursor=null;
  portfolio.classList.remove('tracking');
}
portfolio.addEventListener('pointermove',event=>{
  if(!hoverGrid.matches||event.pointerType==='touch')return;
  cursor={x:event.clientX,y:event.clientY};
  scheduleHighlight();
},{passive:true});
portfolio.addEventListener('pointerleave',clearHighlight);
hoverGrid.addEventListener('change',clearHighlight);
window.addEventListener('scroll',scheduleHighlight,{passive:true});
window.addEventListener('resize',clearHighlight);
