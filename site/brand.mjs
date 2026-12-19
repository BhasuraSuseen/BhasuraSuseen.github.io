const circle=(x,y,r,thin=false)=>`<circle ${thin?'vector-effect="non-scaling-stroke" ':''}cx="${+x.toFixed(2)}" cy="${+y.toFixed(2)}" r="${r}"/>`;
function roundFace(radius,spacing,thin=false){
  return Array.from({length:14},(_,i)=>{
    const angle=i*Math.PI/7;
    return circle(50+spacing*Math.sin(angle),50-spacing*Math.cos(angle),radius,thin);
  }).join('')+circle(50,50,radius,thin);
}

export const round15=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none" stroke="#141216" stroke-width="4.8">
  <style>@media(prefers-color-scheme:dark){svg{stroke:#fff}}</style>
  ${roundFace(5.5,37)}
</svg>`;

// Draw each edge once. Keep one line weight through the isometric transforms.
const radius=5.15;
const pip=(x,y)=>circle(x,y,radius,true);
export const die=`<svg xmlns="http://www.w3.org/2000/svg" width="42" height="47" viewBox="0 0 104 116" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width=".76">
  <title>Three, six and fifteen</title>
  <path vector-effect="non-scaling-stroke" d="M48 4.3Q52 2 56 4.3L96 27.4Q100 29.7 100 34.3V81.7Q100 86.3 96 88.6L56 111.7Q52 114 48 111.7L8 88.6Q4 86.3 4 81.7V34.3Q4 29.7 8 27.4ZM5 30.3 52 57.4 99 30.3M52 57.4V112.85"/>
  <g transform="matrix(.48 .277 -.48 .277 52 2)">
    ${[24,50,76].map(x=>pip(x,100-x)).join('')}
  </g>
  <g transform="matrix(.48 .277 0 .554 4 29.7)">
    ${[25,75].map(x=>[24,50,76].map(y=>pip(x,y)).join('')).join('')}
  </g>
  <g transform="matrix(.48 -.277 0 .554 52 57.4)">
    ${roundFace(radius,39,true)}
  </g>
</svg>`;
