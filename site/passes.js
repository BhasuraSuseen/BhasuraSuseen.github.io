// The links still open each full-size render when scripting is unavailable.
const controls=document.querySelector('.passes');
const hero=document.querySelector('.feature > a');
const image=hero.querySelector('img');
controls.addEventListener('click',event=>{
  const link=event.target.closest('a');
  if(!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)return;
  event.preventDefault();
  if(link.hasAttribute('aria-current'))return;
  controls.querySelector('[aria-current]').removeAttribute('aria-current');
  link.setAttribute('aria-current','true');
  image.removeAttribute('srcset');
  image.src=hero.href=link.href;
  image.alt=link.title;
  hero.setAttribute('aria-label','Open full-size image of '+link.title);
});
