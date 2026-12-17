const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
function run(){
 class Element {
  constructor(){this.events={};this.attrs={};this.open=false;}
  addEventListener(k,fn){this.events[k]=fn;}
  setAttribute(k,v){this.attrs[k]=v;}
  removeAttribute(k){delete this[k];delete this.attrs[k];}
  showModal(){this.open=true;}
  focus(){}
  click(){return this.events.click?.({preventDefault(){}});}
 }
 const elements=new Map(), node=id=>{if(!elements.has(id))elements.set(id,new Element());return elements.get(id);};
 const document={getElementById:node,hidden:false,addEventListener(k,v){this[k]=v;}};
 let requests=0, clears=[], success, error, tick, now=1700000000000;
 const FakeDate=class extends Date{static now(){return now;}};
 const geo={watchPosition(yes,no,opts){assert.equal(opts.maximumAge,0);++requests;success=yes;error=no;return requests-1;},clearWatch(n){clears.push(n);}};
 const window={isSecureContext:true,setInterval(fn){tick=fn;return 1;},clearInterval(){},addEventListener(){}};
 const context=vm.createContext({window,navigator:{geolocation:geo},document,URL,Intl,Date:FakeDate});
 vm.runInContext(fs.readFileSync('dist/map.js','utf8'),context);
 const g=node('maps-google'), state=node('maps-status');
 window.tankxMapLanguage('en');
 node('maps-entry').click();
 assert.equal(node('maps-truck-title').textContent,'No truck location yet');
 assert.equal(node('maps-truck-directions').href,undefined);
 window.tankxTruckFix=()=>({fix:{latitude:15.5,longitude:80.04},labels:{truckGPS:'Truck GPS',mapPrivacy:'Google Maps',openMap:'Open map'}});
 window.tankxRefreshMap();
 const route=new URL(node('maps-truck-directions').href);
 assert.equal(route.pathname,'/maps/dir/');
 assert.equal(route.searchParams.get('destination'),'15.500000,80.040000');
 assert.equal(route.searchParams.get('dir_action'),'navigate');
 window.tankxTruckFix=()=>({fix:null,labels:{noGPS:'No current GPS'}});
 window.tankxRefreshMap();
 assert.equal(node('maps-truck-directions').href,undefined);
 node('maps-phone').click();
 assert.equal(requests,0);
 assert.equal(state.textContent,'Phone GPS is off');
 node('maps-gps').click();
 assert.equal(requests,1);
 assert.equal(g.href,undefined);
 success({coords:{latitude:15.5057,longitude:80.0499,accuracy:23.1},timestamp:now});
 assert.equal(state.textContent,'Your phone location');
 assert.equal(new URL(g.href).searchParams.get('query'),'15.505700,80.049900');
 assert.match(node('maps-accuracy').textContent,/±24/);
 now+=61000;tick();
 assert.equal(state.textContent,'Waiting for a fresh location');
 assert.equal(g.href,undefined);assert.equal(node('maps-coords').textContent,'');
 success({coords:{latitude:400,longitude:80,accuracy:3},timestamp:now});
 assert.equal(g.href,undefined);
 node('maps-truck').click();assert.deepEqual(clears,[0]);
 node('maps-phone').click();node('maps-gps').click();error({code:1});
 assert.match(state.textContent,/Location access is off/);assert.deepEqual(clears,[0,1]);
 node('maps-gps').click();
 success({coords:{latitude:10,longitude:20,accuracy:8},timestamp:now});
 document.hidden=true;document.visibilitychange();
 assert.equal(g.href,undefined);assert.deepEqual(clears,[0,1,2]);
 success({coords:{latitude:10,longitude:20,accuracy:8},timestamp:now});
 assert.equal(g.href,undefined);
 window.tankxMapLanguage('hi');
 assert.equal(node('maps-entry-label').textContent,'नक्शा');
 window.tankxMapLanguage('te');
 assert.equal(node('maps-entry-label').textContent,'మ్యాప్స్');
}
run();console.log('PASS: permission opt-in, accurate link, stale/invalid GPS, denial, clearing watches, and translations');
