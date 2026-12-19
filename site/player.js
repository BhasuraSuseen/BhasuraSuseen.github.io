// The poster remains a regular video link without JavaScript.
const feature=document.querySelector('.feature');
let current=feature?.querySelector('.watch');
feature?.addEventListener('click',event=>{
  const watch=event.target.closest('.watch');
  if(!watch)return;
  if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  event.preventDefault();
  const src=new URL(watch.dataset.player);
  const native=src.pathname.endsWith('.mp4');
  const player=document.createElement(native?'video':'iframe');
  player.title=watch.getAttribute('aria-label');
  if(native){
    player.controls=true;
    player.playsInline=true;
    player.poster=watch.querySelector('img').currentSrc;
    player.addEventListener('error',()=>{player.replaceWith(watch);},{once:true});
  }else{
    src.searchParams.set('autoplay','1');
    src.searchParams.set('playsinline','1');
    player.allow='autoplay; fullscreen; picture-in-picture';
    player.allowFullscreen=true;
  }
  player.src=src.href;
  // Keep one player. Move its previous poster to the newly selected slot.
  const stage=feature.querySelector(':scope > :is(.watch,iframe,video)');
  stage.replaceWith(player);
  if(watch!==current)watch.replaceWith(current);
  current=watch;
  player.focus({preventScroll:true});
  if(native)player.play().catch(()=>{}); // Browser playback policies can require the native controls.
});
