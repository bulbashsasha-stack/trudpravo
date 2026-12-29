'use strict';
const assert=require('node:assert/strict');
const {guidance}=require('../submission.js');
let by=guidance('BY',['dismiss','salary']);
assert.equal(by.rows[0].id,'court');
assert.ok(by.rows.some(x=>x.id==='wages'));
assert.ok(by.rows.flatMap(x=>x.links).some(x=>x[1]==='https://обращения.бел/'));
assert.ok(guidance('BY',[]).rows[0].contacts.some(x=>x[2]==='tel:+375172514117'));
assert.ok(!guidance('BY',['dismiss']).rows.some(x=>x.id==='wages'));
assert.match(guidance('BY',[],'boss').note,/измените адресата/);
assert.match(guidance('RU',[],'other').note,/другой адресат/);
for(const country of ['BY','RU','DE','PL']) {
 const item=guidance(country);
 assert.ok(item.rows.some(x=>x.id==='court'));
 assert.ok(item.rows.some(x=>x.id==='inspection'));
 for(const row of item.rows)for(const [label,url] of row.links) {
  assert.ok(label.length>0);
  assert.equal(new URL(url).protocol,'https:');
 }
 for(const row of item.rows)for(const [label,value,url] of row.contacts||[]) {
  assert.ok(label.length>0 && value.length>0);
  assert.match(url,/^(tel:|mailto:)/);
 }
}
for(const country of ['FR','XX','__proto__',''])assert.deepEqual(guidance(country).rows,[]);
console.log('submission routing tests passed');
const {regionFor}=require('../submission.js');
assert.match(regionFor('borisov').name,/Смолевичский/);
assert.match(regionFor('borisov').address,/Блюхера, 19/);
assert.match(regionFor('borisov').phones[0][1],/73-21-59/);
for (const key of ['minsk-oblast','minsk-city','brest','vitebsk','gomel','grodno']) {
 assert.ok(regionFor(key).address);
 assert.ok(regionFor(key).phones.length>=2);
 assert.ok(regionFor(key).date);
}
assert.equal(regionFor('mogilev').phones.length,0);
assert.equal(regionFor('__proto__'),null);
console.log('Belarus regional routing tests passed');
const forced=guidance('BY',['forced','dismiss']);
assert.equal(forced.rows[0].id,'emergency');
assert.ok(forced.rows[0].contacts.some(x=>x[2]==='tel:102'));
assert.ok(forced.rows.some(x=>x.id==='prosecution'));
assert.ok(!guidance('BY',['overtime']).rows.some(x=>x.id==='emergency'));
for(const country of ['RU','DE','PL'])assert.equal(guidance(country,['forced']).rows[0].contacts[0][2],'tel:112');
assert.equal(guidance('FR',['forced']).rows[0].contacts.length,0);
console.log('emergency conditional guidance passed');
