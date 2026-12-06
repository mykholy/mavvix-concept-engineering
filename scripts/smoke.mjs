import assert from 'node:assert/strict';
import {seed} from '../lib/seed.mjs';
const base=process.env.SMOKE_URL||'http://127.0.0.1:3000';
const paths=['','about','services','projects','trading','insights','contact','quote','privacy',...seed.services.map(x=>'services/'+x.id),...seed.projects.map(x=>'projects/'+x.id),...seed.articles.map(x=>'insights/'+x.id)];
let count=0;for(const lang of ['ar','en'])for(const p of paths){const url=`${base}/${lang}${p?'/'+p:''}`;const r=await fetch(url);assert.equal(r.status,200,url);const html=await r.text();assert.match(html,new RegExp(`lang="${lang}"`));assert.match(html,/<h1>/);count++;}
for(const p of ['/site.css','/site.js','/admin.js','/media/logo.png','/admin'])assert.equal((await fetch(base+p)).status,200,p);
assert.equal((await fetch(base+'/api/admin/content')).status,401);assert.equal((await fetch(base+'/en/projects/not-found')).status,404);
console.log(`Smoke passed: ${count} bilingual pages, static assets, admin and 404`);
