'use strict';
// Minimum OOXML package, stored without compression and without external resources.
function makeZip(entries){
 const encoder=new TextEncoder(),chunks=[],index=[];
 const write=(a,p,x,len=4)=>{for(let i=0;i<len;i++)a[p+i]=x>>>(i*8)&255};
 let at=0,n=0;
 for(const [name,xml] of Object.entries(entries)){
  const key=encoder.encode(name),data=xml instanceof Uint8Array?xml:encoder.encode(xml),local=new Uint8Array(30),record=new Uint8Array(46);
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
// Only sign the trailing signature line, never text quoted in the facts.
function signatureLine(text){
 const match=/(^|\n)([^\n]*?Подпись[ \t]+)_{2,}[ \t]*(?=\r?\n?$)/u.exec(text);
 if(!match)return null;
 return {start:match.index+match[1].length,end:match.index+match[0].length,prefix:match[2]};
}
function buildDocx(text,signature=null){
 const xml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
 const clean=s=>s.replace(/[^\u0009\u000a\u000d\u0020-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]/gu,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 const slot=signatureLine(text);
 let png=null,drawing='';
 if(slot&&signature&&/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(signature.dataURL)&&Number.isFinite(signature.width)&&Number.isFinite(signature.height)&&signature.width>0&&signature.height>0){
  png=Uint8Array.from(atob(signature.dataURL.split(',')[1]),c=>c.charCodeAt(0));
  const scale=Math.min(1728000/signature.width,540000/signature.height),cx=Math.round(signature.width*scale),cy=Math.round(signature.height*scale);
  drawing='<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="'+cx+'" cy="'+cy+'"/><wp:docPr id="1" name="Подпись" descr="Нарисованная подпись"/><wp:cNvGraphicFramePr><a:graphicFrameLocks noChangeAspect="1"/></wp:cNvGraphicFramePr><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="1" name="signature.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rIdSignature"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="'+cx+'" cy="'+cy+'"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>';
 }
 let offset=0;
 const body=text.split(/\r?\n/).map((s,i)=>{
 const start=offset;offset+=s.length+(text.slice(offset+s.length,offset+s.length+2)==='\r\n'?2:1);
 const signed=png&&start===slot.start;
 if(signed)s=slot.prefix;
 const title=s==='ЖАЛОБА',sub=s==='о возможном нарушении трудовых прав',heading=['Обстоятельства','Мои просьбы','Предыдущие обращения и результаты их рассмотрения','Приложения'].includes(s);
 return '<w:p><w:pPr>'+(title||sub||heading?'<w:keepNext/>':'')+(i<3?'<w:ind w:left="3800"/>':'')+'<w:spacing w:after="'+(s?65:0)+'" w:line="260" w:lineRule="auto"/><w:jc w:val="'+(title||sub?'center':'left')+'"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/>'+(title||heading?'<w:b/>':'')+'<w:sz w:val="'+(title?30:24)+'"/><w:lang w:val="ru-RU"/></w:rPr><w:t xml:space="preserve">'+clean(s)+'</w:t></w:r>'+(signed?drawing:'')+'</w:p>'
 }).join('');
 const entries={
  '[Content_Types].xml':xml+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'+(png?'<Default Extension="png" ContentType="image/png"/>':'')+'<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>',
  '_rels/.rels':xml+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>',
  'word/document.xml':xml+'<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><w:body>'+body+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:bottom="1134" w:right="900" w:left="1450"/></w:sectPr></w:body></w:document>'
 };
 if(png){entries['word/_rels/document.xml.rels']=xml+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdSignature" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/signature.png"/></Relationships>';entries['word/media/signature.png']=png}
 return makeZip(entries)
}
