import { die } from './brand.mjs';
import { name, origin, email, pdf, github, scholar, linkedin, recognition } from './content.mjs';

export const escape = str => String(str).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const awardLabels={
  t1:['Epic MegaGrant','MegaGrant'],
  m8:['Spiralation selection','Spiralation'],
  t12:['Imagine Cup · 1st runner-up','1st runner-up'],
  m9:['Imagine Cup finalist','Finalist'],
  m7:['Imagine Cup · 2nd runner-up','2nd runner-up'],
  m5:['Best Direction & Script · 4 awards','4 awards']
};
export function distinction(id,compact=false) {
  const full=recognition[id];
  if(!full)return '';
  const text=compact?awardLabels[id].map(label=>`<span>${escape(label)}</span>`).join(''):escape(full);
  return `<strong class="distinction" title="${escape(full)}" aria-label="${escape(full)}">${icon('medal')}${text}</strong>`;
}
const paths = {
  shuffle:'<path d="M3 6h3c4 0 8 12 12 12h3m-3-3 3 3-3 3M3 18h3c1.6 0 3-1.7 4.3-3.5M14 9c1.4-1.9 2.6-3 4-3h3m-3-3 3 3-3 3"/>',
  medal:'<circle cx="12" cy="9" r="6.5"/><path d="m8 14-2 8 6-3 6 3-2-8"/>',
  arrow:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
  up:'<path d="M12 21V3m-7 7 7-7 7 7"/>',
  external:'<path d="M5 19 19 5M6 5h13v13"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  file:'<path d="M5 2h9l5 5v15H5zM14 2v6h5M9 12h6m-6 4h5"/>',
  copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V3H3v12h2"/>'
};
export const icon = key => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${paths[key]}</svg>`;
export const socials = [
  ['Email','mailto:'+email],['Google Scholar',scholar],['GitHub',github],
  ['LinkedIn',linkedin],['YouTube','https://www.youtube.com/@azimotion2708']
];
const nav = [['about','About'],['timeline','Connecting Dots'],['news','News'],['publications','Publications'],['portfolio','Projects']];

export function layout({title,description,url,body,photo='/media/portrait.webp',schema,extra=''}) {
  const home = url==='/';
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)}</title>
<meta name="description" content="${escape(description)}">
<meta name="author" content="${name}">
<link rel="canonical" href="${origin}${url}">
<meta property="og:type" content="${home?'profile':'article'}">
<meta property="og:title" content="${escape(title)}">
<meta property="og:description" content="${escape(description)}">
<meta property="og:url" content="${origin}${url}">
<meta property="og:image" content="${origin}${photo}">
<meta name="twitter:card" content="${home?'summary':'summary_large_image'}">
<link rel="icon" type="image/svg+xml" href="/mark.svg">
<script type="module" src="/die.js?v=2"></script>
<link rel="preload" href="/open-sans.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/style.css?v=16">
${extra}
${schema?`<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org',...schema}).replaceAll('<','\\u003c')}</script>`:''}
${home?'<script type="module" src="/home.js?v=14"></script>':''}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <div class="wrap bar">
    <a class="brand" href="/#about" aria-label="${name} home">${die}<span>BG<span>.</span></span></a>
    <nav aria-label="Sections">${nav.map(([id,label])=>`<a href="${home?'':'/'}#${id}"${!home&&url!='/cv/'&&id==='portfolio'?' aria-current="location"':''}>${label}</a>`).join('')}</nav>
    <a class="cv" href="${url==='/cv/'?pdf:'/cv/'}">${icon('file')} ${url==='/cv/'?'PDF':'CV'} ${icon('external')}</a>
  </div>
</header>
<main class="wrap" id="main">${body}</main>
<footer class="wrap">
  <a href="mailto:${email}">${email}</a>
  <a href="https://gitlab.com/BhasuraSuseen">GitLab</a>
  <a href="https://www.behance.net/bhasurasd682">Behance</a>
  <a href="${pdf}">CV (PDF)</a>
  <a href="#main">Back to top ${icon('up')}</a>
</footer>
</body></html>`;
}
