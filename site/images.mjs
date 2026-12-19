import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';

const output = '_site/media';
export const paper = 'assets/img/publication_preview/TwardsUserAwareInteractiveAgents.png';

export async function images(projects, gallery) {
  await mkdir(output, {recursive:true});
  const thumb = (source,id,width,height,opts={}) => sharp(source).rotate()
    .resize(width,height,opts).webp({quality:84}).toFile(`${output}/${id}.webp`);

  await sharp('assets/img/prof_pic.jpg').rotate().resize(560,604,{position:'bottom'})
    .extract({left:87,top:112,width:386,height:386})
    .webp({quality:90}).toFile(output+'/portrait.webp');
  await thumb(paper,'agents',500);
  const dots = {paper};
  for (const p of projects) {
    dots[p.id] = p.img;
    await thumb(p.img,p.id,780,480);
  }
  for (const [id,source] of Object.entries(dots)) {
    const options=id==='m22'?{position:'left'}:id==='paper'?{position:'right'}:{};
    await thumb(source,'dot-'+id,100,100,options);
  }
  for (const [path,id] of gallery) {
    await thumb(path,id,1500,undefined,{withoutEnlargement:true});
  }
}
