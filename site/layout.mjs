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
  medal:'<circle cx="12" cy="9" r="6.5"/><path d="m8 14-2 8 6-3 6 3-2-8"/>',
  arrow:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
  up:'<path d="M12 21V3m-7 7 7-7 7 7"/>',
  external:'<path d="M5 19 19 5M6 5h13v13"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  file:'<path d="M5 2h9l5 5v15H5zM14 2v6h5M9 12h6m-6 4h5"/>',
  mail:'<rect x="2" y="4" width="20" height="16" rx="2.5"/><path d="m3 6 9 7 9-7"/>',
  scholar:'<path fill="currentColor" stroke="none" d="M0 10 12 0l12 10-4.5 3.7a8 8 0 0 0-15 0Z"/><circle cx="12" cy="16.6" r="6.5" fill="currentColor" stroke="none"/>',
  github:'<path stroke="none" fill="currentColor" d="M12 .5a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2.2c-3.3.7-4-1.4-4-1.4-.6-1.4-1.4-1.8-1.4-1.8-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.3 1.8 1.3 1.1 1.9 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.3-3.2-.1-.3-.6-1.5.1-3.2 0 0 1-.3 3.3 1.2a11 11 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.7 1.7.2 2.9.1 3.2.8.8 1.3 1.9 1.3 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.2c0 .3.2.7.8.6A12 12 0 0 0 12 .5Z"/>',
  linkedin:'<rect x="1" y="1" width="22" height="22" rx="2" fill="currentColor" stroke="none"/><path fill="white" stroke="none" d="M4.5 9h3.2v10H4.5zM10 9h3v1.4Q14 8.6 16.3 8.6q3.7 0 3.7 4.6V19h-3.2v-5.3q0-2.3-1.7-2.3t-1.9 2.4V19H10z"/><circle cx="6.1" cy="5.8" r="1.8" fill="white" stroke="none"/>',
  youtube:'<rect x="0" y="4" width="24" height="16" rx="5" fill="currentColor" stroke="none"/><path d="M10 8v8l6-4Z" stroke="none" fill="white"/>',
  copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V3H3v12h2"/>'
};
export const icon = key => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${paths[key]}</svg>`;
export const socials = [
  ['mail','Email','mailto:'+email],['scholar','Google Scholar',scholar],['github','GitHub',github],
  ['linkedin','LinkedIn',linkedin],['youtube','YouTube','https://www.youtube.com/@azimotion2708']
];
const nav = [['about','About'],['timeline','Connecting Dots'],['news','News'],['publications','Publications'],['portfolio','Projects']];

export function layout({title,description,url,body,photo='/media/portrait-15.webp',schema,extra=''}) {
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
<link rel="icon" href="/round-15.svg">
<link rel="preload" href="/open-sans.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/style.css?v=7">
${extra}
${schema?`<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org',...schema}).replaceAll('<','\\u003c')}</script>`:''}
${home?'<script src="/home.js?v=7" defer></script>':''}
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
