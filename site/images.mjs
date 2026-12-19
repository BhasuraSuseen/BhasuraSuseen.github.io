import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';

const output = '_site/media';
export const paper = 'assets/img/publication_preview/TwardsUserAwareInteractiveAgents.png';

// A small wireframe stage for the mixed reality research poster.
const stage = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240">
  <defs>
    <linearGradient id="sky" x2="0.3" y2="1"><stop stop-color="#100f2d"/><stop offset="1" stop-color="#6634ac"/></linearGradient>
    <linearGradient id="box" x2="1" y2="1"><stop stop-color="#c3bbff"/><stop offset="1" stop-color="#ff60e4"/></linearGradient>
  </defs>
  <rect width="240" height="240" fill="url(#sky)"/>
  <g fill="none" stroke="#e9ccff" stroke-width="1.3" opacity=".46">
    ${Array.from({length:15},(_,i)=>`<path d="M-40 ${86+i*13}l320 150M280 ${86+i*13}l-320 150"/>`).join('')}
  </g>
  <g stroke-linejoin="round" stroke-width="3" stroke="#fff">
    <path fill="url(#box)" d="M120 40L52 74l68 36 68-36Z"/>
    <path fill="#9249e5" d="M52 74v78l68 38v-80Z"/>
    <path fill="#4926b5" d="M188 74v78l-68 38v-80Z"/>
    <path fill="none" stroke-width="1.5" d="M86 57l68 35v79M154 57L86 92v79M52 113l68 38 68-38"/>
  </g></svg>`);

function monogram(letters, color) {
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200">
    <rect width="200" height="200" fill="${color}"/>
    <text x="100" y="122" text-anchor="middle" fill="white" font-family="DejaVu Serif,Georgia,serif" font-weight="bold" font-size="${letters.length>3?52:66}">${letters}</text></svg>`);
}

export async function images(projects, gallery) {
  await mkdir(output, {recursive:true});
  const thumb = (source,id,width,height,opts={}) => sharp(source).rotate()
    .resize(width,height,opts).webp({quality:84}).toFile(`${output}/${id}.webp`);

  await thumb('assets/img/prof_pic.jpg','portrait',560,604,{position:'bottom'});
  await thumb(paper,'agents',760);
  const dots = {stage, paper, crew:'site/sixth-side-crew.jpg',
    tamu:monogram('A&amp;M','#500000'), houston:monogram('UH','#be102f'),
    colombo:monogram('UCSC','#242f70'), synopsys:monogram('S','#553292'),
    wire:'assets/img/ic_1.jpg', thoughts:'assets/img/got_6.jpg', lol:'assets/img/lol_1.jpg'};
  for (const p of projects) {
    dots[p.id] = p.img;
    await thumb(p.img,p.id,780,480);
  }
  for (const [id,source] of Object.entries(dots)) {
    const options=id==='m22'?{position:'left'}:{};
    await thumb(source,'dot-'+id,178,178,options);
  }
  for (const [path,id] of gallery) {
    await thumb(path,id,1500,undefined,{withoutEnlargement:true});
  }
}
