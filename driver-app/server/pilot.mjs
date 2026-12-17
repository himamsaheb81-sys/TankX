import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {createHash,timingSafeEqual,randomUUID} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';

const digest=s=>createHash('sha256').update(s).digest();
const cleanId=s=>typeof s==='string'&&/^[A-Za-z0-9_-]{1,80}$/.test(s);
const kinds=new Set(['heartbeat','tamper','fuel_drop','low_battery','sensor_fault']);
const states=new Set(['not_requested','queued','stored','failed']);
const bounded=(v,lo,hi)=>Number.isFinite(v)&&v>=lo&&v<=hi;
const optional=(v,lo,hi)=>v===null||bounded(v,lo,hi);
const extra=(v,lo,hi)=>v===undefined||optional(v,lo,hi);
const iso=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,3})?Z$/.test(s)?Date.parse(s):NaN;
const actualTime=(s,now)=>{const t=iso(s);return bounded(t,now-24*3600*1000,now+5000)?t:null;};
function packet(p,now){
 if(!p||p.schemaVersion!==1||!cleanId(p.deviceId)||!cleanId(p.eventId)||!kinds.has(p.eventKind)||!states.has(p.captureState))return null;
 const t=actualTime(p.observedAt,now);
 if(t===null)return null;
 for(const k of ['fuelValid','gpsFix','batteryLow','sensorFault','sdReady','alarmLatched'])if(typeof p[k]!=='boolean')return null;
 if(p.fuelValid?!bounded(p.fuelPercent,0,100):p.fuelPercent!==null)return null;
 if(!optional(p.batteryMilliVolts,0,60000)||!extra(p.temperatureC,-50,150)||!extra(p.vibrationHz,0,5000)||!extra(p.fuelDropPct,0,100))return null;
 if(['tamperSwitch','powerCut'].some(k=>p[k]!==undefined&&p[k]!==null&&typeof p[k]!=='boolean'))return null;
 let position=null;
 if(p.gpsFix){
   if(!p.position||!bounded(p.position.latitude,-90,90)||!bounded(p.position.longitude,-180,180))return null;
   const tFix=actualTime(p.position.fixAt,now);
   if(tFix===null||tFix>t+5000)return null;
   if(!extra(p.position.speedKmh,0,350)||!extra(p.position.headingDeg,0,360))return null;
   position={latitude:p.position.latitude,longitude:p.position.longitude,fixAt:new Date(tFix).toISOString(),speedKmh:p.position.speedKmh??null,headingDeg:p.position.headingDeg??null};
 }else if(p.position!==null)return null;
 return {observedMillis:t, data:{
  eventId:p.eventId,deviceId:p.deviceId,observedAt:new Date(t).toISOString(),eventKind:p.eventKind,
  fuelValid:p.fuelValid,fuelPercent:p.fuelPercent,gpsFix:p.gpsFix,position,
  batteryMilliVolts:p.batteryMilliVolts,batteryLow:p.batteryLow,sensorFault:p.sensorFault,
  temperatureC:p.temperatureC??null,vibrationHz:p.vibrationHz??null,fuelDropPct:p.fuelDropPct??null,tamperSwitch:p.tamperSwitch??null,powerCut:p.powerCut??null,
  sdReady:p.sdReady,alarmLatched:p.alarmLatched,captureState:p.captureState
 }};
}

const files=new Map(['/index.html','/','/app.js','/device.js','/map.js','/live.js','/style.css','/device.css','/map.css','/live.css','/manifest.webmanifest','/app-icon.svg','/app-icon-192.png','/app-icon-512.png','/fleet','/fleet.html','/fleet.css','/fleet.mjs','/risk.mjs','/fleet-background.jpg','/vendor/leaflet.js','/vendor/leaflet.css'].map(path=>{
 const f=path==='/'?'/index.html':path==='/fleet'?'/fleet.html':path;
 const type=f.endsWith('.html')?'text/html':f.endsWith('.css')?'text/css':f.endsWith('.svg')?'image/svg+xml':f.endsWith('.png')?'image/png':f.endsWith('.jpg')?'image/jpeg':f.endsWith('.webmanifest')?'application/manifest+json':'text/javascript';
 return [path,[f.slice(1),type+(/\.(png|jpg)$/.test(f)?'':'; charset=utf-8')]];
}));
const LIMIT=4096;
const forbidden=new Set(['null','undefined']);
function endpointOrigin(s) {
 if(!s||forbidden.has(s))return null;
 const u=new URL(s);
 if(u.origin!==s||u.protocol!=='https:')throw Error('TANKX_WEB_ORIGIN must be an HTTPS origin, with no trailing slash.');
 return u.origin;
}
export function startPilot({deviceId,deviceKey,ownerKey,driverKey,fleetKey,adminKey,sourceMode='bench',dbPath=':memory:',webOrigin,now=Date.now,staleMs=30000,root=fileURLToPath(new URL('../dist/',import.meta.url))}={}){
 const keys=[deviceKey,ownerKey,driverKey];
 if(!cleanId(deviceId)||keys.some(k=>typeof k!=='string'||!/^[A-Za-z0-9_-]{32,128}$/.test(k))||new Set(keys).size!==3)throw Error('Set a device ID and three distinct, random keys (32+ characters).');
 if(!['bench','field'].includes(sourceMode))throw Error('Data mode must be bench or field.');
 for(const key of [fleetKey,adminKey])if(key!==undefined&&key!==''){
  if(typeof key!=='string'||!/^[A-Za-z0-9_-]{32,128}$/.test(key)||keys.includes(key))throw Error('Optional role keys must be distinct and random.');
  keys.push(key);
 }
 const roles=['device','owner','driver',...(fleetKey?['fleet']:[]),...(adminKey?['admin']:[])];
 const allowedOrigin=endpointOrigin(webOrigin), hashes=keys.map(digest);
 let streams=0;
 const db=new DatabaseSync(dbPath);
 db.exec(`CREATE TABLE IF NOT EXISTS packets (device TEXT NOT NULL, event TEXT NOT NULL, seen INTEGER NOT NULL, PRIMARY KEY(device,event));
 CREATE TABLE IF NOT EXISTS latest (device TEXT PRIMARY KEY, observed INTEGER NOT NULL, received INTEGER NOT NULL, payload TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS alerts (device TEXT NOT NULL, event TEXT NOT NULL, kind TEXT NOT NULL, observed INTEGER NOT NULL, ack INTEGER, PRIMARY KEY(device,event));`);
 const putPacket=db.prepare('INSERT OR IGNORE INTO packets VALUES(?,?,?)');
 const putLatest=db.prepare('INSERT INTO latest VALUES (?,?,?,?) ON CONFLICT(device) DO UPDATE SET observed=excluded.observed,received=excluded.received,payload=excluded.payload WHERE excluded.observed>=latest.observed');
 const putAlert=db.prepare('INSERT OR IGNORE INTO alerts VALUES (?,?,?,?,NULL)');
 const recentAlerts=db.prepare('SELECT event AS eventId,kind,observed,ack FROM alerts WHERE device=? ORDER BY observed DESC LIMIT 40');
 const readLatest=db.prepare('SELECT * FROM latest WHERE device=?');
 const ackAlert=db.prepare('UPDATE alerts SET ack=coalesce(ack,?) WHERE device=? AND event=?');
 const prunePackets=db.prepare('DELETE FROM packets WHERE seen < ?');
 const pruneAlerts=db.prepare('DELETE FROM alerts WHERE observed < ?');
 let nextPrune=0, windowStart=0, posts=0;
 const access=req=>{
  const h=req.headers.authorization||'';
  const match=/^Bearer ([A-Za-z0-9_-]{32,128})$/.exec(h);
  if(!match)return -1;
  const key=digest(match[1]);
  return hashes.findIndex(x=>timingSafeEqual(key,x));
 };
 const snapshot=(role,n)=>{
  const row=readLatest.get(deviceId), elapsed=row?Math.max(n-row.observed,n-row.received):Infinity;
  const fresh=!!row&&elapsed<=staleMs&&elapsed>=-5000;
  const data=fresh?JSON.parse(row.payload):null;
  if(data?.position&&n-iso(data.position.fixAt)>staleMs){data.position=null;data.gpsFix=false;}
  return {deviceId,role:roles[role],sourceMode,status:!row?'waiting':fresh?'receiving':'offline',lastSeen:row?new Date(row.received).toISOString():null,data,alerts:recentAlerts.all(deviceId)};
 };
 const readJson=req=>new Promise((yes,no)=>{
  let bytes=0, b=[];
  if(Number(req.headers['content-length'])>LIMIT){req.resume();no(413);return;}
  req.on('data',chunk=>{bytes+=chunk.length;if(bytes<=LIMIT)b.push(chunk);else {b=[];no(413);}});
  req.on('error',()=>no(400));
  req.on('end',()=>{try{yes(JSON.parse(Buffer.concat(b).toString('utf8')));}catch{no(400);}});
 });
 const server=createServer({requestTimeout:10000,headersTimeout:8000},async(req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');
  res.setHeader('Cache-Control','no-store');
  const send=(status,o)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(o));};
  const u=String(req.url||'').split('?')[0], method=req.method;
  const origin=req.headers.origin, allowed=origin===allowedOrigin&&!!allowedOrigin;
  if(allowed&&u.startsWith('/api/')){res.setHeader('Access-Control-Allow-Origin',allowedOrigin);res.setHeader('Vary','Origin');}
  if(method==='OPTIONS'&&u.startsWith('/api/')){
    if(!allowed){send(403,{error:'origin_not_allowed'});return;}
    res.writeHead(204,{'Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'Authorization, Content-Type','Access-Control-Max-Age':'600'}).end();return;
  }
  if(method==='GET'&&files.has(u)){
   const [name,type]=files.get(u);
   try{const content=readFileSync(resolve(root,name));res.writeHead(200,{'Content-Type':type,'Content-Security-Policy':"default-src 'self'; connect-src 'self' https:; script-src 'self'; style-src 'self'; img-src 'self' data: https://tile.openstreetmap.org; object-src 'none'; base-uri 'none'; frame-ancestors 'none'"}).end(content);}
   catch{send(404,{error:'not_found'});}return;
  }
  if(method==='GET'&&u==='/api/health'){send(200,{status:'online'});return;}
  const role=access(req), post=u==='/api/v1/telemetry'&&method==='POST';
  const read=u==='/api/v1/dashboard'&&method==='GET';
  const stream=u==='/api/v1/stream'&&method==='GET';
  const bench=sourceMode==='bench'&&method==='POST'&&/^\/api\/v1\/bench\/sample\/(normal|tamper|fuel_drop)$/.exec(u);
  const m=method==='POST'&&/^\/api\/v1\/alerts\/([A-Za-z0-9_-]{1,80})\/ack$/.exec(u);
  if(!post&&!read&&!stream&&!m&&!bench){send(404,{error:'not_found'});return;}
  if(role<0||(post&&role!==0)||((read||stream)&&role===0)||((m||bench)&&role!==1)){send(401,{error:'not_authorized'});return;}
  try{
    const n=now();
    if(stream){
     if(streams>=12){send(503,{error:'too_many_viewers'});return;}
     streams++;
     res.writeHead(200,{'Content-Type':'text/event-stream; charset=utf-8','Cache-Control':'no-store, no-transform','X-Accel-Buffering':'no'});
     let timer,expiry,closed=false;
     const release=()=>{if(closed)return;closed=true;clearInterval(timer);clearTimeout(expiry);streams--;};
     res.on('close',release);res.on('finish',release);
     const tick=()=>{if(closed)return;try{if(!res.write('data: '+JSON.stringify(snapshot(role,now()))+'\n\n'))res.end();}catch{res.end();}};
     timer=setInterval(tick,3000);expiry=setTimeout(()=>res.end(),90000);tick();return;
    }
    if(post||bench){
     if(post&&!/^application\/json(?:;|$)/i.test(req.headers['content-type']||'')){send(415,{error:'json_required'});return;}
     if(n-windowStart>=60000){windowStart=n;posts=0;}
     if(++posts>120){send(429,{error:'slow_down'});return;}
     const sample=bench?bench[1]:null;
     const payload=bench?{
      schemaVersion:1,deviceId,eventId:'bench-'+randomUUID(),observedAt:new Date(n).toISOString(),
      eventKind:sample==='normal'?'heartbeat':sample,fuelValid:true,fuelPercent:sample==='fuel_drop'?36:72,
      gpsFix:false,position:null,batteryMilliVolts:12300,batteryLow:false,sensorFault:false,sdReady:true,
      alarmLatched:sample!=='normal',captureState:'not_requested'
     }:await readJson(req);
     const parsed=packet(payload,now());
     if(!parsed||parsed.data.deviceId!==deviceId){send(400,{error:'invalid_telemetry'});return;}
     db.exec('BEGIN');
     try{
       const d=parsed.data, t=parsed.observedMillis;const {changes}=putPacket.run(deviceId,d.eventId,n);
       if(changes){
        putLatest.run(deviceId,t,n,JSON.stringify(d));
        if(d.eventKind!=='heartbeat')putAlert.run(deviceId,d.eventId,d.eventKind,t);
       }
       if(n>=nextPrune){prunePackets.run(n-2*86400000);pruneAlerts.run(n-30*86400000);nextPrune=n+3600000;}
       db.exec('COMMIT');
       send(changes?202:200,{accepted:!!changes,eventId:d.eventId});
     }catch(e){db.exec('ROLLBACK');throw e;}
     return;
    }
    if(m){const ack=ackAlert.run(n,deviceId,m[1]);send(ack.changes?200:404,{acknowledged:!!ack.changes});return;}
    send(200,snapshot(role,n));
  }catch(error){if(!res.writableEnded)send(typeof error==='number'?error:500,{error:'request_failed'});}
 });
 server.on('close',()=>db.close());
 return server;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const s=startPilot({deviceId:process.env.TANKX_DEVICE_ID,deviceKey:process.env.TANKX_DEVICE_KEY,ownerKey:process.env.TANKX_OWNER_KEY,driverKey:process.env.TANKX_DRIVER_KEY,fleetKey:process.env.TANKX_FLEET_KEY,adminKey:process.env.TANKX_ADMIN_KEY,webOrigin:process.env.TANKX_WEB_ORIGIN,sourceMode:process.env.TANKX_DATA_MODE||'bench',dbPath:process.env.TANKX_DB||'tankx.sqlite'});
 const port=Number(process.env.PORT)||3000, host=process.env.HOST||'127.0.0.1';
 s.listen(port,host,()=>console.log('TankX pilot listening on '+host+':'+port));
}
