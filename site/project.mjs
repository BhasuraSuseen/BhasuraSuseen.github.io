import sharp from 'sharp';
import {projects,contributions} from './content.mjs';
import {escape,icon,distinction} from './layout.mjs';

export function address(id){
  const prefix=id[0]==='m'?'myproject':'technical';
  return `/${prefix}${prefix==='technical'?'':'s'}/${id.slice(1)}_${prefix}/`;
}

function projectLinks(id){
  const index=projects.findIndex(p=>p[0]===id);
  function adjacent(step,label){
    const [key,,title]=projects[(index+projects.length+step)%projects.length];
    return `<a href="${address(key)}" rel="${step<0?'prev':'next'}" aria-label="${label} project, ${escape(title)}" title="${escape(title)}">${step<0?icon('arrow'):''}${label}${step>0?icon('arrow'):''}</a>`;
  }
  return `<div class="project-links">
    <a class="return" href="/#portfolio">${icon('arrow')} Projects</a>
    ${adjacent(-1,'Previous')}${adjacent(1,'Next')}
  </div>`;
}

export const collages={
  m6:'sketches',m18:'watercolor',m11:'figure-study',m14:'poster'
};

function collage(id,picture,url,studies){
  const extra=studies.map(({path,file},i)=>{
    const alt=id==='m6'?'Graphite study of the nose':`Crystal Dreams, process study ${i+1}`;
    return `<a href="/${path}"><img src="/media/${file}.webp" alt="${alt}"></a>`;
  });
  // A single sheet pairs its complete composition with a magnified detail.
  if(!extra.length)extra.push(`<div aria-hidden="true">${picture}</div>`);
  return `<div class="collage ${collages[id]}">
    <a class="original" href="${escape(url)}">${picture}</a>
    ${extra.join('')}
  </div>`;
}

export async function opening({id,title,type,year,img,video,summary,studies,demos}){
  const name=escape(title);
  const image=sharp(img).rotate();
  const base=`/media/feature-${id}`;
  const {width,height}=await image.clone().resize({width:2160,height:2160,fit:'inside',withoutEnlargement:true})
    .webp({quality:88}).toFile('_site'+base+'.webp');
  if(width>900) await image.resize(900).webp({quality:85}).toFile('_site'+base+'-small.webp');
  const responsive=width>900?`srcset="${base}-small.webp 900w, ${base}.webp ${width}w" sizes="100vw"`:'';
  const picture=`<img src="${base}.webp" ${responsive} width="${width}" height="${height}" fetchpriority="high" alt="${name}">`;
  const movie=id==='m22'?'https://sixthside.github.io/static/videos/SixthSide.mp4':demos[0]?.src;
  const url=movie || (video?'https://www.youtube.com/watch?v='+new URL(video).pathname.split('/').pop():'/'+img);
  const player=movie||video;
  // Pick a matching scrim from a small luminance sample of the original artwork.
  const sample=await image.clone().resize(24,16,{fit:'fill'}).greyscale().raw().toBuffer();
  const light=sample.reduce((sum,v)=>sum+v,0)/sample.length>166;
  const shape=demos.length>1?'reel':demos.length?'demo':collages[id]?'collage':video?'landscape':width/height>2?'wide':width/height<1.56?'tall':'landscape';
  const play=`<span class="play-mark"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6 3v18l15-9Z"/></svg></span>`;
  const label=demos[0]?.label;
  const heading=demos.length?name.replace(/: (.+)$/,': <span>$1</span>'):name;
  const strip=demos.length>1?`<div class="demo-strip" role="group" aria-label="More demonstrations">
    ${demos.slice(1).map(d=>`<a class="watch" href="https://www.youtube.com/watch?v=${d.id}" data-player="https://www.youtube-nocookie.com/embed/${d.id}" aria-label="Play ${escape(d.label)}">
      <img src="/assets/img/${d.poster}" alt="">${play}<span class="demo-label">${escape(d.label)}</span>
    </a>`).join('')}
  </div>`:'';
  return `<div class="project-head">
      <p>${year} &nbsp; / &nbsp; ${escape(type)} &nbsp; — &nbsp; ${escape(contributions[id])}</p>
      ${projectLinks(id)}
    </div>
    <div class="feature${video?' film':''}" data-shape="${shape}" data-tone="${light?'light':'dark'}">
      ${collages[id]?collage(id,picture,url,studies):`<a href="${escape(url)}" ${player?`class="watch" data-player="${escape(player)}"`:''}
         aria-label="${player?'Play':'Open full-resolution image of'} ${label?escape(label):name}">${picture}${player?play:''}${label?`<span class="demo-label">${escape(label)}</span>`:''}</a>`}
      <div class="feature-caption">
        <div class="title-line"><h1>${heading}</h1>${distinction(id)}</div>
        <p class="summary">${escape(summary)}</p>
      </div>
      ${strip}
    </div>`;
}
