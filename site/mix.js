export const groups=['Research','Film & 3D','Engineering','Games','Art & design'];
export function galleryRank(id,year){
  if(id==='t5'||id==='t6')return -1; // SIMS and Hospital Office stay last.
  return year>=2024||id==='t1'?1:0; // Recent projects and SAF-TAC.
}

function rotate(cards,turn){
  if(cards.length)cards.push(...cards.splice(0,turn%cards.length));
  return cards;
}

// Rotate recent work separately so an older project never displaces a
// priority project from its category's lead slot.
export function mix(items,groupOf,rank,turn=0){
  const [research,film,engineering,games,art]=groups;
  const order=turn%2?[research,engineering,film,art,games]:groups;
  const tail=items.filter(item=>rank(item)<0);
  const queues=order.map(group=>{
    const members=items.filter(item=>groupOf(item)===group);
    const lead=rotate(members.filter(item=>rank(item)>0),turn);
    const rest=rotate(members.filter(item=>rank(item)===0),turn);
    return {cards:lead.concat(rest),lead:lead.length,used:0};
  });
  const result=[];
  let last;
  while(result.length+tail.length<items.length){
    const available=queues.filter(q=>q.used<q.cards.length);
    // Show every discipline once. Then lead with the remaining priority
    // work and interleave the rest without repeating adjacent categories.
    const next=available.find(q=>!q.used)
      ||available.filter(q=>q!==last&&q.used<q.lead).sort((a,b)=>(b.lead-b.used)-(a.lead-a.used))[0]
      ||available.filter(q=>q!==last).sort((a,b)=>a.used/a.cards.length-b.used/b.cards.length)[0]
      ||available[0];
    if(!next)throw new Error('Unknown project category');
    result.push(next.cards[next.used++]);
    last=next;
  }
  return result.concat(tail);
}
