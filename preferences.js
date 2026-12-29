"use strict";
const allCountries = ["AW", "AF", "AO", "AI", "AX", "AL", "AD", "AE", "AR", "AM", "AS", "AQ", "TF", "AG", "AU", "AT", "AZ", "BI", "BE", "BJ", "BQ", "BF", "BD", "BG", "BH", "BS", "BA", "BL", "BY", "BZ", "BM", "BO", "BR", "BB", "BN", "BT", "BV", "BW", "CF", "CA", "CC", "CH", "CL", "CN", "CI", "CM", "CD", "CG", "CK", "CO", "KM", "CV", "CR", "CU", "CW", "CX", "KY", "CY", "CZ", "DE", "DJ", "DM", "DK", "DO", "DZ", "EC", "EG", "ER", "EH", "ES", "EE", "ET", "FI", "FJ", "FK", "FR", "FO", "FM", "GA", "GB", "GE", "GG", "GH", "GI", "GN", "GP", "GM", "GW", "GQ", "GR", "GD", "GL", "GT", "GF", "GU", "GY", "HK", "HM", "HN", "HR", "HT", "HU", "ID", "IM", "IN", "IO", "IE", "IR", "IQ", "IS", "IL", "IT", "JM", "JE", "JO", "JP", "KZ", "KE", "KG", "KH", "KI", "KN", "KR", "KW", "LA", "LB", "LR", "LY", "LC", "LI", "LK", "LS", "LT", "LU", "LV", "MO", "MF", "MA", "MC", "MD", "MG", "MV", "MX", "MH", "MK", "ML", "MT", "MM", "ME", "MN", "MP", "MZ", "MR", "MS", "MQ", "MU", "MW", "MY", "YT", "NA", "NC", "NE", "NF", "NG", "NI", "NU", "NL", "NO", "NP", "NR", "NZ", "OM", "PK", "PA", "PN", "PE", "PH", "PW", "PG", "PL", "PR", "KP", "PT", "PY", "PS", "PF", "QA", "RE", "RO", "RU", "RW", "SA", "SD", "SN", "SG", "GS", "SH", "SJ", "SB", "SL", "SV", "SM", "SO", "PM", "RS", "SS", "ST", "SR", "SK", "SI", "SE", "SZ", "SX", "SC", "SY", "TC", "TD", "TG", "TH", "TJ", "TK", "TM", "TL", "TO", "TT", "TN", "TR", "TV", "TW", "TZ", "UG", "UA", "UM", "UY", "US", "UZ", "VA", "VC", "VE", "VG", "VI", "VN", "VU", "WF", "WS", "YE", "ZA", "ZM", "ZW"];
const namedCountries={BY:'Беларусь',RU:'Россия',DE:'Германия',PL:'Польша'};
const regionNames = typeof Intl.DisplayNames === 'function' ? new Intl.DisplayNames(['ru'],{type:'region'}) : null;
const countryName = code => namedCountries[code] || regionNames?.of(code) || code;
const supportedCountry=code=>['BY','RU','DE','PL'].includes(code);
const countryRegistry={BY:'https://egr.gov.by/',RU:'https://egrul.nalog.ru/',PL:'https://prs.ms.gov.pl/krs/',DE:'https://www.handelsregister.de/rp_web/'};
function prefRead(key,fallback){try{return localStorage.getItem('trud.appearance.'+key)??fallback}catch{return fallback}}
function prefWrite(key,value){try{localStorage.setItem('trud.appearance.'+key,value)}catch{}}
let jurisdiction=prefRead('country','');
if(!allCountries.includes(jurisdiction))jurisdiction='';
let guessedCountry='';
try{guessedCountry=new Intl.Locale(navigator.language).region||''}catch{}
if(!allCountries.includes(guessedCountry))guessedCountry='';
let theme=prefRead('theme','system'), background=prefRead('background','standard'), holiday=prefRead('snow','off')==='on';
if(!['system','light','dark'].includes(theme))theme='system';
if(!['standard','gradient','scales','gavel'].includes(background))background='standard';
const colorPreference=matchMedia('(prefers-color-scheme: dark)');
function syncAppearance(){
 const dark=theme==='dark'||(theme==='system'&&colorPreference.matches);
 document.documentElement.dataset.theme=dark?'dark':'light';
 document.documentElement.dataset.background=background;
 document.querySelector('meta[name=theme-color]').content=dark?'#121b2c':'#ffffff';
 window.refreshSnow?.()
}
colorPreference.addEventListener?.('change',syncAppearance);
function countryNotice(code){
 if(!code)return 'Подтвердите страну, в которой возникла трудовая ситуация. Регион Safari — только подсказка; IP и VPN не используются.';
 if(code==='BY')return 'Беларусь: 21 тема со статьями. Проверяйте редакции законов на дату события.';
 if(supportedCountry(code))return countryName(code)+': базовые ссылки на официальное законодательство. Номера статей требуют проверки.';
 return countryName(code)+': местный справочник ещё не подключён. Черновик будет без неподтверждённых статей.';
}
function applyCountryUI(){
 const select=document.getElementById('regionSelect');
 select.value=jurisdiction;
 document.getElementById('regionHint').textContent=countryNotice(jurisdiction);
 const suggestion=document.getElementById('confirmRegion');
 suggestion.hidden=!!jurisdiction||!guessedCountry;
 suggestion.textContent=guessedCountry?'Подтвердить: '+countryName(guessedCountry):'';
 document.getElementById('browseOrg').hidden=jurisdiction!=='BY';
 const localRegistry=document.getElementById('localRegistry');
 localRegistry.hidden=jurisdiction==='BY'||!countryRegistry[jurisdiction];
 if(!localRegistry.hidden)localRegistry.href=countryRegistry[jurisdiction];
 document.getElementById('company').placeholder=jurisdiction==='BY'?'Название, бренд или УНП':'Название организации';
 document.getElementById('orgHelp').textContent=jurisdiction==='BY'?'Поиск учитывает опечатки; справочные названия и официальные реквизиты показаны отдельно.':jurisdiction?'Впишите юридическое название из договора. Встроенный каталог этой страны пока не подключён.':'Сначала подтвердите страну работы.';
}
function fillCountrySelect(){
 const select=document.getElementById('regionSelect');
 select.replaceChildren(new Option('Выберите страну',''));
 const popular=document.createElement('optgroup');popular.label='Справочники';
 for(const code of Object.keys(namedCountries))popular.append(new Option(countryName(code),code));
 select.append(popular);
 const rest=document.createElement('optgroup');rest.label='Другие страны и территории';
 for(const code of allCountries.filter(c=>!Object.hasOwn(namedCountries,c)).sort((a,b)=>countryName(a).localeCompare(countryName(b),'ru')))rest.append(new Option(countryName(code),code));
 select.append(rest);applyCountryUI()
}
syncAppearance();
