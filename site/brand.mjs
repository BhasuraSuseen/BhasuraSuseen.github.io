// The circular face has fourteen rim pips plus one at the center.
const circle=(x,y,r)=>`<circle cx="${+x.toFixed(2)}" cy="${+y.toFixed(2)}" r="${r}"/>`;
const roundFace=(center=5.5)=>Array.from({length:14},(_,i)=>{
  const angle=i*Math.PI/7;
  return circle(50+37*Math.sin(angle),50-37*Math.cos(angle),5.5);
}).join('')+circle(50,50,center);
const pips=roundFace(6.2);

export const round15=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none" stroke="#141216" stroke-width="4.8">
  <style>@media(prefers-color-scheme:dark){svg{stroke:#fff}}</style>
  ${pips.replace('r="6.2"','r="6.2" stroke="#b509ac"')}
</svg>`;

// Equal-length isometric axes give all three faces the same pip scale.
const pip=(x,y)=>circle(x,y,5.5);
export const die=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 104 116" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.9">
  <title>Three, six and fifteen</title>
  <path d="M48 4.3Q52 2 56 4.3L96 27.4Q100 29.7 100 34.3V81.7Q100 86.3 96 88.6L56 111.7Q52 114 48 111.7L8 88.6Q4 86.3 4 81.7V34.3Q4 29.7 8 27.4Z"/>
  <path d="M5 30.3 52 57.4 99 30.3M52 57.4V113"/>
  <g stroke-width="4.4">
    <g transform="matrix(.48 .277 -.48 .277 52 2)">
      ${[24,50,76].map(x=>pip(x,100-x)).join('')}
    </g>
    <g transform="matrix(.48 .277 0 .554 4 29.7)">
      ${[25,75].map(x=>[24,50,76].map(y=>pip(x,y)).join('')).join('')}
    </g>
    <g transform="matrix(.48 -.277 0 .554 52 57.4)">
      ${roundFace()}
    </g>
  </g>
</svg>`;

// Screen print in the portrait's 560 × 604 coordinate system.
export const print=`<svg xmlns="http://www.w3.org/2000/svg" width="560" height="604">
  <g fill="none" stroke="#092b3a" stroke-opacity=".86" stroke-width="4.35" transform="matrix(1.48 -.045 .03 1.47 196 459)">
    ${pips}
  </g>
</svg>`;
