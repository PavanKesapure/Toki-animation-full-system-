import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath: process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1148/chrome-linux/headless_shell', args:['--no-sandbox']});
const p = await b.newPage();
p.on('console', m => console.log('CONSOLE', m.type(), m.text()));
p.on('pageerror', e => console.log('PAGEERROR', e.message));
await p.goto('file:///home/hatch/workspace/animation-studio/episodes/blinking-v2-demo/blinking-v2-demo.html');
await new Promise(r=>setTimeout(r,800));
console.log(await p.evaluate(()=>({tl: !!(window.__timelines&&window.__timelines.main), dur: window.__timelines?.main?.duration()})));
await b.close();
