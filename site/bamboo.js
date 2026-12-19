// A small perspective renderer. The camera looks down at the bamboo from +Z.
const get=id=>document.getElementById(id);
const dialog=get('bamboo'),canvas=get('pond'),ctx=canvas.getContext('2d');
const jump=get('jump'),hint=get('hint'),meter=get('meter');
const purple='#b509ac',ink='#282430',white='#ffffff',tint='#fff2fe';
const tau=2*Math.PI;
const levels=[[4.7,0,-.3],[3.6,.65,.9],[5.6,-.3,-1],[4.3,.4,-1.4],[6,.5,.4]];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let score,phase,start,raf,power,goal,lo,hi;
const faces=[];
function project([x,y,z]){
  const depth=13-.91*z-.415*y;
  const scale=900/depth;
  return [340+x*scale,205+(.415*z-.91*y)*scale,depth];
}
function poly(vertices,fill=white,stroke=ink,width=1){
  const pts=vertices.map(project);
  faces.push({pts,fill,stroke,width,depth:pts.reduce((s,p)=>s+p[2],0)/pts.length});
}
function flush(){
  faces.sort((a,b)=>b.depth-a.depth);
  for(const {pts,fill,stroke,width} of faces){
    ctx.beginPath();
    pts.forEach(([x,y])=>ctx.lineTo(x,y));
    ctx.closePath();
    if(fill){ctx.fillStyle=fill;ctx.fill();}
    ctx.strokeStyle=stroke;
    ctx.lineWidth=width;
    ctx.stroke();
  }
  faces.length=0;
}
function ring(x,y,z,rx,rz,n=14){
  return Array.from({length:n},(_,i)=>[x+rx*Math.cos(i*tau/n),y,z+rz*Math.sin(i*tau/n)]);
}
function bridge(a,b,fill,stroke,width){
  a.forEach((v,i)=>{
    const j=(i+1)%a.length;
    poly([v,a[j],b[j],b[i]],fill,stroke,width);
  });
}
function frog(x,y,z,stretch){
  function part(dx,dy,dz,w,h,d,color=white,line=ink,n=8){
    let prev;
    for(const a of [-1.57,-.6,.2,.88,1.57]){
      const row=ring(x+dx,y+(dy+h*Math.sin(a))*stretch,z+dz,w*Math.cos(a),d*Math.cos(a),n);
      if(prev)bridge(prev,row,color,line,.74);
      prev=row;
    }
  }
  for(const s of [-1,1]){
    part(-.33,.32,s*.37,.34,.28,.2,tint,purple);
    part(-.25,.08,s*.41,.41,.07,.14);
    part(.26,.26,s*.3,.107,.24,.105);
    part(.36,.07,s*.32,.18,.064,.115,tint,purple);
  }
  part(-.09,.48,0,.54,.38,.42);
  part(.32,.72,0,.44,.32,.47,white,ink,10);
  for(const s of [-1,1]){
    part(.43,.97,s*.28,.154,.17,.15,tint,purple);
    part(.51,1,s*.28+.09,.071,.087,.07,ink);
  }
  flush();
}
function bamboo(x,y,z,target){
  const line=target?purple:ink;
  const hoop=(h,r)=>ring(x,y+h,z,r,r,18);
  for(let i=0;i<4;i++){
    const h=-1.18*i;
    bridge(hoop(h-1.18,.69),hoop(h,.69),white,line,.86);
    bridge(hoop(h-.16,.73),hoop(h-.07,.73),target?tint:white,line,1.2);
  }
  for(const s of [-1,1]){
    const side=target?1:-1;
    const base=[x+side*.61,y-1.28,z];
    const tip=[x+side*(1.25+s*.19),y-.67+s*.39,z+s*.47];
    for(const sign of [-1,1])poly([base,[x+side*1.02,y-.9+s*.25+sign*.12,z+s*.29],tip],white,line,.98);
  }
  flush();
  poly(hoop(0,.69),white,line,1.6);
  flush();
  poly(hoop(0,.56),target?tint:'#f5f5f6',line);
  flush();
  if(target){
    for(const [px,py,pz] of [...ring(x,y,z,.415,.415),[x,y,z]]){
      poly(ring(px,py,pz,.06,.06,10),white,purple,1.6);
    }
    flush();
  }
}
function render(t=0){
  const [gap,h,z]=levels[Math.min(score,4)];
  const u=t*(power/(goal||1));
  ctx.clearRect(0,0,680,340);
  bamboo(-gap/2,0,0,false);
  bamboo(gap/2,h,z,true);
  const arc=4*t*(1-t);
  frog(gap*(u-.5),u*h+arc*.94,z*u,1+arc*.12-(phase==='charging'?.34*power:0));
}
function resetLevel(text){
  phase='ready';
  power=0;
  const [gap,h,z]=levels[score];
  goal=Math.hypot(gap,z)/8+h*.07;
  const tolerance=.63*goal/Math.hypot(gap,z);
  lo=goal-tolerance;
  hi=goal+tolerance;
  meter.firstElementChild.style.left=lo*100+'%';
  meter.firstElementChild.style.width=(hi-lo)*100+'%';
  meter.lastElementChild.style.left='0%';
  jump.textContent='Hold to jump';
  hint.textContent=text;
  get('score').textContent=score+' / 5';
  render();
}
function charge(now){
  power=1-Math.abs(1-((now-start)/1350)%2);
  meter.lastElementChild.style.left=power*100+'%';
  if(!reduced.matches)render();
  raf=requestAnimationFrame(charge);
}
function hold(){
  if(phase==='won'){score=0;resetLevel('Hold to charge. Release in the purple zone.');return;}
  if(phase!=='ready')return;
  phase='charging';
  jump.textContent='Release to jump';
  start=performance.now();
  charge(start);
}
function release(){
  if(phase!=='charging')return;
  cancelAnimationFrame(raf);
  phase='air';
  const hit=power>=lo&&power<=hi;
  const begin=performance.now();
  function frame(now){
    const t=reduced.matches?1:(now-begin)/670;
    render(Math.min(1,t));
    if(t<1){raf=requestAnimationFrame(frame);return;}
    if(!hit){resetLevel(power<lo?'Just short. Hold a little longer.':'Too far. Release a little earlier.');return;}
    get('score').textContent=++score+' / 5';
    if(score===levels.length){
      phase='won';
      hint.textContent='Five clean landings! You crossed the pond.';
      jump.textContent='Play again';
    }else{
      phase='landed';
      raf=requestAnimationFrame(function pause(time){
        if(time-now<380)raf=requestAnimationFrame(pause);
        else resetLevel('Landed! Aim for the next purple zone.');
      });
    }
  }
  raf=requestAnimationFrame(frame);
}
jump.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  jump.setPointerCapture(e.pointerId);
  hold();
};
jump.onlostpointercapture=jump.onpointerup=e=>{if(e.isPrimary)release();};
jump.oncontextmenu=e=>e.preventDefault();
dialog.onkeydown=e=>{
  if(e.code==='Space'||(e.key==='Enter'&&e.target===jump)){
    e.preventDefault();
    if(!e.repeat)hold();
  }
};
window.addEventListener('blur',release);
dialog.onkeyup=e=>{if(e.code==='Space'||e.key==='Enter')release();};
get('close-game').onclick=()=>dialog.close();
dialog.onclose=()=>{cancelAnimationFrame(raf);phase='closed';get('play').focus();};
export function openGame(){
  const ratio=2;
  canvas.width=680*ratio;
  canvas.height=340*ratio;
  ctx.scale(ratio,ratio);
  ctx.lineJoin='round';
  score=0;
  resetLevel('Hold to charge. Release in the purple zone.');
  dialog.showModal();
  jump.focus({preventScroll:true});
}
