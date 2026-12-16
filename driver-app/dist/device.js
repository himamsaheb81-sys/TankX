'use strict';
(() => {
const ui={
en:{device:'Truck & device',lab:'Truck & device tools',hint:'Practice only. Nothing here reaches hardware.',pair:'Pair demo device',remove:'Remove demo device',paired:'Demo device paired',unpaired:'No device paired',arm:'Arm demo',disarm:'Disarm demo',armed:'Demo armed',disarmed:'Demo disarmed',simulate:'Try a device event',normal:'Normal',tamper:'Tampering',fuel:'Sudden fuel drop',weak:'Low battery',fault:'Sensor fault',offline:'No signal',summary:'Sample readings',level:'Fuel level',position:'GPS',battery:'Battery',signal:'Cellular',sensor:'Tank sensors',storage:'Camera / SD',buzzer:'Buzzer',network:'Notification',na:'Unavailable',ready:'Ready (demo)',clip:'Sample capture queued',quiet:'Off',ring:'On (simulated)',review:'Review alert',ack:'Mark alert seen',acked:'Marked seen. The warning is still active.',open:'Open sample map',source:'Illustrative position, not a truck location.',log:'Device activity',clear:'Reset practice',cell:'Connected (demo)',ok:'Responding (demo)',bad:'Check sensor',strong:'Normal voltage (demo)',low:'Low voltage (demo)',queue:'Sample alert queued',notSent:'Not sent',closed:'Close',veh:'Demo truck',tips:'Buzzer and notifications are simulated. No camera footage is recorded.',noLog:'No events yet.',fuelDetail:'Fuel dropped suddenly. Park safely and call the owner.',tamperDetail:'Movement detected near the tank. Park safely and call the owner.',weakDetail:'Device battery voltage is low. Ask the owner to check power.',faultDetail:'A tank sensor did not respond. Tank status is uncertain.',noSignalDetail:'Readings are unavailable. The tank’s condition is unknown.',normalDetail:'No alert in this sample. No real truck is connected.'},
te:{device:'ట్రక్కు, పరికరం',lab:'ట్రక్కు, పరికరం సమాచారం',hint:'ఇది సాధన మాత్రమే. నిజమైన పరికరానికి ఏదీ పంపబడదు.',pair:'నమూనా పరికరం జోడించండి',remove:'నమూనా పరికరం తీసివేయండి',paired:'నమూనా పరికరం జోడించబడింది',unpaired:'పరికరం జోడించలేదు',arm:'నమూనా రక్షణ ఆన్',disarm:'నమూనా రక్షణ ఆఫ్',armed:'నమూనా రక్షణ ఆన్‌లో ఉంది',disarmed:'నమూనా రక్షణ ఆఫ్‌లో ఉంది',simulate:'పరికరంలో జరిగే వాటిని చూడండి',normal:'సాధారణం',tamper:'ట్యాంక్ దగ్గర కదలిక',fuel:'ఇంధనం ఒక్కసారిగా తగ్గింది',weak:'బ్యాటరీ బలహీనంగా ఉంది',fault:'సెన్సార్ లోపం',offline:'సిగ్నల్ లేదు',summary:'నమూనా రీడింగులు',level:'ఇంధన స్థాయి',position:'GPS',battery:'బ్యాటరీ',signal:'మొబైల్ సిగ్నల్',sensor:'ట్యాంక్ సెన్సార్లు',storage:'కెమెరా / SD',buzzer:'అలారం శబ్దం',network:'హెచ్చరిక పంపడం',na:'సమాచారం లేదు',ready:'సిద్ధం (నమూనా)',clip:'నమూనా ఫోటో కోసం వేచి ఉంది',quiet:'ఆఫ్',ring:'ఆన్ (నమూనా)',review:'హెచ్చరిక చూడండి',ack:'హెచ్చరిక చూశాను',acked:'చూసినట్లు గుర్తించాం. హెచ్చరిక ఇంకా కొనసాగుతోంది.',open:'నమూనా మ్యాప్ చూడండి',source:'ఇది ఉదాహరణ మాత్రమే. ట్రక్కు స్థానం కాదు.',log:'పరికరం వివరాలు',clear:'సాధన మళ్లీ మొదలు',cell:'కనెక్షన్ ఉంది (నమూనా)',ok:'పనిచేస్తోంది (నమూనా)',bad:'సెన్సార్ చూడండి',strong:'వోల్టేజ్ సాధారణం (నమూనా)',low:'వోల్టేజ్ తక్కువ (నమూనా)',queue:'నమూనా హెచ్చరిక సిద్ధం',notSent:'పంపలేదు',closed:'మూసివేయండి',veh:'నమూనా ట్రక్కు',tips:'అలారం, హెచ్చరికలు నమూనా మాత్రమే. వీడియో రికార్డు కాదు.',noLog:'ఇంకా ఏమీ జరగలేదు.',fuelDetail:'ఇంధనం ఒక్కసారిగా తగ్గింది. సురక్షితంగా ఆపి యజమానికి ఫోన్ చేయండి.',tamperDetail:'ట్యాంక్ దగ్గర కదలిక ఉంది. సురక్షితంగా ఆపి యజమానికి ఫోన్ చేయండి.',weakDetail:'బ్యాటరీ బలహీనంగా ఉంది. పవర్ కనెక్షన్ చూడమని యజమానికి చెప్పండి.',faultDetail:'సెన్సార్ స్పందించలేదు. ట్యాంక్ పరిస్థితి తెలియదు.',noSignalDetail:'రీడింగులు లేవు. ట్యాంక్ పరిస్థితి తెలియదు.',normalDetail:'నమూనాలో హెచ్చరిక లేదు. నిజమైన ట్రక్కు కనెక్ట్ కాలేదు.'},
hi:{device:'ट्रक और डिवाइस',lab:'ट्रक और डिवाइस की जानकारी',hint:'सिर्फ़ अभ्यास। असली डिवाइस को कुछ नहीं भेजा जाता।',pair:'नमूना डिवाइस जोड़ें',remove:'नमूना डिवाइस हटाएँ',paired:'नमूना डिवाइस जुड़ा है',unpaired:'कोई डिवाइस नहीं जुड़ा',arm:'नमूना सुरक्षा चालू करें',disarm:'नमूना सुरक्षा बंद करें',armed:'नमूना सुरक्षा चालू है',disarmed:'नमूना सुरक्षा बंद है',simulate:'डिवाइस की स्थिति आज़माएँ',normal:'सामान्य',tamper:'टंकी के पास हलचल',fuel:'डीज़ल अचानक कम हुआ',weak:'बैटरी कमज़ोर',fault:'सेंसर में दिक्कत',offline:'सिग्नल नहीं है',summary:'नमूना रीडिंग',level:'डीज़ल का स्तर',position:'GPS',battery:'बैटरी',signal:'मोबाइल सिग्नल',sensor:'टंकी के सेंसर',storage:'कैमरा / SD',buzzer:'अलार्म',network:'सूचना',na:'जानकारी नहीं है',ready:'तैयार (नमूना)',clip:'नमूना फ़ोटो कतार में है',quiet:'बंद',ring:'चालू (नमूना)',review:'चेतावनी देखें',ack:'चेतावनी देख ली',acked:'देख लिया। चेतावनी अभी जारी है।',open:'नमूना नक्शा देखें',source:'यह सिर्फ़ उदाहरण है, ट्रक की जगह नहीं।',log:'डिवाइस की गतिविधि',clear:'अभ्यास फिर शुरू करें',cell:'जुड़ा है (नमूना)',ok:'काम कर रहा है (नमूना)',bad:'सेंसर जाँचें',strong:'वोल्टेज सामान्य (नमूना)',low:'वोल्टेज कम (नमूना)',queue:'नमूना सूचना कतार में है',notSent:'भेजी नहीं गई',closed:'बंद करें',veh:'नमूना ट्रक',tips:'अलार्म और सूचनाएँ सिर्फ़ नमूने हैं। कोई वीडियो रिकॉर्ड नहीं होता।',noLog:'अभी कोई गतिविधि नहीं है।',fuelDetail:'डीज़ल अचानक कम हुआ। सुरक्षित जगह रुकें और मालिक को फ़ोन करें।',tamperDetail:'टंकी के पास हलचल है। सुरक्षित जगह रुकें और मालिक को फ़ोन करें।',weakDetail:'डिवाइस की बैटरी कमज़ोर है। मालिक से बिजली का कनेक्शन जाँचने को कहें।',faultDetail:'सेंसर जवाब नहीं दे रहा। टंकी की स्थिति पता नहीं है।',noSignalDetail:'रीडिंग नहीं मिल रही। टंकी की स्थिति पता नहीं है।',normalDetail:'नमूने में कोई चेतावनी नहीं। असली ट्रक जुड़ा नहीं है।'}
};
const modes=['normal','tamper','fuel','weak','fault','offline'];
const setup=()=>({paired:false,armed:false,mode:'offline',seen:false,alarm:false,log:[]});
let state=setup(),lang='te';
const d=document,$=id=>d.getElementById(id),root=$('device-panel'), t=()=>ui[lang];
const el=(tag,txt,parent)=>{const n=d.createElement(tag);n.textContent=txt;if(parent)parent.append(n);return n;};
const tr=(name)=>t()[name];
function entry(type){state.log.unshift({type,time:Date.now()});state.log.length=Math.min(state.log.length,12);}
function withButton(parent,id,text,click,pressed){const b=el('button',text,parent);b.id=id;b.type='button';if(pressed!==undefined)b.setAttribute('aria-pressed',String(pressed));b.addEventListener('click',click);return b;}
function rerender(focus){render();if(focus)$(focus)?.focus();}
function render(){
 $('device-open-label').textContent=tr('device');
 if(!root.open)return;
 const body=$('device-body');body.replaceChildren();
 $('device-heading').textContent=tr('lab');$('device-close').textContent=tr('closed');
 el('p',tr('hint'),body).className='demo';
 el('p',state.paired?tr('veh')+' · TX-DEMO-001 · '+tr('paired'):tr('unpaired'),body).className='device-state';
 const controls=el('div','',body);controls.className='d-controls';
 withButton(controls,'pair-device',tr(state.paired?'remove':'pair'),()=>{
  if(state.paired){state=setup();entry('unpaired');}
  else {state={...setup(),paired:true,mode:'normal'};entry('paired');}
  rerender('pair-device');
 });
 if(!state.paired)return;
 withButton(controls,'arm-device',tr(state.armed?'disarm':'arm'),()=>{
  state.armed=!state.armed;
  if(!state.armed)state.alarm=false;
  entry(state.armed?'armed':'disarmed');rerender('arm-device');
 },state.armed);
 el('p',tr(state.armed?'armed':'disarmed'),body);
 const events=el('div','',body);events.className='d-events';
 el('h3',tr('simulate'),events);
 const grid=el('div','',events);grid.className='d-buttons';
 for(const m of modes)withButton(grid,'event-'+m,tr(m),()=>{
  state.mode=m;state.seen=false;
  if(state.armed&&(m==='tamper'||m==='fuel'))state.alarm=true;
  entry(m);rerender('event-'+m);
 },state.mode===m);
 const status=el('section','',body);status.className='d-status';
 status.setAttribute('aria-live','polite');
 el('h3',tr(state.mode),status);
 el('p',tr(({normal:'normalDetail',tamper:'tamperDetail',fuel:'fuelDetail',weak:'weakDetail',fault:'faultDetail',offline:'noSignalDetail'})[state.mode]),status);
 if(state.mode!=='normal'&&state.mode!=='offline'){
  if(state.seen)el('p',tr('acked'),status);
  else withButton(status,'ack-device',tr('ack'),()=>{state.seen=true;entry('review');rerender();$('device-heading').focus();});
 }
 el('h3',tr('summary'),body);
 const dl=el('dl','',body);dl.className='d-cards';
 const liveSample=state.mode!=='offline', warning=state.mode==='tamper'||state.mode==='fuel';
 const readings={
  level:state.mode==='fault'?tr('na'):state.mode==='fuel'?'37%':'72%',
  position:'15.5057°, 80.0499°',
  battery:tr(state.mode==='weak'?'low':'strong'),
  signal:tr('cell'),sensor:tr(state.mode==='fault'?'bad':'ok'),
  storage:tr(state.alarm?'clip':'ready'),
  buzzer:tr(state.alarm?'ring':'quiet'),
  network:tr(state.armed&&warning?'queue':'notSent')
 };
 for(const [k,v] of Object.entries(readings)){const card=el('div','',dl);el('dt',tr(k),card);el('dd',liveSample?v:tr('na'),card);}
 if(liveSample){
  const map=el('details','',body);el('summary',tr('open'),map);
  el('p',tr('source'),map);
  const canvas=el('div','',map);canvas.className='sample-map';canvas.setAttribute('aria-hidden','true');el('span','●',canvas);
 }
 el('p',tr('tips'),body);
 el('h3',tr('log'),body);
 if(!state.log.length)el('p',tr('noLog'),body);
 else {const log=el('ol','',body);const format=new Intl.DateTimeFormat(lang+'-IN',{hour:'numeric',minute:'2-digit'});
  for(const item of state.log)el('li',tr(item.type)+' · '+format.format(item.time),log);}
 withButton(body,'reset-device',tr('clear'),()=>{state=setup();rerender('pair-device');});
}
window.tankxDeviceLanguage=(value)=>{lang=ui[value]?value:'te';render();};
$('device-open').addEventListener('click',()=>{root.showModal();render();$('device-heading').focus();});
render();
})();
