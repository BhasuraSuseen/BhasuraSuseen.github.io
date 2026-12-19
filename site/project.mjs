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

export async function opening({id,title,type,year,img,video}){
  const name=escape(title);
  const image=sharp(img).rotate();
  const base=`/media/feature-${id}`;
  const {width,height}=await image.clone().resize({width:2160,height:2160,fit:'inside',withoutEnlargement:true})
    .webp({quality:88}).toFile('_site'+base+'.webp');
  if(width>900) await image.resize(900).webp({quality:85}).toFile('_site'+base+'-small.webp');
  const responsive=width>900?`srcset="${base}-small.webp 900w, ${base}.webp ${width}w" sizes="100vw"`:'';
  const picture=`<img src="${base}.webp" ${responsive} width="${width}" height="${height}" fetchpriority="high" alt="${name}">`;
  let media=`<a href="/${img}" aria-label="Open full-resolution image of ${name}">${picture}</a>`;
  if(id==='m22'){
    media=`<video aria-label="Sixth Side teaser" poster="${base}.webp" preload="none" playsinline controls width="${width}" height="${height}" src="https://sixthside.github.io/static/videos/SixthSide.mp4"></video>`;
  }else if(video){
    const src=new URL(video);
    const clip=src.pathname.split('/').pop();
    media=`<a class="watch" href="https://www.youtube.com/watch?v=${clip}" data-player="${escape(video)}" aria-label="Play ${name}">
      ${picture}<span><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6 3v18l15-9Z"/></svg>Play video</span>
    </a>`;
  }
  return `<div class="project-head">
      <div><div class="title-line"><h1>${name}</h1>${distinction(id)}</div>
      <p>${year} &nbsp; / &nbsp; ${escape(type)} &nbsp; — &nbsp; ${escape(contributions[id])}</p></div>
      ${projectLinks(id)}
    </div>
    <div class="feature${video?' film':''}">${media}</div>`;
}
