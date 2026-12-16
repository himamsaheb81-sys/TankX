'use strict';
const copy={
te:{
 demo:'సాధన మాత్రమే. ట్రక్కు కనెక్ట్ కాలేదు.',sample:'ట్యాంక్ స్థితి • ఉదాహరణ',listen:'వినండి',call:'సహాయం',history:'హెచ్చరికలు',fleetLink:'ఫ్లీట్ కన్సోల్',practiceGroup:'సాధన, పరికరం డెమో',practice:'సాధన చేయండి',practiceNote:'ఏదైనా బటన్ నొక్కి చూడండి.',modeNormal:'సాధారణం',modeAlarm:'ప్రమాదం',modeOffline:'సిగ్నల్ లేదు',close:'మూసివేయండి',
 normal:['హెచ్చరిక లేదు','ఇది సాధన కోసం చూపిస్తున్న స్థితి.'],
 alarm:['ట్యాంక్ దగ్గర కదలిక','సురక్షితంగా ఆపండి. యజమానికి ఫోన్ చేయండి.'],
 offline:['సిగ్నల్ లేదు','ట్యాంక్ పరిస్థితి తెలియదు. కనెక్షన్ చూడండి.'],
 help:'నిజమైన కాల్ చేయదు. ప్రమాదం అనిపిస్తే సురక్షితమైన చోట ఆపి, మీ ఫోన్‌లో యజమాని నంబరుకు కాల్ చేయండి.',
 empty:'సాధన హెచ్చరికలు లేవు.',historyNote:'ఈసారి మీరు చేసిన సాధన మాత్రమే.',
 noVoice:'ఈ పరికరంలో తెలుగు వాయిస్ లేదు. తెలుగు వాయిస్‌ను ఫోన్ సెట్టింగ్స్‌లో జోడించి మళ్లీ ప్రయత్నించండి.',
 audioError:'ఆడియో ప్లే కాలేదు. ఫోన్ శబ్దం చూసి మళ్లీ నొక్కండి.',voicePrefix:'ఇది సాధన మాత్రమే. '
},
hi:{
 demo:'सिर्फ़ अभ्यास। कोई ट्रक जुड़ा नहीं है।',sample:'टंकी की स्थिति • उदाहरण',listen:'सुनें',call:'मदद',history:'चेतावनियाँ',fleetLink:'फ़्लीट कंसोल',practiceGroup:'अभ्यास और डिवाइस डेमो',practice:'आज़माएँ',practiceNote:'अभ्यास करने के लिए कोई बटन दबाएँ।',modeNormal:'सामान्य',modeAlarm:'चेतावनी',modeOffline:'सिग्नल नहीं',close:'बंद करें',
 normal:['कोई चेतावनी नहीं','यह सिर्फ़ उदाहरण है, असली रीडिंग नहीं।'],
 alarm:['टंकी के पास हलचल','सुरक्षित जगह रुकें। मालिक को फ़ोन करें।'],
 offline:['सिग्नल नहीं है','टंकी की स्थिति पता नहीं है। कनेक्शन जाँचें।'],
 help:'इस अभ्यास ऐप से फ़ोन नहीं लगेगा। खतरा लगे तो सुरक्षित जगह रुककर अपने फ़ोन से ट्रक के मालिक को फ़ोन करें।',
 empty:'अभी कोई अभ्यास चेतावनी नहीं है।',historyNote:'सिर्फ़ इस बार के अभ्यास की चेतावनियाँ।',
 noVoice:'इस फ़ोन में हिन्दी आवाज़ उपलब्ध नहीं है। फ़ोन की सेटिंग में हिन्दी आवाज़ जोड़कर दोबारा कोशिश करें।',
 audioError:'आवाज़ नहीं चली। फ़ोन का वॉल्यूम जाँचकर फिर दबाएँ।',voicePrefix:'यह सिर्फ़ अभ्यास है। '
},
en:{
 demo:'Practice only. No truck is connected.',sample:'Tank status • Example',listen:'Listen',call:'Get help',history:'Alerts',fleetLink:'Fleet console',practiceGroup:'Practice & device demo',practice:'Try it',practiceNote:'Tap a button to practice.',modeNormal:'Normal',modeAlarm:'Warning',modeOffline:'No signal',close:'Close',
 normal:['No alert','This is an example, not a live reading.'],
 alarm:['Movement near tank','Park somewhere safe. Call the owner.'],
 offline:['No signal','Tank status is unknown. Check the connection.'],
 help:'This demo does not place calls. If you suspect trouble, park safely and use your phone to call your truck owner.',
 empty:'No practice alerts yet.',historyNote:'Practice alerts from this visit only.',
 noVoice:'No English voice is available on this device. Add one in your phone settings and try again.',
 audioError:'Audio didn’t play. Check your volume and tap again.',voicePrefix:'This is practice only. '
}};
const $= id=>document.getElementById(id);
const buttons=[...document.querySelectorAll('[data-mode]')];
const history=[];
const readLang=()=>{try{const item=localStorage.getItem('tankx-driver-language');return Object.hasOwn(copy,item)?item:'te';}catch{return 'te';}};
let lang=readLang(),mode='normal',speechRun=0;
function stopSpeech(){speechRun++;if(window.speechSynthesis) window.speechSynthesis.cancel();$('audio-note').textContent='';}
function render(){
 const t=copy[lang];
 document.documentElement.lang=lang;
 for(const el of document.querySelectorAll('[data-t]')) el.textContent=t[el.dataset.t];
 $('lang').value=lang;
 window.tankxDeviceLanguage?.(lang);
 window.tankxMapLanguage?.(lang);
 window.tankxLiveLanguage?.(lang);
 $('status').dataset.state=mode;
 $('status-icon').setAttribute('href','#'+mode);
 $('status-title').textContent=t[mode][0];
 $('status-note').textContent=t[mode][1];
 for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
}
$('lang').addEventListener('change',()=>{
 stopSpeech();
 if(!Object.hasOwn(copy,$('lang').value))return;
 lang=$('lang').value;
 try{localStorage.setItem('tankx-driver-language',lang);}catch{}
 render();
});
for(const b of buttons)b.addEventListener('click',()=>{
 stopSpeech();
 const next=b.dataset.mode;
 if(next!==mode && next!=='normal'){history.unshift({mode:next,time:new Date()});if(history.length>12)history.pop();}
 mode=next;
 render();
});
$('listen').addEventListener('click',()=>{
 stopSpeech();
 const t=copy[lang], speech=window.speechSynthesis, current=speechRun;
 const voice=speech?.getVoices().find(v=>v.lang.toLowerCase().split(/[-_]/)[0]===lang);
 if(!voice||!window.SpeechSynthesisUtterance){$('audio-note').textContent=t.noVoice;return;}
 const u=new SpeechSynthesisUtterance(window.tankxLivePhrase?.()||(t.voicePrefix+t[mode].join('. ')));
 u.voice=voice;u.lang=voice.lang;u.rate=0.88;
 u.onerror=()=>{if(speechRun===current)$('audio-note').textContent=t.audioError;};
 speech.speak(u);
});
function openPanel(type){
 const t=copy[lang], body=$('panel-body');
 $('panel-title').textContent=t[type];
 body.replaceChildren();
 const p=document.createElement('p');
 p.textContent=type==='call'?t.help:history.length?t.historyNote:t.empty;
 body.append(p);
 if(type==='history'&&history.length){
   const list=document.createElement('ol');
   const fmt=new Intl.DateTimeFormat(lang+'-IN',{hour:'numeric',minute:'2-digit'});
   for(const item of history){
     const li=document.createElement('li');
     li.textContent=t[item.mode][0]+' · '+fmt.format(item.time);
     list.append(li);
   }
   body.append(list);
 }
 $('panel').showModal();
}
$('call').addEventListener('click',()=>openPanel('call'));
$('history').addEventListener('click',()=>{if(!window.tankxLiveAlerts?.())openPanel('history');});
render();
