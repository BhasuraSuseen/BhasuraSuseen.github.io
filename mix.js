export const groups=['Research','Film & 3D','Engineering','Games','Art & design'];

// Keep research first and deal one of each kind before repeating a category.
// Space the larger collections throughout the rest of the gallery.
export function mix(items,groupOf,turn=0){
  const order=groups.slice(1);
  const shift=turn%order.length;
  order.push(...order.splice(0,shift));
  order.unshift(groups[0]);
  const queues=order.map(group=>{
    const cards=items.filter(item=>groupOf(item)===group);
    if(cards.length)cards.push(...cards.splice(0,turn%cards.length));
    return {cards,used:0};
  });
  const result=[];
  let last;
  while(result.length<items.length){
    const available=queues.filter(q=>q.used<q.cards.length);
    const next=available.filter(q=>q!==last)
      .sort((a,b)=>a.used/a.cards.length-b.used/b.cards.length)[0] || available[0];
    if(!next)throw new Error('Unknown project category');
    result.push(next.cards[next.used++]);
    last=next;
  }
  return result;
}
