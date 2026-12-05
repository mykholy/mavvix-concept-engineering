import {DatabaseSync} from 'node:sqlite';
import {mkdirSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {seed} from './seed.mjs';
const path=process.env.SQLITE_PATH||resolve('data/concept.sqlite');
mkdirSync(dirname(path),{recursive:true});
export const db=new DatabaseSync(path);
db.exec(`PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS content (key TEXT PRIMARY KEY,value TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS leads (id INTEGER PRIMARY KEY AUTOINCREMENT,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,data TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'new');
CREATE TABLE IF NOT EXISTS media (id INTEGER PRIMARY KEY AUTOINCREMENT,path TEXT NOT NULL UNIQUE,mime TEXT NOT NULL,created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS audit (id INTEGER PRIMARY KEY,action TEXT NOT NULL,created_at TEXT DEFAULT CURRENT_TIMESTAMP);`);
function transaction(fn){db.exec('BEGIN IMMEDIATE');try{const r=fn();db.exec('COMMIT');return r;}catch(e){db.exec('ROLLBACK');throw e;}}
const defaults=(base,old)=>{if(old===undefined)return structuredClone(base);if(base&&old&&typeof base==='object'&&typeof old==='object'&&!Array.isArray(base)&&!Array.isArray(old)){const out={...old};for(const [key,value] of Object.entries(base))out[key]=defaults(value,Object.hasOwn(old,key)?old[key]:undefined);return out;}return old;};
export function seedDatabase(){return transaction(()=>{let inserted=0,migrated=false;const insert=db.prepare('INSERT OR IGNORE INTO content VALUES (?,?)');for(const [k,v] of Object.entries(seed))inserted+=Number(insert.run(k,JSON.stringify(v)).changes);const row=db.prepare('SELECT value FROM content WHERE key=?').get('settings');const old=JSON.parse(row.value);const merged=defaults(seed.settings,old);if(!Array.isArray(old.slides)){merged.slides=structuredClone(seed.settings.slides);for(const [key,legacy] of Object.entries({title:'heroTitle',description:'heroText',image:'heroImage',eyebrow:'heroEyebrow'}))if(old[legacy]!=null)merged.slides[0][key]=old[legacy];const order=Array.isArray(old.sectionOrder)?old.sectionOrder:[];merged.sectionOrder=[...order,...seed.settings.sectionOrder.filter(x=>!order.includes(x))];}const value=JSON.stringify(merged);if(value!==row.value){db.prepare('UPDATE content SET value=? WHERE key=?').run(value,'settings');migrated=true;}return {inserted,migrated};});}
seedDatabase();
export function getContent(){return Object.fromEntries(db.prepare('SELECT * FROM content').all().map(r=>[r.key,JSON.parse(r.value)]));}
export function saveContent(k,v){if(!Object.hasOwn(seed,k))throw Error('Unknown collection');transaction(()=>{db.prepare('UPDATE content SET value=? WHERE key=?').run(JSON.stringify(v),k);db.prepare('INSERT INTO audit(action) VALUES (?)').run('update '+k);});}
