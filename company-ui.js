'use strict';
(()=>{
 const input=$('company'),panel=$('orgPanel'),card=$('orgCard'),list=$('orgList'),hint=$('orgHelp'),clear=$('clearOrg');
 const standard='Поиск учитывает опечатки. Справочные названия и официальные реквизиты показаны отдельно.';
 let rows=[],selected=null,active=-1,job=null,online=false,timer=null,lastStart=0,dadataToken='';
 let worker=null,leadId=0,leadRows=[],leadState='',presentation=null,leadTimer=null;
 const cached=new Map();
 function stop(){if(timer){clearTimeout(timer);timer=null}if(job){job.abort();job=null}}
 function close(){stop();if(leadTimer){clearTimeout(leadTimer);leadTimer=null}leadId++;leadRows=[];leadState='';presentation=null;panel.hidden=true;input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant');active=-1;list.replaceChildren();rows=[]}
 function make(parent,tag,value,css){
  const node=document.createElement(tag);if(css)node.className=css;if(value)node.textContent=value;parent.append(node);return node
 }
 function paint(){
  card.replaceChildren();card.hidden=!selected;hint.hidden=!!selected||!panel.hidden;clear.hidden=!input.value;
  if(!selected)return;
  const o=selected;
  const header=make(card,'div','','companyTitle');
  make(header,'div',o.lead?'?':o.abbr||'ЕГР','companyLogo');
  const title=make(header,'div');make(title,'h3',o.legal);make(title,'p',[o.city,o.unp?'УНП '+o.unp:''].filter(Boolean).join(' · '),'orgHint');
  if(o.lead)make(card,'p','Название из открытого справочника мест и организаций. Это не запись ЕГР: юридическое название, УНП и статус не подтверждены. Проверьте договор и реестр.','notice');
  if(o.work)make(card,'p',o.work,'orgText');
  const facts=make(card,'dl');
  for(const [term,val] of (o.lead?[]:[['Форма',o.form||'Уточните по реестру'],['Деятельность',o.sector||'Нет данных'],['История',o.history],['Регистрация',o.reg||'Нет данных'],['Сотрудники',o.staff||'Нет подтверждённых данных'],['Статус',o.status]])){
   if(val){make(facts,'dt',term);make(facts,'dd',val)}
  }
  const sources=make(card,'div','','orgSource');
  make(sources,'span','Источники');
  for(const link of o.sources){const a=make(sources,'a',link.title);a.href=link.url;a.target='_blank';a.rel='noopener noreferrer'}
  make(card,'p','Сверьте нанимателя и УНП с договором. В жалобу попадёт только название.','orgHint orgWarning');
  const footer=make(card,'div','','orgBottom');
  const edit=make(footer,'button','Изменить','plain blue small');edit.type='button';edit.onclick=()=>{selected=null;close();paint();input.focus();close();paint();input.select()};
  const less=make(footer,'button','Свернуть','plain small');less.type='button';less.setAttribute('aria-expanded','true');less.onclick=()=>{let short=card.classList.toggle('compact');less.textContent=short?'Подробнее':'Свернуть';less.setAttribute('aria-expanded',String(!short))};
  card.classList.remove('compact')
 }
 function choose(o){
  const apply=()=>{stop();selected=o;input.value=o.legal;close();paint();input.blur();card.scrollIntoView({block:'nearest'})};
  if(!o.lead){apply();return}
  stop();alertBox('Справочное название','<div class="info"><p id="leadChoice"></p><p>Это возможное название места работы из открытого справочника, а не проверенные реквизиты юридического лица. Сверьте его с трудовым договором. УНП и юридическую форму приложение не угадывает.</p></div>','Использовать название',apply);$('leadChoice').textContent=o.name+(o.city?' · '+o.city:'');
 }
 function present(entries,status,remote=false,withLeads=true){
  presentation={entries,status,remote,withLeads};
  const activeId=active>=0?rows[active]?.id:null;
  const officialName=new Set(entries.flatMap(o=>[bareOrg(o.name),bareOrg(o.legal)]));
  const leads=withLeads?leadRows.filter(o=>!officialName.has(bareOrg(o.name))):[];
  const base=withLeads?entries.slice(0,20):entries;
  rows=withLeads?[...base.filter(x=>!x.approximate),...leads.filter(x=>!x.approximate),...base.filter(x=>x.approximate),...leads.filter(x=>x.approximate)]:base;active=activeId?rows.findIndex(o=>o.id===activeId):-1;input.removeAttribute('aria-activedescendant');panel.hidden=false;hint.hidden=true;list.replaceChildren();list.scrollTop=0;
  input.setAttribute('aria-expanded','true');$('orgStatus').textContent=status+(withLeads?(leadState==='loading'?' · Ищем в расширенном справочнике…':leadState==='error'?' · Справочник временно недоступен':leads.length?' · Справочных названий: '+leads.length:''):'');
  const query=read('company'),hasQuery=registryVariants(query).length>0;
  $('openRegistry').hidden=!hasQuery;$('openMns').hidden=!hasQuery;$('openMns').href=mnsURL(registryVariants(query)[0]||'')||mnsPortal;
  $('askRegistry').hidden=!hasQuery&&!online;$('askRegistry').textContent=online?'Выключить онлайн-поиск':'Включить онлайн-поиск';
  $('retryRegistry').hidden=!online||!hasQuery||!!job||!!timer;
  $('configureDadata').textContent=dadataToken?'Отключить DaData':'Подключить поиск по базе DaData';
  $('leadAttribution').hidden=!withLeads||(!leadRows.length&&leadState!=='loading');
  $('webOrg').hidden=!hasQuery;$('webOrg').href='https://www.google.com/search?q='+encodeURIComponent(query+' Беларусь УНП');
  $('keepOrg').textContent=read('company')?'Оставить свой текст':'Ввести вручную';
  rows.forEach((o,i)=>{
   const node=make(list,'div','','orgOption');node.setAttribute('role','option');node.id='opt-'+i;node.setAttribute('aria-selected',String(i===active));
   make(node,'span',o.lead?'?':o.abbr||'ЕГР','orgBadge');
   const body=make(node,'div');make(body,'b',o.name);if(o.approximate)make(body,'span','Возможно, вы имели в виду: '+o.legal,'approximate');if(o.lead)make(body,'span','Справочное название · не ЕГР','approximate');
   const main=o.aliases[0]&&o.aliases[0].length>o.name.length+4?o.aliases[0]:'';
   const q=foldOrg(input.value),alias=o.aliases.find(v=>q.length>=2&&foldOrg(v).startsWith(q)&&foldOrg(v)!==foldOrg(o.name));
   const summary=[alias||main,o.city,o.unp?'УНП '+o.unp:'',o.source||'Встроенный каталог',o.status].filter(Boolean).join(' · ');
   if(summary)make(body,'span',summary);
   node.addEventListener('mousedown',e=>e.preventDefault());
   node.onclick=()=>choose(o)
  });if(active>=0)input.setAttribute('aria-activedescendant',list.children[active].id)
 }
 function localTitle(entries){return entries.length?'Карточки организаций · '+entries.length:'Карточек в основном каталоге нет. Доступны справочные названия и онлайн-поиск.'}
 function searchLeadNames(q){
  if(compactOrg(bareOrg(q)).length<3||/^\d+$/.test(compactOrg(foldOrg(q))))return;
  leadRows=[];leadState='loading';const id=++leadId;
  if(presentation)present(presentation.entries,presentation.status,presentation.remote,presentation.withLeads);
  try{
   if(!worker){worker=new Worker('org-index-worker.js?v=041');worker.onmessage=e=>{if(e.data.id!==leadId||panel.hidden||selected||jurisdiction!=='BY'||!presentation)return;leadRows=e.data.rows||[];leadState=e.data.error?'error':'ready';present(presentation.entries,presentation.status,presentation.remote,presentation.withLeads)};worker.onerror=()=>{if(worker)worker.terminate();worker=null;leadRows=[];leadState='error';if(presentation&&!panel.hidden)present(presentation.entries,presentation.status,presentation.remote,presentation.withLeads)}}
   leadTimer=setTimeout(()=>{leadTimer=null;if(id===leadId&&worker&&!panel.hidden)worker.postMessage({id,q})},120);
  }catch{leadState='error';if(presentation)present(presentation.entries,presentation.status,presentation.remote,presentation.withLeads)}
 }
 function renderOnline(q,result){
  const entries=mergeOrgResults(q,[orgSearch(q),...result.groups]);
  const state=(entries.length?'Найдено · '+entries.length:result.available.length?'В доступных источниках совпадений нет':'Внешние источники недоступны')+(result.available.length?' · Ответили: '+result.available.join(', '):'')+(result.unavailable.length?' · Нет ответа: '+result.unavailable.join(', '):'')+(result.dadataTokenError?' · Проверьте ключ DaData':'');
  if(result.dadataTokenError){dadataToken='';cached.clear()}
  present(entries,state,true);
 }
 async function runOnline(q,force=false){
  if(!online||jurisdiction!=='BY'||read('company')!==q||selected||panel.hidden)return;
  if(!force&&cached.has(q)){renderOnline(q,cached.get(q));return}
  const local=orgSearch(q),ctl=new AbortController();job=ctl;lastStart=Date.now();
  present(local,localTitle(local)+' · Ищем во внешних источниках…',true);
  const watchdog=setTimeout(()=>ctl.abort(),10000);
  try{
   const result=await searchEmployersOnline(q,ctl.signal,{dadataToken});
   if(job!==ctl||read('company')!==q||selected||jurisdiction!=='BY')return;
   if(result.available.length){cached.set(q,result);if(cached.size>30)cached.delete(cached.keys().next().value)}
   job=null;renderOnline(q,result);
  }catch{if(job===ctl){job=null;present(local,'Внешний поиск недоступен. '+localTitle(local),true)}}
  finally{clearTimeout(watchdog);if(job===ctl)job=null}
 }
 function scheduleOnline(q,force=false){
  if(!online||!registryVariants(q).length)return;
  if(!force&&cached.has(q)){renderOnline(q,cached.get(q));return}
  timer=setTimeout(()=>{timer=null;runOnline(q,force)},Math.max(force?0:900,3000-(Date.now()-lastStart)));
 }
 function showList(full=false){
  close();paint();
  if(jurisdiction!=='BY'){applyCountryUI();return}
  const q=read('company');
  if(!full&&foldOrg(q).replace(/ /g,'').length<2)return;
  const entries=full?[...DIRECTORY].sort((a,b)=>a.name.localeCompare(b.name,'ru')):orgSearch(q);
  present(entries,full?'Основной каталог · '+entries.length:localTitle(entries),false,!full);
  if(!full){searchLeadNames(q);scheduleOnline(q)}
 }
 window.resetEmployer=()=>{online=false;dadataToken='';cached.clear();selected=null;input.value='';close();paint();applyCountryUI()};
 window.refreshEmployerCountry=()=>{online=false;dadataToken='';cached.clear();selected=null;close();paint();applyCountryUI()};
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
  const q=read('company');if(jurisdiction!=='BY')return;
  if(online){online=false;dadataToken='';cached.clear();showList();return}
  if(!registryVariants(q).length)return;
  alertBox('Расширенный поиск организаций','<div class="info"><p>На время этой вкладки при вводе названия или УНП запрос и его варианты будут отправляться в ЕГР и открытый справочник «Цифровой паспорт», а при поиске по УНП — в МНС. Внешние источники могут вести журналы запросов и IP-адресов.</p><p>Описание ситуации, фамилия, адрес и текст жалобы туда не отправляются. Результаты не заменяют выписку из ЕГР; проверьте реквизиты по договору.</p><p>Текущий запрос: <strong id="orgQuery"></strong></p><p>Можно выключить онлайн-поиск в любой момент.</p></div>','Включить',()=>{
   if(jurisdiction!=='BY')return;online=true;showList();
  });$('orgQuery').textContent=q;
 };
 $('configureDadata').onclick=()=>{
  if(jurisdiction!=='BY')return;
  if(dadataToken){dadataToken='';cached.clear();showList();return}
  alertBox('Полнотекстовый поиск по ЕГР через DaData','<div class="info"><p>DaData предлагает отдельный поиск организаций Беларуси по данным ЕГР. По информации сервиса доступно до 10 000 бесплатных подсказок в сутки на аккаунт. Нужен персональный API-ключ: <a href="https://dadata.ru/suggestions/outward/party_by/" target="_blank" rel="noopener noreferrer">получить ключ и посмотреть условия</a>.</p><label for="ddToken">Ваш API-ключ DaData</label><input id="ddToken" type="password" autocomplete="off" maxlength="128" placeholder="Ключ только для этой вкладки"><p class="meta">Ключ хранится только до закрытия страницы и отправляется исключительно в DaData. Название/УНП и варианты запроса также могут передаваться в ЕГР, МНС и Цифровой паспорт при онлайн-поиске. Текст жалобы и личные данные из других полей никуда не отправляются.</p></div>','Подключить',()=>{
   const keyInput=$('ddToken'),token=keyInput?.value.trim()||'';if(keyInput)keyInput.value='';if(!/^[A-Za-z0-9_-]{20,128}$/.test(token)){notify('Проверьте API-ключ DaData');return}dadataToken=token;online=true;cached.clear();showList();
  });
 };
 $('retryRegistry').onclick=()=>{const q=read('company');stop();scheduleOnline(q,true);};

 paint()
})();
