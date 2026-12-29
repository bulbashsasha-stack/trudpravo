'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const ctx=vm.createContext({});
const file=fs.existsSync(path.join(__dirname,'rules.js'))?path.join(__dirname,'rules.js'):path.join(__dirname,'..','rules.js');
vm.runInContext(fs.readFileSync(file,'utf8'),ctx);
const analyze=(...t)=>ctx.matchRulesDetailed(t);
const get=(text,id)=>Array.from(analyze(text)).find(x=>x.id===id);
const cases=[
 ['sound','Гул такой сильный, что не слышу коллег.','Шума нет.'],
 ['dust','Возле линии нечем дышать, вытяжку отключили.','Вытяжка работает исправно.'],
 ['ppe','Руки голые, перчатки покупаем сами.','Перчатки выдают вовремя.'],
 ['temp','В цехе жарища и сильный сквозняк.','Температура в норме.'],
 ['machine','У конвейера сняли кожух, провод оголен.','Оборудование исправно.'],
 ['medical','За обязательную медкомиссию платил сам.','Медосмотр прошел за счет работодателя.'],
 ['training','Сразу допустили к работе без подготовки.','Инструктаж прошли вовремя.'],
 ['injury','На производстве прищемило палец, это не расследуют.','Несчастных случаев не было.'],
 ['water','Негде помыть руки, нет питьевой воды.','Туалет чистый и доступный.'],
 ['salary','Деньги за работу не перечислили.','Зарплату выплачивают вовремя.'],
 ['deduct','Из получки вычли деньги за недостачу.','Из зарплаты ничего не вычитают.'],
 ['overtime','Рабочий день окончен, запрещают уходить, пока норму не сделаешь.','Работаем строго по графику.'],
 ['forced','Охрана заблокировала выход, заставляют работать до выполнения задания.','Не удерживают силой.'],
 ['break','Перекусить не дают, приходится работать без остановок.','Обед по расписанию.'],
 ['weekend','В мой выходной вызывают на работу.','По выходным отдыхаем.'],
 ['night','Не доплачивают за ночные часы.','Доплаты за ночные есть.'],
 ['leave','Отказали в отпуске, работаю второй год без него.','Отпуск предоставляют вовремя.'],
 ['leavePay','В отпуск ушел без выплаты отпускных.','Отпускные пришли в срок.'],
 ['contract','Начал работать по устной договоренности.','Трудовой договор оформлен.'],
 ['finalPay','Уволили, но деньги за последний месяц не выплатили.','Рассчитали полностью.'],
 ['dismiss','Если заболеешь, выгонят с работы.','На больничном не увольняют.'],
 ['discrimination','Мне платят меньше, потому что я женщина.','Дискриминации нет.']
];
let n=0;
for(const [id,positive,negative] of cases){
 assert(get(positive,id)?.autoSelected,'missed '+id+': '+positive+'; '+JSON.stringify(analyze(positive)));n++;
 assert(!get(negative,id),'false topic '+id+': '+negative+'; '+JSON.stringify(analyze(negative)));n++;
}
for(const [id,text] of [['medical','Был медосмотр.'],['night','Работаю ночью.'],['leave','Расскажите про отпуск.'],['ppe','Респератор не выдали.'],['contract','Нет экземляра трудового договора.'],['weekend','За выходной не платят.'],['salary','Мне платят зарплату.'],['ppe','Мне выдали перчатки.'],['leavePay','Мне выплачивают отпускные.']]){
 const m=get(text,id);assert(m?.needsClarification&&!m.autoSelected,'must clarify not auto-select '+id+': '+text+'; '+JSON.stringify(analyze(text)));n++;
}
const selected=(...t)=>Array.from(analyze(...t)).filter(x=>x.autoSelected).map(x=>x.id);
assert.deepEqual(selected('Нет шума и пыли, нет СИЗ.'),['ppe']);n++;
assert.deepEqual(selected('За выходной не платят.'),[]);n++;
assert.deepEqual(selected('Шума нет, но пыль в цехе сильная и зарплату не выплатили.'),['dust','salary']);n++;
assert.deepEqual(selected('Перчатки выдают вовремя, но спецодежда порвана.'),['ppe']);n++;
assert.deepEqual(selected('Дома отдыхаю после смены, а план выполняем всегда.'),[]);n++;
assert.deepEqual(selected('Не выдали\nперчатки'),['ppe']);n++;
assert.deepEqual(selected('Никто не заставляет работать после смены.'),[]);n++;
assert.deepEqual(selected('Перчатки и респираторы выдают вовремя.'),[]);n++;
assert.deepEqual(selected('Работаем без переработок.'),[]);n++;
assert.deepEqual(selected('Не было травм и несчастных случаев.'),[]);n++;
assert.deepEqual(selected('В отпуск ушел без выплаты отпускных.'),['leavePay']);n++;
const combined=selected('Нас не отпускают домой по окончании рабочего времени, пока не выполнен план.','Увольняют за больничный.','Пыль в цехе сильная.','Работал в выходной, но не оплатили.');
for(const id of ['overtime','dismiss','dust','weekend'])assert(combined.includes(id), 'multi: missing '+id+'; '+combined);n+=4;
const raw='Респератор не выдали, кажется.';
const details=analyze(raw);const chosen=Array.from(details).filter(s=>s.autoSelected).map(s=>s.id);
const draft=ctx.composeRecord({country:'BY',company:'Тест',events:[{text:raw}],selected:chosen,dest:'inspection'});
assert(draft.includes(raw));assert(!draft.includes('Респиратор не выдали, кажется.'));n+=2;
const start=Date.now(); analyze('слово '.repeat(600));const elapsed=Date.now()-start;
console.log(n+' generalized assertions passed; one ~3600-character episode took '+elapsed+' ms');
