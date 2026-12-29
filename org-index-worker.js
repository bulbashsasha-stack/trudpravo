'use strict';
// Separate worker: matching a large directory must never block typing in the complaint form.
importScripts('organizations.js?v=041');
const DATA_SOURCE='https://huggingface.co/datasets/companies-directory/belarus-companies';
const LICENSE_DOC='https://creativecommons.org/licenses/by/4.0/';
const DATA_PARTS=Array.from({length:8},(_,i)=>'data/by-employer-names-'+(i+1)+'.json?v=041');
let indexPromise=null;
function makeIndex(rows){
 return rows.map((r,i)=>{
  const [name,city,source,kind]=r;
  const bare=bareOrg(name),k=compactOrg(bare),words=bare.split(' ').filter(Boolean),latin=compactOrg(translitOrg(bare));
  return {i,name,city,source,kind,bare,k,words,latin,location:foldOrg(city)};
 }).filter(r=>r.k.length>=2);
}
async function loadIndex(){
 if(!indexPromise)indexPromise=Promise.all(DATA_PARTS.map(async path=>{
  const response=await fetch(path,{credentials:'same-origin',referrerPolicy:'no-referrer'});
  if(!response.ok)throw Error('Missing local name index');const rows=await response.json();
  if(!Array.isArray(rows)||rows.length>3100)throw Error('Malformed name index');
  return rows.filter(r=>Array.isArray(r)&&r.length===4&&typeof r[0]==='string'&&r[0].length<=140&&typeof r[1]==='string'&&r[1].length<=80&&['overture','foursquare'].includes(r[2])&&[0,1,2].includes(r[3]));
 })).then(parts=>makeIndex(parts.flat())).catch(err=>{indexPromise=null;throw err});
 return indexPromise;
}
function prepQueries(query){
 const bare=bareOrg(query),q=compactOrg(bare);
 if(q.length<3||/^\d+$/.test(q))return [];
 const list=[{q,bare,penalty:0,latin:/^[a-z0-9 ]+$/.test(bare)}];
 if(/^[a-z ]+$/.test(bare)){
  const variant=bareOrg(keyboardOrg(String(query).toLowerCase()));if(variant&&variant!==bare)list.push({q:compactOrg(variant),bare:variant,penalty:12,latin:false});
 }
 return list;
}
function grams(s){const out=[];for(let i=0;i<s.length-1;i++)out.push(s.slice(i,i+2));return [...new Set(out)]}
function gramScore(g,c){let score=0;for(const x of g)if(c.includes(x))score++;return score}
function roughFuzzy(q,c,gs){
 if(c.length<q.length-fuzzyLimit(q.length)||c.length<3)return -1;
 // Shared letters/grams limit the expensive edit-distance calculations. The prefix is not assumed exact.
 const sample=c.slice(0,Math.min(c.length,q.length+fuzzyLimit(q.length)));
 const common=gramScore(gs,sample);const need=q.length<=5?1:Math.max(1,Math.floor(gs.length/3));
 return common>=need?common*3+(c[0]===q[0]?1:0)-Math.abs(c.length-q.length)*.03:-1;
}
function searchLeads(query,index){
 const variants=prepQueries(query);if(!variants.length)return [];
 const best=new Map(),rough=[];
 const form=queryOrgForm(query);
 const offer=(r,score,approx)=>{score+=r.kind*2;if(form&&queryOrgForm(r.name)===form)score+=3;const old=best.get(r.i);if(!old||score>old.score)best.set(r.i,{r,score,approx})};
 for(const v of variants){
  const q=v.q,parts=v.bare.split(' '),gs=grams(q);
  for(const r of index){
   const k=r.k;let exact=false;
   if(k===q){offer(r,104-v.penalty,!!v.penalty);exact=true}
   else if(k.startsWith(q)){offer(r,88-v.penalty,!!v.penalty);exact=true}
   else if(parts.every(w=>r.words.some(t=>t.startsWith(w)))){offer(r,81-v.penalty,!!v.penalty);exact=true}
   else if(q.length>=4&&k.includes(q)){offer(r,73-v.penalty,!!v.penalty);exact=true}
   else if(parts.length>1&&parts.every(w=>r.bare.includes(w)||r.location.includes(w))){offer(r,62-v.penalty,true);exact=true}
   if(v.latin&&r.latin!==k){if(r.latin===q){offer(r,94-v.penalty,true);exact=true}else if(r.latin.startsWith(q)){offer(r,76-v.penalty,true);exact=true}}
   if(!exact&&q.length===3&&r.words.some(t=>t.length===3&&(q[0]+q[2]+q[1]===t||q[1]+q[0]+q[2]===t)))offer(r,38-v.penalty,true);
   if(exact||q.length<4||q.length>48||/\d/.test(q))continue;
   let roughBest=-1, candidate='';
   for(const c of [k,...r.words,...(v.latin?[r.latin]:[])]){const n=roughFuzzy(q,c,gs);if(n>roughBest){roughBest=n;candidate=c}}
   // Three adjacent/transposed letters are ambiguous; never select automatically.
   if(roughBest>=0)rough.push({r,q,candidate,roughBest,penalty:v.penalty});
  }
 }
 // Shortlists keep search latency bounded independently of directory size.
 rough.sort((a,b)=>b.roughBest-a.roughBest||b.r.kind-a.r.kind);
 for(const x of rough.slice(0,600)){
  const d=closeOrg(x.q,x.candidate);if(d!==99)offer(x.r,49-d*4-x.penalty,true);
 }
 const sorted=[...best.values()].sort((a,b)=>b.score-a.score||a.r.name.localeCompare(b.r.name,'ru'));
 const seen=new Set(),out=[];
 for(const {r,score,approx} of sorted){
  // Avoid dozens of branches of one chain crowding out other company names.
  const nameKey=foldOrg(r.name);if(seen.has(nameKey))continue;seen.add(nameKey);
  out.push({id:'lead-'+r.i,name:r.name,legal:r.name,city:r.city,unp:'',abbr:'',form:'',aliases:[],sector:'',work:'',history:'',staff:'',reg:'',status:'',source:'Справочник названий',lead:true,approximate:approx,rank:score,sources:[{title:'Companies.Directory — открытый справочник',url:DATA_SOURCE},{title:'Лицензия CC BY 4.0',url:LICENSE_DOC}]});
  if(out.length>=15)break;
 }
 return out;
}
let newest=0;
self.onmessage=async e=>{
 const id=Number(e.data?.id);if(!Number.isFinite(id))return;newest=id;
 try{const idx=await loadIndex();if(id!==newest)return;self.postMessage({id,rows:searchLeads(String(e.data.q||''),idx),count:idx.length})}
 catch{if(id===newest)self.postMessage({id,error:true,rows:[]})}
};
