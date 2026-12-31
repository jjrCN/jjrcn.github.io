const $=q=>document.querySelector(q), all=q=>document.querySelectorAll(q);
const dialog=$('dialog'), content=$('#content'), search=$('input');
let cn=new URLSearchParams(location.search).get('lang')==='zh',topic='all',byCites=false;
const t=(en,zh)=>cn?zh:en;
function openDialog(title,html){
 $('#modalTitle').textContent=title;content.innerHTML=html;dialog.showModal()
}
$('#close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target!==dialog)return;
 const r=dialog.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()};
dialog.onclose=()=>content.replaceChildren();
const langNodes=[...all('[data-cn]')].map(el=>[el,el.textContent]);
let expanded=false;
function renderNews(){
 const shown=expanded?news:news.slice(0,5);
 $('#updates').innerHTML=shown.map(([date,en,zh,url])=>{
  const d=new Date(date+'T00:00:00Z');
  const label=d.toLocaleDateString(t('en-US','zh-CN'),{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
  const line=t(en,zh).replace(/\[([^\]]+)\]/,(_,name)=>`<a href="${url}">${name}</a>`);
  return `<li><time datetime="${date}">${label}</time><div>${line}</div></li>`
 }).join('');
 const toggle=$('#expand');
 toggle.hidden=news.length<=5;
 toggle.setAttribute('aria-expanded',String(expanded));
 $('#expand span').textContent=expanded?t('Show less','收起'):t('All news','全部动态');
}
$('#expand').onclick=()=>{expanded=!expanded;renderNews()};
const extras=[
 [arxiv('2612.26339'),github('jjrCN/PanoWorld-2.0')],
 [doi('10.1145/3829340.3842364'),github('jjrCN/PanoWorld')],
 [arxiv('2604.21400'),github('jjrCN/YOGO')]
];

function renderImpact(){
 const {asOf,total,h,i10,years}=citationHistory;
 $('#asOf').dateTime=$('#asOf').textContent=asOf;
 const date=new Date(asOf+'T00:00:00Z').toLocaleDateString(t('en-US','zh-CN'),{year:'numeric',month:'long',day:'numeric',timeZone:'UTC'});
 $('#citationDate').textContent=t('Citation counts as of ','引用数据截至 ')+date;
 $('#metrics').innerHTML=[[t('Citations','总引用'),total],[t('h-index','h 指数'),h],[t('i10-index','i10 指数'),i10]]
  .map(([key,n])=>`<div><dt>${key}</dt><dd>${n.toLocaleString('en-US')}</dd></div>`).join('');
 const peak=Math.max(...years.map(([,n])=>n),1);
 $('#annual').innerHTML=years.map(([year,count])=>{
  const label=t(`${year} · ${count} citations`,`${year} 年 · 引用 ${count} 次`);
  return `<li title="${label}"><span class="year">${year}</span><span class="column" style="height:${100*count/peak}%"><b>${count}</b></span></li>`
 }).join('');
}
function setText(){
 renderImpact();
 renderNews();
 document.documentElement.lang=t('en','zh-CN');
 for(const [el,en] of langNodes)el.textContent=t(en,el.dataset.cn);
 $('#lang').textContent=t('中文','EN');
 search.placeholder=t('Search papers','搜索论文、作者或会议');
 $('#cards').innerHTML=projects.map((p,i)=>`<article>
 <button class="media" data-video="${i}" aria-label="${t('Play','播放')} ${p.name}"><img src="${p.image}" alt=""><span></span></button>
 <h3><a href="${p.url}">${p.name}</a></h3><p>${t(p.en,p.zh)}</p>
 <div class="links"><a href="${extras[i][0]}">${t('Paper','论文')}</a><a href="${p.url}">${t('Project','主页')}</a><a href="${extras[i][1]}">GitHub</a></div>
 </article>`).join('');
 $('#patents div').innerHTML=patents.map(([title,num,y,key])=>`<div class="pat"><small>${num} · ${y}</small><a href="${record(key)}">${title}</a></div>`).join('');
 update();
}
$('#lang').onclick=()=>{cn=!cn;setText();mark();
 if(location.protocol!=='file:'){
  const url=new URL(location.href);url.searchParams.set('lang',cn?'zh':'en');history.replaceState(null,'',url)
 }};
$('#scheme').onclick=()=>{
 const dark=document.documentElement.classList.toggle('dark');
 $('#scheme svg').innerHTML=dark?'<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>':'<path d="M20.75 14A9 9 0 0 1 10 3.25 9 9 0 1 0 20.75 14Z"/>';
};
$('#cards').onclick=e=>{
 const el=e.target.closest('[data-video]');if(!el)return;
 const p=projects[el.dataset.video];
 openDialog(p.name,`<video playsinline autoplay controls poster="${p.image}" src="${p.video}"></video><p><a href="${p.url}">${t('View project','查看项目主页')}</a></p>`);
};
const books={'SIGGRAPH Asia':'Proceedings of the SIGGRAPH Asia 2026 Conference Papers',IROS:'IEEE/RSJ International Conference on Intelligent Robots and Systems',ICCV:'IEEE/CVF International Conference on Computer Vision','3DV':'International Conference on 3D Vision',NeurIPS:'Advances in Neural Information Processing Systems','ACM MM':'Proceedings of the 31st ACM International Conference on Multimedia',ICMR:'Proceedings of the 2021 International Conference on Multimedia Retrieval'};
function bib(p){
 const pre=p.venue==='arXiv',article=pre||p.fields.journal;
 const fields={title:'{'+p.title+'}',author:p.authors.split(', ').join(' and '),year:p.year,...(pre?{journal:'arXiv preprint arXiv:'+p.url.split('/').pop()}:article?{}:{booktitle:books[p.venue]}),...p.fields,url:p.url};
 const version=p.title.match(/^\S+ (\d+)\.0:/)?.[1]||'';
 const key=p.authors.split(',')[0].split(' ').pop().toLowerCase()+p.year+p.title.split(/[ :]/)[0].toLowerCase()+version;
 return '@'+(article?'article':'inproceedings')+'{'+key+',\n'+Object.entries(fields).map(([k,v])=>'  '+k+' = {'+v+'}').join(',\n')+'\n}';
}
const figureURL=(key,no)=>'fig-'+key+'.webp?fig='+no;
function paperFigure(p){
 const data=figures[p.id];
 if(!data)return '';
 const [key,no,en,zh,preview=key]=data;
 return `<button class="paperFigure" data-figure="${p.id}" aria-haspopup="dialog" aria-label="${t('Enlarge figure','放大配图')} · ${p.title}">
  <img loading="lazy" decoding="async" src="${figureURL(preview,no)}" alt="${t(en,zh)}">
  <span><svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6m-3-3v6"/></svg></span>
 </button>`;
}
function showFigure(p){
 const [key,no,en,zh]=figures[p.id];
 const caption=t(en,zh);
 openDialog(p.title,`<div class="plate"><button aria-pressed="false" aria-label="${t('Zoom figure','缩放配图')}"><img src="${figureURL(key,no)}" alt="${caption}"></button></div>
 <div class="plateInfo"><span><strong>${t('Figure '+no,'图 '+no)}</strong> · ${caption}</span><a href="${p.url}">${t('View paper','查看原文')}</a></div>`);
 const plate=$('.plate'),zoom=$('.plate button');
 zoom.onclick=()=>{
  const large=plate.classList.toggle('large');
  zoom.setAttribute('aria-pressed',String(large));
  plate.scrollLeft=(plate.scrollWidth-plate.clientWidth)/2;
  plate.scrollTop=(plate.scrollHeight-plate.clientHeight)/2;
 };
}
function update(){
 $('#sort span').textContent=byCites?t('Most cited','按引用数排序'):t('Newest first','最新优先');
 $('#sort').title=byCites?t('Switch to newest first','切换为最新优先'):t('Switch to most cited','切换为引用最多优先');
 const items=papers.filter(p=>(topic==='all'||p.topic.split(' ').includes(topic))&&search.value.toLowerCase().trim().split(/\s+/).every(w=>[p.title,p.authors,p.venue,p.year,p.fields.journal,books[p.venue],p.url,...(notes[p.id]||[]),p.id==='LkGwnXOMwfcC'?'yogo':''].join(' ').toLowerCase().includes(w)));
 if(byCites)items.sort((a,b)=>b.cites-a.cites);
 else items.sort((a,b)=>b.year-a.year);
 const labels={Code:'代码',Project:'项目',Model:'模型',Demo:'体验',Tour:'漫游',Dataset:'数据',Supplement:'补充材料'};
 $('#list').innerHTML=items.map(p=>`<article class="paper">
 ${paperFigure(p)}
 <div class="citation">
 <div class="venue"><span>${p.venue} ${p.year}</span><a class="citecount" href="${record(p.id)}">${p.cites?t('Cited by '+p.cites,'被引用 '+p.cites+' 次'):'Scholar'}</a></div>
 <h3><a href="${p.url}">${p.title}</a></h3>
 <p class="authors">${p.authors.replace(jj,'<b>'+jj+'</b>')}</p>
 <div class="resources"><a href="${p.url}">${t('Paper','论文')}</a>
 ${Object.entries(p.links).map(([label,url])=>'<a href="'+url+'">'+t(label,labels[label]||label)+'</a>').join('')}
 ${notes[p.id]?`<button data-summary="${p.id}" aria-expanded="false" aria-controls="note-${p.id}">${t('Summary','简介')}</button>`:''}
 <button data-cite="${p.id}">BibTeX</button>
 ${p.links.Supplement?`<a href="${record(supplement)}">${t('Supplement on Scholar','Scholar 补充条目')}</a>`:''}</div>
 ${notes[p.id]?`<p class="note" hidden id="note-${p.id}">${t(...notes[p.id])}</p>`:''}
</div></article>`).join('')||`<p class="fine">${t('No publications match.','没有符合条件的论文。')} <button id="clear">${t('Clear filters','重置筛选')}</button></p>`;
}
$('#list').onclick=e=>{
 const target=e.target.closest('[data-figure]');
 if(target){showFigure(papers.find(p=>p.id===target.dataset.figure));return}
 if(e.target.dataset.summary){
  const note=document.getElementById(e.target.getAttribute('aria-controls'));
  note.hidden=!note.hidden;
  e.target.setAttribute('aria-expanded',String(!note.hidden));
  e.target.textContent=note.hidden?t('Summary','简介'):t('Hide summary','收起简介');
  return;
 }
 if(e.target.id==='clear'){search.value='';$('[data-topic=all]').click();return}
 const p=papers.find(p=>p.id===e.target.dataset.cite);if(!p)return;
 openDialog('BibTeX','<pre></pre><button id="copy">'+t('Copy citation','复制引用')+'</button>');
 $('pre').textContent=bib(p);
 $('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(bib(p));$('#copy').textContent=t('Copied','已复制')}catch{window.getSelection().selectAllChildren($('pre'));$('#copy').textContent=t('Selected · press Ctrl/Cmd + C','已选中，请按 Ctrl/Cmd + C')}};
};
function refreshPapers(){
 const section=$('#publications');
 if(section.getBoundingClientRect().top < 0) section.scrollIntoView({behavior:'instant'});
 update();
}
$('#topics').onclick=e=>{if(!e.target.dataset.topic)return;topic=e.target.dataset.topic;all('[data-topic]').forEach(el=>el.setAttribute('aria-pressed',el===e.target));refreshPapers()};
$('#sort').onclick=()=>{byCites=!byCites;refreshPapers()};search.oninput=refreshPapers;
function mark(){
 let id='#about';for(const a of all('nav a'))if($(a.hash).getBoundingClientRect().top<150)id=a.hash;
 if(scrollY+innerHeight>=document.documentElement.scrollHeight-2)id='#service';
 for(const a of all('nav a')){a.classList.toggle('on',a.hash===id);if(a.hash===id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')}
}
setText();mark();window.addEventListener('resize',mark);window.addEventListener('scroll',mark,{passive:true});
