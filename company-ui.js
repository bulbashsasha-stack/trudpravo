'use strict';
(()=>{
 const input=$('company'),panel=$('orgPanel'),card=$('orgCard'),list=$('orgList'),hint=$('orgHelp'),clear=$('clearOrg');
 const standard='Подсказки от двух символов, включая опечатки. Можно вписать вручную.';
 let rows=[],selected=null,active=-1,job=null;
 function stop(){if(job){job.abort();job=null}}
 function close(){stop();panel.hidden=true;input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant');active=-1;list.replaceChildren();rows=[]}
 function make(parent,tag,value,css){
  const node=document.createElement(tag);if(css)node.className=css;if(value)node.textContent=value;parent.append(node);return node
 }
 function paint(){
  card.replaceChildren();card.hidden=!selected;hint.hidden=!!selected||!panel.hidden;clear.hidden=!input.value;
  if(!selected)return;
  const o=selected;
  const header=make(card,'div','','companyTitle');
  make(header,'div',o.abbr||'ЕГР','companyLogo');
  const title=make(header,'div');make(title,'h3',o.legal);make(title,'p',[o.city,o.unp?'УНП '+o.unp:''].filter(Boolean).join(' · '),'orgHint');
  if(o.work)make(card,'p',o.work,'orgText');
  const facts=make(card,'dl');
  for(const [term,val] of [['Форма',o.form||'Уточните по реестру'],['Деятельность',o.sector||'Нет данных'],['История',o.history],['Регистрация',o.reg||'Нет данных'],['Сотрудники',o.staff||'Нет подтверждённых данных'],['Статус в ЕГР',o.status]]){
   if(val){make(facts,'dt',term);make(facts,'dd',val)}
  }
  const sources=make(card,'div','','orgSource');
  make(sources,'span','Источники');
  for(const link of o.sources){const a=make(sources,'a',link.title);a.href=link.url;a.target='_blank';a.rel='noopener noreferrer'}
  make(card,'p','Сверьте нанимателя с договором. В жалобу попадёт только название.','orgHint orgWarning');
  const footer=make(card,'div','','orgBottom');
  const edit=make(footer,'button','Изменить','plain blue small');edit.type='button';edit.onclick=()=>{selected=null;close();paint();input.focus();close();paint();input.select()};
  const less=make(footer,'button','Свернуть','plain small');less.type='button';less.setAttribute('aria-expanded','true');less.onclick=()=>{let short=card.classList.toggle('compact');less.textContent=short?'Подробнее':'Свернуть';less.setAttribute('aria-expanded',String(!short))};
  card.classList.remove('compact')
 }
 function choose(o){
  stop();selected=o;input.value=o.legal;close();paint();input.blur();card.scrollIntoView({block:'nearest'});
 }
 function present(entries,status,remote=false){
  rows=entries;active=-1;input.removeAttribute('aria-activedescendant');panel.hidden=false;hint.hidden=true;list.replaceChildren();list.scrollTop=0;
  input.setAttribute('aria-expanded','true');$('orgStatus').textContent=status;
  $('openRegistry').hidden=!remote;$('askRegistry').hidden=remote||!registryURL(input.value);
  $('keepOrg').textContent=read('company')?'Оставить свой текст':'Ввести вручную';
  rows.forEach((o,i)=>{
   const node=make(list,'div','','orgOption');node.setAttribute('role','option');node.id='opt-'+i;node.setAttribute('aria-selected','false');
   make(node,'span',o.abbr||'ЕГР','orgBadge');
   const body=make(node,'div');make(body,'b',o.name);if(o.approximate)make(body,'span','Возможно, вы имели в виду','approximate');
   const main=o.aliases[0]&&o.aliases[0].length>o.name.length+4?o.aliases[0]:'';
   const q=foldOrg(input.value),alias=o.aliases.find(v=>q.length>=2&&foldOrg(v).startsWith(q)&&foldOrg(v)!==foldOrg(o.name));
   const summary=[alias||main,o.city,o.unp?'УНП '+o.unp:'',o.status].filter(Boolean).join(' · ');
   if(summary)make(body,'span',summary);
   node.addEventListener('mousedown',e=>e.preventDefault());
   node.onclick=()=>choose(o)
  })
 }
 function showList(full=false){
  close();paint();
  if(jurisdiction!=='BY'){applyCountryUI();return}
  const q=read('company');
  if(!full&&foldOrg(q).replace(/ /g,'').length<2)return;
  const entries=full?[...DIRECTORY].sort((a,b)=>a.name.localeCompare(b.name,'ru')):orgSearch(q);
  const title=full?'Встроенный каталог · '+entries.length:entries.length?'В каталоге найдено · '+entries.length:'В каталоге совпадений нет. Впишите название из договора или проверьте ЕГР.';
  present(entries,title);
 }
 window.resetEmployer=()=>{selected=null;input.value='';close();paint();applyCountryUI()};
 window.refreshEmployerCountry=()=>{selected=null;close();paint();applyCountryUI()};
 input.addEventListener('input',()=>{selected=null;hint.textContent=standard;showList()});
 input.addEventListener('focus',()=>{if(!selected&&panel.hidden)showList()});
 input.addEventListener('keydown',e=>{
  if(e.isComposing||jurisdiction!=='BY')return;
  if(e.key==='Escape'){close();paint();return}
  if(e.key==='Enter'&&active>=0){e.preventDefault();choose(rows[active]);return}
  if(!['ArrowDown','ArrowUp'].includes(e.key))return;
  e.preventDefault();if(panel.hidden)showList(!input.value);
  if(!rows.length)return;
  active=active===-1?(e.key==='ArrowDown'?0:rows.length-1):(active+(e.key==='ArrowDown'?1:-1)+rows.length)%rows.length;
  Array.from(list.children).forEach((el,i)=>el.setAttribute('aria-selected',String(i===active)));
  input.setAttribute('aria-activedescendant',list.children[active].id);
  list.children[active].scrollIntoView({block:'nearest'})
 });
 $('browseOrg').onclick=()=>{if(!panel.hidden&&rows.length===DIRECTORY.length){close();paint()}else{input.blur();showList(true)}};
 clear.onclick=()=>{window.resetEmployer();input.focus()};
 $('dismissOrg').onclick=()=>{close();paint()};
 $('keepOrg').onclick=()=>{selected=null;input.focus();close();paint();hint.textContent='Укажите название точно так, как оно записано в договоре.'};
 document.addEventListener('pointerdown',e=>{if(!panel.hidden&&!e.target.closest('#orgUnit,#browseOrg,#modal')){close();paint()}});
 $('orgUnit').addEventListener('focusout',e=>{if(e.relatedTarget&&!e.relatedTarget.closest('#orgUnit,#browseOrg,#modal')&&panel.hidden===false){close();paint()}});
 $('askRegistry').onclick=()=>{
  const q=read('company'),url=registryURL(q);if(!url||jurisdiction!=='BY')return;
  alertBox('Поиск в реестре Беларуси','<div class="info"><p>На egr.gov.by будет отправлен только этот поисковый запрос.</p><p id="orgQuery"></p><p>Рассказ и личные данные из других полей останутся в приложении. Если реестр не ответит, можно открыть портал вручную.</p></div>','Искать',async()=>{
   if(q!==read('company')||jurisdiction!=='BY')return;
   close();const ctl=new AbortController();job=ctl;
   present([],'Ищем в ЕГР…',true);const timeout=setTimeout(()=>ctl.abort(),9000);
   try{
    const res=await fetch(url,{credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:ctl.signal,headers:{'Accept':'application/json'}});
    if(!res.ok)throw Error();
    const raw=await res.text();if(raw.length>1500000)throw Error();
    const hits=registryList(JSON.parse(raw));
    if(job===ctl)present(hits,hits.length?'ЕГР · '+hits.length+' результатов. Сверьте УНП.':'ЕГР не вернул совпадений. Проверьте написание.',true)
   }catch{if(job===ctl)present(orgSearch(q),'Нет ответа от ЕГР. Доступны встроенные подсказки и поиск на портале.',true)}
   finally{clearTimeout(timeout);if(job===ctl)job=null}
  });$('orgQuery').textContent=q
 };
 paint()
})();
