import {pose} from './die.mjs';

const grid=(xs,ys)=>xs.flatMap(x=>ys.map(y=>[x,y]));
const diagonal=[-.55,0,.55].map(x=>[x,x]);
const corners=grid([-.72,.72],[-.72,.72]);
const patterns={
  18:grid([-.61,0,.61],[-.775,-.465,-.155,.155,.465,.775]),
  15:[[0,0],...Array.from({length:14},(_,i)=>[.775*Math.sin(i*Math.PI/7),.775*Math.cos(i*Math.PI/7)])],
  12:corners.flatMap(([x,y])=>[[x,y],[x*.55,y],[x,y*.55]]),
  9:[...corners,[0,0],[0,-.33],[0,.33],[-.33,0],[.33,0]],
  6:grid([-.6,.6],[-.6,0,.6]),
  3:diagonal
};

function logo(icon){
  const {visible,outline}=pose();
  const thin=icon?'':' vector-effect="non-scaling-stroke"';
  const groups=Object.entries(patterns).map(([number,points])=>{
    if(icon&&!visible[number])return '';
    const circles=points.map(([x,y])=>{
      const xy=`cx="${+x.toFixed(4)}" cy="${+y.toFixed(4)}"`;
      return `<circle ${xy} r=".105"${thin}/><circle ${xy} r=".037" stroke="none" fill="currentColor"/>`;
    });
    const transform=visible[number]?`transform="${visible[number]}"`:'style="display:none"';
    return `<g data-face="${number}" ${transform} stroke-width="${icon ? .073 : .61}">${circles.join('')}</g>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" ${icon?'':'width="42" height="47" aria-hidden="true" '}viewBox="-52 -58 104 116" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
  ${icon?'<style>@media(prefers-color-scheme:dark){svg{color:white}}</style>':''}
  <path d="${outline}" stroke-width="${icon?3.4:.8}"${thin}/>
  ${groups.join('')}
</svg>`;
}

export const die=logo(false);
export const favicon=logo(true);
