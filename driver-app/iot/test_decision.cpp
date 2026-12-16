#include "TankxDecision.hpp"
#include <cassert>
#include <iostream>
#include <limits>
using namespace tankx;
static Sample s(std::uint32_t ms,float fuel){return {ms,true,true,true,false,true,fuel,false};}
int main(){
 const Limits testOnly{10,1000,5000};
 Engine d(testOnly);
 assert(!d.ingest(s(0,70)).buzzerOn);
 auto a=d.ingest(s(1000,55));
 assert(a.newReasons==fuel_drop&&a.buzzerOn&&a.requestCapture&&a.queueAlert);
 auto b=d.ingest(s(2000,54));
 assert(b.buzzerOn&&!b.requestCapture&&!b.queueAlert);
 d.authorizedReset();
 auto c=s(4000,50);c.parked=false;c.tamperConfirmed=true;
 assert(!d.ingest(c).buzzerOn);
 c.parked=true;
 assert(d.ingest(c).newReasons==tamper);
 d.authorizedReset();
 auto f=s(6000,std::numeric_limits<float>::quiet_NaN());f.tamperValid=false;
 assert(d.ingest(f).sensorFault&&!d.ingest(f).buzzerOn);
 assert(!d.ingest(s(7000,70)).buzzerOn);
 assert(!d.ingest(s(15000,28)).buzzerOn); // Never compare stale and fresh readings.
 Engine wrap(testOnly);
 assert(!wrap.ingest(s(UINT32_MAX-400,80)).buzzerOn);
 assert(wrap.ingest(s(800,55)).newReasons==fuel_drop);
 auto low=s(16000,28);low.lowBattery=true;assert(d.ingest(low).lowBattery);
 std::cout << "PASS: fuel drop, tamper, parked gate, latch, reset, no duplicate, invalid or stale sample, rollover, low battery\n";
}
