'use strict';
// Static, curated contact routes. Opening a link is always a user action;
// never send complaint text or identifiers to third parties.
(function(){
 const links={
  BY:[
   {id:'inspection',title:'Департамент государственной инспекции труда',text:'Контроль соблюдения законодательства о труде и охране труда. Выберите территориальное подразделение по месту работы; можно обратиться письменно или лично.',
    address:'Центральный аппарат: 220004, г. Минск, просп. Победителей, 23, корп. 2.',
    contacts:[['Приёмная / запись на личный приём (сверить)','+375 17 251-41-17','tel:+375172514117'],['Консультации, будни 8:00–13:00','+375 17 360-41-23','tel:+375173604123'],['Электронная почта для переписки (сверить)','departament@git.gov.by','mailto:departament@git.gov.by']],
    links:[['Подать электронное обращение','https://обращения.бел/'],['Адреса, телефоны и почта территориальных инспекций','https://git.gov.by/page/kontakty'],['График личного приёма','https://git.gov.by/page/priem-grazdan-i-predstavitelei-ur-lic'],['Официальный Telegram (информация)','https://t.me/DGITBelarus']],
    note:'Формальные электронные обращения подаются через обращения.бел, не обычной почтой или Telegram. Адрес, телефон приёмной и почта взяты из открытого справочника от 12.10.2026: перед отправкой сверьте их с официальным перечнем.',
    sources:[['Горячая линия: сообщение Минтруда','https://t.me/MintrudSocBelarus/21985'],['Справочник контактов (12.10.2026)','https://laboratoria.by/sprav/git/depmintrud']]},
   {id:'court',title:'Суд и комиссия по трудовым спорам',text:'Индивидуальный трудовой спор, в том числе требование о восстановлении на работе, может потребовать отдельного искового заявления. Проверьте компетенцию комиссии и суда, подсудность и сроки.',
    links:[['Суды Республики Беларусь: адреса и порядок обращения','https://court.gov.by/']],
    note:'Обычное обращение в инспекцию не заменяет иск. При споре об увольнении срочно проверьте срок по ст. 242 ТК; не ждите ответа инспекции, если истекает срок.'},
   {id:'wages',title:'Срочная невыплата заработной платы или пособий',text:'Минтруда принимает сигналы об экстренных невыплатах, после которых специалист связывается с заявителем.',
    links:[['Официальный чат-бот Минтруда','https://t.me/pszbyBot']],
    note:'Это специальный канал по невыплатам, не универсальная электронная приёмная и не суд.',
    sources:[['Сообщение Минтруда','https://t.me/MintrudSocBelarus/21985']]}
  ],
  RU:[
   {id:'inspection',title:'Роструд — государственная инспекция труда',text:'Сообщить о нарушении трудовых прав, условий труда, оплаты или режима работы. Выбирайте инспекцию по региону работодателя.',
    address:'Центральный аппарат: Москва, ул. Мясницкая, д. 40, стр. 16.',
    contacts:[['Горячая линия для консультаций','8 800 707-88-41','tel:+78007078841']],
    links:[['Подать жалобу — Онлайнинспекция.рф','https://xn--80akibcicpdbetz7e2g.xn--p1ai/problems'],['Адрес и контакты своей региональной инспекции','https://xn--80akibcicpdbetz7e2g.xn--p1ai/about'],['Записаться на личный приём','https://xn--80akibcicpdbetz7e2g.xn--p1ai/appointments'],['Официальный Telegram (информация)','https://t.me/rostrud_official']],
    note:'Адрес, телефон приёмной и почту конкретного подразделения смотрите в его официальной карточке. Для электронной жалобы используйте официальную форму с идентификацией; проверьте настройки публичности и не публикуйте лишние личные данные.',
    sources:[['Официальный Роструд','https://rostrud.gov.ru/']]},
   {id:'court',title:'Суд общей юрисдикции',text:'Для восстановления на работе, взыскания выплат и иных индивидуальных споров может требоваться отдельный иск.',
    links:[['Найти суд и его контакты','https://sudrf.ru/'],['Сервис подачи процессуальных документов','https://ej.sudrf.ru/']],
    note:'Проверьте подсудность и срок подачи иска. Жалоба в инспекцию не заменяет судебную процедуру.'}
  ],
  PL:[
   {id:'inspection',title:'Państwowa Inspekcja Pracy — инспекция труда',text:'Жалобу направляют в окружную инспекцию, компетентную по местонахождению работодателя; она принимает обращения лично, почтой или через установленный электронный канал.',
    address:'Главная инспекция: ul. Barska 28/30, 02-315 Warszawa.',
    contacts:[['Канцелярия центральной инспекции','+48 22 391 82 15','tel:+48223918215'],['Почта для связи','kancelaria@gip.pip.gov.pl','mailto:kancelaria@gip.pip.gov.pl']],
    links:[['Как подать жалобу (официальная инструкция)','https://www.pip.gov.pl/dla-pracownikow/niezbednik-pracownika/jak-zlozyc-skarge'],['Контакты центральной и региональных инспекций','https://www.gov.pl/web/pip/kontakt']],
    note:'Для электронной жалобы следуйте инструкции PIP по e-Doręczenia и подписи; обычное письмо на e-mail не является надлежащей жалобой работника.'},
   {id:'court',title:'Sąd pracy — трудовой суд',text:'Индивидуальный трудовой спор и восстановление на работе рассматриваются судом. Выберите подходящий суд, уточните адрес канцелярии и правила подачи.',
    links:[['Официальный справочник судов','https://www.gov.pl/web/sprawiedliwosc/znajdz-wybrany-sad-powszechny'],['Порядок разрешения трудовых споров','https://www.gov.pl/web/rodzina/kontrola-przestrzegania-prawa-pracy-i-rozstrzyganie-sporow']],
    note:'Не пропустите срок подачи иска, ожидая ответа инспекции.'}
  ],
  DE:[
   {id:'court',title:'Arbeitsgericht — трудовой суд',text:'Индивидуальные требования к работодателю, включая заработную плату и оспаривание увольнения, рассматриваются в трудовом суде.',
    links:[['Официальный портал юстиции Германии','https://justiz.de/']],
    note:'Выберите суд по подсудности, уточните адрес Rechtsantragsstelle (приёмная для подачи заявлений), порядок и сроки. Письмо работодателю или надзорному органу не заменяет иск.'},
   {id:'inspection',title:'Arbeitsschutzbehörde — орган охраны труда федеральной земли',text:'Нарушения требований охраны труда и рабочего времени контролируют органы конкретной федеральной земли. Единого адреса или телефона приёмной по всей Германии нет.',
    links:[['Справочник органов охраны труда: адреса, телефоны, e-mail (BAuA, PDF)','https://www.baua.de/DE/Themen/Arbeitsgestaltung/Arbeitsstaetten/Bauwirtschaft/pdf/Arbeitsschutzbehoerden.pdf?__blob=publicationFile']],
    note:'По месту работы найдите компетентное ведомство и следуйте его правилам подачи. Для взыскания личных требований может требоваться трудовой суд.'},
   {id:'consult', title:'Федеральное министерство труда и социальных дел (BMAS)',text:'Разъяснения по трудовому праву, но не орган подачи всех трудовых жалоб.',
    contacts:[['Консультационный телефон по трудовому праву','+49 30 221 911 004','tel:+4930221911004']],
    links:[['Проверить часы работы и телефоны','https://www.bmas.de/DE/Service/Kontakt/Buergertelefon/buergertelefon.html']]}
  ]
 };
 // Regional routing is explicitly chosen by the user; no inference from employer names.
 const localDirectory='https://git.gov.by/page/kontakty';
 const byRegions={
  'minsk-oblast':{name:'Минская область',office:'Минское областное управление',address:'220004, г. Минск, просп. Победителей, 23, корп. 3',phones:[['Телефон управления','+375 17 213-34-41'],['Телефон по личному приёму руководителя','+375 17 232-12-48']],source:'https://laboratoria.by/sprav/git/minobldgit',date:'09.10.2026'},
  'minsk-city':{name:'г. Минск',office:'Минское городское управление',address:'220004, г. Минск, просп. Победителей, 23, корп. 3',phones:[['Телефон управления','+375 17 258-27-66'],['Телефон по личному приёму руководителя','+375 17 258-21-02']],source:'https://laboratoria.by/sprav/git/mingordgit',date:'09.10.2026'},
  brest:{name:'Брестская область',office:'Брестское областное управление',address:'224005, г. Брест, ул. Советская, 46',phones:[['Телефон управления','+375 162 55-32-75'],['Дежурный инспектор, приём граждан','+375 162 55-33-57']],source:'https://laboratoria.by/sprav/git/brestgit',date:'09.10.2026'},
  vitebsk:{name:'Витебская область',office:'Витебское областное управление',address:'210010, г. Витебск, ул. Правды, 18',phones:[['Телефон управления','+375 212 37-82-26'],['Дежурный инспектор, приём граждан','+375 212 37-90-94']],source:'https://laboratoria.by/sprav/git/vitebskgit',date:'09.10.2026'},
  gomel:{name:'Гомельская область',office:'Гомельское областное управление',address:'246050, г. Гомель, ул. Советская, 28',phones:[['Телефон управления','+375 232 34-60-71'],['Дежурный инспектор, приём граждан','+375 232 34-60-89']],source:'https://laboratoria.by/sprav/git/gomelgit',date:'09.10.2026'},
  grodno:{name:'Гродненская область',office:'Гродненское областное управление',address:'230009, г. Гродно, ул. Врублевского, 1/1',phones:[['Телефон управления','+375 152 48-83-41'],['Дежурный инспектор, приём граждан','+375 152 55-94-52']],source:'https://laboratoria.by/sprav/git/grodnogit',date:'09.10.2026'},
  mogilev:{name:'Могилёвская область',office:'Могилёвское областное управление',address:'',phones:[],note:'Не удалось подтвердить актуальный адрес и телефон приёмной по датированному источнику. Откройте официальный перечень или уточните контакты по центральной линии.',source:localDirectory},
  borisov:{name:'Смолевичский / Борисовский / Крупский / Березинский районы, Жодино',office:'Борисовский межрайонный отдел Минского областного управления',address:'222520, г. Борисов, ул. Блюхера, 19',phones:[['Телефон начальника отдела','+375 177 73-21-59'],['Телефон инспектора по Смолевичскому району','+375 177 73-60-05']],source:'https://berezino.gov.by/?page_id=985',verified:'Контакты опубликованы Березинским райисполкомом, проверено 29.12.2026. Сверьте график приёма перед визитом.'}
 };
 function regionFor(key){return Object.hasOwn(byRegions,key)?byRegions[key]:null}
 let chosenBYRegion='';
 function regionalPicker(){
  const wrap=element('div');const label=element('label','Выберите регион работы в Беларуси');label.htmlFor='submissionRegion';
  const select=element('select');select.id='submissionRegion';
  const prompt=element('option','Не выбран — показать общие контакты');prompt.value='';select.append(prompt);
  for(const [key,record] of Object.entries(byRegions)){
   const option=element('option',record.name);option.value=key;select.append(option);
  }
  select.value=chosenBYRegion;
  const result=element('div');result.setAttribute('aria-live','polite');
  function update(){
   chosenBYRegion=select.value;
   const record=regionFor(chosenBYRegion);
   result.replaceChildren();
   if(!record){result.append(element('p','Выберите область или район по фактическому месту работы. Название предприятия само по себе не определяет территориальную инспекцию.','meta'));return}
   result.append(element('h3',record.office));
   if(record.address)result.append(element('p','Почтовый адрес: '+record.address));
   for(const [label,number] of record.phones){
    const p=element('p',label+': ');p.append(anchor(number,'tel:'+number.replace(/[^+0-9]/g,'')));result.append(p);
   }
   if(record.date)result.append(element('p','Данные открытого справочника от '+record.date+'; актуальность нужно сверить по официальному перечню перед отправкой или визитом.','meta'));
   if(record.verified)result.append(element('p',record.verified,'meta'));
   if(record.note)result.append(element('p',record.note,'meta'));
   result.append(element('p','Территориальная электронная почта не подтверждена; для электронной жалобы используйте обращения.бел.','meta'));
   const directory=element('p','','refs');directory.append(anchor('Официальные контакты территориальных управлений',localDirectory));result.append(directory);
   if(record.source!==localDirectory){const source=element('p','','refs');source.append(anchor('Источник контактов',record.source));result.append(source)}
  }
  select.addEventListener('change',update);
  wrap.append(label,select,result);update();return wrap;
 }
 const urgentSources={
  BY:['Милиция: 102','tel:102','https://t.me/s/pressmvd?before=25885','МВД Беларуси'],
  RU:['Экстренные службы: 112','tel:112','https://60.mchs.gov.ru/deyatelnost/press-centr/novosti/5827639','МЧС России'],
  DE:['Экстренные службы: 112','tel:112','https://digital-strategy.ec.europa.eu/en/policies/112','Европейская комиссия'],
  PL:['Экстренные службы: 112','tel:112','https://digital-strategy.ec.europa.eu/en/policies/112','Европейская комиссия']
 };
 function emergencyRow(country){
  const source=Object.hasOwn(urgentSources,country)?urgentSources[country]:null;
  return {id:'emergency',title:'Если вас физически удерживают или есть непосредственная угроза',
   text:'Если прямо сейчас не дают покинуть рабочее место силой, блокируют выход или есть угроза жизни либо здоровью, в безопасный момент обратитесь за экстренной помощью. Не ждите рассмотрения обычной трудовой жалобы.',
   contacts:source?[['Экстренная помощь',source[0],source[1]]]:[],
   links:source?[[source[3]+' — официальный источник',source[2]]]:[],
   note:'Если речь лишь о требовании отработать сверхурочно, а непосредственной опасности нет, используйте обычные трудовые каналы. Приложение не определяет, имеется ли состав преступления.'};
 }
 const prosecutionBY={id:'prosecution',title:'Прокуратура Республики Беларусь — дополнительный канал',text:'Если обстоятельства включают угрозы, физическое удержание или иные возможные нарушения закона, можно также обратиться в прокуратуру по компетенции.',
 links:[['Официальный сайт прокуратуры и территориальные контакты','https://prokuratura.gov.by/ru/'],['Электронное обращение — обращения.бел','https://обращения.бел/']],
 note:'Не заменяет экстренный вызов, инспекцию труда или иск. Проверьте компетенцию и адресата перед подачей.',
 sources:[['Официальный канал Генеральной прокуратуры','https://t.me/s/prokuraturabelarus/13458']]};
 function guidance(country, topics=[], dest='inspection'){
  const rows=Object.hasOwn(links,country)?links[country]:null;
  const ids=new Set(topics);
  if(!rows)return {rows:ids.has('forced')?[emergencyRow(country)]:[],note:'Для выбранной страны пока нет проверенного справочника контактов. Уточните адрес компетентного местного органа и суда; не используйте контакты другой страны.'};
  const items=rows.filter(x=>x.id!=='wages'||['salary','finalPay','leavePay'].some(x=>ids.has(x)));
  if(ids.has('dismiss'))items.sort((a,b)=>Number(b.id==='court')-Number(a.id==='court'));
  if(ids.has('forced')){items.unshift(emergencyRow(country));if(country==='BY')items.push(prosecutionBY)}
  return {rows:items,note:dest==='boss'?'Сейчас адресат черновика — работодатель. Его контакты нужно проверить по трудовому договору или официальному сайту. Перед обращением во внешний орган измените адресата черновика.':dest==='other'?'Сейчас выбран другой адресат; проверьте, подходит ли он для вашей ситуации.':'Выберите компетентный орган по месту работы и характеру спора.'};
 }
 function element(tag,value,cls){
  const node=document.createElement(tag);if(value)node.textContent=value;if(cls)node.className=cls;return node;
 }
 function anchor(label,url){
  const node=element('a',label);node.href=url;
  if(/^https:\/\//.test(url)){node.target='_blank';node.rel='noopener noreferrer'}
  return node;
 }
 function render(){
  const target=document.getElementById('submissionChannels'),stage=document.getElementById('s3');
  if(!target||stage.hidden)return;
  const data=guidance(jurisdiction,selected,document.getElementById('dest').value);
  const title=element('h2','Куда обратиться с жалобой');title.id='submissionTitle';
  const notice=element('p',data.note,'notice');
  const fragment=document.createDocumentFragment();fragment.append(title,notice);
  for(const row of data.rows){
   const card=element('article','','rule');card.append(element('h3',row.title),element('p',row.text));
   if(jurisdiction==='BY'&&row.id==='inspection')card.append(regionalPicker());
   if(row.address)card.append(element('p',row.address));
   for(const [label,value,url] of row.contacts||[]){
    const paragraph=element('p',label+': ');paragraph.append(anchor(value,url));card.append(paragraph);
   }
   for(const [label,url] of row.links){
    const paragraph=element('p','','refs');paragraph.append(anchor(label,url));card.append(paragraph);
   }
   if(row.note)card.append(element('p',row.note,'meta'));
   if(row.sources){
    const details=element('details');details.append(element('summary','Источники контактов'));
    for(const [label,url] of row.sources){const p=element('p','','refs');p.append(anchor(label,url));details.append(p)}
    card.append(details);
   }
   fragment.append(card);
  }
  fragment.append(element('p','Приложение не отправляет жалобы автоматически. Открытие ссылок не передаёт текст жалобы. Перед подачей проверьте реквизиты, сроки, требования к подписи и приложениям; звонок и сообщение в соцсети не обязательно являются официальным обращением.','meta'));
  target.replaceChildren(fragment);
 }
 if(typeof module==='object'&&module.exports)module.exports={guidance,regionFor};
 if(typeof document!=='undefined'){
  const stage=document.getElementById('s3');
  if(stage){
   new MutationObserver(render).observe(stage,{attributes:true,attributeFilter:['hidden']});
   document.getElementById('dest').addEventListener('change',render);
   render();
  }
 }
})();
