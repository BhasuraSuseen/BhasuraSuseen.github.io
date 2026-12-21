import {groups,mix} from './mix.js';
import {name, origin, email, scholar, lab, vcim, news, timelineEvents, milestoneSize, thesis, contributions, description} from './content.mjs';
import {layout, escape, icon, socials, distinction} from './layout.mjs';

const bio = `<section id="about" aria-labelledby="name">
  <img class="portrait" width="386" height="386" fetchpriority="high" src="/media/portrait.webp" alt="${name}">
  <div class="intro">
    <h1 id="name">${name}</h1>
    <p class="role">Second-year PhD student in <a href="${vcim}">Visual Computing &amp; Interactive Media (VCIM)</a></p>
    <p class="department">Department of Visualization (VizLab) · Texas A&amp;M University</p>
  </div>
  <div class="bio">
    <p>I study <strong>interactive computer graphics</strong> for <a href="/cv/#virtual-production-experience">virtual production</a>. My research explores how <strong>AI and multimodal XR interaction</strong> can translate <strong>human intent</strong> into the motion and behavior of virtual and physical agents. I work with Dr. Wai Tong in the <a href="${lab}">VVAI Lab</a>. I also study computer-supported cooperative work (CSCW) in XR.</p>
    <details>
      <summary>More about me ${icon('down')}</summary>
      <p>I joined the VCIM PhD program in Fall 2025. In virtual production, how can a director show an agent where to move, how to react, or when to change course? I explore how AI can interpret a director’s intent through multimodal XR interaction and turn it into motion and behavior for virtual and physical agents. I want creators to be able to refine the performance as it unfolds.</p>
      <p>I also study how collaborators in XR can share a scene and direct a performance together. This work connects interactive computer graphics with computer-supported cooperative work (CSCW), human–computer interaction (HCI), human–robot interaction (HRI), and simulation.</p>
      <p>For my MSc in Computer Science at the University of Houston, I studied <a href="#publications">conversational animation synthesis</a>. My BSc Honours thesis at the University of Colombo explored the <a href="/technical/2_technical/">biomechanics of twining plants</a> through simulation.</p>
      <p>I spent six months as an R&amp;D intern at Synopsys and over three years as a software engineer at SimCentric Technologies. I helped build <a href="/technical/1_technical/">SAF-TAC</a>, a multiplayer VR and desktop training simulator built in Unreal Engine that received an Epic MegaGrant.</p>
    </details>
  </div>
  <div class="socials">${socials.map(([title,url])=>`<a href="${url}">${title}</a>`).join('')}</div>
</section>`;

function timeline(items) {
  const projects=new Map(items.map(p=>[p.id,p]));
  const dots=timelineEvents.map(([id,label,date,side,kinds,detail,link,logo])=>{
    const project=projects.get(id);
    const url=link || project.url;
    const photo=project||id==='paper'?'/media/dot-'+id:id==='astro'?'/marks/astro':'/marks/scene-'+id;
    const info=escape(date+' · '+detail);
    const size=milestoneSize(id,kinds);
    return `<li class="event ${side}" data-id="${id}" data-kind="${kinds}">
      <a href="${url}" title="${info}" aria-label="${escape(label)} · ${info}">
        <span class="photo"><img loading="lazy" src="${photo}.webp" alt="" width="${size}" height="${size}">
          ${logo?`<img class="badge" loading="lazy" src="/marks/${logo}.webp" alt="" width="15" height="15">`:''}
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

function publications(p,undergrad) {
  const entries=[
    {id:p.key,tag:'Conference',venue:'IEEE ISMAR 2024',title:p.title,img:'agents',authors:`<strong>${p.authors[0]}</strong>, ${p.authors.slice(1).join(', ')}`,pdf:p.pdf,link:p.url,label:'DOI',abstract:[p.abstract],citation:p.citation},
    {id:'twining-thesis',tag:'Thesis',venue:'BSc (Hons) · January 2019',title:thesis.title,img:'t2',
      authors:`<strong>${thesis.author}</strong> · ${thesis.institution}`,pdf:thesis.pdf,link:thesis.url,label:'UCSC archive',abstract:undergrad.abstract,project:undergrad.url,advisors:undergrad.advisors,
      citation:`@misc{gunawardhana2019twining,
  author = {Gunawardhana, Bhasura S.},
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
    <div><div class="venue"><span>${e.tag}</span> ${e.venue}<button class="paper-toggle" aria-expanded="false" aria-controls="${e.id}-details" hidden>Details ${icon('down')}</button></div>
    <h3><a href="${e.project||e.link}">${escape(e.title)}</a></h3>
    <div class="paper-info" id="${e.id}-details"><p>${e.authors}</p>
    ${e.advisors?`<p>Advisors · ${escape(e.advisors)}</p>`:''}
    <div class="links"><a href="${e.pdf}">${icon('file')} PDF</a><a href="${e.link}">${e.label} ${icon('external')}</a>
    <details><summary>Abstract</summary>${e.abstract.map(paragraph=>`<p>${escape(paragraph)}</p>`).join('')}</details>
    <details><summary>BibTeX</summary><div><pre>${escape(e.citation)}</pre><button class="copy" hidden>${icon('copy')} <span aria-live="polite">Copy BibTeX</span></button></div></details></div></div>
    </div>
  </article>`).join('')}
</section>`;
}

function gallery(items) {
  return `<section id="portfolio" aria-labelledby="gallery-title">
    <div class="heading"><h2 id="gallery-title">Projects</h2>
      <div class="filters" role="group" aria-label="Filter projects" hidden>
        ${['All',...groups].map(t=>`<button aria-pressed="${t==='All'}"${t==='All'?' title="Shuffle all projects" aria-label="All projects, shuffle selection"':''}>${escape(t)}${t==='All'?icon('shuffle'):''}</button>`).join('')}
      </div>
    </div>
    <div class="gallery">${mix(items,p=>p.group,p=>p.priority).map(p=>`<a href="${p.url}" data-group="${escape(p.group)}" data-priority="${p.priority}">
      <div class="credits${typeof p.year==='string'?' term':''}"><time>${p.year}</time><div><div class="title-line"><h3>${escape(p.cardTitle||p.title)}</h3>${distinction(p.id,true)}</div>
        <span>${escape(p.type)} <i>—</i> ${escape(contributions[p.id])}</span></div>
      </div>
      <div class="still"><img loading="lazy" src="/media/${p.id}.webp" width="780" height="480" alt=""></div>
    </a>`).join('')}</div>
  </section>`;
}

export function homepage(items,p) {
  const person = {'@type':'Person','@id':origin+'/#person',name,alternateName:'Bhasura S. Gunawardhana',
    url:origin+'/',image:origin+'/media/portrait.webp',email,jobTitle:'PhD student in Visual Computing & Interactive Media (VCIM)',
    affiliation:{'@type':'CollegeOrUniversity',name:'Texas A&M University'},
    alumniOf:['University of Houston','University of Colombo'].map(name=>({'@type':'CollegeOrUniversity',name})),
    knowsAbout:['Interactive computer graphics','Motion synthesis','AI-assisted animation','Multimodal XR interaction','Computer-supported cooperative work (CSCW)','Collaboration in XR','Virtual and physical agents','Embodied agents','Extended reality','Human-computer interaction','Human-robot interaction','Simulation','Virtual production'],
    sameAs:socials.slice(1).map(([,url])=>url)};
  const article = {'@type':'ScholarlyArticle',headline:p.title,datePublished:p.year,
    url:p.url,identifier:p.doi,isPartOf:{'@type':'PublicationVolume',name:p.booktitle},
    author:[{'@id':person['@id']},...p.authors.slice(1).map(name=>({'@type':'Person',name}))],
    encoding:{'@type':'MediaObject',contentUrl:p.pdf,encodingFormat:'application/pdf'}};
  return layout({title:name+' | Interactive Computer Graphics & AI · VCIM, Texas A&M',description,url:'/',
    schema:{'@graph':[person,article,{'@type':'Thesis',name:thesis.title,author:{'@id':person['@id']},dateCreated:thesis.date,url:thesis.url,educationalLevel:'Bachelor of Science (Honours)',sourceOrganization:{'@type':'CollegeOrUniversity',name:thesis.institution}},{'@type':'ProfilePage',url:origin+'/',mainEntity:{'@id':person['@id']}}]},
    body:bio+updates+publications(p,items.find(item=>item.id==='t2'))+timeline(items)+gallery(items)});
}
