import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const base=process.env.SMOKE_URL||'http://127.0.0.1:3000';
const browser=await chromium.launch({headless:true});
try {

 // Real mobile viewport regression: detect page zoom-out from offscreen RTL elements.
 for(const width of [320,360,375,390,414])for(const lang of ['ar','en']){
  const mobile=await browser.newPage({viewport:{width,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  try{
   for(const route of ['', '/contact','/quote']){
    await mobile.goto(base+'/'+lang+route);
    await mobile.evaluate(()=>document.fonts.ready);
    const layout=await mobile.evaluate(()=>{
     const vw=document.documentElement.clientWidth;
     const honey=document.querySelector('.honeypot')?.getBoundingClientRect();
     return {vw,scroll:document.documentElement.scrollWidth,body:document.body.scrollWidth,visual:visualViewport.width,scale:visualViewport.scale,honey:honey?{left:honey.left,right:honey.right}:null,offenders:[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&(r.left < -2||r.right > vw+2)&&getComputedStyle(e).position!=='fixed'}).slice(0,12).map(e=>({tag:e.tagName,cls:String(e.className),left:e.getBoundingClientRect().left,right:e.getBoundingClientRect().right}))};
    });
    assert.ok(layout.scroll<=width+2&&layout.body<=width+2&&Math.abs(layout.visual-width)<=2&&Math.abs(layout.scale-1)<0.02,JSON.stringify({width,lang,route,...layout}));
    if(layout.honey)assert.ok(layout.honey.left>=-1&&layout.honey.right<=width+1,JSON.stringify(layout));
    console.log('Mobile viewport OK',lang,route||'/',width,layout.scroll,layout.scale);
   }
  }finally{await mobile.close()}
 }

 for(const width of [320,375,390,414,768,1024,1280,1440])for(const lang of ['ar','en']){
  const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(`${base}/${lang}`);await page.locator('h1').first().waitFor();
  assert.equal(await page.locator('.hero-slide').count(),3);await page.locator('[data-next]').click();assert.equal(await page.locator('.hero-slide.active').count(),1);assert.equal(await page.locator('[data-slide]').nth(1).getAttribute('aria-pressed'),'true');
  assert.equal(await page.locator('.float-contact').count(),1);
  if(width<=1240){await page.locator('#menu-toggle').click();assert.equal(await page.locator('#menu-toggle').getAttribute('aria-expanded'),'true');await page.locator('.nav-service-toggle').click();assert.equal(await page.locator('.nav-service-toggle').getAttribute('aria-expanded'),'true');assert.ok(await page.locator('#nav-solutions a:visible').count()>0);await page.keyboard.press('Escape');assert.equal(await page.locator('#menu-toggle').getAttribute('aria-expanded'),'false');}
  for(const path of ['','/about','/projects','/projects/coca-cola','/services','/services/peb','/trading','/insights','/insights/peb-guide','/contact','/quote','/privacy']){await page.goto(`${base}/${lang}${path}`);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),`${lang} ${width} ${path} overflow`);}
  assert.deepEqual(errors,[]);await page.close();
 }
 const page=await browser.newPage();await page.goto(base+'/en/services/peb');await page.locator('[data-dimensions="100,50"]').click();assert.equal((await page.locator('#area-result').textContent()).trim(),'5,000');assert.equal((await page.locator('#perimeter-result').textContent()).trim(),'300 m');await page.locator('#length').fill('0');assert.equal(await page.locator('#calc-link').getAttribute('aria-disabled'),'true');await page.locator('[data-dimensions="100,50"]').click();await page.locator('#calc-link').click();assert.equal(await page.locator('[name=area]').inputValue(),'5000');assert.equal(await page.locator('[name=service]').inputValue(),'peb');await page.locator('[name=message]').fill('Test project');assert.equal((await page.locator('[data-message-count]').textContent()).trim(),'12 / 4000');await page.goto(base+'/en/projects');await page.locator('[data-filter="supply"]').click();assert.ok(await page.locator('[data-role="management"]:visible').count()===0);await page.locator('#project-search').fill('zzzz-no-project');await page.locator('#empty-projects').waitFor();
 await page.goto(base+'/en/quote');const form=page.locator('#quote-form');for(const [key,value] of Object.entries({name:'QA Test',company:'CI Test Company',email:'test@example.com',phone:'+201000000000',location:'Cairo',message:'Browser QA test only'}))await form.locator(`[name=${key}]`).fill(value);await form.locator('[name=service]').selectOption('peb');await form.locator('[name=consent]').check();await form.locator('button[type=submit]').click();await page.locator('#form-result').filter({hasText:/received/i}).waitFor();
 await page.goto(base+'/admin');await page.locator('[name=password]').fill(process.env.ADMIN_PASSWORD);await page.locator('#toggle-password').click();assert.equal(await page.locator('[name=password]').getAttribute('type'),'text');await page.locator('#toggle-password').click();await page.locator('#login-form button[type=submit]').click();await page.locator('#admin-nav button').first().waitFor();await page.locator('#studio-nav-search').fill('المقالات');assert.equal(await page.locator('#admin-nav button:visible').count(),1);await page.locator('#studio-nav-search').fill('');await page.getByRole('button',{name:'مكتبة الوسائط',exact:true}).first().click();await page.getByRole('searchbox',{name:'البحث في مكتبة الوسائط'}).fill('zzzz-no-image');await page.getByText('لا توجد ملفات مطابقة.').waitFor();for(const width of [320,375,390,768,1024,1440]){await page.setViewportSize({width,height:900});await page.goto(base+'/admin');await page.locator('#admin-nav button').first().waitFor();assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),`Studio dashboard overflow at ${width}`);await page.getByRole('button',{name:'المقالات',exact:true}).click();await page.locator('.rich-area').first().waitFor({state:'attached'});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),`Studio editor overflow at ${width}`);}
 console.log('Browser checks passed: AR/EN, 320/375/390/414/768/1024/1280/1440, navigation, slider, filters, quote and admin editor');
} finally {await browser.close();}
