#pragma once
#include <cmath>
#include <cstdint>

namespace tankx {
enum Reason : unsigned { none=0, tamper=1, fuel_drop=2 };
struct Limits {
  float dropPercentagePoints;
  std::uint32_t comparisonMinMs;
  std::uint32_t comparisonMaxMs;
};
struct Sample {
  std::uint32_t ms;
  bool armed;
  bool parked;
  bool tamperValid;
  bool tamperConfirmed; // Debounced & validated by the board adapter.
  bool fuelValid;
  float fuelPct;         // Calibrated percentage, not a raw analog reading.
  bool lowBattery;
};
struct Decision {
  unsigned newReasons;
  bool buzzerOn;
  bool requestCapture; // Process asynchronously; do not assume a photo exists.
  bool queueAlert;
  bool sensorFault;
  bool lowBattery;
};
class Engine {
  Limits limits_;
  bool baseline_ = false, latched_ = false;
  float lastFuel_ = 0;
  std::uint32_t lastMs_ = 0;
public:
  explicit Engine(Limits limits): limits_(limits) {}
  Decision ingest(const Sample& s) {
    const bool goodConfig=std::isfinite(limits_.dropPercentagePoints) &&
      limits_.dropPercentagePoints>0 && limits_.dropPercentagePoints<=100 &&
      limits_.comparisonMinMs>0 && limits_.comparisonMaxMs>=limits_.comparisonMinMs;
    const bool fuelOk=s.fuelValid&&std::isfinite(s.fuelPct)&&s.fuelPct>=0&&s.fuelPct<=100;
    const bool watching=s.armed&&s.parked;
    unsigned reasons=none;
    if(watching&&s.tamperValid&&s.tamperConfirmed) reasons|=tamper;
    if(!watching||!fuelOk||!goodConfig)baseline_=false;
    else {
      const auto elapsed=s.ms-lastMs_;  // Unsigned difference also handles millis rollover.
      if(baseline_&&elapsed>=limits_.comparisonMinMs&&elapsed<=limits_.comparisonMaxMs&&
         lastFuel_-s.fuelPct>=limits_.dropPercentagePoints) reasons|=fuel_drop;
      if(!baseline_||elapsed>=limits_.comparisonMinMs){
        baseline_=true;lastFuel_=s.fuelPct;lastMs_=s.ms;
      }
    }
    const bool newAlarm=reasons!=none&&!latched_;
    if(newAlarm)latched_=true;
    return {newAlarm?reasons:none,latched_,newAlarm,newAlarm,
      !fuelOk||!s.tamperValid||!goodConfig,s.lowBattery};
  }
  // Only call from an authenticated, explicitly authorized service/reset path.
  // Acknowledging an app notification must not call this.
  void authorizedReset() {latched_=false;baseline_=false;}
};
} // namespace tankx
