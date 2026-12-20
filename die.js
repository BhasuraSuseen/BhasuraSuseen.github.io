// The camera looks down the (1,1,1) diagonal. A pair of quarter turns
// cycles the three preferred faces, exposing a reverse face mid-turn.
const round=n=>+n.toFixed(4);
const point=p=>p.map(round).join(' ');
const faces=[15,18,12,3,6,9];

export function pose(turn=0,progress=0){
  const a=Math.PI*Math.min(.5,progress), b=Math.PI*Math.max(0,progress-.5);
  function project(v){
    const [x,y,z]=v;
    const u=x*Math.cos(a)+z*Math.sin(a);
    const w=z*Math.cos(a)-x*Math.sin(a);
    const h=y*Math.cos(b)-w*Math.sin(b);
    const d=w*Math.cos(b)+y*Math.sin(b);
    return [u-d,(u+d-2*h)/Math.sqrt(3),u+h+d];
  }
  const basis=[[1,0,0],[0,1,0],[0,0,1]];
  const axes=basis.map((_,i)=>project(basis[(i+turn)%3]));
  const scale=Math.min(24,50/axes.reduce((s,v)=>s+Math.abs(v[0]),0),
    56/axes.reduce((s,v)=>s+Math.abs(v[1]),0));
  const vectors=axes.map(v=>[v[0]*scale,v[1]*scale]);
  const visible={};
  const near=vectors.map((v,i)=>{
    const sign=axes[i][2]<0?-1:1;
    const center=v.map(n=>sign*n);
    const u=vectors[(i+1)%3],w=vectors[(i+2)%3];
    visible[faces[i+(sign<0?3:0)]]=`matrix(${point([...u,...w,...center])})`;
    return center;
  });

  // Walk the six silhouette corners. Each shared edge is stroked just once.
  const front=[0,1].map(i=>near.reduce((s,v)=>s+v[i],0));
  const tips=near.map(v=>front.map((n,i)=>n-2*v[i]));
  const corners=tips.flatMap((p,i)=>[p,tips[(i+2)%3].map(n=>-n)]);
  const inset=(p,q)=>{
    const t=Math.min(.45,4/Math.hypot(q[0]-p[0],q[1]-p[1]));
    return p.map((n,i)=>n+(q[i]-n)*t);
  };
  let outline='',edges='';
  corners.forEach((p,i)=>{
    const start=inset(p,corners[(i+5)%6]),end=inset(p,corners[(i+1)%6]);
    outline+=(i?'L':'M')+point(start)+'Q'+point(p)+' '+point(end);
    if(i%2===0)edges+='M'+point(front)+'L'+point(p.map((n,j)=>(start[j]+2*n+end[j])/4));
  });
  return {outline:outline+'Z'+edges,visible};
}

function animate(svg){
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const path=svg.querySelector('path');
  const groups=[...svg.querySelectorAll('[data-face]')];
  let turn=0,timer,frame,manualTurn=false;
  function draw(progress){
    const {outline,visible}=pose(turn,progress);
    path.setAttribute('d',outline);
    for(const group of groups){
      const transform=visible[group.dataset.face];
      group.style.display=transform?'':'none';
      if(transform)group.setAttribute('transform',transform);
    }
  }
  function schedule(manual=false){
    clearTimeout(timer);
    manualTurn=false;
    // A scroll normally just resets the timer. Redraw only if a turn was
    // interrupted or completed, or the user enabled reduced motion.
    if(frame!=null||motion.matches){
      cancelAnimationFrame(frame);
      frame=null;
      if(motion.matches)turn=0;
      draw(0);
    }
    if(document.hidden||motion.matches)return;
    manualTurn=manual;
    timer=setTimeout(()=>{
      const start=performance.now();
      function tick(now){
        const t=Math.max(0,(now-start)/560);
        if(t>=1){
          turn=(turn+1)%3;
          schedule();
          if(!manual)document.dispatchEvent(new Event('die:turn'));
        }else{
          draw(t*t*(3-2*t));
          frame=requestAnimationFrame(tick);
        }
      }
      frame=requestAnimationFrame(tick);
    },manual?0:4600);
  }
  if(document.querySelector('.gallery')){
    function deferShuffle(){
      if(!manualTurn&&!motion.matches&&!document.hidden)schedule();
    }
    window.addEventListener('wheel',deferShuffle,{passive:true});
    document.addEventListener('scroll',deferShuffle,{passive:true,capture:true});
  }
  document.addEventListener('die:roll',()=>schedule(true));
  motion.addEventListener('change',()=>schedule());
  document.addEventListener('visibilitychange',()=>schedule());
  schedule();
}
if(typeof document!=='undefined'){
  const svg=document.querySelector('.brand svg');
  if(svg)animate(svg);
}
