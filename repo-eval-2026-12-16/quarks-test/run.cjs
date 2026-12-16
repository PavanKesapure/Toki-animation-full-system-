const {chromium}=require('/home/hatch/workspace/ricksclips-style/blender/node_modules/playwright-core');
const crypto=require('crypto');const fs=require('fs');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader']});
 for(const name of ['frame-a.png','frame-b.png']){
  const page=await browser.newPage({viewport:{width:960,height:540}});
  page.on('console',m=>console.log('console',m.text())); page.on('pageerror',e=>console.log('PAGEERROR',e.message));
  const t0=Date.now();
  await page.goto('http://127.0.0.1:8931/index.html');
  await page.waitForFunction(()=>window.__done,{timeout:30000});
  const sim=await page.evaluate(()=>window.__simMs);
  const buf=await page.screenshot({path:'/home/hatch/workspace/animation-studio/repo-eval-2026-12-16/quarks-test/'+name});
  console.log(name,'sha256',crypto.createHash('sha256').update(buf).digest('hex').slice(0,16),'simMs',sim.toFixed(1),'wallMs',Date.now()-t0,'bytes',buf.length);
  await page.close();
 }
 await browser.close();
})();
