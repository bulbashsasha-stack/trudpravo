'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium,devices}=require('playwright');
const root=path.join(__dirname,'..'), mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{const p=new URL(req.url,'http://localhost').pathname,file=path.join(root,p==='/'?'index.html':p);if(!file.startsWith(root+'/')||!fs.existsSync(file)){res.writeHead(404);res.end();return}res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'text/plain'});res.end(fs.readFileSync(file))});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const launch={headless:true};if(process.env.CHROMIUM_MODULE){const c=require(process.env.CHROMIUM_MODULE);launch.executablePath=await c.executablePath();launch.args=c.args}
 const browser=await chromium.launch(launch);
 try{
 const context=await browser.newContext({...devices['iPhone 13'],defaultBrowserType:'chromium',acceptDownloads:true});
 const page=await context.newPage(),errors=[],external=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>new URL(r.request().url()).host==='127.0.0.1:'+server.address().port?r.continue():(external.push(r.request().url()),r.abort()));
 await page.addInitScript(()=>{window.print=()=>{window.printInvoked=true};Object.defineProperty(navigator,'canShare',{value:()=>true});Object.defineProperty(navigator,'share',{value:async obj=>{window.sharedFile=Array.from(new Uint8Array(await obj.files[0].arrayBuffer()))}})});
 await page.goto('http://127.0.0.1:'+server.address().port+'/');
 await page.locator('#regionSelect').selectOption('BY');
 await page.locator('#events textarea').first().fill('После смены заставляют работать сверхурочно без оплаты.');
 await page.locator('#analyse').click();await page.locator('#make').click();
 await page.locator('#signatureOpen').click();
 assert.equal(await page.locator('#signatureConfirm').isEnabled(),false);
 const pad=page.locator('#signatureCanvas'), cdp=await context.newCDPSession(page);
 const draw=async()=>{
  const b=await pad.boundingBox();const points=[[.14,.55],[.24,.24],[.31,.69],[.40,.33],[.48,.65],[.74,.34]];
  const pt=([x,y])=>({x:b.x+x*b.width,y:b.y+y*b.height,id:1});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[pt(points[0])]});
  for(const p of points.slice(1))await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[pt(p)]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 };
 await draw();assert.equal(await page.locator('#signatureConfirm').isEnabled(),true);
 await page.locator('#signatureUndo').click();assert.equal(await page.locator('#signatureConfirm').isEnabled(),false);
 await draw();await page.locator('#signatureClear').click();assert.equal(await page.locator('#signatureConfirm').isEnabled(),false);
 await draw();await page.locator('#signatureConfirm').click();assert.equal(await page.locator('#signatureDialog').isVisible(),false);
 assert.equal(await page.locator('#signatureImage').isVisible(),true);assert.match(await page.locator('#signatureImage').getAttribute('src'),/^data:image\/png;base64,/);
 const data=await page.locator('#signatureImage').getAttribute('src');
 await page.locator('#signatureOpen').click();await draw();await page.locator('#signatureCancel').click();assert.equal(await page.locator('#signatureImage').getAttribute('src'),data);
 const output=process.env.SIGNATURE_TEST_OUTPUT||'/tmp';
 const dl=page.waitForEvent('download');await page.locator('#save').click();await (await dl).saveAs(path.join(output,'signed.docx'));
 await page.locator('#shareDoc').click();await page.waitForFunction(()=>window.sharedFile);fs.writeFileSync(path.join(output,'shared.docx'),Buffer.from(await page.evaluate(()=>window.sharedFile)));
 await page.locator('#print').click();await page.waitForFunction(()=>window.printInvoked===true);assert.equal(await page.locator('#printDoc img').count(),1);
 assert.match(await page.locator('#printDoc').textContent(),/Подпись $/);await page.pdf({path:path.join(output,'signed.pdf')});
 const original=await page.locator('#letter').inputValue();await page.locator('#letter').fill(original.replace('Дата','Дата 29.12.2026'));
 assert.equal(await page.locator('#signatureImage').isVisible(),false);
 const dl2=page.waitForEvent('download');await page.locator('#save').click();await (await dl2).saveAs(path.join(output,'unsigned.docx'));
 await page.locator('#signatureOpen').click();await draw();await page.locator('#signatureConfirm').click();
 await page.locator('#signatureRemove').click();assert.equal(await page.locator('#signatureImage').isVisible(),false);
 await page.locator('#signatureOpen').click();await draw();await page.locator('#signatureConfirm').click();
 await page.locator('#clear').click();await page.locator('#accept').click();assert.equal(await page.locator('#signatureImage').getAttribute('src'),null);
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log('Mobile touch: draw, undo, clear, confirm, cancel, download, share, print/PDF, change invalidation, remove, reset, no external traffic or JS errors passed.');
 }finally{await browser.close();server.close()}
})().catch(err=>{console.error(err);server.close();process.exitCode=1});
