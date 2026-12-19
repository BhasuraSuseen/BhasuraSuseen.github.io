import { readFile, stat } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { origin, projects } from './content.mjs';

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
const branchLinks=[...home.matchAll(/<li class="leaf" data-kind="[^"]*Projects[^"]*">\s*<a href="([^"]+)"/g)].map(m=>m[1]);
const galleryLinks=[...home.matchAll(/<a href="([^"]+)" data-group=/g)].map(m=>m[1]);
assert.equal(galleryLinks.length,projects.length);
assert.deepEqual(branchLinks.sort(),galleryLinks.sort(),'Every gallery project needs one timeline branch');
for (const [path,html] of pages) {
  for (const [,ref] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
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
