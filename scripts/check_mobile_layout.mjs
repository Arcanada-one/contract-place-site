// Mobile layout check for contract.place (P0 mobile, 2026-12-15). Not a CI step: the runners have no browser.
// Usage: PLAYWRIGHT_CORE_DIR=<dir holding node_modules/playwright-core> node scripts/check_mobile_layout.mjs \
//          <public dir | --live> <screenshot dir> <comma-separated paths> [360x800,390x844]
// Serves a local public/ tree (or the live site with --live) in headless Chromium and fails on horizontal overflow,
// an empty cover placeholder, a header control under 44x44 px, more than five header controls under 640 px, or a
// journal headline narrower than the viewport minus 60 px. Overflow is compared with the configured width
// (isMobile:false), so a widened layout viewport cannot hide it.
import {createRequire} from 'module';import fs from 'fs';import path from 'path';
const require=createRequire(path.join(process.env.PLAYWRIGHT_CORE_DIR||process.cwd(),'/'));const {chromium}=require('playwright-core');
const root=process.argv[2], out=process.argv[3], pages=process.argv[4].split(','), sizes=(process.argv[5]||'360x800,390x844').split(',').map(s=>s.split('x').map(Number));
const live=root==='--live';
const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2','.ttf':'font/ttf','.xml':'application/xml','.png':'image/png','.jpg':'image/jpeg'};
const b=await chromium.launch();const res=[];let fail=0;
for(const [w,h] of sizes) for(const theme of ['light','dark']) for(const p of pages){
  const ctx=await b.newContext({viewport:{width:w,height:h},colorScheme:theme,hasTouch:true});
  if(!live) await ctx.route('**/*',async r=>{const u=new URL(r.request().url());if(u.hostname!=='contract.place')return r.abort();
    let f=path.join(root,decodeURIComponent(u.pathname));if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');
    if(!fs.existsSync(f))return r.fulfill({status:404,body:'nf'});r.fulfill({status:200,contentType:types[path.extname(f)]||'application/octet-stream',body:fs.readFileSync(f)})});
  else await ctx.route('**/*',r=>{const u=new URL(r.request().url());return u.hostname==='contract.place'?r.continue():r.abort()});
  const pg=await ctx.newPage();await pg.goto('https://contract.place'+p,{waitUntil:'networkidle'});
  await pg.evaluate(()=>document.fonts.ready);
  const nb=pg.getByRole('button',{name:/Necessary only|Только необходимые|仅必要/});if(await nb.count())await nb.first().click();await pg.waitForTimeout(250);
  const m=await pg.evaluate((W)=>{const vis=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'};
    const hdr=document.querySelector('.header-inner');const ctl=[...hdr.querySelectorAll('a,button')].filter(vis).filter(e=>!e.parentElement.closest('a,button')).map(e=>{const r=e.getBoundingClientRect();return {c:(e.className.toString().split(' ')[0]||e.tagName),x:Math.round(r.left),w:Math.round(r.width),h:Math.round(r.height)}});
    const over=[...document.querySelectorAll('body *')].filter(vis).filter(e=>e.getBoundingClientRect().right>W+0.5&&!e.closest('[aria-hidden=true],.consent-banner')).filter(e=>{let a=e.parentElement;while(a){const s=getComputedStyle(a);if(/(auto|scroll|hidden|clip)/.test(s.overflowX))return false;a=a.parentElement}return true}).slice(0,4).map(e=>e.tagName+'.'+e.className.toString().slice(0,30)+':'+Math.round(e.getBoundingClientRect().right));
    const h2=[...document.querySelectorAll('.journal-entry h2')].filter(vis).slice(0,3).map(e=>Math.round(e.getBoundingClientRect().width));
    const empty=[...document.querySelectorAll('.journal-thumb-empty')].length, thumbs=[...document.querySelectorAll('.journal-thumb')].filter(vis).length;
    const first=document.querySelector('.journal-entry');
    return {sw:document.documentElement.scrollWidth,ctl,over,h2,empty,thumbs,firstTop:first?Math.round(first.getBoundingClientRect().top):null}},w);
  const ok=m.sw<=w&&m.over.length===0&&m.empty===0&&m.ctl.every(c=>c.w>=44&&c.h>=44)&&(w>=640||m.ctl.length<=5)&&(w>=640||m.h2.length===0||Math.min(...m.h2)>=w-60);
  if(!ok)fail++;res.push({ok,w,theme,p,sw:m.sw,n:m.ctl.length,ctl:m.ctl.map(c=>c.c+'@'+c.x+'/'+c.w+'x'+c.h).join(' '),over:m.over,h2:m.h2,thumbs:m.thumbs,firstTop:m.firstTop});
  await pg.screenshot({path:`${out}/${w}-${theme}-${p.replace(/\//g,'_')}.png`});
  if(w<640&&theme==='light'&&p.endsWith('/journal/')){await pg.click('.mobile-menu');await pg.waitForTimeout(250);const loc=pg.locator('.drawer-settings a[data-locale]:visible, .drawer-settings [hreflang]:visible');res.push({drawer_locales:await loc.count(),w,p})}
  await ctx.close();}
await b.close();for(const r of res)console.log(JSON.stringify(r));console.log(fail?`FAIL ${fail}`:'PASS');process.exit(fail?1:0);
