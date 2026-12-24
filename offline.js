'use strict';
(()=>{
 const SW='serviceWorker' in navigator&&window.isSecureContext&&'caches' in window;
 const scope=new URL('./',location.href);
 const offlineInfo=document.getElementById('offlineInfo');
 let busy=false,current=null,error='';
 const message=(worker)=>new Promise((resolve,reject)=>{
  const channel=new MessageChannel(),timer=setTimeout(()=>reject(Error('timeout')),4000);
  channel.port1.onmessage=e=>{clearTimeout(timer);channel.port1.close();resolve(e.data)};
  worker.postMessage({type:'TRUD_OFFLINE_STATUS'},[channel.port2]);
 });
 async function refresh(){
  current=null;
  if(SW){try{
    const registration=await navigator.serviceWorker.getRegistration(scope.href);
    if(registration?.active){current=await message(registration.active);current.controlled=!!navigator.serviceWorker.controller}
   }catch{}}
  render();
 }
 function render(){
  const ready=!!current?.ready&&current.controlled;
  const title=ready?'Автономная версия сохранена':!SW?'Автономный режим недоступен':busy?'Сохраняем приложение…':'Работа без интернета';
  offlineInfo.textContent=title;
  offlineInfo.setAttribute('data-ready',ready?'yes':'no');
  const status=document.getElementById('offlineState');
  if(status)status.textContent=error|| (ready?'Готово · версия '+current.version+'. Можно закрыть и открыть приложение без интернета.':current?.ready?'Приложение сохранено. Открой его заново, чтобы активировать автономную работу.':SW?'Сохрани приложение на этом устройстве при доступе к сайту.':'Эта версия браузера не поддерживает автономное хранение.');
  const save=document.getElementById('offlineSave'),update=document.getElementById('offlineUpdate'),remove=document.getElementById('offlineRemove');
  if(save){save.hidden=ready;save.disabled=!SW||busy;save.textContent=busy?'Сохраняем…':'Сохранить для автономной работы'}
  if(update){update.hidden=!ready;update.disabled=busy}
  if(remove){remove.hidden=!current?.ready;remove.disabled=busy}
 }
 async function install(){
  if(!SW||busy)return;
  busy=true;error='';render();
  try{
   await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'});
   await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(()=>reject(Error('timeout')),25000))]);
   // Wait briefly for the new service worker to claim the open page.
   for(let i=0;i<20&&!navigator.serviceWorker.controller;i++)await new Promise(r=>setTimeout(r,150));
  }catch{error='Не удалось сохранить приложение. Проверь доступ к сайту и попробуй снова.'}
  finally{busy=false;await refresh();if(!current?.ready&&!error){error='Сохранение не завершилось. Попробуй ещё раз.';render()}}
 }
 async function update(){
  if(!SW||busy)return;
  busy=true;error='';render();
  try{
   const registration=await navigator.serviceWorker.getRegistration(scope.href);
   if(!registration)throw Error('not installed');
   await registration.update();
   error='Проверка обновлений завершена. Если есть новая версия, сохраним её; открой приложение заново.';
  }catch{error='Обновление сейчас недоступно. Сохранённая версия продолжит работать.'}
  finally{busy=false;await refresh()}
 }
 async function remove(){
  if(!SW||busy)return;
  busy=true;error='';render();
  try{
   const registration=await navigator.serviceWorker.getRegistration(scope.href);
   if(registration)await registration.unregister();
   for(const name of await caches.keys())if(name.startsWith('trudpravo-offline-'))await caches.delete(name);
   error='Автономная копия удалена. Твои настройки оформления сохранены.';
  }catch{error='Не удалось удалить локальную копию.'}
  finally{busy=false;await refresh()}
 }
 window.mountOfflineSettings=()=>{
  document.getElementById('offlineSave').onclick=install;
  document.getElementById('offlineUpdate').onclick=update;
  document.getElementById('offlineRemove').onclick=remove;
  refresh();
 };
 offlineInfo.onclick=()=>{
  document.getElementById('settings').click();
  document.getElementById('offlineSection')?.scrollIntoView({block:'center'});
 };
 if(SW)navigator.serviceWorker.addEventListener('controllerchange',refresh);
 window.addEventListener('pageshow',refresh);
 refresh();
})();
