// TwinDesk — GPL-3.0, see LICENSE. Browser fixture: real renderer, simulated phone IPC.
// Run with PLAYWRIGHT_MODULE pointing to an installed Playwright package.
// Optional CHROME_PATH chooses an existing Chromium/Chrome executable.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '../..');
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const server = http.createServer((req,res) => {
  const url = new URL(req.url, 'http://localhost');
  const name = url.pathname;
  const file = path.resolve(root, '.' + name);
  if (!file.startsWith(root + path.sep) || !/^\/(mac|shared)\//.test(name) || !mime[path.extname(file)]) {
    res.writeHead(404); res.end(); return;
  }
  fs.readFile(file, (error,data) => {
    if(error) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, {'Content-Type':mime[path.extname(file)]}); res.end(data);
  });
});
(async () => {
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
  const browser = await chromium.launch({headless:true,chromiumSandbox:true,...(process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH}: {})});
  try {
    const page = await browser.newPage({viewport:{width:900,height:460}});
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(() => {
      window.testMessages = [];
      window.testCallbacks = {};
      window.phoneview = {
        on(name,fn) { window.testCallbacks[name]=fn; },
        send(message) { window.testMessages.push(message); },
        drop() {},
      };
    });
    const address = 'http://127.0.0.1:'+server.address().port+'/mac/phoneview.html?kind=app&title=Head+Soccer&language=vi&keymapProfile=';
    const open = async (profile) => {
      await page.goto(address+profile);
      await page.locator('#b-keymap').waitFor();
      await page.evaluate(() => {
        const canvas=document.getElementById('screen');canvas.width=800;canvas.height=400;
        window.testCallbacks.size({width:800,height:400});
        window.testMessages.length=0;
      });
    };
    const events = () => page.evaluate(() => window.testMessages.filter(x=>x.t==='touch'&&(x.action===0||x.action===1)));
    await open('test.soccer');
    assert.equal(await page.locator('#b-keymap').textContent(),'Gán phím');
    assert.equal(await page.locator('#b-gamekeys').textContent(),'Chơi game');
    assert.equal(await page.locator('#b-gamekeys').getAttribute('aria-pressed'),'false');
    await page.keyboard.press('F9');
    assert.equal(await page.locator('#b-keymap').getAttribute('aria-pressed'),'true');
    const b = await page.locator('#screen').boundingBox();
    await page.mouse.click(b.x+b.width*.1,b.y+b.height*.9);
    await page.keyboard.press('a');
    await page.mouse.click(b.x+b.width*.9,b.y+b.height*.9);
    await page.keyboard.press('Space');
    assert.equal(await page.locator('.keymap-marker').count(),2);
    assert.deepEqual(await events(),[],'editing does not touch Android');
    await page.keyboard.press('Escape');
    await page.keyboard.press('a');
    assert.ok(await page.evaluate(()=>window.testMessages.some(m=>m.t==='key'&&m.code==='KeyA'&&m.down)), 'regular keyboard unchanged');
    await page.keyboard.press('F8');
    await page.keyboard.down('a');
    await page.keyboard.down('Space');
    let down=await events();
    assert.equal(down.length,2);assert.notEqual(down[0].pointer,down[1].pointer);
    assert.ok(Math.abs(down[0].x-80)<=2&&Math.abs(down[0].y-360)<=2);
    assert.ok(Math.abs(down[1].x-720)<=2&&Math.abs(down[1].y-360)<=2);
    await page.keyboard.up('a');
    await page.keyboard.up('Space');
    let all=await events();assert.equal(all.length,4);
    assert.equal(all[2].action,1);assert.equal(all[2].pointer,down[0].pointer);
    assert.equal(all[3].action,1);assert.equal(all[3].pointer,down[1].pointer);
    await page.keyboard.press('F10');
    assert.equal(await page.locator('.keymap-overlay').isVisible(),false);
    await page.keyboard.press('F10');
    assert.equal(await page.locator('.keymap-overlay').isVisible(),true);
    await page.keyboard.down('a');
    await page.evaluate(()=>window.dispatchEvent(new Event('blur')));
    all=await events();assert.equal(all.at(-1).action,1);assert.equal(all.at(-1).pointer,all.at(-2).pointer);
    await page.keyboard.up('a');
    await page.keyboard.press('F8');
    await open('test.soccer');
    assert.equal(await page.locator('#b-gamekeys').getAttribute('aria-pressed'),'false');
    await page.keyboard.press('F9');
    assert.equal(await page.locator('.keymap-marker').count(),2,'profile survives reload');
    if(process.env.KEYMAP_SCREENSHOT) await page.screenshot({path:process.env.KEYMAP_SCREENSHOT});
    await open('test.other');
    await page.keyboard.press('F9');
    assert.equal(await page.locator('.keymap-marker').count(),0,'profile isolated by app package');
    assert.deepEqual(errors,[]);
    console.log('phone-keymap-browser: real renderer, Vietnamese UI, edit, multi-touch events, F8/F9/F10, blur, reload and profile isolation PASS (simulated Android IPC)');
  } finally {
    await browser.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1;}).finally(()=>server.close());
