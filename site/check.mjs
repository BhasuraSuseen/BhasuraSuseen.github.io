import { readFile, stat } from 'node:fs/promises';
import {groups,mix,galleryRank} from './mix.js';
import {pose} from './die.mjs';
import assert from 'node:assert/strict';
import { origin, projects, recognition } from './content.mjs';

const read = path => readFile('_site'+path,'utf8');
const sitemap=await read('/sitemap.xml');
const pages=new Map();
for (const [,location] of sitemap.matchAll(/<loc>(.*?)<\/loc>/g)) {
  const url=new URL(location);
  assert.equal(url.origin,origin);
  const html=await read(url.pathname+'index.html');
  assert.match(html, /<title>[^<]+<\/title>/);
  assert.equal(html.match(/<h1\b/g)?.length,1,location);
  assert.ok(html.includes(`rel="canonical" href="${location}"`),location);
  assert.doesNotMatch(html,/undefined|{% |{{ /);
  JSON.parse(html.match(/<script type="application\/ld\+json">(.+)<\/script>/)[1]);
  pages.set(url.pathname,html);
}
assert.equal(pages.size,projects.length+2);
const home=pages.get('/');
const category=p=>p[4];
const rank=p=>galleryRank(p[0],p[1]);
const priority=p=>rank(p)>0;
assert.ok(priority(projects.find(p=>p[0]==='m20')));
for(let i=0;i<projects.length;i++){
  const selection=mix(projects,category,rank,i);
  assert.equal(new Set(selection).size,projects.length);
  assert.deepEqual(selection.slice(-2).map(p=>p[0]),['t5','t6']);
  assert.deepEqual(selection.filter(p=>category(p)==='Engineering').slice(-2).map(p=>p[0]),['t5','t6']);
  assert.equal(category(selection[0]),'Research');
  assert.ok(selection.slice(0,3).every(priority));
  assert.ok(selection.slice(0,3).some(p=>p[0]==='t1'));
  assert.ok(selection[0][1]>=2024);
  assert.ok(selection.slice(0,14).filter(priority).length===projects.filter(priority).length);
  assert.deepEqual(new Set(selection.slice(0,5).map(category)),new Set(groups));
  assert.notEqual(selection[0],mix(projects,category,rank,i+1)[0]);
}
const profileLinks=home.split('<div class="socials">')[1].split('</div>')[0];
assert.equal(profileLinks.match(/<a href=/g)?.length,5);
assert.doesNotMatch(profileLinks,/<svg/);
assert.ok(home.includes('Visual Computing &amp; Interactive Media (VCIM)'));
assert.ok(home.includes('Department of Visualization (VizLab)'));
const intro=home.split('<div class="bio">')[1].split('<details>')[0].replace(/<[^>]+>/g,'');
assert.ok(intro.includes('AI and multimodal XR interaction can translate human intent into the motion and behavior of virtual and physical agents'));
assert.ok(intro.includes('computer-supported cooperative work (CSCW) in XR'));
for(let turn=0;turn<3;turn++){
  assert.deepEqual(pose(turn,1).visible,pose((turn+1)%3,0).visible);
  assert.equal(Object.keys(pose(turn,.5).visible).length,3);
}
const favicon=await read('/mark.svg');
const logo=home.split('class="brand"')[1].split('</svg>')[0];
for(const svg of [logo,favicon]){
  const patterns=[...svg.matchAll(/<g data-face="(\d+)" ([^>]+)>(.*?)<\/g>/g)];
  assert.deepEqual(patterns.filter(m=>m[2].includes('transform')).map(m=>Number(m[1])),[12,15,18]);
  for(const [,number,,face] of patterns){
    const rings=[...face.matchAll(/<circle (cx="[^"]+" cy="[^"]+") r=".105"/g)];
    const centers=[...face.matchAll(/<circle (cx="[^"]+" cy="[^"]+") r=".037"/g)];
    assert.equal(rings.length,Number(number));
    assert.deepEqual(rings.map(m=>m[1]),centers.map(m=>m[1]));
  }
  assert.equal(svg.match(/<path /g)?.length,1);
}
assert.ok(home.includes('AOD visiting lecturer'));
assert.ok(home.includes('MSc graduation'));
assert.ok(home.includes('Summer 2024'));
for(const html of [home,pages.get('/cv/')]){
  assert.doesNotMatch(html, /\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\w* 202[3-9]/);
  assert.ok(html.includes('Fall 2025'));
}
for(const [id,count] of [[6,2],[11,2],[14,2],[18,4]]){
  const html=pages.get(`/myprojects/${id}_myproject/`);
  assert.ok(html.includes('data-shape="collage"'));
  assert.equal(html.split('class="collage ')[1].split('class="feature-caption"')[0].match(/<img /g).length,count);
  assert.ok(!html.includes('class="figure"'));
}
assert.doesNotMatch(home,/Bamboo Hop|id="play"/);
const thesisPage=pages.get('/technical/2_technical/');
const entry=home.split('id="twining-thesis"')[1].split('</article>')[0];
assert.ok(entry.includes('<h3><a href="/technical/2_technical/">'));
assert.ok(entry.includes('<strong>Bhasura S. Gunawardhana</strong>'));
for(const html of [entry,thesisPage]) assert.ok(html.includes('Dr. Chathura Jayalath'));
const abstract=entry.split('<summary>Abstract</summary>')[1].split('</details>')[0];
assert.equal(abstract.match(/<p>/g)?.length,3);
assert.ok(abstract.length>1700&&thesisPage.includes(abstract));
const sectionOrder=['about','news','publications','timeline','portfolio'];
assert.deepEqual([...home.matchAll(/<section id="([^"]+)"/g)].map(m=>m[1]),sectionOrder);
for (const html of pages.values()) {
  const nav=html.match(/<nav[^>]*>(.*?)<\/nav>/s)[1];
  assert.deepEqual([...nav.matchAll(/href="\/?#([^"]+)"/g)].map(m=>m[1]),sectionOrder);
}
const dots=[...home.matchAll(/data-id="([^"]+)" data-kind="([^"]+)"/g)];
assert.equal(new Set(dots.map(m=>m[1])).size,dots.length);
const dotIds=dots.map(m=>m[1]);
function inOrder(...ids) {
  assert.deepEqual(dotIds.filter(id=>ids.includes(id)),ids);
}
inOrder('shared','t7','t8','vcim');
for(const [id,clips,figure] of [[7,['dYvGURpVhzA','t7hARhrQ5zU','SZcnO2lwDek','f9rk8xLn8Wc'],'splats-pipeline.png'],[8,['M5NGt67ElRQ'],'miniature-teaser.webp']]){
  const project=pages.get(`/technical/${id}_technical/`);
  assert.deepEqual([...project.matchAll(/data-player="https:\/\/www\.youtube-nocookie\.com\/embed\/([^"]+)"/g)].map(m=>m[1]),clips);
  assert.ok(project.includes(`src="/assets/img/${figure}"`));
  assert.ok(project.includes('Fall 2025') && project.includes('Class project') && project.includes('class="team"'));
}
inOrder('vcim','m24','m25','m22','m23','m21','lab','m20');
for(const [id,start,host] of [[24,3321,'www.youtube-nocookie.com'],[25,12,'video.wixstatic.com']]){
  const html=pages.get(`/myprojects/${id}_myproject/`);
  assert.ok(html.includes(`href="https://www.youtube.com/watch?v=xtR808qezAM&amp;t=${start}s"`));
  const frames=[...html.matchAll(/<a href="(\/assets\/img\/credits\/[^"]+)"><img loading="lazy"[^>]+src="\1"/g)];
  assert.equal(frames.length,id===24?14:8);
  assert.equal(new Set(frames.map(m=>m[1])).size,frames.length);
  assert.ok(html.includes('"contributor":{"@type":"Person"'));
  assert.ok(html.includes('Summer 2025') && html.includes(`data-player="https://${host}/`));
}
for(const [id,title,label] of [[23,'Look Dev Final','Look dev · Still life'],[21,'Look Dev Backpack','Look dev · Backpack']]){
  const html=pages.get(`/myprojects/${id}_myproject/`);
  assert.ok(html.includes(`<h1>${title}</h1>`));
  assert.ok(html.includes('Spring 2025') && html.includes('Class project'));
  assert.ok(home.includes(`${label}<small>Spring 2025</small>`));
}
const stillLife=pages.get('/myprojects/23_myproject/');
assert.equal(stillLife.split('class="passes"')[1].split('</div>')[0].match(/<a /g).length,5);
assert.ok(stillLife.includes('src="/passes.js"'));
inOrder('msc','ta','t3','t4','uh');
const awardIds=dots.filter(m=>m[2].includes('Awards')).map(m=>m[1]);
assert.deepEqual(awardIds.sort(),Object.keys(recognition).sort());
assert.equal(home.match(/class="distinction"/g)?.length,awardIds.length);
assert.equal([...pages.values()].filter(html=>html!==home && html.includes('class="distinction"')).length,awardIds.length);
const included=projects.map(p=>p[0]).filter(id=>!['m6','m11','m18'].includes(id));
assert.deepEqual(dots.filter(m=>m[2].includes('Projects')).map(m=>m[1]).sort(),included.sort());
assert.equal([...home.matchAll(/<a href="([^"]+)" data-group=/g)].length,projects.length);
for(const tag of ['Conference','Thesis']) assert.ok(home.includes(`<span>${tag}</span>`));
assert.ok((await stat('_site/open-sans.woff2')).size);
assert.ok(home.includes('VGSA PhD representative'));
assert.ok(pages.get('/cv/').includes('Visualization Graduate Student Association'));
for (const [path,html] of pages) {
  assert.ok(html.includes('href="/mark.svg"'),path);
  assert.ok(html.includes('src="/die.js?v=3"'),path);
  if(path!=='/'&&path!=='/cv/'){
    assert.match(html,/<div class="feature( film)?" data-shape=/,path);
    const caption=html.split('class="feature-caption"')[1].split('class="overview"')[0];
    assert.ok(caption.includes('<h1>') && caption.includes('class="summary"'),path);
    assert.ok(html.indexOf('class="feature')<html.indexOf('class="overview"'),path);
    assert.match(html,/rel="prev"/,path);
    assert.match(html,/rel="next"/,path);
    if(html.includes('data-player='))assert.ok(html.includes('src="/player.js?v=3"'),path);
  }
  for (const [,ref] of html.matchAll(/(?:src|href|poster)="([^"]+)"/g)) {
    const url=new URL(ref,origin+path);
    if (url.origin!==origin) continue;
    if(url.pathname.endsWith('/')){
      const target=pages.get(url.pathname) || await read(url.pathname+'index.html');
      if (url.hash) assert.ok(target.includes(`id="${url.hash.slice(1)}"`),path+' → '+ref);
    } else {
      assert.ok((await stat('_site'+url.pathname)).size>0,path+' → '+ref);
    }
  }
}
console.log(`Checked internal links, page titles and structured data on ${pages.size} pages.`);
