import {name, origin, email, scholar, lab, news, periods, contributions, description} from './content.mjs';
import {layout, escape, icon, socials} from './layout.mjs';

const bio = `<section id="about" aria-labelledby="name">
  <img class="portrait" width="560" height="604" fetchpriority="high" src="/media/portrait.webp" alt="${name}">
  <div class="intro">
    <h1 id="name">${name}</h1>
    <p class="role">Second-year PhD student <span>at</span> <a href="${lab}">Texas A&amp;M University</a></p>
  </div>
  <div class="bio">
    <p>I study Visual Computing &amp; Interactive Media with <strong>Dr. Wai Tong</strong> in the <a href="${lab}">VVAI Lab</a>.</p>
    <p>My research explores how creators can <strong>direct virtual and physical embodied agents</strong>. I use speech, gestures, and movement to give creators control over how agents act and respond.</p>
    <details>
      <summary>More about me ${icon('down')}</summary>
      <p>My interests span computer graphics, human–computer interaction (HCI), human–robot interaction (HRI), simulation, and XR (AR, VR, and MR). I’m especially interested in motion synthesis and AI-assisted animation for immersive environments.</p>
      <p>For my MSc in Computer Science at the University of Houston, I studied <a href="#publications">conversational animation synthesis</a>. My BSc Honours thesis at the University of Colombo explored the <a href="/technical/2_technical/">biomechanics of twining plants</a> through simulation.</p>
      <p>I spent six months as an R&amp;D intern at Synopsys and over three years as a software engineer at SimCentric Technologies. I helped build <a href="/technical/1_technical/">SAF-TAC</a>, a multiplayer VR and desktop training simulator built in Unreal Engine that received an Epic MegaGrant.</p>
    </details>
  </div>
  <div class="socials">${socials.map(([key,title,url])=>`<a href="${url}">${icon(key)}${title}</a>`).join('')}</div>
</section>`;

function timeline(items) {
  const projectById=new Map(items.map(p=>[p.id,p]));
  const marks=new Set([...periods.map(p=>p.logo),'astro','synopsys','vvai']);
  function leaf(entry) {
    const p=projectById.get(entry);
    if(typeof entry==='string'&&!p) throw Error('Unknown timeline project '+entry);
    const [label,date,kind,key,url,subtitle]=p
      ? [p.short || p.title,p.year,p.group==='Research'?['Projects','Research']:'Projects',p.id,p.url,p.type.split(' · ')[0]]
      : entry;
    const image=marks.has(key)?'/marks/'+key:'/media/dot-'+key;
    return `<li class="leaf" data-kind="${[kind].flat().join(' ')}">
      <a href="${url}"${key==='astro'?' title="Chairman, Royal College Colombo Astronomical Society"':''}><img src="${image}.webp" alt="" width="34" height="34" loading="lazy">
        <span>${escape(label)}<small>${date} · ${escape(subtitle)}</small></span>
      </a>
    </li>`;
  }
  return `<section id="timeline" aria-labelledby="timeline-title">
    <div class="heading">
      <h2 id="timeline-title">Connecting Dots</h2>
      <div class="controls" hidden>
        <label class="select"><select id="category" aria-label="Filter Connecting Dots">${['All','Research','Papers','Work','Education','Awards','Projects','Leadership'].map(t=>`<option>${t}</option>`).join('')}</select>${icon('down')}</label>
        <button aria-label="Newer milestones" id="prev" disabled>${icon('arrow')}</button>
        <button aria-label="Older milestones" id="next">${icon('arrow')}</button>
      </div>
    </div>
    <ol class="rail" aria-label="Education and work, newest first" tabindex="0">
      ${periods.map(period=>`<li class="period" data-kind="${period.kind}">
        <a class="trunk" href="${period.href}">
          <img src="/marks/${period.logo}.webp" alt="" width="52" height="52">
          <span><small>${period.dates}</small><strong>${escape(period.title)}</strong>${escape(period.role)}</span>
        </a>
        <ul id="branch-${period.logo}">${period.events.map(leaf).join('')}</ul>
        <button class="branch-more" aria-expanded="false" aria-controls="branch-${period.logo}" hidden></button>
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
    <a href="${p.pdf}"><img loading="lazy" src="/media/agents.webp" width="500" height="409" alt="VR participant and the virtual agent responding to their movements"></a>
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
      <div class="credits"><time>${p.year}</time><div><h3>${escape(p.title)}</h3>
        <span>${escape(p.type)} <i>—</i> ${escape(contributions[p.id])}</span></div>
      </div>
      <div class="still"><img loading="lazy" src="/media/${p.id}.webp" width="780" height="480" alt=""></div>
    </a>`).join('')}</div>
  </section>`;
}

export function homepage(items,p) {
  const person = {'@type':'Person','@id':origin+'/#person',name,alternateName:'Bhasura S. Gunawardhana',
    url:origin+'/',image:origin+'/media/portrait.webp',email,jobTitle:'PhD Researcher',
    affiliation:{'@type':'CollegeOrUniversity',name:'Texas A&M University'},
    alumniOf:['University of Houston','University of Colombo'].map(name=>({'@type':'CollegeOrUniversity',name})),
    knowsAbout:['Computer graphics','Embodied agents','Motion synthesis','AI-assisted animation','Extended reality','Human-computer interaction','Human-robot interaction','Simulation','Virtual production'],
    sameAs:socials.slice(1).map(s=>s[2])};
  const article = {'@type':'ScholarlyArticle',headline:p.title,datePublished:p.year,
    url:p.url,identifier:p.doi,isPartOf:{'@type':'PublicationVolume',name:p.booktitle},
    author:[{'@id':person['@id']},...p.authors.slice(1).map(name=>({'@type':'Person',name}))],
    encoding:{'@type':'MediaObject',contentUrl:p.pdf,encodingFormat:'application/pdf'}};
  return layout({title:name+' | Computer Graphics, AI & XR Research',description,url:'/',
    schema:{'@graph':[person,article,{'@type':'ProfilePage',url:origin+'/',mainEntity:{'@id':person['@id']}}]},
    body:bio+timeline(items)+updates+papers(p)+gallery(items)});
}
