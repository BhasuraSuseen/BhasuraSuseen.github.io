// Leave the normal video link usable when JavaScript is disabled.
const watch=document.querySelector('.watch');
watch?.addEventListener('click',event=>{
  if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  event.preventDefault();
  const embed=new URL(watch.dataset.player);
  embed.searchParams.set('autoplay','1');
  embed.searchParams.set('playsinline','1');
  const frame=document.createElement('iframe');
  frame.title=watch.getAttribute('aria-label');
  frame.allow='autoplay; fullscreen; picture-in-picture';
  frame.allowFullscreen=true;
  frame.src=embed.href;
  watch.replaceWith(frame);
  frame.focus({preventScroll:true});
});
