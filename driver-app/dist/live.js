'use strict';
(()=>{
const words={
en:{owner:'Owner setup',ownerNote:'Connect to your TankX pilot server. Use a driver key to view or an owner key to mark alerts seen.',endpoint:'Server address',key:'Access key',connect:'Connect',disconnect:'Disconnect',retry:'Refresh now',close:'Close',practice:'Practice',connected:'Connected',connecting:'Connecting…',sign:'Check the address and key, then try again.',quiet:'No device warning',offline:'Truck signal lost',waiting:'Waiting for device data',down:'Cannot reach server',alarm:'Tank warning',fuel:'Fuel',battery:'Battery',gps:'GPS',gpsAvailable:'Fix available',na:'Unavailable',time:'Last received',sd:'Camera / SD',ready:'Ready',notReady:'Not ready',source:'Bench test data — not a live truck',field:'Connected truck pilot',warning:'Park safely. Call the owner if needed.',unknown:'The truck condition is unknown.',ok:'No warning in the latest device packet.',alerts:'Truck alerts',noAlerts:'No alerts received.',seen:'Seen',ack:'Mark seen',ackFail:'Could not mark this alert seen.',noGPS:'The device has not provided a recent GPS fix.',truckGPS:'Truck GPS',openMap:'Open truck pin in Google Maps',mapPrivacy:'Opening Google Maps shares this pin with Google.',tamper:'Movement near tank',fuel_drop:'Sudden fuel drop',low_battery:'Device battery low',sensor_fault:'Sensor issue',ownerRole:'Owner access',driverRole:'Driver access',policy:'The key is kept only while this page is open. Do not enter it for a server you don’t trust.'},
te:{owner:'యజమాని సెటప్',ownerNote:'మీ TankX పైలట్ సర్వర్‌కు కనెక్ట్ చేయండి. చూడటానికి డ్రైవర్ కీ, హెచ్చరికలను చూసినట్లు గుర్తించడానికి యజమాని కీ వాడండి.',endpoint:'సర్వర్ చిరునామా',key:'యాక్సెస్ కీ',connect:'కనెక్ట్ చేయండి',disconnect:'కనెక్షన్ తీసివేయండి',retry:'ఇప్పుడే అప్‌డేట్',close:'మూసివేయండి',practice:'సాధన',connected:'కనెక్ట్ అయింది',connecting:'కనెక్ట్ అవుతోంది…',sign:'చిరునామా, కీ చూసి మళ్లీ ప్రయత్నించండి.',quiet:'పరికరం హెచ్చరిక పంపలేదు',offline:'ట్రక్కు సిగ్నల్ లేదు',waiting:'పరికరం సమాచారం కోసం వేచి ఉంది',down:'సర్వర్ అందుబాటులో లేదు',alarm:'ట్యాంక్ హెచ్చరిక',fuel:'ఇంధనం',battery:'బ్యాటరీ',gps:'GPS',gpsAvailable:'స్థానం అందింది',na:'సమాచారం లేదు',time:'చివరిగా సమాచారం అందిన సమయం',sd:'కెమెరా / SD',ready:'సిద్ధం',notReady:'సిద్ధంగా లేదు',source:'పరీక్ష సమాచారం మాత్రమే. నిజమైన ట్రక్కు కాదు.',field:'ట్రక్కు పైలట్ కనెక్ట్ అయింది',warning:'సురక్షితంగా ఆపండి. అవసరమైతే యజమానికి ఫోన్ చేయండి.',unknown:'ట్రక్కు పరిస్థితి తెలియదు.',ok:'చివరి రీడింగ్‌లో హెచ్చరిక లేదు.',alerts:'ట్రక్కు హెచ్చరికలు',noAlerts:'హెచ్చరికలు రాలేదు.',seen:'చూశారు',ack:'చూసినట్లు గుర్తించండి',ackFail:'హెచ్చరికను గుర్తించలేకపోయాం.',noGPS:'పరికరం నుంచి తాజా GPS స్థానం రాలేదు.',truckGPS:'ట్రక్కు GPS',openMap:'ట్రక్కు స్థానం Google Mapsలో చూడండి',mapPrivacy:'Google Maps తెరిస్తే ఈ స్థానాన్ని Googleకి పంపుతుంది.',tamper:'ట్యాంక్ దగ్గర కదలిక',fuel_drop:'ఇంధనం ఒక్కసారిగా తగ్గింది',low_battery:'పరికరం బ్యాటరీ బలహీనంగా ఉంది',sensor_fault:'సెన్సార్ లోపం',ownerRole:'యజమాని యాక్సెస్',driverRole:'డ్రైవర్ యాక్సెస్',policy:'పేజీ తెరిచి ఉన్నంతసేపు మాత్రమే కీ ఉంటుంది. నమ్మకం లేని సర్వర్‌కు కీ ఇవ్వకండి.'},
hi:{owner:'मालिक सेटअप',ownerNote:'अपने TankX पायलट सर्वर से जुड़ें। देखने के लिए ड्राइवर कुंजी और चेतावनी को देखा हुआ दिखाने के लिए मालिक कुंजी इस्तेमाल करें।',endpoint:'सर्वर का पता',key:'एक्सेस कुंजी',connect:'जोड़ें',disconnect:'कनेक्शन हटाएँ',retry:'अभी रिफ़्रेश करें',close:'बंद करें',practice:'अभ्यास',connected:'कनेक्ट हो गया',connecting:'कनेक्ट हो रहा है…',sign:'पता और कुंजी जाँचकर फिर कोशिश करें।',quiet:'डिवाइस से कोई चेतावनी नहीं',offline:'ट्रक का सिग्नल नहीं',waiting:'डिवाइस के डेटा का इंतज़ार है',down:'सर्वर उपलब्ध नहीं है',alarm:'टंकी की चेतावनी',fuel:'डीज़ल',battery:'बैटरी',gps:'GPS',gpsAvailable:'लोकेशन मिली',na:'जानकारी नहीं है',time:'आखिरी डेटा मिला',sd:'कैमरा / SD',ready:'तैयार',notReady:'तैयार नहीं',source:'सिर्फ़ टेस्ट डेटा, असली ट्रक नहीं',field:'ट्रक पायलट जुड़ा है',warning:'सुरक्षित जगह रुकें। ज़रूरत हो तो मालिक को फ़ोन करें।',unknown:'ट्रक की स्थिति पता नहीं है।',ok:'आखिरी रीडिंग में चेतावनी नहीं है।',alerts:'ट्रक की चेतावनियाँ',noAlerts:'कोई चेतावनी नहीं मिली।',seen:'देख लिया',ack:'देखा हुआ दिखाएँ',ackFail:'चेतावनी अपडेट नहीं हो सकी।',noGPS:'डिवाइस से नई GPS लोकेशन नहीं मिली।',truckGPS:'ट्रक GPS',openMap:'ट्रक की जगह Google Maps में खोलें',mapPrivacy:'Google Maps खोलने पर यह जगह Google को भेजी जाएगी।',tamper:'टंकी के पास हलचल',fuel_drop:'डीज़ल अचानक कम हुआ',low_battery:'डिवाइस की बैटरी कमज़ोर',sensor_fault:'सेंसर में दिक्कत',ownerRole:'मालिक एक्सेस',driverRole:'ड्राइवर एक्सेस',policy:'पेज खुला रहने तक ही कुंजी रहती है। जिस सर्वर पर भरोसा न हो, उसके लिए कुंजी न डालें।'}
};
const benchWords={
 en:['Sample device tests','Sends only a sample to the dashboard.','Normal reading','Tank movement','Sudden fuel drop','Sample sent. Close setup to see it.','Sample not sent. Try again after the server wakes.'],
 te:['నమూనా పరికర పరీక్షలు','డ్యాష్‌బోర్డ్‌కు నమూనా మాత్రమే పంపుతుంది.','సాధారణ రీడింగ్','ట్యాంక్ దగ్గర కదలిక','ఇంధనం ఒక్కసారిగా తగ్గింది','నమూనా పంపాం. చూడటానికి సెటప్ మూసేయండి.','నమూనా పంపలేదు. సర్వర్ సిద్ధమైన తర్వాత మళ్లీ ప్రయత్నించండి.'],
 hi:['नमूना डिवाइस टेस्ट','डैशबोर्ड को सिर्फ़ नमूना भेजता है।','सामान्य रीडिंग','टंकी के पास हलचल','डीज़ल अचानक कम हुआ','नमूना भेज दिया। देखने के लिए सेटअप बंद करें।','नमूना नहीं भेजा गया। सर्वर चालू होने पर फिर कोशिश करें।']
};
const benchActions={'pilot-bench-normal':'normal','pilot-bench-tamper':'tamper','pilot-bench-fuel':'fuel_drop'};
const d=document,$=id=>d.getElementById(id);
let lang='te', connection=null, result=null, pending=null, timer=null, note='', alertNote='', serial=0, connecting=false;
const tr=name=>words[lang][name];
const labels={
 'pilot-open-label':'owner','pilot-heading':'owner','pilot-note':'ownerNote','pilot-endpoint-label':'endpoint','pilot-key-label':'key','pilot-connect':'connect','pilot-disconnect':'disconnect','pilot-refresh':'retry','pilot-close':'close','pilot-policy':'policy','live-alert-heading':'alerts','live-alert-close':'close'
};
const set=(id,text)=>{const n=$(id);if(n.textContent!==text)n.textContent=text;};
function describe(){
 if(!result)return {title:'down',msg:'unknown',color:'offline'};
 if(result.status==='waiting')return {title:'waiting',msg:'unknown',color:'offline'};
 if(result.status!=='receiving'||!result.data)return {title:'offline',msg:'unknown',color:'offline'};
 const p=result.data;
 if(p.alarmLatched)return {title:'alarm',msg:'warning',color:'alarm'};
 if(p.sensorFault)return {title:'sensor_fault',msg:'unknown',color:'offline'};
 if(p.batteryLow)return {title:'low_battery',msg:'unknown',color:'offline'};
 return {title:'quiet',msg:'ok',color:'normal'};
}
let sampleBusy=false, sampleState=0;
function render(){
 for(const [id,k] of Object.entries(labels))set(id,tr(k));
 const active=!!connection;
 for(const id of ['status','practice-section','practice-banner','device-open'])$(id).hidden=active;
 $('pilot-card').hidden=!active;
 $('pilot-extra').hidden=!active;
 $('pilot-form').hidden=active;
 const b=benchWords[lang];
 $('pilot-bench').hidden=!(active&&result?.sourceMode==='bench'&&result?.role==='owner');
 for(const [i,id] of ['pilot-bench-title','pilot-bench-note',...Object.keys(benchActions)].entries())set(id,b[i]);
 set('pilot-bench-result',sampleState?b[sampleState]:'');
 for(const id of Object.keys(benchActions))$(id).disabled=sampleBusy;
 $('pilot-connect').disabled=connecting;
 set('pilot-feedback',note?tr(note):active?(result?.role==='owner'?tr('ownerRole'):result?.role==='driver'?tr('driverRole'):tr('connected')):'');
 if(active){
  const v=describe(),p=result?.status==='receiving'?result.data:null;
  $('pilot-card').dataset.state=v.color;
  $('pilot-status-icon').setAttribute('href','#'+v.color);
  set('pilot-source',result?.sourceMode==='field'?tr('field'):result?.sourceMode==='bench'?tr('source'):tr('owner'));
  set('pilot-title',tr(v.title));set('pilot-state-note',tr(v.msg));
  const row=$('pilot-reading');row.replaceChildren();
  for(const [n,val] of Object.entries({fuel:p?.fuelValid&&Number.isFinite(p.fuelPercent)?p.fuelPercent.toFixed(0)+'%':tr('na'),battery:Number.isFinite(p?.batteryMilliVolts)?(p.batteryMilliVolts/1e3).toFixed(1)+' V':tr('na'),gps:p?.position?tr('gpsAvailable'):tr('na'),sd:p?tr(p.sdReady?'ready':'notReady'):tr('na')})){
   const card=d.createElement('div'),a=d.createElement('dt'),b=d.createElement('dd');
   a.textContent=tr(n);b.textContent=val;card.append(a,b);row.append(card);
  }
  const stamp=fmt(result?.lastSeen);
  set('pilot-last',stamp?tr('time')+': '+stamp:'');
 }
 if($('live-alert-dialog').open)renderAlerts();
 window.tankxRefreshMap?.();
}
function fmt(value){
 const n=typeof value==='number'?value:Date.parse(value);
 return Number.isFinite(n)?new Intl.DateTimeFormat(lang+'-IN',{dateStyle:'short',timeStyle:'medium'}).format(n):'';
}
function validOrigin(input){
 const u=new URL(input);
 if(u.username||u.password||u.hash||u.search||u.pathname!=='/'||!(u.protocol==='https:'||(u.protocol==='http:'&&u.origin===location.origin)))throw Error();
 return u.origin;
}
async function api(use,path,opts={}){
 const res=await fetch(use.origin+path,{redirect:'error',cache:'no-store',credentials:'omit',...opts,headers:{Authorization:'Bearer '+use.key}});
 if(!res.ok)throw Error();
 return res.json();
}
function validResult(x){
 return x&&['bench','field'].includes(x.sourceMode)&&['owner','driver','fleet','admin'].includes(x.role)&&
 ['waiting','receiving','offline'].includes(x.status)&&Array.isArray(x.alerts);
}
function renderAlerts(){
 const list=$('live-alert-items');const visible=result?.alerts??[];
 const ids=visible.map(a=>String(a.eventId)+':'+String(a.ack??'')).join(',')+'|'+lang+'|'+result?.role;
 if(list.dataset.snapshot!==ids){
  list.dataset.snapshot=ids;list.replaceChildren();
  for(const a of visible){
   const li=d.createElement('li'),title=d.createElement('strong'),line=d.createElement('span');
   title.textContent=Object.hasOwn(words[lang],a.kind)?tr(a.kind):tr('alarm');
   line.textContent=fmt(a.observed);li.append(title,line);
   if(a.ack!==null&&a.ack!==undefined){const span=d.createElement('span');span.textContent=tr('seen');li.append(span);}
   else if(result.role==='owner'&&/^[A-Za-z0-9_-]{1,80}$/.test(a.eventId)){
    const b=d.createElement('button');b.type='button';b.textContent=tr('ack');
    b.addEventListener('click',async()=>{
      const c=connection;if(!c)return;b.disabled=true;alertNote='';
      try{await api(c,'/api/v1/alerts/'+encodeURIComponent(a.eventId)+'/ack',{method:'POST',signal:AbortSignal.timeout(5000)});if(connection===c)await refresh();}
      catch{if(connection===c){alertNote='ackFail';renderAlerts();}}
      finally{b.disabled=false;}
    });li.append(b);
   }
   list.append(li);
  }
 }
 set('live-alert-feedback',alertNote?tr(alertNote):visible.length?'':tr('noAlerts'));
}
async function refresh(){
 const c=connection;
 if(!c||pending)return;
 const job=new AbortController();pending=job;
 const deadline=setTimeout(()=>job.abort(),5000);
 try{
  const x=await api(c,'/api/v1/dashboard',{signal:job.signal});
  if(c!==connection||pending!==job)return;
  if(!validResult(x))throw Error();
  result=x;note='';
 }catch{if(connection===c&&pending===job){result=null;note='down';}}
 finally{clearTimeout(deadline);if(pending===job)pending=null;if(connection===c)render();}
}
async function sendSample(kind){
 const c=connection;
 if(!c||sampleBusy||result?.sourceMode!=='bench'||result?.role!=='owner')return;
 sampleBusy=true;sampleState=0;render();
 try{
  await api(c,'/api/v1/bench/sample/'+kind,{method:'POST',signal:AbortSignal.timeout(15000)});
  if(c!==connection)return;
  sampleState=5;pending?.abort();pending=null;await refresh();
 }catch{if(c===connection)sampleState=6;}
 finally{if(c===connection){sampleBusy=false;render();}}
}
for(const [id,kind] of Object.entries(benchActions))$(id).addEventListener('click',()=>sendSample(kind));
function disconnect(){
 serial++;pending?.abort();pending=null;clearInterval(timer);timer=null;connecting=false;connection=null;result=null;note='';alertNote='';sampleBusy=false;sampleState=0;
 $('pilot-key').value='';render();
}
$('pilot-open').addEventListener('click',()=>{
 if(!connection&&!$('pilot-url').value){
  if(location.origin==='https://tankx-driver-demo.fancycouch32.chatgpt.site')$('pilot-url').value='https://tankx-bench-423794.onrender.com';
  else if(['localhost','127.0.0.1'].includes(location.hostname)||location.origin==='https://tankx-bench-423794.onrender.com')$('pilot-url').value=location.origin;
 }
 $('pilot-dialog').showModal();render();$('pilot-heading').focus();
});
$('pilot-form').addEventListener('submit',async e=>{
 e.preventDefault();if(connecting||connection)return;
 const current=++serial;
 const key=$('pilot-key').value.trim();$('pilot-key').value='';
 let origin;
 try{origin=validOrigin($('pilot-url').value.trim());if(!/^[A-Za-z0-9_-]{32,128}$/.test(key))throw Error();}
 catch{note='sign';render();return;}
 connecting=true;note='connecting';render();
 const dest={origin,key};
 try{
  const x=await api(dest,'/api/v1/dashboard',{signal:AbortSignal.timeout(65000)});
  if(current!==serial)return;if(!validResult(x))throw Error();
  connection=dest;result=x;note='';timer=setInterval(refresh,3000);
 }catch{if(current===serial)note='sign';}
 finally{if(current===serial){connecting=false;render();}}
});
$('pilot-dialog').addEventListener('close',()=>{if(connecting){serial++;connecting=false;note='';}if(!connection)$('pilot-key').value='';});
$('pilot-disconnect').addEventListener('click',()=>{disconnect();$('pilot-heading').focus();});
$('pilot-refresh').addEventListener('click',refresh);
window.addEventListener('pagehide',disconnect);
window.tankxLiveLanguage=l=>{lang=Object.hasOwn(words,l)?l:'te';render();};
window.tankxLiveAlerts=()=>{
 if(!connection)return false;
 alertNote='';$('live-alert-dialog').showModal();renderAlerts();return true;
};
window.tankxLivePhrase=()=>{if(!connection)return null;const v=describe();return [result?.sourceMode==='bench'?tr('source'):'',tr(v.title),tr(v.msg)].filter(Boolean).join('. ');};
window.tankxTruckFix=()=>{
 if(!connection)return null;
 const p=result?.sourceMode==='field'&&result.status==='receiving'&&result.data?.position;
 const valid=p&&Number.isFinite(p.latitude)&&Math.abs(p.latitude)<=90&&Number.isFinite(p.longitude)&&Math.abs(p.longitude)<=180&&Math.abs(Date.now()-Date.parse(p.fixAt))<=30000;
 return {fix:valid?p:null,labels:{noGPS:tr('noGPS'),truckGPS:tr('truckGPS'),openMap:tr('openMap'),mapPrivacy:tr('mapPrivacy')}};
};
render();
})();
