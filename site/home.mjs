import {name, origin, email, scholar, lab, news, timelineEvents, thesis, contributions, description} from './content.mjs';
import {layout, escape, icon, socials, distinction} from './layout.mjs';

const bio = `<section id="about" aria-labelledby="name">
  <img class="portrait" width="560" height="604" fetchpriority="high" src="/media/portrait-15.webp" alt="${name}">
  <div class="intro">
    <h1 id="name">${name}</h1>
    <p class="role">Second-year PhD student <span>at</span> <a href="${lab}">Texas A&amp;M University</a></p>
  </div>
  <div class="bio">
    <p>I research <strong>interactive computer graphics and AI-assisted animation</strong> with Dr. Wai Tong in the <a href="${lab}">VVAI Lab</a>.</p>
    <p>I study how AI can translate <strong>human intent into motion</strong> while keeping creators in control of virtual and physical embodied agents.</p>
    <p>I also explore <strong>multimodal XR interaction</strong> and collaboration among film crews in <a href="/cv/#virtual-production-experience">virtual production</a>.</p>
    <details>
      <summary>More about me ${icon('down')}</summary>
      <p>I joined the Visual Computing &amp; Interactive Media PhD program in August 2025. My research includes motion synthesis for interactive characters. My work draws on human–computer interaction (HCI), human–robot interaction (HRI), simulation, and XR (AR, VR, and MR). I’m exploring how creators can express their intentions through speech, gesture, and movement as they direct an agent.</p>
      <p>For my MSc in Computer Science at the University of Houston, I studied <a href="#publications">conversational animation synthesis</a>. My BSc Honours thesis at the University of Colombo explored the <a href="/technical/2_technical/">biomechanics of twining plants</a> through simulation.</p>
      <p>I spent six months as an R&amp;D intern at Synopsys and over three years as a software engineer at SimCentric Technologies. I helped build <a href="/technical/1_technical/">SAF-TAC</a>, a multiplayer VR and desktop training simulator built in Unreal Engine that received an Epic MegaGrant.</p>
    </details>
  </div>
  <div class="socials">${socials.map(([key,title,url])=>`<a href="${url}">${icon(key)}${title}</a>`).join('')}</div>
</section>`;

function timeline(items) {
  const projects=new Map(items.map(p=>[p.id,p]));
  const dots=timelineEvents.map(([id,label,date,side,kinds,detail,link,logo])=>{
    const project=projects.get(id);
    const url=link || project.url;
    const photo=project||id==='paper'?'/media/dot-'+id:id==='astro'?'/marks/astro':'/marks/scene-'+id;
    const info=escape(date+' · '+detail);
    return `<li class="event ${side}" data-id="${id}" data-kind="${kinds}">
      <a href="${url}" title="${info}" aria-label="${escape(label)} · ${info}">
        <span class="photo"><img loading="lazy" src="${photo}.webp" alt="" width="42" height="42">
          ${logo?`<img class="badge" loading="lazy" src="/marks/${logo}.webp" alt="" width="20" height="20">`:''}
        </span>
        <span class="label">${escape(label)}${kinds.includes("Awards")?icon("medal"):""}<small>${escape(date)}</small></span>
      </a>
    </li>`;
  });
  return `<section id="timeline" aria-labelledby="timeline-title">
    <div class="heading">
      <h2 id="timeline-title">Connecting Dots</h2>
      <div class="controls" hidden>
        <label class="select"><select id="category" aria-label="Filter milestones">${['All','Research','Publications','Education','Work','Awards','Projects','Leadership'].map(t=>`<option>${t}</option>`).join('')}</select>${icon('down')}</label>
        <button aria-label="Previous milestones" id="prev" disabled>${icon('arrow')}</button>
        <button aria-label="Next milestones" id="next">${icon('arrow')}</button>
      </div>
    </div>
    <div class="rail" role="region" aria-label="Dated milestones, scroll horizontally" tabindex="0">
      <ol>${dots.join('')}</ol>
    </div>
  </section>`;
}

const updates = `<section id="news" aria-labelledby="news-title">
  <div class="heading"><h2 id="news-title">News</h2><button id="more" aria-expanded="false" aria-controls="updates" hidden>View all ${icon('down')}</button></div>
  <ul id="updates">${news.map(([date,label,text])=>`<li><time datetime="${date}">${label}</time><span>${text}</span></li>`).join('')}</ul>
</section>`;

function publications(p) {
  const entries=[
    {id:p.key,tag:'Conference',venue:'IEEE ISMAR 2024',title:p.title,img:'agents',authors:`<strong>${p.authors[0]}</strong>, ${p.authors.slice(1).join(', ')}`,pdf:p.pdf,link:p.url,label:'DOI',abstract:p.abstract,citation:p.citation},
    {id:'twining-thesis',tag:'Thesis',venue:'BSc (Hons) · January 2019',title:thesis.title,img:'t2',
      authors:`<strong>${thesis.author}</strong> · ${thesis.institution}`,pdf:thesis.pdf,link:thesis.url,label:'UCSC archive',abstract:thesis.abstract,
      citation:`@misc{gunawardhana2019twining,
  author = {Gunawardhana, K. M. Bhasura Suseen},
  title = {${thesis.title}},
  howpublished = {B.Sc. (Hons) thesis, ${thesis.institution}},
  year = {2019},
  month = jan,
  url = {${thesis.url}}
}`}
  ];
  return `<section id="publications" aria-labelledby="paper-title">
  <div class="heading"><h2 id="paper-title">Publications</h2><a href="${scholar}">Google Scholar ${icon('external')}</a></div>
  ${entries.map(e=>`<article class="paper" id="${e.id}">
    <a class="preview" href="${e.pdf}" aria-label="${escape(e.title)} PDF"><img loading="lazy" src="/media/${e.img}.webp" width="124" height="90" alt=""></a>
    <div><div class="venue"><span>${e.tag}</span> ${e.venue}</div>
    <h3><a href="${e.link}">${escape(e.title)}</a></h3>
    <p>${e.authors}</p>
    <div class="links"><a href="${e.pdf}">${icon('file')} PDF</a><a href="${e.link}">${e.label} ${icon('external')}</a>
    ${e.tag==='Thesis'?'<a href="/technical/2_technical/">Project</a>':''}
    <details><summary>Abstract</summary><p>${escape(e.abstract)}</p></details>
    <details><summary>BibTeX</summary><div><pre>${escape(e.citation)}</pre><button class="copy" hidden>${icon('copy')} <span aria-live="polite">Copy BibTeX</span></button></div></details></div>
    </div>
  </article>`).join('')}
</section>`;
}

function gallery(items) {
  return `<section id="portfolio" aria-labelledby="gallery-title">
    <div class="heading"><div class="project-title"><h2 id="gallery-title">Projects</h2>
        <button id="play" hidden aria-haspopup="dialog"><svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="1.5" aria-hidden="true"><path d="M2 5.8 10 1l8 4.8v8.4L10 19l-8-4.8Zm0 0 8 4.5 8-4.5M10 10.3V19"/></svg> Play Bamboo Hop</button></div>
      <div class="filters" role="group" aria-label="Filter projects" hidden>
        ${['All','Research','Film & 3D','Engineering','Games','Art & design'].map(t=>`<button aria-pressed="${t==='All'}">${escape(t)}</button>`).join('')}
      </div>
    </div>
    <div class="gallery">${items.map(p=>`<a href="${p.url}" data-group="${escape(p.group)}">
      <div class="credits"><time>${p.year}</time><div><h3>${escape(p.title)}</h3>${distinction(p.id)}
        <span>${escape(p.type)} <i>—</i> ${escape(contributions[p.id])}</span></div>
      </div>
      <div class="still"><img loading="lazy" src="/media/${p.id}.webp" width="780" height="480" alt=""></div>
    </a>`).join('')}</div>
    <dialog id="bamboo" aria-labelledby="game-title">
      <div class="game-bar"><h3 id="game-title">Bamboo Hop</h3><span id="score">0 / 5</span><button id="close-game" aria-label="Close game">×</button></div>
      <canvas id="pond" aria-label="A wireframe frog and bamboo platforms"></canvas>
      <div class="game-controls"><p id="hint" aria-live="polite">Hold to charge. Release in the purple zone to jump.</p>
      <div id="meter"><i></i><b></b></div>
      <button id="jump">Hold to jump</button>
      <small>Use touch or Space · Inspired by <a href="/myprojects/8_myproject/">Bamboo Game</a></small></div>
    </dialog>
  </section>`;
}

export function homepage(items,p) {
  const person = {'@type':'Person','@id':origin+'/#person',name,alternateName:'Bhasura S. Gunawardhana',
    url:origin+'/',image:origin+'/media/portrait-15.webp',email,jobTitle:'PhD Researcher',
    affiliation:{'@type':'CollegeOrUniversity',name:'Texas A&M University'},
    alumniOf:['University of Houston','University of Colombo'].map(name=>({'@type':'CollegeOrUniversity',name})),
    knowsAbout:['Interactive computer graphics','Motion synthesis','AI-assisted animation','Multimodal XR interaction','Collaboration','Embodied agents','Extended reality','Human-computer interaction','Human-robot interaction','Simulation','Virtual production'],
    sameAs:socials.slice(1).map(s=>s[2])};
  const article = {'@type':'ScholarlyArticle',headline:p.title,datePublished:p.year,
    url:p.url,identifier:p.doi,isPartOf:{'@type':'PublicationVolume',name:p.booktitle},
    author:[{'@id':person['@id']},...p.authors.slice(1).map(name=>({'@type':'Person',name}))],
    encoding:{'@type':'MediaObject',contentUrl:p.pdf,encodingFormat:'application/pdf'}};
  return layout({title:name+' | Interactive Computer Graphics & AI-Assisted Animation',description,url:'/',
    schema:{'@graph':[person,article,{'@type':'Thesis',name:thesis.title,author:{'@id':person['@id']},dateCreated:thesis.date,url:thesis.url,educationalLevel:'Bachelor of Science (Honours)',sourceOrganization:{'@type':'CollegeOrUniversity',name:thesis.institution}},{'@type':'ProfilePage',url:origin+'/',mainEntity:{'@id':person['@id']}}]},
    body:bio+timeline(items)+updates+publications(p)+gallery(items)});
}
