'use strict';
const assert=require('node:assert/strict'),http=require('node:http'),path=require('node:path'),fs=require('node:fs');
const {chromium,devices}=require('playwright');
const root=path.resolve(__dirname,'..');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json'};
(async()=>{
 const server=http.createServer((req,res)=>{const pathname=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);const file=path.join(root,pathname==='/'?'index.html':pathname);if(!fs.existsSync(file)||fs.statSync(file).isDirectory()){res.statusCode=404;res.end();return}res.setHeader('content-type',types[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res)});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--no-zygote']});
 try{
 const errors=[];
 async function setup(permission,provide=true){
   const context=await browser.newContext({...devices['iPhone 13'],serviceWorkers:'block'});
   await context.route('**/*',route=>route.request().url().startsWith('http://127.0.0.1:')?route.continue():route.abort());
   const page=await context.newPage();page.on('pageerror',err=>errors.push(err.message));
   await page.addInitScript(({permission,provide})=>{window.motionCalls=0;let seed=123456;Math.random=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};if(!provide){Object.defineProperty(window,'DeviceOrientationEvent',{value:undefined});Object.defineProperty(window,'DeviceMotionEvent',{value:undefined});return}Object.defineProperty(DeviceOrientationEvent,'requestPermission',{value:async()=>{motionCalls++;return permission},configurable:true})},{permission,provide});
   await page.goto('http://127.0.0.1:'+server.address().port+'/');
   await page.locator('#settings').click();await page.locator('#weatherTiltToggle').waitFor();
   await page.locator('#weatherPreview').selectOption('snow');
   return {page,context};
 }
 const status=async(page,want)=>page.waitForFunction(w=>document.documentElement.dataset.weatherTilt===w,want);
 const emit=async(page,beta,gamma)=>{await page.evaluate(([beta,gamma])=>window.dispatchEvent(new DeviceOrientationEvent('deviceorientation',{beta,gamma})),[beta,gamma])};
 let {page,context}=await setup('granted');
 assert.equal(await page.evaluate(()=>motionCalls),0);
 // Confirm real painted snow on both edges even without device permission.
 await page.locator('#accept').click();
 const canvas=page.locator('#snowPage');
 await page.waitForFunction(()=>{const d=document.getElementById('snowPage').dataset;return Number(d.edgeSnowLeft)>=2&&Number(d.edgeSnowRight)>=2&&Number(d.edgeSnowCurve)>0},null,{timeout:10000});
 const visibleEdgePixels=await canvas.evaluate(c=>{
  const ctx=c.getContext('2d'),px=ctx.getImageData(0,0,c.width,c.height).data,strip=Math.ceil(c.width/390*14);
  let left=0,right=0;for(let y=Math.floor(c.height*.08);y<Math.floor(c.height*.85);y++)for(let x=0;x<strip;x++){
   if(px[(y*c.width+x)*4+3]>130)left++;
   if(px[(y*c.width+c.width-1-x)*4+3]>130)right++;
  }return {left,right};
 });
 assert.ok(visibleEdgePixels.left>30&&visibleEdgePixels.right>30,JSON.stringify(visibleEdgePixels));
 await page.screenshot({path:'/tmp/trudpravo-snow-visible-rim.png'});
 await page.waitForFunction(()=>Number(document.getElementById('snowPage').dataset.edgeArrivals)>0,null,{timeout:12000});
 await page.screenshot({path:'/tmp/trudpravo-snow-rim-floor.png'});
 await page.locator('#settings').click();await page.locator('#weatherTiltToggle').waitFor();
 // Reset the 30-second preview window before the sensor lifecycle tests.
 await page.locator('#weatherPreview').selectOption('none');await page.locator('#weatherPreview').selectOption('snow');

 await page.locator('#weatherTiltToggle').click();await status(page,'waiting');assert.equal(await page.evaluate(()=>motionCalls),1);
 await emit(page,45,55);await status(page,'on');
 assert.equal(await page.locator('body>.snowAmbient').evaluate(el=>el.hidden),true);
 assert.equal(await page.locator('#snowPage').evaluate(el=>el.hidden),false);
 await emit(page,45,-55);
 await page.waitForTimeout(300);
 assert.ok(Number.isFinite(Number(await page.locator('#snowPage').getAttribute('data-snow-depth'))));
 // A stationary phone may stop emitting orientation events: no 4.5-second
 // timeout after the first valid measurement.
 await emit(page,55,35);await page.waitForTimeout(5100);await status(page,'on');
 assert.ok(Number(await page.locator('#snowPage').getAttribute('data-edge-radius'))>20);
 await page.locator('#accept').click();
 await page.waitForFunction(()=>Number(document.getElementById('snowPage').dataset.edgeMass)>.4,{},{timeout:19000});
 await page.screenshot({path:'/tmp/trudpravo-snow-edge.png'});
 await page.locator('#settings').click();await page.locator('#weatherTiltToggle').waitFor();

 await page.locator('#weatherPreview').selectOption('rain');await emit(page,30,-60);
 await page.locator('.precipEdges[data-kind=rain]').first().waitFor({state:'attached'});
 await page.locator('#accept').click(); // leave settings to inspect the visible bottom edge
 await page.waitForFunction(()=>Number(document.getElementById('snowPage').dataset.edgeMass)>.35,{},{timeout:20000});
 await page.waitForTimeout(1400);
 const firstMass=Number(await page.locator('#snowPage').getAttribute('data-edge-mass'));
 assert.ok(firstMass>0);await page.screenshot({path:'/tmp/trudpravo-rain-edge.png'});
 await page.locator('#settings').click();await page.locator('#weatherTiltToggle').waitFor();

 assert.equal(await page.evaluate(()=>motionCalls),1);
 await page.evaluate(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))});await status(page,'paused');
 assert.equal(await page.locator('#snowPage').evaluate(el=>el.hidden),true);
 await page.evaluate(()=>{Object.defineProperty(document,'hidden',{value:false,configurable:true});document.dispatchEvent(new Event('visibilitychange'))});await status(page,'waiting');await emit(page,30,50);await status(page,'on');
 await page.locator('#weatherTiltToggle').click();await status(page,'off');
 await page.locator('#weatherPreview').selectOption('snow');assert.equal(await page.locator('body>.snowAmbient').evaluate(el=>el.hidden),false);
 await page.locator('#weatherTiltToggle').click();await status(page,'waiting');await emit(page,40,50);await status(page,'on');
 await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);await status(page,'off');assert.equal(await page.locator('#weatherTiltToggle').isDisabled(),true);
 await context.close();
 ({page,context}=await setup('denied'));await page.locator('#weatherTiltToggle').click();await status(page,'denied');await emit(page,45,45);await status(page,'denied');assert.equal(await page.evaluate(()=>motionCalls),1);await context.close();
 ({page,context}=await setup('granted',false));await page.locator('#weatherTiltToggle').click();await status(page,'unavailable');assert.equal(await page.evaluate(()=>motionCalls),0);await context.close();
 ({page,context}=await setup('granted'));await page.locator('#weatherTiltToggle').click();await status(page,'unavailable');assert.equal(await page.locator('body>.snowAmbient').evaluate(el=>el.hidden),false);await context.close();
 assert.deepEqual(errors,[]);console.log('mobile UI: permission gesture, horizontal tilt/reversal events, snow/rain caps, hidden/resume, disabled, reduced-motion, denied, no API and no-data timeout all passed; JS errors: 0');
 }finally{await browser.close();server.close()}
})().catch(err=>{console.error(err);process.exit(1)});
