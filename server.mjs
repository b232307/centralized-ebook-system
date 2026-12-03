import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {randomBytes, createCipheriv, createDecipheriv, randomUUID} from 'node:crypto';
import {mkdirSync, readFileSync, writeFileSync, existsSync} from 'node:fs';
import {readFile} from 'node:fs/promises';
import {join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {books, getBookById} from './src/books.ts';
import {createBookChunks} from './src/bookChunks.ts';
const root=fileURLToPath(new URL('.',import.meta.url));
const rate=b=>{const [a,c='']=b.pricePerHour.split('.');return ((BigInt(a)*10n**18n+BigInt(c.padEnd(18,'0')))/3600n).toString()};
const err=(status,message)=>Object.assign(new Error(message),{status});
const metadata=books.map(({pages,...b})=>b);
export function createApp(dataDir=join(root,'data')) {
 mkdirSync(dataDir,{recursive:true,mode:0o700});
 const keyPath=join(dataDir,'key.bin');
 if(!existsSync(keyPath)) writeFileSync(keyPath,randomBytes(32),{mode:0o600});
 const key=readFileSync(keyPath);
 const db=new DatabaseSync(join(dataDir,'sessions.sqlite'));
 db.exec(`CREATE TABLE IF NOT EXISTS sessions(id TEXT PRIMARY KEY, book TEXT NOT NULL, size INTEGER NOT NULL, status TEXT NOT NULL, flow TEXT NOT NULL, started INTEGER, elapsed INTEGER NOT NULL DEFAULT 0)`);
 const get=db.prepare('SELECT * FROM sessions WHERE id=?');
 const directory=(b,s)=>join(dataDir,b.id,String(s));
 function register(b,s){
  const dir=directory(b,s);mkdirSync(dir,{recursive:true});
  const chunks=createBookChunks(b,s);
  const manifest={version:2,type:'centralized-encrypted-book-manifest',encryption:'aes-256-gcm',bookId:b.id,title:b.title,author:b.author,pricePerHour:b.pricePerHour,totalPages:b.totalPages,totalChunks:chunks.length,pagesPerChunk:s,chunks:[]};
  for(const c of chunks){const payload={version:1,type:'book-chunk',bookId:b.id,title:b.title,author:b.author,...c};const iv=randomBytes(12);const cipher=createCipheriv('aes-256-gcm',key,iv);cipher.setAAD(Buffer.from(`${b.id}:${s}:${c.chunkIndex}`));const ciphertext=Buffer.concat([cipher.update(JSON.stringify(payload),'utf8'),cipher.final()]);writeFileSync(join(dir,`${c.chunkIndex}.json`),JSON.stringify({iv:iv.toString('base64'),tag:cipher.getAuthTag().toString('base64'),ciphertext:ciphertext.toString('base64')}));manifest.chunks.push({chunkIndex:c.chunkIndex,startPage:c.startPage,endPage:c.endPage,cid:String(c.chunkIndex)});}
  writeFileSync(join(dir,'manifest.json'),JSON.stringify(manifest));return manifest;
 }
 for(const b of books) for(const s of [1,2,5]) if(!existsSync(join(directory(b,s),'manifest.json'))) register(b,s);
 const server=createServer(async(req,res)=>{
  const send=(status,obj)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(obj))};
  try{
   const url=new URL(req.url,'http://localhost'); const path=url.pathname;
   if(req.method==='GET' && ['/', '/app.js','/style.css'].includes(path)){const name=path==='/'?'index.html':path.slice(1);res.writeHead(200,{'Content-Type':name.endsWith('.js')?'text/javascript':name.endsWith('.css')?'text/css':'text/html; charset=utf-8','Cache-Control':'no-store'});res.end(await readFile(join(root,'public',name)));return;}
   if(req.method==='GET'&&path==='/api/books')return send(200,metadata);
   if(req.method!=='POST')throw err(404,'Not found');
   let raw='';for await(const part of req){raw+=part;if(raw.length>65536)throw err(413,'Request too large');}let body;try{body=JSON.parse(raw)}catch{throw err(400,'Invalid JSON')}
   const b=getBookById(body.bookId);const s=Number(body.size);if(!b||![1,2,5].includes(s))throw err(400,'Invalid book or chunk size');
   if(path==='/api/manifest')return send(200,JSON.parse(await readFile(join(directory(b,s),'manifest.json'),'utf8')));
   if(path==='/api/start'){const id=randomUUID();db.prepare('INSERT INTO sessions VALUES(?,?,?,?,?,?,0)').run(id,b.id,s,'active',rate(b),Date.now());return send(200,{id,flowRate:rate(b)});}
   const row=get.get(body.sessionId??'');if(!row||row.book!==b.id||row.size!==s)throw err(403,'Invalid session');
   if(path==='/api/session'){
    const action=body.action;let elapsed=row.elapsed+(row.status==='active'?Math.max(0,Date.now()-row.started):0);let status=row.status,flow=row.flow,started=row.started;
    if(action==='pause'&&status==='active'){status='paused';flow='0';started=null;}
    else if(action==='resume'&&status==='paused'){status='active';flow=rate(b);started=Date.now();}
    else if(action==='end'&&status!=='ended'){status='ended';flow='0';started=null;}
    else if(action==='rate'&&status==='active'&&typeof body.flowRate==='string'&&/^\d{1,30}$/.test(body.flowRate)){flow=body.flowRate;started=Date.now();}
    else throw err(409,'Invalid transition');
    db.prepare('UPDATE sessions SET status=?,flow=?,started=?,elapsed=? WHERE id=?').run(status,flow,started,elapsed,row.id);return send(200,{status,flowRate:flow,elapsedMs:elapsed});
   }
   if(path==='/api/chunk'){
    const t=performance.now();if(row.status!=='active'||row.started===null||row.flow!==rate(b))throw err(403,'Payment or session invalid');const accessMs=performance.now()-t;
    const i=body.chunkIndex;if(!Number.isInteger(i)||i<0||i>=Math.ceil(b.totalPages/s))throw err(400,'Invalid chunk');
    const a=performance.now();const enc=JSON.parse(await readFile(join(directory(b,s),`${i}.json`),'utf8'));const storageMs=performance.now()-a;
    // Recheck after asynchronous file access so a pause cannot authorize a pending read.
    const r=get.get(row.id);if(r.status!=='active'||r.flow!==rate(b))throw err(403,'Payment or session invalid');
    const d=performance.now();const decipher=createDecipheriv('aes-256-gcm',key,Buffer.from(enc.iv,'base64'));decipher.setAAD(Buffer.from(`${b.id}:${s}:${i}`));decipher.setAuthTag(Buffer.from(enc.tag,'base64'));const chunk=JSON.parse(Buffer.concat([decipher.update(Buffer.from(enc.ciphertext,'base64')),decipher.final()]).toString('utf8'));const decryptMs=performance.now()-d;
    if(chunk.bookId!==b.id||chunk.chunkIndex!==i||chunk.type!=='book-chunk')throw err(500,'Integrity error');
    return send(200,{chunk,server:{accessMs,storageMs,decryptMs}});
   }
   throw err(404,'Not found');
  }catch(e){if(!e.status)console.error(e);send(e.status??500,{error:e.status?e.message:'Internal server error'});}
 });server.on('close',()=>db.close());return server;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){const port=Number(process.env.PORT??3001);createApp().listen(port,process.env.HOST??'127.0.0.1',()=>console.log(`http://${process.env.HOST??'127.0.0.1'}:${port}`));}
