'use strict';
(() => {
const strings={
en:{maps:'Maps',phone:'My live location',truck:'Truck location',start:'Start phone GPS',stop:'Stop phone GPS',close:'Close',off:'Phone GPS is off',wait:'Getting your phone location…',live:'Your phone location',stale:'Waiting for a fresh location',denied:'Location access is off. Allow it in your browser settings, then try again.',unknown:'Location isn’t available yet. Check your phone location settings and signal.',unsupported:'This browser can’t provide your location.',truckNone:'No truck location yet',truckExplain:'A real TankX device must be paired and sending GPS data. Your phone’s location is not your truck’s location.',privacy:'TankX doesn’t save your location. Opening Google Maps sends the selected pin to Google.',accuracy:'Reported accuracy',updated:'Updated',open:'Open in Google Maps',linkLabel:'Google Maps opens in another tab',meter:'m',park:'Use while parked. This view stops when you close or leave it.'},
te:{maps:'మ్యాప్స్',phone:'నా ప్రస్తుత స్థానం',truck:'ట్రక్కు స్థానం',start:'ఫోన్ GPS ఆన్ చేయండి',stop:'ఫోన్ GPS ఆపండి',close:'మూసివేయండి',off:'ఫోన్ GPS ఆఫ్‌లో ఉంది',wait:'ఫోన్ స్థానం తెలుసుకుంటోంది…',live:'మీ ఫోన్ స్థానం',stale:'కొత్త స్థానం కోసం వేచి ఉంది',denied:'స్థానానికి అనుమతి లేదు. బ్రౌజర్ సెట్టింగ్స్‌లో అనుమతించి మళ్లీ ప్రయత్నించండి.',unknown:'స్థానం ఇంకా తెలియలేదు. ఫోన్ లొకేషన్ సెట్టింగ్స్, సిగ్నల్ చూడండి.',unsupported:'ఈ బ్రౌజర్ మీ స్థానాన్ని చూపలేకపోతోంది.',truckNone:'ట్రక్కు స్థానం ఇంకా తెలియదు',truckExplain:'నిజమైన TankX పరికరాన్ని జోడించాలి. అది GPS సమాచారం పంపాలి. ఫోన్ స్థానం ట్రక్కు స్థానం కాదు.',privacy:'TankX మీ స్థానాన్ని సేవ్ చేయదు. Google Maps తెరిస్తే ఈ స్థానాన్ని Googleకి పంపుతుంది.',accuracy:'స్థాన ఖచ్చితత్వం',updated:'చివరి అప్‌డేట్',open:'Google Mapsలో చూడండి',linkLabel:'Google Maps కొత్త ట్యాబ్‌లో తెరుస్తుంది',meter:'మీ',park:'వాహనం ఆపినప్పుడు మాత్రమే వాడండి. ఈ స్క్రీన్ వదిలితే GPS ఆగిపోతుంది.'},
hi:{maps:'नक्शा',phone:'मेरी लाइव लोकेशन',truck:'ट्रक की लोकेशन',start:'फ़ोन GPS चालू करें',stop:'फ़ोन GPS बंद करें',close:'बंद करें',off:'फ़ोन GPS बंद है',wait:'फ़ोन की लोकेशन ढूँढ रहे हैं…',live:'आपके फ़ोन की लोकेशन',stale:'नई लोकेशन का इंतज़ार है',denied:'लोकेशन की अनुमति नहीं है। ब्राउज़र सेटिंग में अनुमति देकर फिर कोशिश करें।',unknown:'अभी लोकेशन नहीं मिली। फ़ोन की लोकेशन सेटिंग और सिग्नल जाँचें।',unsupported:'इस ब्राउज़र में लोकेशन उपलब्ध नहीं है।',truckNone:'ट्रक की लोकेशन अभी नहीं मिली',truckExplain:'असली TankX डिवाइस जोड़ना होगा और उससे GPS डेटा आना चाहिए। फ़ोन की लोकेशन ट्रक की लोकेशन नहीं है।',privacy:'TankX आपकी लोकेशन सेव नहीं करता। Google Maps खोलने पर चुनी हुई जगह Google को भेजी जाएगी।',accuracy:'लोकेशन की सटीकता',updated:'आखिरी अपडेट',open:'Google Maps में खोलें',linkLabel:'Google Maps नए टैब में खुलेगा',meter:'मी',park:'गाड़ी खड़ी होने पर ही इस्तेमाल करें। यह स्क्रीन छोड़ने पर GPS बंद हो जाएगा।'}
};
let lang='te', view='truck', watch=null, token=0, interval=null, fix=null, status='off';
const $=id=>document.getElementById(id), dialog=$('map-panel'), link=$('maps-google');
const tr=k=>strings[lang][k];
function fresh(p,now=Date.now()){
 if(!p?.coords || !Number.isFinite(p.timestamp) || p.timestamp>now+5000 || now-p.timestamp>60000)return null;
 const {latitude,longitude,accuracy}=p.coords;
 if(!Number.isFinite(latitude)||Math.abs(latitude)>90||!Number.isFinite(longitude)||Math.abs(longitude)>180||!Number.isFinite(accuracy)||accuracy<0)return null;
 return {latitude,longitude,accuracy,timestamp:p.timestamp};
}
function mapUrl(lat,lon,route=false){
 const url=new URL(route?'https://www.google.com/maps/dir/':'https://www.google.com/maps/search/');
 url.searchParams.set('api','1');url.searchParams.set(route?'destination':'query',lat.toFixed(6)+','+lon.toFixed(6));
 if(route){url.searchParams.set('travelmode','driving');url.searchParams.set('dir_action','navigate');}
 return url.toString();
}
function render(){
 $('maps-entry-label').textContent=tr('maps');
 if(!dialog.open)return;
 for(const [id,key] of Object.entries({'map-heading':'maps','maps-truck':'truck','maps-phone':'phone','maps-close':'close','maps-truck-title':'truckNone','maps-truck-note':'truckExplain','maps-privacy':'privacy','maps-park':'park'}))$(id).textContent=tr(key);
 const truck=window.tankxTruckFix?.(), pin=truck?.fix;
 const truckLink=$('maps-truck-google'), truckRoute=$('maps-truck-directions');
 truckLink.hidden=!pin;truckRoute.hidden=!pin;
 if(pin){
  $('maps-truck-title').textContent=truck.labels.truckGPS;
  $('maps-truck-note').textContent=truck.labels.mapPrivacy;
  truckLink.href=mapUrl(pin.latitude,pin.longitude);
  truckLink.textContent=truck.labels.openMap;
  truckRoute.href=mapUrl(pin.latitude,pin.longitude,true);
  truckRoute.textContent=({en:'Directions to truck',te:'ట్రక్కుకు దారి',hi:'ट्रक तक का रास्ता'})[lang];
 }else{
  truckLink.removeAttribute('href');truckRoute.removeAttribute('href');
  if(truck)$('maps-truck-note').textContent=truck.labels.noGPS;
 }
 const onPhone=view==='phone';
 $('maps-truck').setAttribute('aria-pressed',String(!onPhone));
 $('maps-phone').setAttribute('aria-pressed',String(onPhone));
 $('maps-phone-view').hidden=!onPhone;
 $('maps-truck-view').hidden=onPhone;
 $('maps-gps').textContent=tr(watch===null?'start':'stop');
 const active=!!(watch!==null&&fix&&Date.now()-fix.timestamp<=60000);
 const title=$('maps-status');const label=tr(active?'live':status==='live'?'stale':status);
 if(title.textContent!==label)title.textContent=label;
 $('maps-fix').hidden=!active;link.hidden=!active;
 if(active){
  $('maps-coords').textContent=fix.latitude.toFixed(6)+', '+fix.longitude.toFixed(6);
  $('maps-accuracy').textContent=tr('accuracy')+': ±'+Math.ceil(fix.accuracy)+' '+tr('meter');
  $('maps-time').textContent=tr('updated')+': '+new Intl.DateTimeFormat(lang+'-IN',{hour:'numeric',minute:'2-digit',second:'2-digit'}).format(fix.timestamp);
  link.href=mapUrl(fix.latitude,fix.longitude);
  link.textContent=tr('open');link.title=tr('linkLabel');
 } else{
  link.removeAttribute('href');
  $('maps-coords').textContent='';$('maps-accuracy').textContent='';$('maps-time').textContent='';
 }
}
function stop(next='off'){
 token++;
 if(watch!==null)navigator.geolocation.clearWatch(watch);
 if(interval!==null)window.clearInterval(interval);
 watch=null;interval=null;fix=null;status=next;
 link.removeAttribute('href');
 $('maps-coords').textContent='';$('maps-accuracy').textContent='';$('maps-time').textContent='';
 render();
}
function start(){
 if(!window.isSecureContext||!navigator.geolocation){stop('unsupported');return;}
 status='wait';const id=++token;
 try{
  watch=navigator.geolocation.watchPosition(p=>{
   if(id!==token)return;
   fix=fresh(p);status=fix?'live':'stale';render();
  },err=>{
   if(id!==token)return;
   if(err.code===1)stop('denied');
   else{fix=null;status='unknown';render();}
  },{enableHighAccuracy:true,maximumAge:0,timeout:15000});
  interval=window.setInterval(()=>{
   if(fix&&Date.now()-fix.timestamp>60000){fix=null;status='stale';render();}
  },1000);
  render();
 }catch{stop('unsupported');}
}
function show(which){
 if(which!=='phone')stop();
 view=which;render();
}
window.tankxRefreshMap=render;
for(const id of ['maps-truck-google','maps-truck-directions'])$(id).addEventListener('click',e=>{if(!window.tankxTruckFix?.()?.fix){e.preventDefault();render();}});
window.tankxMapLanguage=l=>{lang=Object.hasOwn(strings,l)?l:'te';render();};
$('maps-entry').addEventListener('click',()=>{view='truck';dialog.showModal();render();$('map-heading').focus();});
$('maps-truck').addEventListener('click',()=>show('truck'));
$('maps-phone').addEventListener('click',()=>show('phone'));
$('maps-gps').addEventListener('click',()=>watch===null?start():stop());
link.addEventListener('click',e=>{if(!fix||Date.now()-fix.timestamp>60000){e.preventDefault();fix=null;status='stale';render();}});
dialog.addEventListener('close',()=>stop());
document.addEventListener('visibilitychange',()=>{if(document.hidden&&watch!==null)stop();});
window.addEventListener('pagehide',()=>stop());
render();
})();
