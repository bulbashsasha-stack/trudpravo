'use strict';
// Open-Meteo's WMO numeric current conditions; effects are intentionally decorative.
const WeatherModel=(()=>{
 function classify(code,isDay){
  if(code===0||code===1)return isDay?'sun':'night';
  if(code===2||code===3)return 'cloud';
  if(code===45||code===48)return 'fog';
  if([51,53,55,56,57,61,63,65,66,67,80,81,82].includes(code))return 'rain';
  if([71,73,75,77,85,86].includes(code))return 'snow';
  if([95,96,99].includes(code))return 'storm';
  return 'none';
 }
 const labels={sun:'Солнечно',night:'Ясная ночь',cloud:'Облачно',fog:'Туман',rain:'Дождь',snow:'Снег',storm:'Гроза',none:'Нет данных'};
 function validLocation(o){
  return o&&typeof o.name==='string'&&o.name.length>0&&o.name.length<200&&typeof o.lat==='number'&&typeof o.lon==='number'&&Number.isFinite(o.lat)&&Number.isFinite(o.lon)&&Math.abs(o.lat)<=90&&Math.abs(o.lon)<=180;
 }
 function rounded(lat,lon,name){return {lat:Math.round(lat*10)/10,lon:Math.round(lon*10)/10,name}}
 function parseCurrent(data,now){
  const c=data?.current;
  if(!c||typeof c.weather_code!=='number'||typeof c.time!=='number'||!Number.isFinite(c.time)||Math.abs(now-c.time*1000)>90*60*1000||![0,1].includes(c.is_day)||!Number.isFinite(c.temperature_2m))throw Error('Weather data unavailable or stale');
  const mode=classify(c.weather_code,c.is_day);
  if(mode==='none')throw Error('Unknown weather code');
  return {mode,code:c.weather_code,temp:c.temperature_2m,wind:Number.isFinite(c.wind_speed_10m)?c.wind_speed_10m:0,stamp:c.time*1000,timezone:data.timezone||'',fetched:now};
 }
 return {classify,labels,validLocation,rounded,parseCurrent}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=WeatherModel;

if(typeof document!=='undefined')(()=>{
 const {labels,validLocation,rounded,parseCurrent}=WeatherModel;
 const interval=15*60*1000,maxAge=60*60*1000;
 let enabled=prefRead('weather.enabled','off')==='on',location=null;
 try{const item=JSON.parse(prefRead('weather.location','null'));if(validLocation(item))location=item}catch{}
 let current=null,lastAttempt=0,status='',controller=null,geoJob=null,preview=null,previewTimer=0,searchSerial=0;
 const weatherBadge=document.getElementById('weatherBadge'),badgeText=document.getElementById('weatherBadgeText');
 const modal=document.getElementById('modal');
 const aura=document.createElement('div');aura.id='weatherAura';aura.className='weatherAura';aura.hidden=true;aura.setAttribute('aria-hidden','true');document.body.append(aura);
 const inner=document.createElement('div');inner.className='weatherAura weatherInside';inner.hidden=true;inner.setAttribute('aria-hidden','true');modal.append(inner);
 const isFresh=()=>!!current&&Date.now()-current.fetched<maxAge&&Date.now()-current.stamp<90*60*1000;
 const mode=()=>preview||((enabled&&isFresh())?current.mode:'none');
 window.weatherMode=mode;
 const formatTime=c=>{try{return new Intl.DateTimeFormat('ru',{hour:'2-digit',minute:'2-digit',timeZone:c.timezone||undefined}).format(new Date(c.stamp))}catch{return new Date(c.stamp).toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'})}};
 function stateText(){
  if(preview)return 'Предпросмотр: '+labels[preview]+' (не реальная погода)';
  if(!enabled)return 'Выключена';
  if(!location)return 'Выберите город или разрешите геопозицию';
  if(status)return status;
  if(isFresh())return location.name+' · '+labels[current.mode]+' · '+Math.round(current.temp)+'°C · данные '+formatTime(current);
  return 'Нет актуальных данных';
 }
 function render(){
  const m=mode(),simple=['sun','fog','cloud','night','storm'].includes(m);
  document.documentElement.dataset.weather=m;
  aura.hidden=!simple||document.hidden;inner.hidden=!simple||document.hidden||!modal.open;
  weatherBadge.hidden=!enabled&&!preview;
  badgeText.textContent=stateText();
  document.querySelectorAll('#weatherState').forEach(el=>{el.textContent=stateText()});
  const toggle=document.getElementById('weatherToggle');if(toggle)toggle.checked=enabled;
  const panel=document.getElementById('weatherLoc');if(panel)panel.hidden=!enabled;
  const locationLabel=document.getElementById('weatherLocationName');if(locationLabel)locationLabel.textContent=location?.name||'Не выбрана';
  const refresh=document.getElementById('weatherRefresh');if(refresh)refresh.disabled=!location||!enabled;
  window.refreshSnow?.()
 }
 async function request(url,signal){
  const result=await fetch(url,{signal,credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer'});
  if(!result.ok)throw Error('Weather service HTTP '+result.status);
  return result.json();
 }
 async function refresh(force=false){
  if(!enabled||!location||document.hidden||controller)return;
  if(!force&&Date.now()-lastAttempt<interval)return;
  if(force&&Date.now()-lastAttempt<10000&&isFresh()){render();return}
  lastAttempt=Date.now();
  const loc=location,job=new AbortController();controller=job;
  status='Обновляем погоду…';render();
  const timer=setTimeout(()=>job.abort(),12000);
  try{
   const url=new URL('https://api.open-meteo.com/v1/forecast');
   url.search=new URLSearchParams({latitude:String(loc.lat),longitude:String(loc.lon),current:'weather_code,is_day,temperature_2m,wind_speed_10m,precipitation',timezone:'auto',timeformat:'unixtime'});
   const result=await request(url,job.signal);
   if(controller!==job||!enabled||location!==loc)return;
   current=parseCurrent(result,Date.now());status='';
  }catch{
   if(controller!==job||!enabled)return;
   status=isFresh()?'Не удалось обновить · последние данные '+formatTime(current):'Погода недоступна · попробуйте обновить позже';
  }finally{clearTimeout(timer);if(controller===job){controller=null;render()}}
 }
 function changeLocation(loc){
  if(!validLocation(loc))return;
  controller?.abort();controller=null;
  location=rounded(loc.lat,loc.lon,loc.name);prefWrite('weather.location',JSON.stringify(location));
  current=null;status='';lastAttempt=0;preview=null;clearTimeout(previewTimer);
  render();refresh(true)
 }
 function toggleWeather(on){
  enabled=on;prefWrite('weather.enabled',on?'on':'off');
  if(!on){controller?.abort();controller=null;geoJob?.abort();geoJob=null;searchSerial++;status='';preview=null;clearTimeout(previewTimer)}
  else{lastAttempt=0;preview=null;clearTimeout(previewTimer);refresh(true)}
  render()
 }
 function forget(){
  controller?.abort();controller=null;geoJob?.abort();geoJob=null;searchSerial++;location=null;current=null;status='';lastAttempt=0;preview=null;clearTimeout(previewTimer);
  prefWrite('weather.location','null');render()
 }
 async function search(){
  if(!enabled)return;
  const input=document.getElementById('weatherCity'),list=document.getElementById('weatherCities');
  if(!input||!list)return;
  const q=input.value.trim().slice(0,100);
  if(q.length<2){list.textContent='Введите название города';return}
  geoJob?.abort();const job=new AbortController();geoJob=job;
  const serial=++searchSerial;
  list.textContent='Ищем…';
  const timeout=setTimeout(()=>job.abort(),12000);
  try{
   const url=new URL('https://geocoding-api.open-meteo.com/v1/search');
   url.search=new URLSearchParams({name:q,count:'7',language:'ru',format:'json'});
   const result=await request(url,job.signal);
   if(serial!==searchSerial||!list.isConnected||!enabled)return;
   list.replaceChildren();
   const entries=(result.results||[]).filter(r=>validLocation({name:r.name,lat:r.latitude,lon:r.longitude}));
   if(!entries.length){list.textContent='Город не найден. Попробуйте другое написание.';return}
   for(const r of entries){
    const button=document.createElement('button');button.type='button';button.className='weatherCityChoice';
    const name=[r.name,r.admin1,r.country].filter((v,i,a)=>v&&a.indexOf(v)===i).join(', ');
    button.textContent=name;button.onclick=()=>{changeLocation({name,lat:r.latitude,lon:r.longitude});list.replaceChildren();input.value=''};
    list.append(button)
   }
  }catch{if(serial===searchSerial&&list.isConnected)list.textContent='Поиск города недоступен. Попробуйте позже или используйте геопозицию.'}
  finally{clearTimeout(timeout);if(geoJob===job)geoJob=null}
 }
 function geolocate(){
  if(!enabled)return;
  if(!navigator.geolocation){status='Геопозиция недоступна. Выберите город.';render();return}
  status='Ожидаем разрешения на геопозицию…';render();
  const serial=++searchSerial;
  navigator.geolocation.getCurrentPosition(pos=>{
   if(!enabled||serial!==searchSerial)return;
   changeLocation({name:'Примерная геопозиция',lat:pos.coords.latitude,lon:pos.coords.longitude})
  },()=>{
   if(enabled&&serial===searchSerial){status='Геопозиция не получена. Выберите город.';render()}
  },{enableHighAccuracy:false,maximumAge:15*60*1000,timeout:12000})
 }
 function setPreview(m){
  if(m!=='none'&&!Object.prototype.hasOwnProperty.call(labels,m))return;
  preview=m==='none'?null:m;clearTimeout(previewTimer);
  if(preview)previewTimer=setTimeout(()=>{preview=null;render()},30000);
  render()
 }
 window.mountWeatherSettings=()=>{
  const toggle=document.getElementById('weatherToggle');if(!toggle)return;
  toggle.onchange=e=>toggleWeather(e.target.checked);
  document.getElementById('weatherFind').onclick=search;
  document.getElementById('weatherCity').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();search()}};
  document.getElementById('weatherGeo').onclick=geolocate;
  document.getElementById('weatherRefresh').onclick=()=>refresh(true);
  document.getElementById('weatherForget').onclick=forget;
  document.getElementById('weatherPreview').value=preview||'none';
  document.getElementById('weatherPreview').onchange=e=>setPreview(e.target.value);
  window.mountWeatherTiltSettings?.();
  render()
 };
 new MutationObserver(render).observe(modal,{attributes:true,attributeFilter:['open']});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){render();refresh()}else render()});
 setInterval(()=>{if(!document.hidden){if(enabled&&!isFresh())render();refresh()}},60000);
 render();refresh()
})();
