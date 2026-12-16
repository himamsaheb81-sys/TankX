import assert from 'node:assert/strict';
import {once} from 'node:events';
import {mkdtempSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {startPilot} from '../server/pilot.mjs';
const dir=mkdtempSync(join(tmpdir(),'tankx-pilot-test-'));
const keys={deviceId:'TEST-01',deviceKey:'d'.repeat(36),driverKey:'r'.repeat(36),ownerKey:'o'.repeat(36)};
let clock=Date.now(), now=()=>clock, server, url;
const iso=n=>new Date(n).toISOString();
const sample=(id,time=now())=>({schemaVersion:1,deviceId:keys.deviceId,eventId:id,observedAt:iso(time),
 eventKind:'heartbeat',fuelValid:true,fuelPercent:64,gpsFix:true,position:{latitude:15.5,longitude:80.04,fixAt:iso(time)},batteryMilliVolts:12320,
 batteryLow:false,sensorFault:false,sdReady:true,alarmLatched:false,captureState:'not_requested'});
const start=async()=>{
 server=startPilot({...keys,now,sourceMode:'field',dbPath:join(dir,'test.sqlite'),webOrigin:'https://tankx.example'});
 server.listen(0,'127.0.0.1');await once(server,'listening');
 url='http://127.0.0.1:'+server.address().port;
};
const stop=async()=>{if(server?.listening)await new Promise((r,j)=>server.close(e=>e?j(e):r()));};
const req=async(path,key,body,more={})=>fetch(url+path,{...more,headers:{...more.headers,...(key?{Authorization:'Bearer '+key}:{}),...(body!==undefined?{'Content-Type':'application/json'}:{})},...(body!==undefined?{method:'POST',body:JSON.stringify(body)}:{})});
const dashboard=()=>req('/api/v1/dashboard',keys.driverKey).then(r=>r.json());
const post=(p,k=keys.deviceKey)=>req('/api/v1/telemetry',k,p);
try{
 await start();
 assert.equal((await dashboard()).status,'waiting');
 assert.equal((await req('/api/v1/dashboard',keys.deviceKey)).status,401);
 assert.equal((await req('/api/v1/dashboard')).status,401);
 assert.equal((await post(sample('one'),keys.driverKey)).status,401);
 assert.equal((await post({...sample('wrong'),deviceId:'OTHER'})).status,400);
 assert.equal((await post({...sample('bad'),fuelPercent:300})).status,400);
 assert.equal((await post(sample('future',now()+60000))).status,400);
 assert.equal((await post(sample('one'))).status,202);
 assert.equal((await dashboard()).data.position.longitude,80.04);
 const inc={...sample('alarm'),eventKind:'tamper',alarmLatched:true,captureState:'queued'};
 assert.equal((await post(inc)).status,202);
 assert.equal((await post(inc)).status,200);
 assert.equal((await dashboard()).alerts.length,1);
 assert.equal((await post(sample('earlier',now()-5000))).status,202);
 assert.equal((await dashboard()).data.eventId,'alarm');
 assert.equal((await req('/api/v1/alerts/alarm/ack',keys.driverKey,{})).status,401);
 assert.equal((await req('/api/v1/alerts/alarm/ack',keys.ownerKey,{})).status,200);
 const acked=await dashboard();
 assert.equal(acked.alerts[0].ack,now());
 assert.equal(acked.data.alarmLatched,true);
 const cors=await req('/api/v1/dashboard',null,undefined,{method:'OPTIONS',headers:{Origin:'https://tankx.example'}});
 assert.equal(cors.status,204);assert.equal(cors.headers.get('Access-Control-Allow-Origin'),'https://tankx.example');
 assert.equal((await req('/api/v1/dashboard',null,undefined,{method:'OPTIONS',headers:{Origin:'https://different.example'}})).status,403);
 const home=await req('/');assert.match(await home.text(),/TankX Driver/);
 await stop();await start();
 assert.equal((await dashboard()).alerts[0].ack,now());
 clock+=16000;
 assert.equal((await post({...sample('freshbutoldfix'),position:{...sample('x').position,fixAt:iso(now()-31000)}})).status,202);
 const n=await dashboard();assert.equal(n.status,'receiving');assert.equal(n.data.position,null);
 clock+=31000;
 const stale=await dashboard();assert.equal(stale.status,'offline');assert.equal(stale.data,null);assert.equal(stale.alerts.length,1);
 console.log('PASS: authenticated telemetry, GPS, deduplication, packet ordering, acknowledgement, persistence, origin policy and stale readings');
}finally{await stop();rmSync(dir,{recursive:true,force:true});}
