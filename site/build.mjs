import {galleryRank} from './mix.js';
import {readFile,writeFile,copyFile,mkdir,cp} from 'node:fs/promises';
import {dirname} from 'node:path';
import {parse} from 'yaml';
import {opening,address,collages} from './project.mjs';
import {layout,escape,icon} from './layout.mjs';
import {name,origin,projects,pdf,description,scholar,thesis,recognition} from './content.mjs';
import {images} from './images.mjs';
import {homepage} from './home.mjs';
import {favicon} from './brand.mjs';

const read = file=>readFile(file,'utf8');
async function save(path,body) {
  await mkdir(dirname('_site'+path),{recursive:true});
  await writeFile('_site'+path,body);
}
const pages = [];
async function page(url,html) {
  pages.push(url);
  await save(url+'index.html',html);
}

function publication(bib) {
  const key = bib.match(/@inproceedings\{([^,]+)/)[1];
  const fields = Object.fromEntries([...bib.matchAll(/(\w+)=\{([^}]*)\}/g)]
    .map(([,k,v])=>[k,v.replace(/\s+/g,' ').trim()]));
  const authors=fields.author.split(' and ').map(s=>s.split(', ').reverse().join(' '));
  authors[0]='Bhasura S. Gunawardhana';
  const citation=`@inproceedings{${key},\n`+['title','author','booktitle','pages','year','doi'].map(k=>`  ${k} = {${fields[k]}}`).join(',\n')+'\n}';
  return {...fields,key,authors,citation,abstract:fields.abstract.replace('userconditioned','user-conditioned').replace(/\. \.$/,'.'),
    pdf:'https://graphics.cs.uh.edu/wp-content/papers/2024/2024-ISMAR-AgentBehaviorGeneration.pdf'};
}

// Existing collection bodies contain HTML, video embeds and Jekyll figure includes.
const gallery = new Map();
async function project([id,year,title,type,group,summary,short]) {
  const collection=id.startsWith('m')?'myprojects':'technical';
  const slug=id.slice(1)+'_'+(collection==='myprojects'?'myproject':'technical');
  const url=address(id);
  const source=await read(`_${collection}/${slug}.md`);
  const [,front,content]=source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  const {img,redirect,term,team,cardTitle,demos=[],passes,contributor}=parse(front);
  const date=term?term+' '+year:year;
  let figure=0, video=0;
  const studies=[];
  // Use the author's original thesis text for both the project and Publications.
  let abstract,advisors;
  let bodySource=content;
  if(id==='t2'){
    advisors=content.match(/<b>Advisors<\/b> · ([^<]+)/)?.[1];
    const match=content.match(/<b>Thesis Abstract<\/b><br>([\s\S]*?)<\/div>/);
    if(!match) throw Error('Missing thesis abstract in '+slug);
    abstract=match[1].trim().split(/\r?\n\s*\r?\n/).map(p=>p.replace(/\s+/g,' ').trim());
    bodySource=content.replace(match[0],`<h2>Thesis abstract</h2>${abstract.map(p=>`<p>${escape(p)}</p>`).join('')}</div>`);
  }
  // Promote the primary demo to the opening and keep the remaining media in sequence.
  let demo;
  bodySource=bodySource.replace(/<!--[\s\S]*?-->/g,'')
    .replace(/<iframe[^>]*src="(https:\/\/www\.youtube\.com\/embed\/[^"]+)"[^>]*>\s*<\/iframe>/,(_,src)=>{
      demo=src.replace('www.youtube.com','www.youtube-nocookie.com');
      return '';
    });
  if(demos.length)demo=demos[0].src||'https://www.youtube-nocookie.com/embed/'+demos[0].id;
  const text=bodySource.replace(/<div class="col-sm[^"]*">\s*<\/div>/g,'')
    .replace(/{% include figure\.html path="([^"]+)"[^%]*%}/g,(_,path)=>{
      path=path.replace('kapai.jpg','kapai.png');
      if(path===img&&!demo)return '';
      const file=path.split('/').pop().split('.')[0];
      gallery.set(path,file);
      if(collages[id]){
        studies.push({path,file});
        return '';
      }
      return `<a class="figure" href="/${path}"><img loading="lazy" src="/media/${file}.webp" alt="${escape(title)}, figure ${++figure}"></a>`;
    })
    .replace(/<iframe[^>]*src="([^"]+)"[^>]*>/g,(_,src)=>`<iframe title="${escape(title)} video ${++video}" src="${src.replace('www.youtube.com','www.youtube-nocookie.com')}" loading="lazy" allowfullscreen>`)
    .replace(/Engnine/g,'Engine').replace(/Desing/g,'Design').replace(/Premire/g,'Premiere').replace(/integraion/g,'integration');
  if (text.includes('{%')) throw Error('Unsupported include in '+slug);
  const body=`<article class="detail">
    ${await opening({id,title,type,year:date,img,video:demo,summary,studies,demos})}
    ${passes?`<div class="passes" role="group" aria-label="Compare render stages">
      ${passes.map(({label,src,alt},i)=>`<a href="/${escape(src||img)}" title="${escape(alt)}"${i===0?' aria-current="true"':''}>${escape(label)}</a>`).join('')}
    </div>`:''}
    <div class="overview">
    ${team?`<p class="team"><strong>Team</strong> ${team.map(escape).join(', ')}</p>`:''}
    ${id==='t2'?`<p class="byline">${thesis.author}</p>`:''}
    ${id==='t2'?`<a class="out" href="${thesis.url}">Read the thesis at UCSC ${icon('external')}</a>`:''}
    ${redirect?`<a class="out" href="${redirect}">View ${id==='m22'?'film and credits':'on Behance'} ${icon('external')}</a>`:''}
    </div>
    <div class="story">${id==='m22'?'':text}</div>
    ${id==='m22'?`<figure><img loading="lazy" src="/media/crew.webp" alt="The Sixth Side crew on the virtual production stage">
      <figcaption>Production photo from <a href="${redirect}">Sixth Side</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.</figcaption></figure>`:''}
  </article>`;
  const photo='/media/feature-'+id+'.webp';
  await page(url,layout({body,url,title:title+' | '+name,description:summary,photo,extra:passes?'<script src="/passes.js" defer></script>':demo||id==='m22'?'<script src="/player.js?v=3" defer></script>':'',
    schema:{'@type':'CreativeWork',name:title,award:recognition[id],description:summary,[contributor?'contributor':'creator']:team?team.map(person=>({'@type':'Person',name:person})):{'@type':'Person',name,url:origin+'/'},dateCreated:String(year),image:origin+photo,url:origin+url}}));
  return {id,year:date,priority:galleryRank(id,year),title,cardTitle,type,group,short,img,url,abstract,advisors};
}

async function cv(){
  const data=parse(await read('_data/cv.yml'));
  const sections=data.slice(1).map(({title,contents})=>{
    const entries=contents.map(c=>{
      if(typeof c==='string') return `<p>${c}</p>`;
      if(c.category) return `<h3>${escape(c.category)}</h3><p>${c.items.map(i=>escape(i.name)).join(', ')}</p>`;
      const points=c.items||c.description;
      return `<article><time>${c.year}</time><div>${c.title?`<h3>${escape(c.title)}</h3>`:''}
        ${c.institution?`<p>${escape(c.institution)}</p>`:''}
        ${c.maindescription?`<p>${escape(c.maindescription)}</p>`:''}
        ${points?`<ul>${points.map(p=>`<li>${escape(p)}</li>`).join('')}</ul>`:''}
      </div></article>`;
    }).join('');
    return `<section id="${title.toLowerCase().replace(/ /g,'-')}"><h2>${escape(title)}</h2>${entries}</section>`;
  });
  const body=`<div class="resume"><h1>${name}</h1><a class="out" href="${pdf}">${icon('file')} Download CV (PDF)</a>${sections.join('')}</div>`;
  await page('/cv/',layout({url:'/cv/',title:'CV | '+name,description,body,schema:{'@type':'ProfilePage',url:origin+'/cv/',mainEntity:{'@type':'Person',name,url:origin+'/'}}}));
}

for(const dir of ['assets','media']) await mkdir('_site/'+dir,{recursive:true});
await save('/mark.svg',favicon);
await copyFile('site/die.mjs','_site/die.js');
for (const file of ['style.css','home.js','player.js','passes.js','mix.js']) await copyFile('site/'+file,'_site/'+file);
await cp('site/marks','_site/marks',{recursive:true});
const font='node_modules/@fontsource-variable/open-sans/';
await copyFile(font+'files/open-sans-latin-wght-normal.woff2','_site/open-sans.woff2');
await copyFile(font+'LICENSE','_site/open-sans-license.txt');
for(const dir of ['img','pdf']) await cp('assets/'+dir,'_site/assets/'+dir,{recursive:true});
await save('/.nojekyll','');
const p=publication(await read('_bibliography/papers.bib'));
const items=[];
for(const record of projects) items.push(await project(record));
await page('/',homepage(items,p));
await cv();

for(const [alias,target] of Object.entries({publications:'#publications',technical:'#portfolio',portfolio:'#portfolio',projects:'#portfolio',contact:'#about',news:'#news',teaching:'cv/#teaching-experience',repositories:'#portfolio'})){
  await save('/'+alias+'/index.html',`<!doctype html><html lang="en"><meta charset="utf-8"><title>${name}</title><link rel="canonical" href="${origin}/${target}"><meta http-equiv="refresh" content="0; url=/${target}"><a href="/${target}">Continue to ${name}</a></html>`);
}
await save('/404.html',`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Page missing | ${name}</title><link rel="icon" href="/mark.svg"><link rel="stylesheet" href="/style.css"><main class="wrap detail"><h1>Page not found</h1><a class="return" href="/">Return to ${name}’s homepage</a></main></html>`);
await save('/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(path=>`<url><loc>${origin}${path}</loc></url>`).join('\n')}\n</urlset>`);
await save('/robots.txt',`User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
await save('/llms.txt',`# ${name}

> ${description}

## Research

- [Profile and news](${origin}/)
- [CV](${origin}/cv/)
- [Google Scholar](${scholar})
- [${p.title}](${p.url}) — ${p.authors.join(', ')}. IEEE ISMAR ${p.year}. [PDF](${p.pdf})
- [${thesis.title}](${thesis.url}) — ${thesis.author}. BSc (Hons) thesis, ${thesis.institution}, January 2019. [PDF](${thesis.pdf})

## Projects

${items.map(i=>`- [${i.title}](${origin}${i.url}) — ${i.type}, ${i.year}`).join('\n')}
`);
gallery.set('site/sixth-side-crew.jpg','crew');
await images(items,gallery);
console.log(`Built ${pages.length} pages including ${items.length} projects.`);
