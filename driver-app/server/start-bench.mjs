import {randomBytes} from 'node:crypto';
import {startPilot} from './pilot.mjs';
const key=()=>randomBytes(32).toString('base64url');
const cfg={deviceId:'TANKX-BENCH',deviceKey:key(),ownerKey:key(),driverKey:key(),sourceMode:'bench'};
const s=startPilot(cfg);let paused=false,warning=false,tick;
s.listen(3000,'127.0.0.1',()=>{
  console.log('Open http://127.0.0.1:3000 → Owner setup.');
  console.log('Server address: http://127.0.0.1:3000');
  console.log('Owner bench key: '+cfg.ownerKey);
  console.log('This is sample data. Type w for one warning, p to pause/resume packets, q to stop.');
  void send(false);
  tick=setInterval(()=>{if(!paused)void send(false);},10000);
});
s.on('error',e=>{console.error(e.code==='EADDRINUSE'?'Port 3000 is already in use. Stop that app first.':'Could not start TankX.');process.exitCode=1;process.stdin.pause();});
async function send(newWarning){
 const now=new Date().toISOString();
 const packet={schemaVersion:1,deviceId:cfg.deviceId,eventId:key(),observedAt:now,eventKind:newWarning?'tamper':'heartbeat',
  fuelValid:true,fuelPercent:72,gpsFix:true,position:{latitude:15.5057,longitude:80.0499,fixAt:now},
  batteryMilliVolts:12300,batteryLow:false,sensorFault:false,sdReady:true,alarmLatched:warning,captureState:newWarning?'queued':'not_requested'};
 try{
  const res=await fetch('http://127.0.0.1:3000/api/v1/telemetry',{method:'POST',headers:{Authorization:'Bearer '+cfg.deviceKey,'Content-Type':'application/json'},body:JSON.stringify(packet),signal:AbortSignal.timeout(5000)});
  if(!res.ok)console.error('Sample packet was not accepted.');
 }catch{console.error('Could not send the sample packet.');}
}
process.stdin.setEncoding('utf8');process.stdin.on('data',data=>{
 const cmd=data.trim().toLowerCase();
 if(cmd==='w'&&!paused){warning=true;void send(true);}
 if(cmd==='p'){paused=!paused;if(!paused)void send(false);console.log(paused?'Paused. The app will show No signal when readings expire.':'Resumed.');}
 if(cmd==='q'){clearInterval(tick);process.stdin.pause();s.close();}
});
