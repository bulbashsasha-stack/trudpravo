'use strict';
(()=>{
 const el=id=>document.getElementById(id);
 const dialog=el('signatureDialog'),canvas=el('signatureCanvas'),ctx=canvas.getContext('2d');
 const letter=el('letter'),preview=el('signatureImage'),prompt=el('signaturePrompt'),open=el('signatureOpen');
 const remove=el('signatureRemove'),status=el('signatureStatus'),confirm=el('signatureConfirm');
 const undo=el('signatureUndo'),clear=el('signatureClear');
 let strokes=[],active=null,saved=null,snapshot='';
 function draw(){
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.strokeStyle=ctx.fillStyle='#192e62';ctx.lineWidth=7;ctx.lineCap='round';ctx.lineJoin='round';
  for(const stroke of strokes){
   if(!stroke.length)continue;
   ctx.beginPath();ctx.moveTo(stroke[0].x,stroke[0].y);
   if(stroke.length===1){ctx.arc(stroke[0].x,stroke[0].y,3.5,0,Math.PI*2);ctx.fill();continue}
   for(const p of stroke.slice(1))ctx.lineTo(p.x,p.y);
   ctx.stroke();
  }
  const meaningful=strokes.some(s=>s.some(p=>Math.hypot(p.x-s[0].x,p.y-s[0].y)>15));
  confirm.disabled=!meaningful||active!==null;
  undo.disabled=clear.disabled=!strokes.length||active!==null;
 }
 function point(e){
  const r=canvas.getBoundingClientRect();
  return {x:Math.max(4,Math.min(canvas.width-4,(e.clientX-r.left)*canvas.width/r.width)),y:Math.max(4,Math.min(canvas.height-4,(e.clientY-r.top)*canvas.height/r.height))};
 }
 canvas.addEventListener('pointerdown',e=>{
  if(active!==null||!e.isPrimary||e.button!==0||strokes.length>=150)return;
  e.preventDefault();active=e.pointerId;strokes.push([point(e)]);
  canvas.setPointerCapture(e.pointerId);draw();
 });
 canvas.addEventListener('pointermove',e=>{
  if(e.pointerId!==active)return;e.preventDefault();
  const s=strokes.at(-1),list=typeof e.getCoalescedEvents==='function'?e.getCoalescedEvents():[];
  for(const event of list.length?list:[e]){if(s.length<5000)s.push(point(event))}
  draw();
 });
 function finish(e){if(e.pointerId!==active)return;active=null;draw()}
 for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,finish);
 function clearDrawing(){if(active!==null&&canvas.hasPointerCapture(active))canvas.releasePointerCapture(active);active=null;strokes=[];draw()}
 function render(){
  const has=!!saved;preview.hidden=!has;prompt.hidden=has;remove.hidden=!has;
  if(has)preview.src=saved.dataURL;else preview.removeAttribute('src');
  open.setAttribute('aria-label',has?'Изменить подпись':'Поставить подпись');
  status.textContent=has?'Поставлена':'Не поставлена';
 }
 function reset(){saved=null;snapshot='';clearDrawing();render();if(dialog.open)dialog.close()}
 function sync(){if(saved&&snapshot!==letter.value.trim()){reset();status.textContent='Текст изменён — подпишите снова'}}
 function get(text){sync();return saved&&snapshot===text? saved:null}
 open.onclick=()=>{
  if(!letter.value.trim())return;
  if(!signatureLine(letter.value.trim())){
   notify('В конце жалобы нужна строка «Подпись __________________».');return;
  }
  clearDrawing();dialog.showModal();
 };
 undo.onclick=()=>{if(active===null){strokes.pop();draw()}};
 clear.onclick=clearDrawing;
 el('signatureClose').onclick=el('signatureCancel').onclick=()=>dialog.close();
 dialog.addEventListener('close',clearDrawing);
 confirm.onclick=()=>{
  if(confirm.disabled||!signatureLine(letter.value.trim()))return;
  let minX=canvas.width,minY=canvas.height,maxX=0,maxY=0;const pad=12;
  for(const stroke of strokes)for(const p of stroke){minX=Math.min(minX,p.x);minY=Math.min(minY,p.y);maxX=Math.max(maxX,p.x);maxY=Math.max(maxY,p.y)}
  const x=Math.max(0,Math.floor(minX-pad)),y=Math.max(0,Math.floor(minY-pad));
  const w=Math.min(canvas.width-x,Math.ceil(maxX+pad-x)),h=Math.min(canvas.height-y,Math.ceil(maxY+pad-y));
  if(!w||!h)return;
  const cropped=document.createElement('canvas');cropped.width=w;cropped.height=h;
  cropped.getContext('2d').drawImage(canvas,x,y,w,h,0,0,w,h);
  saved={dataURL:cropped.toDataURL('image/png'),width:w,height:h};snapshot=letter.value.trim();
  dialog.close();render();notify('Подпись добавлена к жалобе');
 };
 remove.onclick=()=>{reset();notify('Подпись удалена')};
 async function renderPrint(target,text){
  target.replaceChildren();
  const sig=get(text),line=signatureLine(text);
  if(!sig||!line){target.textContent=text;return}
  target.append(document.createTextNode(text.slice(0,line.start)+line.prefix));
  const image=document.createElement('img');image.className='printed-signature';image.alt='Подпись';image.src=sig.dataURL;
  // The image is already decoded and cached in the signature preview.
  target.append(image,document.createTextNode(text.slice(line.end)));
  try{await image.decode()}catch{}
 }
 window.complaintSignature={sync,reset,get,renderPrint};render();
})();
