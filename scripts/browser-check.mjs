import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const base=process.env.SMOKE_URL||'http://127.0.0.1:3000';
const browser=await chromium.launch({headless:true});
try {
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
 const page=await browser.newPage();await page.goto(base+'/en/projects');await page.locator('[data-filter="supply"]').click();assert.ok(await page.locator('[data-role="management"]:visible').count()===0);await page.locator('#project-search').fill('zzzz-no-project');await page.locator('#empty-projects').waitFor();
 await page.goto(base+'/en/quote');const form=page.locator('#quote-form');for(const [key,value] of Object.entries({name:'QA Test',company:'CI Test Company',email:'test@example.com',phone:'+201000000000',location:'Cairo',message:'Browser QA test only'}))await form.locator(`[name=${key}]`).fill(value);await form.locator('[name=service]').selectOption('peb');await form.locator('[name=consent]').check();await form.locator('button[type=submit]').click();await page.locator('#form-result').filter({hasText:/received/i}).waitFor();
 await page.goto(base+'/admin');await page.locator('[name=password]').fill(process.env.ADMIN_PASSWORD);await page.locator('#login-form button').click();await page.locator('#admin-nav button').first().waitFor();for(const width of [320,375,390,768,1024,1440]){await page.setViewportSize({width,height:900});await page.goto(base+'/admin');await page.locator('#admin-nav button').first().waitFor();assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),`Studio dashboard overflow at ${width}`);await page.getByRole('button',{name:'المقالات',exact:true}).click();await page.locator('.rich-area').first().waitFor({state:'attached'});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),`Studio editor overflow at ${width}`);}
 console.log('Browser checks passed: AR/EN, 320/375/390/414/768/1024/1280/1440, navigation, slider, filters, quote and admin editor');
} finally {await browser.close();}
