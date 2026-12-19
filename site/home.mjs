import {name, origin, email, scholar, lab, news, periods, milestones, distinctions, contributions, description} from './content.mjs';
import {layout, escape, icon, socials} from './layout.mjs';

const bio = `<section id="about" aria-labelledby="name">
  <img class="portrait" width="560" height="604" fetchpriority="high" src="/media/portrait.webp" alt="${name}">
  <div class="intro">
    <h1 id="name">${name}</h1>
    <p class="role">Second-year PhD student <span>at</span> <a href="${lab}">Texas A&amp;M University</a></p>
  </div>
  <div class="bio">
    <p>I research <strong>interactive computer graphics and AI-assisted animation</strong> with Dr. Wai Tong in the <a href="${lab}">VVAI Lab</a>.</p>
    <p>How can AI translate <strong>human intent into motion</strong> while keeping creators in control? I study motion synthesis for virtual and physical embodied agents, focusing on how creators direct their actions and responses.</p>
    <p>At the <a href="/cv/#virtual-production-experience">Virtual Production Institute</a>, I build shared mixed reality workspaces for film crews.</p>
    <details>
      <summary>More about me ${icon('down')}</summary>
      <p>I’m pursuing a PhD in Visual Computing &amp; Interactive Media. My work draws on human–computer interaction (HCI), human–robot interaction (HRI), simulation, and XR (AR, VR, and MR). I’m exploring how creators can express their intentions through speech, gesture, and movement as they direct an agent.</p>
      <p>For my MSc in Computer Science at the University of Houston, I studied <a href="#publications">conversational animation synthesis</a>. My BSc Honours thesis at the University of Colombo explored the <a href="/technical/2_technical/">biomechanics of twining plants</a> through simulation.</p>
      <p>I spent six months as an R&amp;D intern at Synopsys and over three years as a software engineer at SimCentric Technologies. I helped build <a href="/technical/1_technical/">SAF-TAC</a>, a multiplayer VR and desktop training simulator built in Unreal Engine that received an Epic MegaGrant.</p>
    </details>
  </div>
  <div class="socials">${socials.map(([key,title,url])=>`<a href="${url}">${icon(key)}${title}</a>`).join('')}</div>
</section>`;

function timeline(items) {
  const marks=new Set([...periods.map(p=>p[2]),'astro','synopsys','vvai']);
  const captions={m22:'Sixth Side',m21:'Backpack',m20:'FrogSized',t3:'VR volume',t4:'Faces',
    m18:'Painting',m11:'Figure',m4:'Banking',m17:'Olympiad',m1:'VR archery',m2:'Under ice',
    m6:'Drawing',t2:'Twining',m8:'Bamboo',m3:'Creature',t12:'Measure Wire',m9:'Thoughts',
    t6:'Hospital',m16:'Romenthe',m13:'IEEE',m14:'Posters',m19:'Set design',m5:'Right Is Wrong',m10:'Statue Thieves'};
  const events=[...milestones];
  for(const p of items){
    const award=distinctions[p.id];
    const kinds=['Projects'];
    if(p.group==='Research') kinds.push('Research');
    if(award) kinds.push('Awards');
    const year=award?Number(award[0].slice(0,4)):p.year;
    events.push([year,captions[p.id]||p.title,kinds,p.id,p.url,p.title+' · '+(award?.[1]||p.type),award?.[0]||String(p.year)]);
  }
  const first=Math.min(...events.map(e=>e[0]));
  const latest=Math.max(...events.map(e=>e[0]));
  const years=Array.from({length:latest-first+1},(_,i)=>latest-i);

  // Adjacent spans meet at the transition month. Projects are grouped by year
  // so the layout does not imply exact dates for year-only entries.
  let end=latest+1;
  const spans=periods.map(([title,role,key,dates,year,month,url])=>{
    const start=year?year+(month-1)/12:first;
    const length=end-start;
    end=start;
    return `<li style="--years:${length.toFixed(6)}">
      <a href="${url}"><img src="/marks/${key}.webp" width="44" height="44" alt="">
      <span><strong>${escape(title)}</strong><small>${escape(role)} · ${dates}</small></span></a>
    </li>`;
  });

  function leaf([year,label,kind,key,url,detail,date]){
    const image=marks.has(key)?'/marks/'+key:'/media/dot-'+key;
    const text=[date,detail.startsWith(label)?detail:label+' · '+detail].join(' · ');
    return `<li class="leaf" data-kind="${[kind].flat().join(' ')}">
      <a href="${url}" aria-label="${escape(text)}">
        <img src="${image}.webp" alt="" width="36" height="36" loading="lazy">
        <span>${escape(label)}</span>
      </a>
    </li>`;
  }
  return `<section id="timeline" aria-labelledby="timeline-title">
    <div class="heading">
      <h2 id="timeline-title">Connecting Dots</h2>
      <div class="controls" hidden>
        <label class="select"><select id="category" aria-label="Filter milestones">${['All','Research','Papers','Work','Awards','Projects','Leadership'].map(t=>`<option>${t}</option>`).join('')}</select>${icon('down')}</label>
        <button aria-label="Newer years" id="prev" disabled>${icon('arrow')}</button>
        <button aria-label="Earlier years" id="next">${icon('arrow')}</button>
      </div>
    </div>
    <div class="rail" role="region" aria-label="Timeline from ${latest} to ${first}, newest first" tabindex="0">
      <ol class="eras" aria-label="Education and employment">${spans.join('')}</ol>
      <ol class="years" aria-label="Activities by year">
        ${years.map(year=>`<li class="year">
          <time datetime="${year}">${year}</time>
          <ul>${events.filter(e=>e[0]===year).map(leaf).join('')}</ul>
          <span class="event-detail" aria-hidden="true" hidden></span>
        </li>`).join('')}
      </ol>
    </div>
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
    knowsAbout:['Interactive computer graphics','Motion synthesis','AI-assisted animation','Embodied agents','Extended reality','Human-computer interaction','Human-robot interaction','Simulation','Virtual production'],
    sameAs:socials.slice(1).map(s=>s[2])};
  const article = {'@type':'ScholarlyArticle',headline:p.title,datePublished:p.year,
    url:p.url,identifier:p.doi,isPartOf:{'@type':'PublicationVolume',name:p.booktitle},
    author:[{'@id':person['@id']},...p.authors.slice(1).map(name=>({'@type':'Person',name}))],
    encoding:{'@type':'MediaObject',contentUrl:p.pdf,encodingFormat:'application/pdf'}};
  return layout({title:name+' | Interactive Computer Graphics & AI-Assisted Animation',description,url:'/',
    schema:{'@graph':[person,article,{'@type':'ProfilePage',url:origin+'/',mainEntity:{'@id':person['@id']}}]},
    body:bio+timeline(items)+updates+papers(p)+gallery(items)});
}
