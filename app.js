'use strict';
const $=id=>document.getElementById(id);
const read=id=>$(id).value.trim();
const paths={
 gear:'M12 8.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7M10 2h4l.7 2.7 2 .8 2.5-1.1 2.8 2.8-1.1 2.5.8 2L22 14l-2.7 1-.8 2 1.1 2.5-2.8 2.8-2.5-1.1-2 .8L10 22l-1-2.7-2-.8-2.5 1.1L1.7 17l1.1-2.5-.8-2L2 10l2.7-.7.8-2L4.4 4.8 7.2 2l2.5 1.1z',
 share:'M8 9H4v12h16V9h-4M12 15V2M7 7l5-5 5 5',
 book:'M12 6Q7 3 2 5v15q5-2 10 0 5-2 10 0V5q-5-2-10 1v14',pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 building:'M3 21h18M5 21V4q0-1 1-1h9q1 0 1 1v17m0-12h4v12M8.5 7h.5m3 0h.5m-4 4h.5m3 0h.5M9 21v-5h3v5',
 plus:'M12 5v14M5 12h14',search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',
 file:'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zm0 0v6h6M8 12h8m-8 4h6',
 mic:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0zm-4 6v1a7 7 0 0 0 14 0v-1m-7 8v3m-3 0h6',stop:'M6 6h12v12H6z',
 lock:'M5 10h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1M7 10V7a5 5 0 1 1 10 0v3m-5 5v2',
 x:'M6 6l12 12M18 6 6 18',chev:'M6 9l6 6 6-6',check:'M4 13l5 5L20 6',
 trash:'M3 6h18M5 6l1 14q0 1 2 1h8q2 0 2-1l1-14M9 6V3h6v3m-5 4v7m4-7v7',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2',
 cal:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2m-2 5h18M8 3v4m8-4v4M8 15h.5m3.5 0h.5m3.5 0h.5',
 chat:'M20 15a2 2 0 0 1-2 2H9l-6 4V6q0-2 2-2h13q2 0 2 2zM7 9h9m-9 4h6',
 clip:'M20 12 11 21a6 6 0 0 1-8-9L13 2a4 4 0 0 1 6 6L9 18a2 2 0 0 1-3-3L16 5',
 copy:'M10 8h9q2 0 2 2v9q0 2-2 2h-9q-2 0-2-2v-9q0-2 2-2M15 5V4q0-2-2-2H5Q3 2 3 4v9q0 2 2 2',
 rotate:'M4 4v6h6M4 10a8.5 8.5 0 1 1 1 7',
 download:'M4 16v4h16v-4M12 3v12m-5-5 5 5 5-5',
 print:'M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zm11-3h1',
 info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 16v-5m0-3v-.2',
 edit:'M3 21l5-1L21 7l-4-4L4 16l-1 5Zm11-15 4 4'
};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>';
document.querySelectorAll('i[data-icon]').forEach(x=>x.outerHTML=icon(x.dataset.icon));
const guides=[
 ['Что важно указать',['pin','<b>Где вы работаете</b><br>Должность, цех или участок.'],['cal','<b>Когда это произошло</b><br>Даты, смены и как часто это повторяется.'],['chat','<b>В чём проблема</b><br>Что случилось и как на это отреагировал руководитель.'],['clip','<b>Что можно подтвердить</b><br>Документы, переписка или показания свидетелей.']],
 ['Как проверить подбор',['check','Оставьте отмеченными только темы, связанные с вашей ситуацией.'],['book','Откройте ссылки на законы и сверьте редакцию на дату события.'],['edit','Добавьте детали в раздел «Уточнить обстоятельства».'],['clock','Если идёт трудовой спор, проверьте сроки по '+lawLink('tk','ст. 242 ТК')+'. Письмо не заменяет обращение в суд.']],
 ['Перед подачей',['pin','Проверьте адресата и полное название организации.'],['file','Укажите свои данные, проверьте даты и подпишите бумажное письмо. '+lawLink('ap','Ст. 12 Закона об обращениях')+'.'],['clip','Приложите копии упомянутых документов и предыдущих ответов, если они есть.'],['clock','Проверьте срок обращения в суд или комиссию по трудовым спорам. Это письмо не заменяет иск.']]
];
function link(url,label){return '<a rel="noopener noreferrer" target="_blank" href="'+url+'">'+label+'</a>'}
function lawLink(k,label){return link('https://etalonline.by/document/?regnum='+SOURCES[k][2],label)}
function sourceLinks(r){return topicForCountry(r,jurisdiction).links.map(l=>link(l.address,l.caption)).join(' ')}
let step=1,maxStep=1,selected=new Set(),detected=[],detectedDetails=new Map(),prior='',prevDraft='',edited=false,added=0,live=null,msgTimer;
function notify(s){clearTimeout(msgTimer);$('toast').hidden=false;$('toast').textContent=s;msgTimer=setTimeout(()=>$('toast').hidden=true,3500)}
function alertBox(title,body,ok,fn,back='Отмена'){
 $('modalHead').textContent=title;$('content').innerHTML=body;
 $('modalBtns').innerHTML=ok?'<button class="secondary" id="cancel">'+back+'</button><button class="primary" id="accept">'+ok+'</button>':'';
 if(ok){
  $('cancel').onclick=()=>$('modal').close();
  $('accept').onclick=()=>{$('modal').close();fn()};
 }
 $('modal').showModal();$('content').scrollTop=0;
}
$('close').onclick=()=>$('modal').close();
$('modal').onclick=e=>{if(e.target===$('modal')){const b=e.target.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)e.target.close()}};
$('book').onclick=()=>{
 const sources=jurisdiction==='BY'?Object.entries(SOURCES).map(([k,[name,,,url]])=>'<div class="source"><h3>'+name+'</h3><p>'+lawLink(k,'ЭТАЛОН-ONLINE')+link(url,k==='gn'||k==='ap'?'Обзор':'Другой источник')+'</p></div>').join(''):'';
 alertBox('Правовой справочник','<div class="info"><p id="bookNotice"></p>'+sources+'<h2>Все темы ('+rules.length+')</h2>'+rules.map(r=>'<details><summary>'+r.title+'</summary><p>'+topicForCountry(r,jurisdiction).note+'</p><div class="refs">'+sourceLinks(r)+'</div></details>').join('')+'</div>');
 $('bookNotice').textContent=countryNotice(jurisdiction)+' Подбор по словам не устанавливает факт нарушения.';
};
$('privacy').onclick=()=>alertBox('Обработка данных','<div class="info"><p>Это открытая тестовая версия; для работы не требуется аккаунт. Хостинг может вести технические журналы запросов (например IP-адрес, время и запрошенный адрес). Настройки и автономная копия хранятся в браузере.</p><p>Текст обрабатывается в этой вкладке. Приложение не сохраняет его в своей базе, не отправляет на сервер для анализа и не подаёт жалобу за вас. Нарисованная подпись тоже остаётся в памяти вкладки; её изображение включается только в выбранный вами экспорт DOCX или PDF.</p><p>Основной каталог и расширенный справочник названий работают локально после загрузки файлов приложения. Только после включения онлайн-поиска в текущей вкладке название или УНП и варианты запроса отправляются в ЕГР, МНС или открытый справочник «Цифровой паспорт». Если вы отдельно подключили DaData с персональным ключом, запрос передаётся также этому сервису; ключ хранится только в памяти вкладки. Эти сервисы могут вести журналы запросов. Остальные поля и текст жалобы туда не передаются. Ссылки на внешние сайты открываются по вашему нажатию.</p><p>Диктовку выполняет браузер. Он может передавать звук внешнему сервису распознавания. Для чувствительной информации используйте ручной ввод.</p><p>Погодные эффекты включаются отдельно в настройках. По согласию передаются название города или округлённые координаты Open-Meteo; описание жалобы туда не передаётся. Реакция снега и воды на наклон включается отдельной кнопкой; данные датчика обрабатываются только на устройстве до закрытия страницы. При обновлении страницы введённые данные могут потеряться. Кнопка «Очистить данные» удаляет текст из формы, но копии в буфере обмена и скачанных файлах останутся на устройстве.</p></div>');
function show(n,first=false){
 $('toast').hidden=true;step=n;maxStep=Math.max(maxStep,n);
 for(let i=1;i<=3;i++)$('s'+i).hidden=i!==n;
 document.querySelectorAll('[data-step]').forEach((el,j)=>{
  let i=j+1;el.disabled=i>maxStep||i===n;el.classList.toggle('done',i<n);
  el.querySelector('b').innerHTML=i<n?icon('check'):i;
  if(i===n)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current');
 });
 let [title,...rows]=guides[n-1];
 if(jurisdiction!=='BY'&&n===2)rows[3]=['clock','Проверьте местные сроки обращения и порядок разрешения трудового спора.'];
 if(jurisdiction!=='BY'&&n===3)rows[1]=['file','Укажите свои данные, проверьте местные требования к обращению, дату и подпись.'];$('guide').innerHTML='<h2>'+title+'</h2>'+rows.map(([k,t])=>'<div class="tiprow">'+icon(k)+'<div>'+t+'</div></div>').join('');
 if(!first){window.scrollTo(0,0);$('s'+n).querySelector('h1').focus({preventScroll:true})}
}
function go(n){
 if(live){notify('Завершите диктовку');return}
 if(n===1)show(1);else if(n===2)analyse();else if(n===3){if(step===1&&!analyse())return;makeLetter()}
}
document.querySelectorAll('[data-go],[data-step]').forEach(el=>el.onclick=()=>go(Number(el.dataset.go||el.dataset.step)));
const fields=()=>[...document.querySelectorAll('#events textarea')];
const facts=()=>fields().map(el=>el.value.trim()).filter(Boolean);
const LIMIT=4000;
function count(el){el.parentElement.querySelector('.counter').textContent=el.value.length+' / '+LIMIT;$('warn').textContent=''}
function addEvent(value=''){
 const index=++added,first=!fields().length,node=document.createElement('div');
 node.className='episode';
 node.innerHTML='<div class="label"><label for="ev'+index+'">'+(first?'Что произошло?':'Эпизод '+(fields().length+1))+'</label><button class="plain blue small">'+(first?icon('file')+'Заполнить пример':icon('trash')+'Удалить')+'</button></div><div class="area"><textarea maxlength="'+LIMIT+'" rows="4" id="ev'+index+'" placeholder="'+(first?'Опишите условия труда и возможные нарушения своими словами…':'Расскажите о другом случае…')+'"></textarea><div class="areaFoot"><button class="voice">'+icon('mic')+'Надиктовать</button><span class="counter"></span></div></div>';
 $('events').append(node);
 const el=node.querySelector('textarea');el.value=value;el.oninput=()=>count(el);count(el);
 node.querySelector('.small').onclick=()=>{
  if(live)return notify('Завершите диктовку');
  if(first)return example();
  function remove(){node.remove();fields().forEach((item,i)=>{if(i)item.closest('.episode').querySelector('label').textContent='Эпизод '+(i+1)})}
  if(el.value.trim())alertBox('Удалить эпизод?','Текст этого эпизода будет удалён из формы.','Удалить',remove);else remove()
 };
 const btn=node.querySelector('.voice');btn.onclick=()=>dictate(el,btn);
 return el
}
function reset(){
 window.complaintSignature?.reset();
 window.resetEmployer?.();
 document.querySelectorAll('#s1 input:not([type=checkbox]),#s1 textarea,#s2 input:not([type=checkbox]),#s2 textarea,#s3 input,#s3 textarea').forEach(el=>{el.value=''});$('dest').selectedIndex=0;
 $('otherWrap').hidden=true;$('printDoc').replaceChildren();$('summary').replaceChildren();$('events').replaceChildren();$('results').replaceChildren();$('content').replaceChildren();$('urgent').replaceChildren();
 $('identity').open=false;$('extras').open=false;$('dictMsg').hidden=true;$('old').hidden=true;
 prior='';edited=false;prevDraft='';added=0;selected.clear();detected=[];detectedDetails.clear();maxStep=1;
}
function example(){
 function fill(){reset();$('company').value='ОАО «Завод Пример»';addEvent('Работаю оператором станка в цехе № 2. С начала декабря в дневную смену над станком поднимается металлическая пыль. Вытяжка не работает. Респираторы нам не выдают. 10 декабря я сообщил об этом мастеру, но ответа пока не получил.');show(1);notify('Пример с вымышленными данными. Его можно изменить.')}
 if(facts().length||read('company')||prevDraft)alertBox('Загрузить пример?','Текущие данные и черновик заменятся вымышленным примером.','Загрузить',fill);else fill()
}
$('add').onclick=()=>{if(!live)addEvent().focus();else notify('Завершите диктовку')};
$('clear').onclick=()=>alertBox('Очистить данные?','Введённый текст и черновик исчезнут из этой вкладки. Скачанные файлы останутся на устройстве.','Очистить',()=>{if(live)endVoice(true);reset();addEvent();show(1);notify('Данные формы удалены')});
function voiceMessage(s){$('dictMsg').hidden=!s;$('dictMsg').textContent=s}
function endVoice(cancel){
 if(!live)return;
 const {recognizer,el,btn}=live;
 live=null;el.readOnly=false;btn.classList.remove('on');btn.innerHTML=icon('mic')+'Надиктовать';
 try{if(cancel)recognizer.abort()}catch{}
 count(el)
}
function dictate(el,btn){
 if(live){
  if(live.btn!==btn)return notify('Сначала завершите текущую диктовку');
  try{const session=live;session.recognizer.stop();setTimeout(()=>{if(live===session)endVoice(true)},2500)}catch{endVoice(true)}
  return;
 }
 if(el.value.length>=LIMIT)return notify('Добавьте новый эпизод для продолжения');
 const Engine=window.SpeechRecognition||window.webkitSpeechRecognition;
 voiceMessage('');
 const fallback='Нажмите в поле описания и включите микрофон на клавиатуре телефона. На компьютере с Windows можно нажать Win + H.';
 if(!Engine)return alertBox('Диктовка с клавиатуры','<div class="info"><p>Браузер не поддерживает встроенную диктовку на сайте.</p><p>'+fallback+'</p><p>Диктовка устройства может передавать звук сервису распознавания.</p></div>','Перейти к полю',()=>el.focus());
 alertBox('Диктовка на русском языке','<div class="info"><p>Разрешите браузеру доступ к микрофону. Речь появится в поле описания. Чтобы завершить, нажмите «Остановить».</p><p>Браузер может отправить звук внешнему сервису распознавания. ФИО, адрес и другие личные данные лучше вписать вручную.</p></div>','Начать диктовку',()=>{
  try{
   const recognizer=new Engine(),prefix=el.value.trimEnd(),session={recognizer,el,btn};
   recognizer.lang='ru-RU';recognizer.continuous=true;recognizer.interimResults=true;
   live=session;btn.classList.add('on');btn.innerHTML=icon('stop')+'Остановить';el.readOnly=true;
   recognizer.onresult=e=>{
    if(live!==session)return;
    const words=Array.from(e.results,r=>r[0].transcript.trim()).filter(Boolean).join(' ');
    const value=(prefix?prefix+' ':'')+words;
    el.value=value.slice(0,LIMIT);el.scrollTop=el.scrollHeight;count(el);
    if(value.length>LIMIT){endVoice(true);voiceMessage('Достигнут предел поля. Добавьте ещё один эпизод и проверьте последнюю фразу.')}
   };
   recognizer.onerror=e=>{
    if(live!==session)return;
    const reason={'no-speech':'Речи не слышно.','network':'Сервис распознавания недоступен.','not-allowed':'Браузер не разрешил доступ к микрофону.','audio-capture':'Микрофон недоступен.','service-not-allowed':'Распознавание заблокировано.'};
    endVoice(false);voiceMessage((reason[e.error]||'Диктовка прервана.')+' '+fallback);
   };
   recognizer.onend=()=>{if(live!==session)return;endVoice(false);if(el.value.trim()===prefix)voiceMessage('Не удалось распознать речь. '+fallback);else notify('Проверьте распознанный текст')};
   recognizer.start();
  }catch{endVoice(true);voiceMessage('Диктовка недоступна. '+fallback)}
 });
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&live){endVoice(true);voiceMessage('Диктовка остановлена. Проверьте текст перед продолжением.')}});
function analyse(){
 if(live){notify('Завершите диктовку');return false}
 if(!jurisdiction){$('regionSelect').focus();$('warn').textContent='Подтвердите страну работы.';return false}
 if(!facts().length){fields()[0].focus();$('warn').textContent='Расскажите хотя бы об одном случае или загрузите пример.';return false}
 const key=JSON.stringify([jurisdiction,...facts()]);
 if(prior!==key){
  const matches=typeof matchRulesDetailed==='function'?matchRulesDetailed(facts()):matchRules(facts()).map(id=>({id,autoSelected:true}));
  detectedDetails=new Map(matches.map(m=>[m.id,m]));detected=matches.map(m=>m.id);selected=new Set(matches.filter(m=>m.autoSelected).map(m=>m.id));prior=key;maxStep=2;
 }
 renderResults();show(2);return true
}
$('analyse').onclick=analyse;
function renderSummary(){
 const box=$('summary'),data=extractDetails(facts());
 for(const row of data)if(row[0]==='Место')row[1]=row[1].replace(/цех[еуа]/gi,'цех').replace(/участк[еа]/gi,'участок').replace(/склад[еа]/gi,'склад').replace(/линии/gi,'линия');
 if(jurisdiction)data.unshift(['Страна работы',countryName(jurisdiction)]);
 if(read('company'))data.unshift(['Организация',read('company')]);
 const topics=rules.filter(r=>selected.has(r.id)).map(r=>r.title);
 if(topics.length)data.push(['Темы',topics.join(' · ')]);
 box.hidden=!data.length;
 box.innerHTML='<h3>Сводка по описанию</h3>';
 const list=document.createElement('dl');
 for(const [name,value] of data){
  let dt=document.createElement('dt'),dd=document.createElement('dd');
  dt.textContent=name;dd.textContent=value;list.append(dt,dd)
 }
 box.append(list);
 const btn=document.createElement('button');
 btn.className='plain blue small';btn.textContent='Исправить описание';btn.onclick=()=>go(1);box.append(btn)
}
function renderResults(){
 const topics=rules.filter(r=>selected.has(r.id)||detected.includes(r.id));
 $('findIntro').textContent=detected.length?'По описанию подобраны возможные темы: ясные отмечены, неоднозначные оставлены без отметки до уточнения. Проверьте каждую тему; совпадение не доказывает нарушение.':selected.size?'Темы выбраны вручную. Проверьте, относятся ли эти нормы к вашей ситуации.':'Уверенных совпадений нет. Уточните, что произошло, кто требовал какое действие и когда. Можно выбрать темы вручную или составить письмо без статей.';
 $('urgent').innerHTML=detected.includes('dismiss')||selected.has('dismiss')?(jurisdiction==='BY'?'<p class="notice">Если речь действительно об увольнении, спор может требовать обращения в суд в течение месяца. Не ждите ответа на письмо, чтобы проверить срок по '+lawLink('tk','ст. 242 ТК')+'.</p>':'<p class="notice">При увольнении срочно проверьте сроки и порядок обращения по местным правилам. Жалоба не заменяет иск.</p>'):'';
 $('results').innerHTML=topics.map(r=>'<div class="rule"><label><input type="checkbox" value="'+r.id+'" '+(selected.has(r.id)?'checked':'')+'>'+r.title+'</label><div class="refs">'+sourceLinks(r)+'</div><p>'+topicForCountry(r,jurisdiction).note+'</p><div class="prompt">'+icon('info')+'<span>'+r.hint+'</span></div></div>').join('');
 $('results').querySelectorAll('input').forEach(el=>{
  const match=detectedDetails.get(el.value);if(match?.needsClarification){const note=document.createElement('p');note.className='notice';note.textContent='Уточните применимость: '+(match.reason||'не хватает однозначных фактов.');el.closest('.rule').insertBefore(note,el.closest('.rule').querySelector('.refs'))}
  el.onchange=()=>{if(el.checked)selected.add(el.value);else selected.delete(el.value);countSelected()};
 });
 countSelected()
}
function countSelected(){renderSummary();$('make').innerHTML=icon('file')+(selected.size?'Составить жалобу':'Составить без статей')}
$('more').onclick=()=>{
 const boxes=rules.map(r=>'<label class="choice"><input type="checkbox" value="'+r.id+'" '+(selected.has(r.id)?'checked':'')+'><div>'+r.title+'<span>'+(topicForCountry(r,jurisdiction).links.map(l=>l.caption).join(' · ')||'Без проверенных ссылок')+'</span></div></label>').join('');
 alertBox('Темы для проверки','<p>Выберите темы, которые нужно учесть в письме.</p>'+boxes,'Применить',()=>{selected=new Set([...$('content').querySelectorAll(':checked')].map(e=>e.value));renderResults();show(2)})
};
function compose(){
 return composeRecord({country:jurisdiction,company:read('company'),events:facts().map(text=>({text})),
 selected:[...selected],place:read('place'),period:read('period'),history:read('history'),
 proof:read('proof'),wish:read('wish'),dest:read('dest'),other:read('other'),name:read('name'),address:read('address')});
}
function updateChecks(){
 window.complaintSignature?.sync();
 const text=read('letter'),gaps=[...new Set(text.match(/\[(ФИО|адрес места жительства или пребывания|название организации|адресат)\]/g)||[])];
 $('check').textContent=gaps.length?'Перед подачей заполните '+gaps.join(', ')+'.':'Сверьте реквизиты, дату и подпись перед подачей.';
 $('shareDoc').disabled=$('save').disabled=$('print').disabled=$('copy').disabled=!text;
}
function setLetter(){prevDraft=compose();$('letter').value=prevDraft;edited=false;$('old').hidden=true;updateChecks()}
function makeLetter(){
 if(!edited)setLetter();else $('old').hidden=prevDraft===compose();
 show(3)
}
$('make').onclick=makeLetter;
$('letter').oninput=()=>{edited=$('letter').value!==prevDraft;updateChecks()};
$('regen').onclick=()=>{if(!edited)setLetter();else alertBox('Собрать письмо заново?','Ручные правки в тексте письма заменятся текстом по данным формы.','Собрать заново',setLetter)};
['dest','name','address','other'].forEach(id=>$(id).oninput=()=>{
 $('otherWrap').hidden=read('dest')!=='other';
 if(!edited)setLetter();else $('old').hidden=prevDraft===compose()
});
$('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(read('letter'));notify(window.complaintSignature?.get(read('letter'))?'Текст скопирован без изображения подписи. Используйте DOCX или PDF.':'Текст скопирован')}
 catch{$('letter').focus();$('letter').select();try{if(document.execCommand('copy'))return notify(window.complaintSignature?.get(read('letter'))?'Текст скопирован без изображения подписи. Используйте DOCX или PDF.':'Текст скопирован')}catch{}notify('Текст выделен. Выберите «Копировать» на устройстве.')}
};
$('print').onclick=async()=>{const text=read('letter');if(window.complaintSignature)await window.complaintSignature.renderPrint($('printDoc'),text);else $('printDoc').textContent=text;window.print()};
window.onafterprint=()=>$('printDoc').replaceChildren();
$('save').onclick=()=>{const url=URL.createObjectURL(buildDocx(read('letter'),window.complaintSignature?.get(read('letter')))),a=document.createElement('a');a.href=url;a.download='Жалоба.docx';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)};
if(navigator.share&&navigator.canShare&&window.File){
 const docFile=text=>{const blob=buildDocx(text,window.complaintSignature?.get(text));return new File([blob],'Жалоба.docx',{type:blob.type})};
 try{$('shareDoc').hidden=!navigator.canShare({files:[docFile('')]})}catch{}
 $('shareDoc').onclick=async()=>{
  if(!read('letter'))return;
  try{await navigator.share({files:[docFile(read('letter'))]})}
  catch(e){if(e.name!=='AbortError')notify('Сохраните DOCX и откройте его в приложении «Файлы».')}
 };
}
function changeJurisdiction(code){
 if(!allCountries.includes(code))code='';
 if(code===jurisdiction){applyCountryUI();return}
 const apply=()=>{
  window.complaintSignature?.reset();jurisdiction=code;prefWrite('country',code);prior='';selected.clear();detected=[];detectedDetails.clear();edited=false;prevDraft='';maxStep=1;
  $('letter').value='';$('other').value='';$('dest').value='inspection';$('otherWrap').hidden=true;$('old').hidden=true;
  $('results').replaceChildren();$('urgent').replaceChildren();$('summary').replaceChildren();
  $('warn').textContent='';window.refreshEmployerCountry?.();applyCountryUI();show(1);
 };
 if(live){notify('Завершите диктовку');applyCountryUI();return}
 if(prevDraft||step>1){
  applyCountryUI();
  alertBox('Изменить страну?','Подбор норм, адресат и прежний черновик будут сброшены. Описание и организация останутся.','Изменить',apply)
 }else apply()
}
fillCountrySelect();
$('regionSelect').onchange=e=>changeJurisdiction(e.target.value);
$('confirmRegion').onclick=()=>changeJurisdiction(guessedCountry);
$('settings').onclick=()=>{
 if(live)return notify('Завершите диктовку');
 alertBox('Настройки','<div class="settingsContent"><h3>Оформление</h3><label for="themeSelect">Тема</label><select id="themeSelect"><option value="system">Системная</option><option value="light">Светлая</option><option value="dark">Тёмная</option></select><label for="backgroundSelect">Фон</label><select id="backgroundSelect"><option value="standard">Стандартный</option><option value="gradient">Градиент</option><option value="scales">Весы правосудия</option><option value="gavel">Судейский молоток</option></select><div class="appearanceTile"><label class="switchRow"><span><strong>❄ Праздник</strong><small>Новогодний снег и сугробы</small></span><input id="snowToggle" aria-label="Праздник" type="checkbox" role="switch"></label></div><div class="appearanceTile"><label class="switchRow"><span><strong>☀ Погода</strong><small>Анимации по текущим погодным данным</small></span><input id="weatherToggle" aria-label="Погода" type="checkbox" role="switch"></label><p class="weatherStatus" id="weatherState" role="status"></p><div id="weatherLoc" hidden><p class="meta">Место: <strong id="weatherLocationName">Не выбрана</strong>. При поиске отправляется только название города, для погоды — примерные координаты в Open-Meteo. Не используются IP, VPN или текст жалобы.</p><label for="weatherCity">Город</label><div class="weatherSearch"><input id="weatherCity" type="search" placeholder="Например, Жодино" maxlength="100" autocomplete="off"><button type="button" class="secondary" id="weatherFind">Найти</button></div><div id="weatherCities" aria-live="polite"></div><div class="weatherActions"><button id="weatherGeo" class="plain blue" type="button">Моя геопозиция</button><button id="weatherRefresh" class="plain blue" type="button">Обновить</button><button id="weatherForget" class="plain" type="button">Забыть место</button></div><p class="meta">Данные: <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">Open-Meteo</a> · <a href="https://open-meteo.com/en/license" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>. Анимация — художественная интерпретация прогноза. Обновляется примерно каждые 15 минут, пока сервис открыт.</p></div><label for="weatherPreview" class="weatherPreviewLabel">Предпросмотр эффекта (30 секунд)</label><select id="weatherPreview"><option value="none">По реальной погоде / выключено</option><option value="rain">Дождь</option><option value="sun">Солнце</option><option value="fog">Туман</option><option value="snow">Снег</option><option value="cloud">Облачно</option><option value="night">Ясная ночь</option><option value="storm">Гроза</option></select><p class="meta">Если идёт дождь, погода временно заменяет праздничный снег. Эффекты можно отключить в любой момент.</p></div><section id="offlineSection" class="appearanceTile offlineSection"><h3>Автономная работа</h3><p class="meta">Сохраняет только файлы программы на этом устройстве, не жалобы и не данные аккаунта. Подбор тем, встроенный справочник, черновик, DOCX и оформление доступны без сети. Свежая погода, диктовка и внешние реестры требуют доступного интернета. Если браузер очистит данные сайта, понадобится сохранить приложение снова.</p><p id="offlineState" role="status" class="weatherStatus"></p><div class="offlineActions"><button type="button" id="offlineSave" class="secondary">Сохранить для автономной работы</button><button type="button" id="offlineUpdate" class="secondary" hidden>Проверить обновления</button><button type="button" id="offlineRemove" class="plain" hidden>Удалить локальную копию</button></div><p class="meta">На iPhone открой приложение с иконки на экране «Домой» и сохрани копию именно в нём.</p></section><p class="meta">Выбор сохраняется на этом устройстве. Страну работы можно изменить на главном экране.</p></div>','Готово',()=>{},'Закрыть');
 $('themeSelect').value=theme;$('backgroundSelect').value=background;$('snowToggle').checked=holiday;
 $('themeSelect').onchange=e=>{theme=e.target.value;prefWrite('theme',theme);syncAppearance()};
 $('backgroundSelect').onchange=e=>{background=e.target.value;prefWrite('background',background);syncAppearance()};
 $('snowToggle').onchange=e=>{holiday=e.target.checked;prefWrite('snow',holiday?'on':'off');syncAppearance()};
 window.mountWeatherSettings?.();
 window.mountOfflineSettings?.();
 window.refreshSnow?.()
};
addEvent();show(1,true);
