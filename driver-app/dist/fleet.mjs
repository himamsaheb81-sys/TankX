import {scoreThreat} from './risk.mjs';
const $=id=>document.getElementById(id), center=[15.5057,80.0499];
const roleNames={owner:'Vehicle owner',driver:'Truck driver',fleet:'Fleet manager',admin:'Admin'};
const baseline={fuelPercent:72,batteryMilliVolts:12420,temperatureC:32,vibrationHz:12,fuelDropPct:0,tamperSwitch:false,powerCut:false,position:{latitude:center[0],longitude:center[1],speedKmh:0,headingDeg:85},alarmLatched:false};
const scenario={
 normal:['Normal reading',{}],drill:['High vibration',{vibrationHz:112,alarmLatched:true}],drop:['Sudden fuel drop',{fuelPercent:49,fuelDropPct:23,alarmLatched:true}],switch:['Tamper switch open',{tamperSwitch:true,alarmLatched:true}],cut:['Power loss',{powerCut:true,batteryMilliVolts:0}],away:['Outside the sample fence',{position:{latitude:center[0]+.021,longitude:center[1]+.009,speedKmh:22,headingDeg:38}}],offline:['No signal',null]
};
const exampleHistory=[77,72,63,66,55,53,48].map((fuel,idx)=>({day:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][idx],fuel,alerts:[1,0,1,2,0,3,1][idx]}));
let demo={...baseline}, demoAlerts=[], history=[], state=null, conn=null, controller=null, connecting=false, generation=0, photoCount=0, tonePlaying=false;
let demoOn=true, liveRequested=false, joining=null;
const demoActive=()=>!conn&&demoOn&&!liveRequested;
const activeRole=()=>conn?.role||$('role-view').value;
const hasDeviceControls=role=>role==='admin'||role==='fleet'||role==='owner';
const bound=(n,min,max)=>Math.min(max,Math.max(min,Number(n)||0));
const num=(v,unit='',d=0)=>Number.isFinite(v)?v.toFixed(d)+unit:'—';
const clear=(el)=>el.replaceChildren();
const fmt=v=>{const t=typeof v==='number'?v:Date.parse(v);return Number.isFinite(t)?new Intl.DateTimeFormat(undefined,{hour:'numeric',minute:'2-digit',second:'2-digit'}).format(t):'';};
const write=(id,s)=>{if($(id).textContent!==s)$(id).textContent=s;};
let map,marker,fence,tileLayer;
if(window.L){
 map=L.map('fleet-map',{scrollWheelZoom:false,attributionControl:true}).setView(center,14);
 fence=L.circle(center,{radius:500,color:'#61ecf2',weight:2,fillOpacity:.15}).addTo(map);
 marker=L.circleMarker(center,{radius:8,color:'#080b11',weight:3,fillColor:'#66eef2',fillOpacity:1}).addTo(map);
}
function coord(p){return p&&Number.isFinite(p.latitude)&&Number.isFinite(p.longitude)&&Math.abs(p.latitude)<=90&&Math.abs(p.longitude)<=180?[p.latitude,p.longitude]:null;}
function directionsPoint(){
 if(demoActive())return coord(demo?.position);
 const pin=conn&&state?.sourceMode==='field'&&state.status==='receiving'&&state.data?.position;
 const age=pin?Date.now()-Date.parse(pin.fixAt):Infinity;
 return age>=-5000&&age<=30000?coord(pin):null;
}
function googleUrl(point,route=false){
 const u=new URL(route?'https://www.google.com/maps/dir/':'https://www.google.com/maps/search/');
 u.searchParams.set('api','1');u.searchParams.set(route?'destination':'query',point.map(v=>v.toFixed(6)).join(','));
 if(route){u.searchParams.set('travelmode','driving');u.searchParams.set('dir_action','navigate');}
 return u.toString();
}
function googleActions(){
 const pin=directionsPoint(), isDemo=demoActive();
 $('google-map-actions').hidden=!pin;$('google-map-note').hidden=!pin;
 for(const [id,route] of [['google-pin',false],['google-route',true]]){
   const a=$(id);
   if(pin)a.href=googleUrl(pin,route);else a.removeAttribute('href');
 }
 if(pin){
  write('google-pin',isDemo?'Open sample pin in Google Maps':'Open truck pin in Google Maps');
  write('google-route',isDemo?'Directions to sample pin':'Directions to truck');
  write('google-map-note',isDemo?'Sample pin only. Opens Google Maps when you tap.':'Opens Google Maps and shares the current truck pin. These are standard driving directions, not truck-specific routing.');
 }
}
for(const id of ['google-pin','google-route'])$(id).addEventListener('click',e=>{if(!directionsPoint()){e.preventDefault();googleActions();}});
setInterval(()=>{if(conn)googleActions();},1000);
function removeTiles(){if(tileLayer&&map){tileLayer.remove();tileLayer=null;write('map-tiles','Load sample basemap');}}
function mapView(t){
 const point=coord(t?.position);
 const sample=demoActive(),radius=bound($('radius').value,50,5000);
 if(!sample)removeTiles();
 $('map-tiles').hidden=!sample||!map;
 $('radius').disabled=!sample;
 if(map&&fence){
  if(sample){if(!map.hasLayer(fence))fence.addTo(map);fence.setRadius(radius);}
  else if(map.hasLayer(fence))fence.remove();
 }
 googleActions();
 if(!point){if(marker&&map?.hasLayer(marker))marker.remove();write('location-status','No current GPS');write('position-detail','No usable position. TankX does not display a stale pin.');return;}
 const p=t.position, distance=sample&&map?map.distance(center,point):null;
 const fenceText=distance===null?'':distance>radius?' · Outside demo fence':' · Inside demo fence';
 if(marker){if(!map.hasLayer(marker))marker.addTo(map);marker.setLatLng(point);if(!map.getBounds().contains(point))map.panTo(point);}
 write('location-status',sample?'Sample depot':state?.sourceMode==='bench'?'Bench sample':'Device position');
 write('position-detail',point.map(x=>x.toFixed(4)).join(', ')+' · '+num(p.speedKmh,' km/h')+' · heading '+num(p.headingDeg,'°')+fenceText);
}
function drawAnalytics(){
 const p=$('fuel-chart');clear(p);const data=conn?history:demoActive()?exampleHistory:[];
 const ghost=(tag,attrs,text)=>{const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);if(text)n.textContent=text;p.append(n);};
 for(const v of [25,50,75,100]){const y=126-v;ghost('line',{x1:'34',x2:'406',y1:y,y2:y,stroke:'#314354'});ghost('text',{x:'4',y:y+4,fill:'#adbfcf','font-size':'11'},String(v));}
 if(data.length>=2)ghost('polyline',{points:data.map((r,i)=>[38+i*358/(data.length-1),126-r.fuel].join(',')).join(' '),fill:'none',stroke:'#66eef2','stroke-width':'3'});
 else ghost('text',{x:'55',y:'70',fill:'#d9e8f5','font-size':'15'},'Waiting for enough readings');
 const heat=$('heat');clear(heat);
 if(demoActive())for(const x of exampleHistory){const v=document.createElement('span');v.textContent=x.day+' · '+x.alerts;if(x.alerts>=2)v.className='high';else if(x.alerts)v.className='medium';heat.append(v);}
 else{const a=document.createElement('p');a.className='fine';a.textContent=conn?'Weekly totals unavailable: the pilot does not store historic fuel readings.':'No data source selected.';heat.append(a);}
 write('report-label',conn?'This viewing session':demoActive()?'Sample data':'No data');
 $('roi-fields').hidden=!demoActive();
 if(conn)write('roi','Graph shows tank level, not measured consumption or verified savings.');
 else if(demoActive()){
  const saved=bound($('litres').value,0,100000)*bound($('price').value,0,10000),cost=bound($('cost').value,0,1000000);
  write('roi','Illustration only: ₹'+saved.toLocaleString('en-IN')+' in avoided fuel loss. '+(cost?'Net return: '+Math.round((saved-cost)/cost*100)+'% after device cost.':'Enter a device cost to estimate return.'));
 }else write('roi','Turn on the demo or connect a server to see data.');
 $('csv').disabled=data.length===0;
}
function eventList(role){
 const out=$('events');clear(out);
 const rows=conn?state?.alerts||[]:demoActive()?demoAlerts:[];
 if(!rows.length){const row=document.createElement('li');row.textContent='No alerts to show.';out.append(row);}
 for(const a of rows.slice(0,10)){
  const li=document.createElement('li');
  li.textContent=(a.label||({tamper:'Tank movement',fuel_drop:'Sudden fuel drop',low_battery:'Low battery',sensor_fault:'Sensor fault'})[a.kind]||'Device event')+(a.observed?' · '+fmt(a.observed):'')+(a.ack?' · Seen':'');
  if(conn&&role==='owner'&&!a.ack&&/^[A-Za-z0-9_-]{1,80}$/.test(a.eventId)){
   const b=document.createElement('button');b.type='button';b.textContent='Mark seen';
   b.addEventListener('click',async()=>{b.disabled=true;try{const r=await request(conn,'/api/v1/alerts/'+a.eventId+'/ack',{method:'POST',signal:AbortSignal.timeout(8000)});if(!r.ok)throw Error();write('scenario-note','Marked seen. This does not turn off the device alarm.');}catch{write('scenario-note','Could not mark this alert seen.');b.disabled=false;}});
   li.append(' ',b);
  }
  out.append(li);
 }
}
function repaint(){
 const actual=!!conn,sample=demoActive(),role=activeRole(),t=actual?(state?.status==='receiving'?state.data:null):sample?demo:null;
 const manages=hasDeviceControls(role);
 $('management-switches').hidden=!manages;
 write('device-panel-title',manages?'Admin device controls':'Driver connection');
 write('device-panel-note',manages?'These switches change only what this browser shows. They don’t control a physical truck or change who has access.':'Connect with your assigned key to view readings and alerts. This screen cannot control a device.');
 write('admin-link',manages?'Admin controls':'Driver connection');
 $('demo-switch').checked=sample;
 $('live-switch').checked=actual||liveRequested;
 write('demo-switch-state',sample?'On':'Off');
 write('live-switch-state',actual?'On':liveRequested?'Awaiting connection':'Off');
 write('connection-caution',actual&&state?.sourceMode==='field'?'Connected to a field server in read-only mode. No device commands are available.':'The Render server is in bench mode. Connecting still shows test data, not a real truck.');
 write('mode-label',actual?(state?.sourceMode==='field'?'FIELD READ-ONLY':'CONNECTED BENCH'):sample?'TEST MODE':'NO ACTIVE FEED');
 write('source-note',actual?(state?.sourceMode==='field'?'Readings supplied by your server. Console does not send hardware commands.':'Server-connected test data. No real truck or hardware actions.'):sample?'Practice only. No real truck, siren, camera, calls or messages connected.':manages?'No active data feed. Turn on the demo or connect a server in Admin device controls.':'No active data feed. Use Driver connection to connect to the server.');
 $('role-view').disabled=actual;$('fleet-form').hidden=actual||(manages&&!liveRequested);$('leave').hidden=!actual;
 $('reports').hidden=role==='driver';$('map-tiles').disabled=actual;
 $('scenarios').hidden=!sample;$('demo-actions').hidden=!sample||role!=='owner';$('gallery').hidden=!sample||role!=='owner';$('scenario-note').hidden=!sample&&!actual;$('demo-result').hidden=!sample;
 write('fuel',num(t?.fuelPercent,'%'));write('battery',num(Number.isFinite(t?.batteryMilliVolts)?t.batteryMilliVolts/1000:null,' V',1));write('temp',num(t?.temperatureC,' °C',1));
 const risk=scoreThreat(t);
 write('score',risk?String(risk.score)+'/100':'—');
 write('score-detail',risk?.factors.length?risk.factors.map(([k])=>k).join(' + '):'Rules, not a trained AI model');
 write('diag',role==='admin'?'Admin: '+(actual?(state?.deviceId||'Waiting for server')+' · last reading '+(fmt(state?.lastSeen)||'none'):'test mode · no device connected'):'Hardware outputs remain disabled in this console.');
 mapView(t);eventList(role);if(!$('reports').hidden)drawAnalytics();
}
for(const b of document.querySelectorAll('[data-scenario]'))b.addEventListener('click',()=>{
 if(!demoActive())return;const [label,patch]=scenario[b.dataset.scenario];demo=patch?{...baseline,...patch}:null;
 if(b.dataset.scenario!=='normal')demoAlerts.unshift({label,observed:Date.now()});demoAlerts=demoAlerts.slice(0,10);
 write('scenario-note',label+' · sample only');repaint();
});
$('role-view').addEventListener('change',repaint);
$('radius').addEventListener('input',()=>mapView(conn?state?.data:demo));
$('map-tiles').addEventListener('click',()=>{
 if(!map||!demoActive())return;if(tileLayer){removeTiles();return;}
 tileLayer=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,referrerPolicy:'strict-origin-when-cross-origin',attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map);
 write('map-tiles','Remove sample basemap');
});
$('snapshot').addEventListener('click',()=>{
 if(!demoActive()||$('role-view').value!=='owner')return;
 const frame=document.createElement('figure'),img=document.createElement('img'),cap=document.createElement('figcaption');
 img.src='./fleet-background.jpg';img.alt='Illustration, not a real camera feed';
 cap.textContent='Sample '+(++photoCount)+' · '+fmt(Date.now());frame.append(img,cap);
 $('gallery').prepend(frame);if($('gallery').children.length>3)$('gallery').lastElementChild.remove();
 write('demo-result','Sample image only. No camera request was sent.');
});
$('channels').addEventListener('click',()=>write('demo-result','Preview only: app alert, push, SMS and emergency call. Nothing sent and no call placed.'));
$('siren').addEventListener('click',async()=>{
 if(tonePlaying||!demoActive())return;
 const Audio=window.AudioContext||window.webkitAudioContext;
 if(!Audio){write('demo-result','Audio is unavailable on this browser.');return;}
 let a;try{
  tonePlaying=true;a=new Audio();await a.resume();const o=a.createOscillator(),g=a.createGain(),t=a.currentTime;
  o.frequency.setValueAtTime(420,t);o.frequency.linearRampToValueAtTime(580,t+.35);g.gain.setValueAtTime(.035,t);g.gain.linearRampToValueAtTime(0,t+.35);
  o.connect(g).connect(a.destination);o.start(t);o.stop(t+.38);o.onended=()=>{tonePlaying=false;void a.close();};
  write('demo-result','Soft browser sound only. No vehicle siren activated.');
 }catch{tonePlaying=false;if(a)void a.close();write('demo-result','Could not play the test sound.');}
});
for(const id of ['litres','price','cost'])$(id).addEventListener('input',drawAnalytics);
$('csv').addEventListener('click',()=>{
 const rows=conn?history:demoActive()?exampleHistory:[];if(!rows.length)return;
 const label=conn?'device-session':'illustrative-sample';
 const csv=['source,time_or_day,fuel_percent,alerts',...rows.map(r=>[label,String(r.day).replace(/[^a-zA-Z0-9:._-]/g,''),Number(r.fuel),Number(r.alerts)].join(','))].join('\r\n');
 const u=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
 const a=document.createElement('a');a.href=u;a.download='tankx-'+label+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);
});
$('pdf').addEventListener('click',()=>window.print());
function request(c,path,options={}){return fetch(c.origin+path,{...options,headers:{Authorization:'Bearer '+c.key},credentials:'omit',redirect:'error',cache:'no-store'});}
function accept(v){
 if(!v||!Object.hasOwn(roleNames,v.role)||(conn?.role&&conn.role!==v.role)||!['bench','field'].includes(v.sourceMode)||!['receiving','waiting','offline'].includes(v.status)||!Array.isArray(v.alerts))throw Error('Invalid dashboard response');
 state=v;
 if(v.data?.observedAt&&Number.isFinite(v.data.fuelPercent)&&history.at(-1)?.day!==v.data.observedAt){
  history.push({day:v.data.observedAt,fuel:v.data.fuelPercent,alerts:v.alerts.length});if(history.length>40)history.shift();
 }
 write('stream-state',v.status==='receiving'?'Receiving':v.status==='offline'?'No signal':'Waiting');
 repaint();
}
async function stream(){
 const c=conn;if(!c||document.hidden||controller)return;
 const s=new AbortController();controller=s;
 const idle={timer:null};const watchdog=()=>{clearTimeout(idle.timer);idle.timer=setTimeout(()=>s.abort(),68000);};
 try{
  watchdog();const r=await request(c,'/api/v1/stream',{signal:s.signal});
  if(!r.ok||!r.body||!r.headers.get('content-type')?.startsWith('text/event-stream'))throw Error('Stream unavailable');
  const reader=r.body.getReader(), decoder=new TextDecoder();let buffer='';
  while(true){
   const part=await reader.read();if(part.done||conn!==c||s.signal.aborted)break;
   watchdog();buffer+=decoder.decode(part.value,{stream:true});if(buffer.length>256000)throw Error('Stream too large');
   let i;while((i=buffer.indexOf('\n\n'))>=0){
    const f=buffer.slice(0,i);buffer=buffer.slice(i+2);
    const data=f.split('\n').find(x=>x.startsWith('data: '));if(data)accept(JSON.parse(data.slice(6)));
   }
  }
 }catch{if(conn===c&&!document.hidden){state=null;write('stream-state','Reconnecting');repaint();}}
 finally{
  clearTimeout(idle.timer);
  if(controller===s)controller=null;
  if(conn===c&&!document.hidden)setTimeout(()=>void stream(),3000);
 }
}
function disconnect(nextDemo=false,message='Connection off. No server data is being shown.'){
 generation++;connecting=false;joining?.abort();joining=null;controller?.abort();controller=null;conn=null;state=null;history=[];
 liveRequested=false;demoOn=nextDemo;
 $('api-key').value='';$('join').disabled=false;write('stream-state',nextDemo?'Demo':'Off');write('connect-result',message);repaint();
}
$('demo-switch').addEventListener('change',()=>{
 if(!hasDeviceControls(activeRole()))return;
 if($('demo-switch').checked)disconnect(true,'Demo on. No real device is connected.');
 else disconnect(false,'Demo off. No sample readings are displayed.');
});
$('live-switch').addEventListener('change',()=>{
 if(!hasDeviceControls(activeRole()))return;
 if(!$('live-switch').checked){disconnect();return;}
 demoOn=false;liveRequested=true;
 write('stream-state','Waiting');write('connect-result','Enter your existing access key to start the read-only connection.');repaint();$('api-key').focus();
});
$('fleet-form').addEventListener('submit',async e=>{
 e.preventDefault();if(connecting||conn||(hasDeviceControls(activeRole())&&!liveRequested))return;const turn=++generation;const key=$('api-key').value.trim();$('api-key').value='';
 let u;try{u=new URL($('api-url').value);if(u.username||u.password||u.search||u.hash||u.pathname!=='/'||!(u.protocol==='https:'||u.origin===location.origin)||!/^[A-Za-z0-9_-]{32,128}$/.test(key))throw Error();}catch{write('connect-result','Check your server address and access key.');return;}
 const c={origin:u.origin,key,role:null};joining=new AbortController();connecting=true;liveRequested=true;demoOn=false;repaint();$('join').disabled=true;write('connect-result','Connecting. A free server may take a minute to wake.');
 try{
  const r=await request(c,'/api/v1/dashboard',{signal:AbortSignal.any([joining.signal,AbortSignal.timeout(65000)])});if(!r.ok)throw Error();const initial=await r.json();if(turn!==generation)return;
  if(!initial||!Object.hasOwn(roleNames,initial.role))throw Error('Unrecognized role');
  c.role=initial.role;conn=c;demoOn=false;liveRequested=false;accept(initial);$('role-view').value=c.role;write('connect-result','Connected as '+roleNames[initial.role]+'.');void stream();
 }catch{if(turn===generation){conn=null;state=null;write('connect-result','Could not connect. Check the key and try again.');repaint();}}
 finally{if(turn===generation){joining=null;connecting=false;$('join').disabled=false;}}
});
$('leave').addEventListener('click',()=>disconnect());
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){controller?.abort();if(conn){state=null;write('stream-state','Paused');repaint();}}
 else if(conn)void stream();
});
window.addEventListener('pagehide',()=>disconnect());
repaint();
