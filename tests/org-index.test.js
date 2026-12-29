'use strict';
const assert=require('node:assert/strict');const fs=require('node:fs');const vm=require('node:vm');const path=require('node:path');const root=path.join(__dirname,'..');
const context=vm.createContext({URL,URLSearchParams,console,self:{},importScripts(){vm.runInContext(fs.readFileSync(path.join(root,'organizations.js'),'utf8'),context)},fetch:async file=>({ok:true,json:async()=>JSON.parse(fs.readFileSync(path.join(root,file),'utf8'))})});
vm.runInContext(fs.readFileSync(path.join(root,'org-index-worker.js'),'utf8'),context);
const rows=Array.from({length:8},(_,i)=>JSON.parse(fs.readFileSync(path.join(root,'data','by-employer-names-'+(i+1)+'.json'),'utf8'))).flat();
const index=context.makeIndex(rows);assert.ok(index.length>=23000);assert.ok(new Set(rows.map(r=>r[0].toLowerCase())).size>=20000);let count=2;
for(const [q,expect] of [['Агрокомбинат Дзержинский','Агрокомбинат Дзержинский'],['Агрокомбинт Дзержинскй','Агрокомбинат Дзержинский'],['Жодинский хлебозавод','Жодинский хлебозавод'],['Жодинскй хлебзавод','Жодинский хлебозавод'],['Полымя Агро','ООО "Полымя Агро" Минский филиал'],['Смолевичская бройлерная птицефабрика','Смолевичская бройлерная птицефабрика'],['Слонимская птицефабрика','Птицефабрика «Слонимская»'],['Файбертек','СООО "Торговый Дом "Файбертек"']]){
 const t=Date.now(),results=context.searchLeads(q,index);console.log(q, '→',results.slice(0,3).map(x=>x.name).join(' | '),Date.now()-t,'ms');assert.ok(results.some(x=>x.name===expect),q+' missing '+expect);assert.ok(results.every(x=>x.lead===true&&!x.unp),q+' false verification');count+=2;
}
assert.equal(context.searchLeads('600046788',index).length,0);assert.equal(context.searchLeads('zzzzzzzzzzzzzz',index).length,0);count+=2;
const dd={suggestions:[{data:{type:'LEGAL',unp:'600046788',short_name_ru:'ОАО «Смолевичи Бройлер»',full_name_ru:'Открытое акционерное общество «Смолевичи Бройлер»',status:'ACTIVE',address:'п. Октябрьский',actuality_date:Date.UTC(2026,11,22)}},{data:{type:'INDIVIDUAL',unp:'123456789',full_name_ru:'Имя человека'}},{data:{type:'LEGAL',unp:'6000467880',short_name_ru:'Ошибочный УНП'}}]};
const verified=context.dadataList(dd,'600046788');assert.equal(verified.length,1);assert.equal(verified[0].unp,'600046788');assert.equal(verified[0].source,'DaData');assert.match(verified[0].status,/22.12.2026/);assert.equal(context.dadataList(dd,'600046789').length,0);count+=5;
console.log('Index, real blind examples, privacy and optional API parser: '+count+' checks passed');
