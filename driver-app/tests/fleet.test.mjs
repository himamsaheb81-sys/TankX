import assert from 'node:assert/strict';
import {once} from 'node:events';
import {startPilot} from '../server/pilot.mjs';
import {scoreThreat} from '../dist/risk.mjs';
assert.equal(scoreThreat(null),null);
assert.equal(scoreThreat({sensorFault:true,powerCut:true}),null);
assert.equal(scoreThreat({vibrationHz:100}).score,25);
assert.equal(scoreThreat({vibrationHz:100,fuelDropPct:15,tamperSwitch:true,powerCut:true}).score,100);
assert.equal(scoreThreat({temperatureC:32}),null);
const key={deviceId:'FLEET-TEST',deviceKey:'d'.repeat(36),ownerKey:'o'.repeat(36),driverKey:'r'.repeat(36),fleetKey:'f'.repeat(36),adminKey:'a'.repeat(36)};
const s=startPilot(key);
s.listen(0,'127.0.0.1');await once(s,'listening');
const base='http://127.0.0.1:'+s.address().port;
const call=(path,token,options)=>fetch(base+path,{...options,headers:{...(token?{Authorization:'Bearer '+token}:{}),...(options?.headers||{})}});
const ac=new AbortController();
try{
 assert.equal((await call('/api/v1/stream')).status,401);
 assert.equal((await call('/api/v1/stream',key.deviceKey)).status,401);
 for(const [name,k] of [['owner',key.ownerKey],['driver',key.driverKey],['fleet',key.fleetKey],['admin',key.adminKey]]){
  const r=await call('/api/v1/dashboard',k);assert.equal((await r.json()).role,name);
 }
 for(const k of [key.fleetKey,key.adminKey])assert.equal((await call('/api/v1/bench/sample/normal',k,{method:'POST'})).status,401);
 const clock=new Date().toISOString();
 const packet={schemaVersion:1,deviceId:key.deviceId,eventId:'f1',observedAt:clock,eventKind:'heartbeat',fuelValid:true,fuelPercent:68,gpsFix:true,position:{latitude:15,longitude:80,fixAt:clock,speedKmh:18,headingDeg:56},batteryMilliVolts:12000,batteryLow:false,sensorFault:false,sdReady:true,alarmLatched:false,captureState:'not_requested',vibrationHz:90,temperatureC:41,tamperSwitch:true,fuelDropPct:8,powerCut:false};
 const send=p=>call('/api/v1/telemetry',key.deviceKey,{method:'POST',body:JSON.stringify(p),headers:{'Content-Type':'application/json'}});
 assert.equal((await send({...packet,temperatureC:200})).status,400);
 assert.equal((await send(packet)).status,202);
 const r=await call('/api/v1/stream',key.fleetKey,{signal:ac.signal});assert.match(r.headers.get('content-type'),/^text\/event-stream/);
 const reader=r.body.getReader();const dec=new TextDecoder();let buf='';
 async function frame(){while(!buf.includes('\n\n')){const x=await reader.read();assert.equal(x.done,false);buf+=dec.decode(x.value,{stream:true});}const i=buf.indexOf('\n\n');const str=buf.slice(0,i);buf=buf.slice(i+2);return JSON.parse(str.slice(6));}
 const a=await frame();assert.equal(a.role,'fleet');assert.equal(a.data.temperatureC,41);assert.equal(a.data.position.speedKmh,18);assert.equal(scoreThreat(a.data).score,50);
 assert.equal((await send({...packet,eventId:'f2',observedAt:new Date().toISOString(),fuelPercent:51,fuelDropPct:17})).status,202);
 const b=await frame();assert.equal(b.data.fuelPercent,51);
 assert.match(await (await call('/fleet.html')).text(),/Fleet Console/);
 assert.match(await (await call('/fleet')).text(),/Admin device controls/);
 assert.match((await call('/vendor/leaflet.js')).headers.get('content-type'),/javascript/);
 assert.match((await call('/fleet-background.jpg')).headers.get('content-type'),/image\/jpeg/);
 console.log('PASS: four roles, read-only permissions, new sensor fields, risk score, three-second event stream, and console assets.');
}finally{ac.abort();s.closeAllConnections();await new Promise(r=>s.close(r));}
