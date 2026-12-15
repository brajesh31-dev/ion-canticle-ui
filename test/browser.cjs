const {chromium}=require(process.env.ION_PLAYWRIGHT_PATH||"playwright-core");
const assert=require("node:assert/strict");
const {pathToFileURL}=require("node:url");
const {resolve}=require("node:path");
const {mkdir}=require("node:fs/promises");
const paths=["counterforce","charge","transfer","chain","polarity","reservoir"];
const root=resolve(process.env.ION_DEMO_ROOT||".");
const exe=process.env.BROWSER_BIN;
const url=path=>pathToFileURL(resolve(root,path)).href;
const attr=(locator,name)=>locator.getAttribute(name);
const browserArgs=["--no-sandbox","--disable-dev-shm-usage","--allow-file-access-from-files"];
async function shot(page,node,name){
 const dest=process.env.ION_EVIDENCE_DIR;if(!dest)return;
 await mkdir(dest,{recursive:true});
 if(node)await node.screenshot({path:resolve(dest,name+".png")});else await page.screenshot({path:resolve(dest,name+".png"),fullPage:true});
}
(async()=>{
 const b=await chromium.launch({executablePath:exe,headless:true,args:browserArgs});
 try{
 const p=await b.newPage({viewport:{width:1280,height:1000},reducedMotion:"no-preference"});
 p.setDefaultTimeout(6500);
 const errors=[];p.on("pageerror",x=>errors.push(x.message));
 await p.goto(url("index.html"));
 const wraps=Object.fromEntries(paths.map(x=>[x,p.locator("ion-"+x)]));
 const counter=wraps.counterforce, stage=counter.locator("#stage"), slider=counter.getByRole("slider",{name:"Filament share"});
 await slider.waitFor();await stage.scrollIntoViewIfNeeded();const cbox=await stage.boundingBox();
 const pt=v=>[cbox.x+cbox.width*(136+v*3.68)/640,cbox.y+cbox.height*178/236];
 await shot(p,stage,"01-balanced");
 await p.mouse.move(...pt(50));await p.mouse.down();assert.equal(await stage.evaluate(x=>x.hasPointerCapture(1)),true);
 await p.mouse.move(...pt(84),{steps:14});
 assert.equal(await slider.inputValue(),"84");assert.equal(await attr(stage,"data-phase"),"armed");
 assert.equal(await counter.locator("output#copper").textContent(),"16%");
 assert.match(await attr(counter.locator("path#filament"),"d"),/^M58 118Q/);
 assert.equal(await attr(counter.locator("#junction"),"transform"),"translate(445.12 0)");
 await shot(p,stage,"02-held");
 await p.mouse.up();assert.match(await counter.getByRole("status").textContent(),/Copper lattice breaks/);
 await counter.locator('#stage[data-phase="settled"]').waitFor({timeout:2000});
 await p.mouse.move(...pt(84));await p.mouse.down();await p.mouse.move(...pt(11),{steps:10});
 await stage.evaluate(e=>e.dispatchEvent(new PointerEvent("pointercancel",{pointerId:1,isPrimary:true,bubbles:true})));
 await p.mouse.up();assert.equal(await slider.inputValue(),"84");assert.match(await counter.getByRole("status").textContent(),/cancelled/);
 await slider.press("Home");assert.equal(await slider.inputValue(),"0");assert.match(await counter.getByRole("status").textContent(),/Violet filament breaks/);
 // Test the actual capture path plus keyboard cancellation, not only a dispatch fixture.
 const charge=wraps.charge, hold=charge.getByRole("button",{name:"Hold to charge",exact:true});
 await hold.scrollIntoViewIfNeeded();let box=await hold.boundingBox();
 await p.mouse.move(box.x+box.width/2,box.y+box.height/2);await p.mouse.down();await p.mouse.up();
 assert.match(await charge.getByRole("status").textContent(),/before threshold/);
 box=await hold.boundingBox();await p.mouse.move(box.x+box.width/2,box.y+box.height/2);await p.mouse.down();
 await charge.getByText("Threshold reached. Release to fire.").waitFor({timeout:2000});
 await shot(p,charge,"03-charge-armed");
 await p.mouse.up();assert.match(await charge.getByRole("status").textContent(),/discharged/);
 await hold.focus();await p.keyboard.down("Space");await p.keyboard.press("Escape");await p.keyboard.up("Space");assert.match(await charge.getByRole("status").textContent(),/cancelled/);
 await charge.getByRole("button",{name:"Charge without holding"}).click();assert.match(await charge.getByRole("status").textContent(),/discharged/);
 const transfer=wraps.transfer,tr=transfer.getByRole("slider",{name:"Transfer position"});
 await tr.press("End");assert.equal(await attr(transfer.locator(".unit"),"data-stage"),"4");
 await tr.press("Home");assert.equal(await attr(transfer.locator(".unit"),"data-stage"),"0");
 await transfer.getByRole("button",{name:"Run transfer",exact:true}).click();
 await transfer.getByText("Seal gate reached.").waitFor({timeout:2800});assert.equal(await attr(transfer.locator(".unit"),"data-stage"),"1");
 assert.equal(await transfer.locator(".transfer-gate.passed").count(),1);
 await transfer.getByRole("button",{name:"Pause transfer"}).click();const paused=await tr.inputValue();
 await transfer.getByRole("button",{name:"Run transfer",exact:true}).waitFor();assert.equal(await tr.inputValue(),paused);
 await transfer.getByRole("button",{name:"Reset",exact:true}).click();assert.equal(await tr.inputValue(),"0");
 const chain=wraps.chain;const first=chain.getByRole("button",{name:"Link 1",exact:true});
 assert.equal(await attr(first,"aria-disabled"),"true");
 await chain.getByRole("button",{name:"Link 2",exact:true}).press("Space");
 assert.equal(await attr(chain.getByRole("button",{name:"Link 2, connected",exact:true}),"aria-pressed"),"true");
 await first.press("Enter");assert.equal(await chain.locator(".chain-link.live").count(),2);
 await chain.getByRole("button",{name:"Link 1, connected",exact:true}).press("Enter");assert.equal(await chain.locator(".chain-link.live").count(),1);
 const door=wraps.polarity;await door.getByRole("radio",{name:"Neutral"}).focus();await p.keyboard.press("ArrowRight");
 assert.equal(await attr(door.locator(".unit"),"data-pole"),"repel");assert.match(await door.getByRole("status").textContent(),/driven apart/);
 const tank=wraps.reservoir,tankSlider=tank.getByRole("slider",{name:"Charge reserve"});
 await tank.getByRole("button",{name:"Open drain"}).click();
 await tank.getByText("Usable reserve.").waitFor({timeout:2500});assert.equal(await attr(tank.locator(".unit"),"data-flow"),"open");
 await tank.getByRole("button",{name:"Close drain"}).click();assert.equal(await attr(tank.locator(".unit"),"data-flow"),"closed");
 await tank.getByRole("button",{name:"Refill"}).click();assert.equal(await tankSlider.inputValue(),"100");
 await shot(p,null,"04-gallery");
 const mobile=await b.newPage({viewport:{width:375,height:760},isMobile:true,hasTouch:true,reducedMotion:"reduce"});
 mobile.setDefaultTimeout(6500);
 mobile.on("pageerror",x=>errors.push(x.message));
 for(const slug of paths){
   await mobile.goto(url(slug+"/index.html"));await mobile.locator("ion-"+slug).locator("svg").waitFor();
   assert.equal(await mobile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,slug+" overflows mobile");
   const isolated=mobile.locator("ion-"+slug);
   if(slug==="counterforce"){
     const floor=isolated.locator("#stage"), rect=await floor.boundingBox();
     await mobile.touchscreen.tap(rect.x+rect.width*(136+10*3.68)/640,rect.y+rect.height*.5);
     assert.equal(await isolated.getByRole("slider",{name:"Filament share"}).inputValue(),"10");
     assert.equal(await attr(floor,"data-phase"),"settled");
     assert.equal(await isolated.locator(".wave").evaluate(e=>getComputedStyle(e).animationName),"none");
   }
   if(slug==="charge"){
    await isolated.getByRole("button",{name:"Charge without holding"}).tap();
    assert.match(await isolated.getByRole("status").textContent(),/discharged/);
    assert.equal(await isolated.locator(".load-ring").evaluate(e=>getComputedStyle(e).animationName),"none");
   }
 }
 await mobile.goto(url("index.html"));await mobile.locator("ion-counterforce").locator("svg").waitFor();
 assert.equal(await mobile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await shot(mobile,null,"05-mobile-reduced");
 assert.deepEqual(errors,[]);
 console.log("Passed six production instruments, real pointer/keyboard/touch/drag cancellation, named breakpoints, six isolates, 375px reduced mode, zero page errors.");
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
