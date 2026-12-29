'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {join,dirname}=require('node:path');
const ctx=vm.createContext({});
const here=__dirname;
const path=fs.existsSync(join(here,'rules.js'))?join(here,'rules.js'):join(dirname(here),'rules.js');
vm.runInContext(fs.readFileSync(path,'utf8'),ctx);
const match=events=>Array.from(ctx.matchRules(Array.isArray(events)?events:[events]));
let count=0;
function yes(text, id){assert(match(text).includes(id), id+' missing for: '+text+'; actual '+match(text));count++}
function no(text, id){assert(!match(text).includes(id), id+' false match for: '+text);count++}
const overtime='не выпускают и отпускают домой по окончании рабочего времени только после выполнения плана';
const sickDismiss='увольняют с места работы при уходе на больничный';
for(const q of [overtime,'не отпускают после окончания рабочего времени, говорят сначала сделать план','ПО ОКОНЧАНИИ РАБОЧЕГО ВРЕМЕНИ не дают уйти','рабочее время вышло, а мастер запрещает уходить','смена закончилась но мастер не разрешает уйти','домой нельзя уходить, пока норму не сделаешь','не отпустили домой, пока не сделали план','начальник требует работать до выполнения нормы, нас не выпускают','нас оставляют на работе пока не сделаем план','после смены работаем еще час','после смены работаем','заставляют работать сверх графика','работаем в две смены','остаемся на работе каждый день','работа закончилась, нас не выпускают','на проходной охрана не пропускает после смены, пока норму не сделаем']) yes(q,'overtime');
for(const q of ['мы работаем по плану, домой уходим по окончании рабочего времени','выполняем план','план и график в порядке','после смены еду домой','рабочий день окончен, я иду домой','нет переработок','дома отдыхаю после смены']) no(q,'overtime');
for(const q of [sickDismiss,'уволили, когда болел','за больничный выгоняют с работы','попросили уйти с работы потому что я заболел','угрожают увольнением из-за больничного','если заболею, не продлевают контракт','требуют написать заявление по собственному желанию']) yes(q,'dismiss');
for(const q of ['на больничном не увольняют','не увольняют во время больничного','больничный оплачивается вовремя','не уволили за больничный']) no(q,'dismiss');
for(const q of ['на проходной охрана не пропускает после смены, пока норму не сделаем','запирают двери цеха и требуют работать до выполнения нормы','удержали нас силой после смены','физически не выпускают из цеха']) yes(q,'forced');
no(overtime,'forced');no('удержали часть зарплаты','forced');no('удержали нас силой после смены','deduct');
yes('удержали часть зарплаты','deduct');yes('перчатки и респираторы не выдали','ppe');yes('задержка зарплаты','salary');yes('в цехе сильный шум','sound');yes('неисправное оборудование','machine');yes('нет перерыва на обед','break');
const ids=match([overtime,sickDismiss]);assert(ids.includes('overtime')&&ids.includes('dismiss'));count++;
const rules=vm.runInContext('rules',ctx);
const overtimeTopic=ctx.topicForCountry(rules.find(r=>r.id==='overtime'),'BY');
const dismissTopic=ctx.topicForCountry(rules.find(r=>r.id==='dismiss'),'BY');
for(const n of [69,119,120,121,122,133])assert(new RegExp('\\b'+n+'\\b').test(overtimeTopic.links[0].caption));
for(const n of [35,42,43,242,243,244])assert(new RegExp('\\b'+n+'\\b').test(dismissTopic.links[0].caption));
assert(overtimeTopic.note.includes('Указу № 105'));assert(dismissTopic.note.includes('п. 5 ст. 42'));assert(dismissTopic.note.includes('п. 2 ч. 2 ст. 35'));assert(dismissTopic.note.includes('месячный срок'));count+=16;
const record={country:'BY',company:'Тест',dest:'inspection',events:[{text:overtime},{text:sickDismiss}],selected:ids};
const draft=ctx.composeRecord(record);
for(const n of [35,42,43,69,119,120,121,122,133,242,243,244])assert(new RegExp('\\b'+n+'\\b').test(draft));count+=12;
for(const country of ['PL','RU','DE','UNSPECIFIED']){
 const foreign=ctx.topicForCountry(rules.find(r=>r.id==='dismiss'),country);
 assert(!foreign.links.some(l=>l.address.includes('etalonline')));
 assert(!ctx.composeRecord({...record,country}).includes('Трудовой кодекс Республики Беларусь'));
 count+=2;
}
console.log(count+' assertions passed');
