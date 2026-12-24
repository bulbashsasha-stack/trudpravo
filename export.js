'use strict';
// Minimum OOXML package, stored without compression and without external resources.
function makeZip(entries){
 const encoder=new TextEncoder(),chunks=[],index=[];
 const write=(a,p,x,len=4)=>{for(let i=0;i<len;i++)a[p+i]=x>>>(i*8)&255};
 let at=0,n=0;
 for(const [name,xml] of Object.entries(entries)){
  const key=encoder.encode(name),data=encoder.encode(xml),local=new Uint8Array(30),record=new Uint8Array(46);
  let crc=-1;
  for(let b of data){crc^=b;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}
  write(local,0,0x04034b50);write(local,4,20,2);write(local,12,0x21,2);write(local,14,~crc);write(local,18,data.length);write(local,22,data.length);write(local,26,key.length,2);
  write(record,0,0x02014b50);write(record,4,20,2);record.set(local.slice(4),6);write(record,42,at);
  index.push(record,key);chunks.push(local,key,data);
  at+=local.length+key.length+data.length;n++;
 }
 const end=new Uint8Array(22);write(end,0,0x06054b50);write(end,8,n,2);write(end,10,n,2);write(end,12,index.reduce((a,x)=>a+x.length,0));write(end,16,at);
 return new Blob([...chunks,...index,end],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'})
}
function buildDocx(text){
 const xml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
 const clean=s=>s.replace(/[^\u0009\u000a\u000d\u0020-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]/gu,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 const body=text.split(/\r?\n/).map((s,i)=>{
 const title=s==='ЖАЛОБА',sub=s==='о возможном нарушении трудовых прав',heading=['Обстоятельства','Мои просьбы','Предыдущие обращения и результаты их рассмотрения','Приложения'].includes(s);
 return '<w:p><w:pPr>'+(title||sub||heading?'<w:keepNext/>':'')+(i<3?'<w:ind w:left="3800"/>':'')+'<w:spacing w:after="'+(s?65:0)+'" w:line="260" w:lineRule="auto"/><w:jc w:val="'+(title||sub?'center':'left')+'"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/>'+(title||heading?'<w:b/>':'')+'<w:sz w:val="'+(title?30:24)+'"/><w:lang w:val="ru-RU"/></w:rPr><w:t xml:space="preserve">'+clean(s)+'</w:t></w:r></w:p>'
 }).join('');
 return makeZip({
  '[Content_Types].xml':xml+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>',
  '_rels/.rels':xml+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>',
  'word/document.xml':xml+'<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+body+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:bottom="1134" w:right="900" w:left="1450"/></w:sectPr></w:body></w:document>'
 })
}
