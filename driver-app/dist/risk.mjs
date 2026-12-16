export function scoreThreat(s) {
 if (!s || s.stale || s.sensorFault) return null;
 const finite=n=>typeof n==='number'&&Number.isFinite(n);
 const available = finite(s.vibrationHz) || finite(s.fuelDropPct) || typeof s.tamperSwitch==='boolean' || typeof s.powerCut==='boolean';
 if(!available) return null;
 // Lab defaults only: calibrate on the actual sensor and vehicle before field use.
 const factors=[
  ['Vibration', finite(s.vibrationHz)&&s.vibrationHz>=75?25:0],
  ['Fuel drop', finite(s.fuelDropPct)&&s.fuelDropPct>=10?35:0],
  ['Tamper switch',s.tamperSwitch===true?25:0],
  ['Power cut',s.powerCut===true?35:0]
 ];
 return {score:Math.min(100,factors.reduce((a,[,value])=>a+value,0)),factors:factors.filter(([,value])=>value)};
}
