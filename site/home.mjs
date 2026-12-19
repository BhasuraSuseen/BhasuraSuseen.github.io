import {name, origin, email, scholar, lab, news, milestones, description} from './content.mjs';
import {layout, escape, icon, socials} from './layout.mjs';

const bio = `<section id="about" aria-labelledby="name">
  <img class="portrait" width="560" height="604" fetchpriority="high" src="/media/portrait.webp" alt="${name}">
  <div class="intro">
    <h1 id="name">${name}</h1>
    <p class="role">PhD Researcher <span>at</span> <a href="${lab}">Texas A&amp;M University</a></p>
  </div>
  <div class="bio">
    <p>I study <strong>computer graphics, AI, and XR</strong> in the VVAI Lab. My work spans shared mixed reality spaces for film crews and virtual agents that respond to speech and movement.</p>
    <p>Previously, I earned my MS in Computer Science at the University of Houston and spent 3+ years building VR training simulations at SimCentric.</p>
  </div>
  <div class="socials">${socials.map(([key,title,url])=>`<a href="${url}">${icon(key)}${title}</a>`).join('')}</div>
</section>`;

function timeline(items) {
  const entries = items.map(p=>[p.year,p.short || p.title,'Projects',p.id,p.url,p.type]);
  const all = [...milestones,...entries].sort((a,b)=>b[0]-a[0]);
  return `<section id="timeline" aria-labelledby="timeline-title">
    <div class="heading">
      <h2 id="timeline-title">Timeline</h2>
      <div class="controls" hidden>
        <label class="select"><select id="category" aria-label="Filter timeline">${['All','Research','Papers','Work','Education','Awards','Projects'].map(t=>`<option>${t}</option>`).join('')}</select>${icon('down')}</label>
        <button aria-label="Newer milestones" id="prev" disabled>${icon('arrow')}</button>
        <button aria-label="Older milestones" id="next">${icon('arrow')}</button>
      </div>
    </div>
    <ol class="rail" aria-label="Milestones, newest first" tabindex="0">${all.map(([year,title,kind,key,url,detail],i)=>`
      <li data-kind="${kind}">
        <a href="${url}" title="${escape(detail)}">
          <img src="/media/dot-${key}.webp" alt="" width="80" height="80" ${i>7?'loading="lazy"':''}>
          <time>${year}</time>
          <span>${escape(title)}</span><span class="sr"> · ${kind} · ${escape(detail)}</span>
        </a>
      </li>`).join('')}
    </ol>
  </section>`;
}

const updates = `<section id="news" aria-labelledby="news-title">
  <div class="heading"><h2 id="news-title">News</h2><button id="more" aria-expanded="false" aria-controls="updates" hidden>View all ${icon('down')}</button></div>
  <ul id="updates">${news.map(([date,label,text])=>`<li><time datetime="${date}">${label}</time><span>${text}</span></li>`).join('')}</ul>
</section>`;

function papers(p) {
  return `<section id="publications" aria-labelledby="paper-title">
  <div class="heading"><h2 id="paper-title">Papers</h2><a href="${scholar}">Google Scholar ${icon('external')}</a></div>
  <article class="paper" id="${p.key}">
    <a href="${p.pdf}"><img loading="lazy" src="/media/agents.webp" width="760" height="500" alt="VR participant and the virtual agent responding to their movements"></a>
    <div><strong class="venue">IEEE ISMAR ${p.year}</strong>
    <h3><a href="${p.url}">${escape(p.title)}</a></h3>
    <p><strong>${p.authors[0]}</strong>, ${p.authors.slice(1).join(', ')}</p>
    <div class="links"><a href="${p.pdf}">${icon('file')} PDF</a><a href="${p.url}">DOI ${icon('external')}</a>
    <details><summary>Abstract</summary><p>${escape(p.abstract)}</p></details>
    <details><summary>BibTeX</summary><div><pre>${escape(p.citation)}</pre><button id="copy" hidden>${icon('copy')} <span aria-live="polite">Copy BibTeX</span></button></div></details></div>
    </div>
  </article>
</section>`;
}

function gallery(items) {
  return `<section id="portfolio" aria-labelledby="gallery-title">
    <div class="heading"><h2 id="gallery-title">Projects</h2>
      <div class="filters" role="group" aria-label="Filter projects" hidden>
        ${['All','Research','Film & 3D','Engineering','Games','Art & design'].map(t=>`<button aria-pressed="${t==='All'}">${escape(t)}</button>`).join('')}
      </div>
    </div>
    <div class="gallery">${items.map(p=>`<a href="${p.url}" data-group="${escape(p.group)}">
      <div><img loading="lazy" src="/media/${p.id}.webp" width="780" height="480" alt=""></div>
      <h3>${escape(p.title)} ${icon('external')}</h3><span>${escape(p.type)} · ${p.year}</span>
    </a>`).join('')}</div>
  </section>`;
}

export function homepage(items,p) {
  const person = {'@type':'Person','@id':origin+'/#person',name,alternateName:'Bhasura S. Gunawardhana',
    url:origin+'/',image:origin+'/media/portrait.webp',email,jobTitle:'PhD Researcher',
    affiliation:{'@type':'CollegeOrUniversity',name:'Texas A&M University'},
    alumniOf:['University of Houston','University of Colombo'].map(name=>({'@type':'CollegeOrUniversity',name})),
    knowsAbout:['Computer graphics','Mixed reality','Virtual production','Human-computer interaction','Generative AI'],
    sameAs:socials.slice(1).map(s=>s[2])};
  const article = {'@type':'ScholarlyArticle',headline:p.title,datePublished:p.year,
    url:p.url,identifier:p.doi,isPartOf:{'@type':'PublicationVolume',name:p.booktitle},
    author:[{'@id':person['@id']},...p.authors.slice(1).map(name=>({'@type':'Person',name}))],
    encoding:{'@type':'MediaObject',contentUrl:p.pdf,encodingFormat:'application/pdf'}};
  return layout({title:name+' | Computer Graphics, AI & XR Research',description,url:'/',
    schema:{'@graph':[person,article,{'@type':'ProfilePage',url:origin+'/',mainEntity:{'@id':person['@id']}}]},
    body:bio+timeline(items)+updates+papers(p)+gallery(items)});
}
