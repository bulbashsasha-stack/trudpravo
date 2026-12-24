'use strict';
// Local copy of the user's standalone web app. Never store external services,
// sign-in responses, submissions, weather/registry lookups or complaint text.
const VERSION='0.3.8';
const PREFIX='trudpravo-offline-';
const CACHE=PREFIX+VERSION;
const root=new URL('./',self.registration.scope);
const assets=[
 './','app.css?v=038','rules.js?v=031','preferences.js?v=032',
 'export.js?v=031','app.js?v=038','organizations.js?v=031','company-ui.js?v=031',
 'weather.js?v=038','snow.js?v=038','offline.js?v=038','app.webmanifest',
 'logo.svg','work.svg','background-scales.svg','background-gavel.svg',
 'icon-180.png','icon-192.png','icon-512.png'
];
const urls=assets.map(path=>new URL(path,root).href);
const approved=new Set(urls);
function validAsset(response,url){
 if(!response.ok||response.redirected||response.type==='opaque')return false;
 const pathname=new URL(url).pathname, type=(response.headers.get('content-type')||'').toLowerCase();
 if(url===root.href)return type.includes('text/html');
 if(pathname.endsWith('.js'))return /javascript|ecmascript/.test(type);
 if(pathname.endsWith('.css'))return type.includes('text/css');
 if(pathname.endsWith('.png'))return type.includes('image/png');
 if(pathname.endsWith('.svg'))return type.includes('image/svg+xml');
 if(pathname.endsWith('.webmanifest'))return /json|manifest/.test(type);
 return false;
}
async function installApp(){
 const cache=await caches.open(CACHE);
 try{
  // Reject login pages and redirects masquerading as static resources.
  for(const url of urls){
   const response=await fetch(url,{credentials:'same-origin',cache:'reload',redirect:'error'});
   if(!validAsset(response,url))throw Error('Invalid offline resource');
   if(url===root.href && !(await response.clone().text()).includes('id="offlineInfo"'))throw Error('Not the app shell');
   await cache.put(url,response);
  }
  await self.skipWaiting();
 }catch(error){await caches.delete(CACHE);throw error}
}
self.addEventListener('install',event=>event.waitUntil(installApp()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);
 await self.clients.claim();
})()));
// Exact app-shell resources only. Do not fetch through, cache, proxy or
// alter authentication, account pages or external URLs.
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==root.origin)return;
 const localNavigation=req.mode==='navigate'&&(u.pathname===root.pathname||u.pathname===root.pathname+'index.html')&&!u.search;
 const key=localNavigation?root.href:u.href;
 if(!approved.has(key))return;
 event.respondWith((async()=>{
  const saved=await (await caches.open(CACHE)).match(key);
  return saved||fetch(req);
 })());
});
self.addEventListener('message',event=>{
 if(event.data?.type!=='TRUD_OFFLINE_STATUS'||!event.ports?.[0])return;
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE),present=await Promise.all(urls.map(url=>cache.match(url)));
  event.ports[0].postMessage({version:VERSION,ready:present.every(Boolean)});
 })());
});
