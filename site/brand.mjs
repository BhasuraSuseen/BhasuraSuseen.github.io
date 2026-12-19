// The circular face has fourteen rim pips plus one at the center.
const circle=(x,y,r)=>`<circle cx="${+x.toFixed(2)}" cy="${+y.toFixed(2)}" r="${r}"/>`;
const pips=Array.from({length:14},(_,i)=>{
  const angle=i*Math.PI/7;
  return circle(50+37*Math.sin(angle),50-37*Math.cos(angle),5.5);
}).join('')+circle(50,50,6.2);

export const round15=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none" stroke="#141216" stroke-width="4.8">
  <style>@media(prefers-color-scheme:dark){svg{stroke:#fff}}</style>
  ${pips.replace('r="6.2"','r="6.2" stroke="#b509ac"')}
</svg>`;

export const die=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 104 116" fill="none" stroke-linejoin="round">
  <title>Three, six and fifteen</title>
  <path fill="#161418" stroke="#161418" stroke-width="5" d="M52 3 100 29V86L52 113 4 86V29Z"/>
  <path fill="#b509ac" stroke="#b509ac" stroke-width="5" d="M52 55 100 29V86L52 113Z"/>
  <path fill="white" stroke="#161418" stroke-width="5" d="M52 3 100 29 52 55 4 29Z"/>
  <g stroke="#161418" stroke-width="6.8" transform="matrix(.48 .26 -.48 .26 52 3)">
    ${[24,50,76].map(x=>circle(x,100-x,9)).join('')}
  </g>
  <g stroke="white" stroke-width="5.8" transform="matrix(.48 .26 0 .57 4 29)">
    ${[25,75].map(x=>[23,52,81].map(y=>circle(x,y,8.6)).join('')).join('')}
  </g>
  <g stroke="white" stroke-width="5.1" transform="matrix(.48 -.26 0 .57 52 55)">
    ${pips}
  </g>
</svg>`;

// Screen print in the portrait's 560 × 604 coordinate system.
export const print=`<svg xmlns="http://www.w3.org/2000/svg" width="560" height="604">
  <g fill="none" stroke="#092b3a" stroke-opacity=".86" stroke-width="4.35" transform="matrix(1.48 -.045 .03 1.47 196 459)">
    ${pips}
  </g>
</svg>`;
