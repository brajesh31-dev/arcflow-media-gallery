const assert=require('node:assert/strict');
const { chromium }=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const { pathToFileURL }=require('node:url');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const base=process.env.ARCFLOW_BASE;
const url=(file,offline)=>base?new URL(file,base).href:pathToFileURL(path.join(root,offline)).href;
const shot=async (p,name)=>{if(process.env.ARCFLOW_SHOTS)await p.screenshot({path:path.join(process.env.ARCFLOW_SHOTS,name)})};
(async()=>{
const browser=await chromium.launch({headless:true,executablePath:process.env.ARCFLOW_CHROMIUM||undefined,args:['--no-sandbox']});
const errors=[];
const guard=p=>p.on('pageerror',e=>errors.push(e.message));
try{
 const p=await browser.newPage({viewport:{width:1786,height:930}});guard(p);
 await p.goto(url('index.html','Arcflow-Preview.html'));
 const component=p.locator('arcflow-gallery');
 const stage=component.locator('.stage');
 const get=()=>component.evaluate(el=>el.selectedIndex);
 await stage.locator('.intro img').first().waitFor({state:'attached'});
 assert.equal(await stage.getAttribute('data-intro'),'');
 assert.equal(await stage.locator('.intro img').count(),9);
 await p.waitForFunction(()=>{const e=document.querySelector('arcflow-gallery')?.shadowRoot?.querySelector('.intro img:last-child');return e&&Number(e.style.opacity)>.8&&e.getBoundingClientRect().width>50});
 await shot(p,'Arcflow-Opening.png');
 await p.waitForFunction(()=>!document.querySelector('arcflow-gallery').shadowRoot.querySelector('.stage').hasAttribute('data-intro'));
 await p.waitForFunction(()=>[...document.querySelector('arcflow-gallery').shadowRoot.querySelectorAll('.card img')].every(i=>i.complete&&i.naturalWidth));
 assert.equal(await get(),4);
 assert.equal(await component.locator('.card').count(),9);
 assert.equal(await stage.evaluate(el=>[el.clientWidth,el.clientHeight].join('x')),'1786x930');
 assert.equal(await component.evaluate(el=>el.shadowRoot.elementFromPoint(810,150)?.closest('button')?.classList.contains('card')??false),false);
 assert.equal(await component.evaluate(el=>el.shadowRoot.elementFromPoint(810,465)?.closest('button')?.classList.contains('card')??false),true);
 await shot(p,'Arcflow-Flagship.png');
 const c0=await component.locator('.card[aria-current=true]').evaluate(e=>e.getBoundingClientRect().left);
 await p.waitForTimeout(500);
 assert.ok((await component.locator('.card[aria-current=true]').evaluate(e=>e.getBoundingClientRect().left))<c0-2);
 await component.evaluate(el=>el.removeAttribute('flow'));
 await p.waitForFunction(()=>[...document.querySelector('arcflow-gallery').shadowRoot.querySelectorAll('.card video')].some(v=>v.muted&&v.loop&&v.currentTime>0));

 const active=()=>component.locator('.card[aria-current=true]');
 await active().click();assert.equal(await component.locator('dialog').evaluate(e=>e.open),true);
 await p.keyboard.press('ArrowRight');assert.equal(await get(),5);
 await p.keyboard.press('Escape');assert.equal(await component.locator('dialog').evaluate(e=>e.open),false);
 await p.waitForFunction(()=>document.querySelector('arcflow-gallery').shadowRoot.activeElement?.getAttribute('aria-current')==='true');
 await p.keyboard.press('End');assert.equal(await get(),8);
 await p.keyboard.press('ArrowLeft');assert.equal(await get(),7);
 await active().click();const v=component.locator('dialog video');
 assert.equal(await v.count(),1);await v.evaluate(x=>new Promise((yes,no)=>{if(x.readyState>=1)return yes();if(x.error)return no(x.error);x.onloadedmetadata=yes;x.onerror=no;}));assert.ok(await v.evaluate(x=>x.duration)>3.9);
 await p.keyboard.press('Escape');await active().focus();await p.keyboard.press('ArrowRight');await p.keyboard.press('ArrowRight');assert.equal(await get(),0);
 await p.waitForTimeout(520);const box=await active().boundingBox();await p.mouse.move(box.x+box.width/2,box.y+box.height/2);await p.mouse.down();await p.mouse.move(box.x+box.width/2-340,box.y+box.height/2,{steps:19});await p.mouse.up();
 assert.notEqual(await get(),0);assert.equal(await component.locator('dialog').evaluate(e=>e.open),false);
 await component.locator('[data-audio]').focus();await component.locator('[data-audio]').click();assert.equal(await component.locator('[data-audio]').getAttribute('aria-pressed'),'true');await component.locator('[data-audio]').click();
 const mobile=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});guard(mobile);
 await mobile.goto(url('index.html','Arcflow-Preview.html'),{waitUntil:'networkidle'});
 const mob=mobile.locator('arcflow-gallery');assert.equal(await mob.locator('.stage').getAttribute('data-intro'),null);
 assert.equal(await mobile.evaluate(()=>document.documentElement.scrollWidth),390);
 await mob.locator('.card[aria-current=true]').tap();assert.equal(await mob.locator('dialog').evaluate(e=>e.open),true);
 await mob.locator('[data-close]').tap();assert.equal(await mob.locator('dialog').evaluate(e=>e.open),false);
 const cdp=await mobile.context().newCDPSession(mobile);const b=await mob.locator('.card[aria-current=true]').boundingBox();const x=b.x+b.width*.62,y=b.y+b.height/2;
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
 for(let step=1;step<=11;step++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x-15*step,y}]});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 assert.notEqual(await mob.evaluate(el=>el.selectedIndex),4);
 const tablet=await browser.newPage({viewport:{width:820,height:1024},reducedMotion:'reduce'});guard(tablet);
 await tablet.goto(url('index.html','Arcflow-Preview.html'),{waitUntil:'networkidle'});
 assert.equal(await tablet.evaluate(()=>document.documentElement.scrollWidth),820);
 if(base){
   const t=tablet.locator('arcflow-gallery');
   assert.equal(await t.evaluate(async (e)=>(await e.loadItems('./media.example.json')).length),3);
 }
 const lib=await browser.newPage({viewport:{width:1360,height:970},reducedMotion:'reduce'});guard(lib);
 await lib.goto(url('collection.html','Arcflow-Collection.html'),{waitUntil:'networkidle'});
 const cards=lib.locator('#studies article');assert.equal(await cards.count(),19);
 await shot(lib,'Arcflow-Collection-Desktop.png');
 const a=await cards.nth(1).boundingBox(),b2=await cards.nth(2).boundingBox();
 assert.ok(Math.abs(a.x-b2.x)<1&&b2.y>a.y+a.height,'one component per row');
 for(const card of await cards.all()){
  const demo=card.locator('.demo');await demo.scrollIntoViewIfNeeded();await demo.evaluate(e=>e.scrollIntoView({block:'center'}));
  await lib.waitForFunction(id=>Boolean(document.getElementById(id)?.querySelector('.demo')?.dataset.state),await card.getAttribute('id'));
  assert.equal(await demo.getAttribute('data-state'),'ready',await card.getAttribute('id'));
 }
 for(const [group,count] of [['first',4],['second',14],['flagship',1],['all',19]]){
   await lib.locator('button[data-filter='+group+']').click();assert.equal(await lib.locator('#studies article:visible').count(),count);
 }
 const commands=await cards.locator('.cmd-line input').evaluateAll(items=>items.map(x=>x.value));
 assert.equal(commands.length,19);
 assert.equal(new Set(commands).size,19);
 assert.equal(commands[0],'npm install @brajesh31-dev/arcflow-gallery@1.1.0');
 for(const card of await cards.all()){
  assert.equal(await card.locator('.card-tools button').count(),4);
  assert.equal(await card.locator('.card-tools a').count(),1);
 }
 const cardP=await browser.newPage({viewport:{width:1400,height:1040}});
 if(base) await cardP.context().grantPermissions(['clipboard-read','clipboard-write'],{origin:new URL(base).origin});
 guard(cardP);
 await cardP.goto(url('collection.html','Arcflow-Collection.html'),{waitUntil:'domcontentloaded'});
 const flagshipCard=cardP.locator('#studies article').first();
 await flagshipCard.locator('arcflow-gallery .stage[data-intro]').waitFor();
 await flagshipCard.locator('arcflow-gallery .stage[data-intro]').waitFor({state:'hidden'});
 const drift=()=>flagshipCard.locator('arcflow-gallery .card[aria-current=true]').first().evaluate(x=>x.getBoundingClientRect().left);
 const start=await drift();await cardP.waitForTimeout(380);assert.ok((await drift())<start-1,'flagship live card advances without button');
 if(process.env.ARCFLOW_SHOTS)await flagshipCard.screenshot({path:path.join(process.env.ARCFLOW_SHOTS,'Arcflow-Full-Width-Card.png')});
 if(base){
  await flagshipCard.getByRole('button',{name:'Copy npm for Arcflow Media Gallery'}).click();
  assert.equal(await cardP.evaluate(()=>navigator.clipboard.readText()),commands[0]);
  await flagshipCard.getByRole('button',{name:'Copy HTML for Arcflow Media Gallery'}).click();
  assert.match(await cardP.evaluate(()=>navigator.clipboard.readText()),/<arcflow-gallery/);
  await flagshipCard.getByRole('button',{name:'Copy shadcn for Arcflow Media Gallery'}).click();
  assert.match(await cardP.evaluate(()=>navigator.clipboard.readText()),/r\/arcflow-gallery.json/);
  await flagshipCard.getByRole('button',{name:'Copy AI prompt for Arcflow Media Gallery'}).click();
  assert.match(await cardP.evaluate(()=>navigator.clipboard.readText()),/@brajesh31-dev\/arcflow-gallery@1.1.0/);
 }
 assert.deepEqual(errors,[]);
 console.log('PASS: opening phases, viewport matching, reduced motion, mouse/touch/keyboard, dialog/video/audio, all 19 mounts, tier filters.');
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
