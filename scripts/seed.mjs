import {db,seedDatabase,getContent} from '../lib/db.mjs';
try { seedDatabase(); const content=getContent(); console.log(JSON.stringify({status:'ready',collections:Object.fromEntries(Object.entries(content).map(([k,v])=>[k,Array.isArray(v)?v.length:Object.keys(v).length])),leads:Number(db.prepare('SELECT count(*) AS n FROM leads').get().n)},null,2)); } finally {db.close();}
