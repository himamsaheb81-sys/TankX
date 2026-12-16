# TankX: device to app
The hosted app is a simulator. The portable C++ decision core is runnable on a computer and can be integrated into the ESP32 firmware; it does not assign hardware pins, drive a buzzer, configure a modem or capture photos. Test values in test_decision.cpp are not field thresholds.

## Connect in this order
1. ESP32 bench adapter: check calibrated fuel readings, debounced SW-420 state, ultrasonic readings and sensor validity, GPS fix/time, supply measurements, camera and SD availability separately. Feed only trustworthy fuel percentages and confirmed tamper signals to the engine. Do not treat raw pin values as liters. Define a trusted parked/armed rule before enabling automatic detection. Characterize slosh, empty tank, theft-like test inputs and false alarms using a safe dry bench fixture first.
2. Alarm/camera adapter: local protection should not depend on the network. Apply the latched decision to the hardware, queue at most one capture per incident, record capture success separately, and require a protected reset. Preserve an intended latched state across reboot if the field requirements call for it. Do not install a prototype beside fuel; have the power, enclosure, mounting, wiring, and hazardous-area suitability reviewed.
3. Transport and server: provision per-device credentials, authenticate encrypted traffic, validate unit/range/timestamps, and deduplicate by deviceId plus eventId. Buffer events locally with bounded capacity; retry with backoff; preserve capture/notification failure status. Test the actual modem and carrier. SMS delivery and remote commands are not implemented here.
4. App: create owner/driver roles, explicit device pairing, truck list, live fuel/GPS and alert history, device health, restricted camera evidence, and notification delivery receipts. Show no signal when a heartbeat expires or is missing, with last-seen time marked separately. Keep acknowledgements distinct from alarm reset. Do not expose vehicle location or camera footage publicly. Practice and live mode must be clearly separated.

## Suggested versioned message shape
```json
{
  "schemaVersion": 1,
  "deviceId": "TX-DEMO-001",
  "eventId": "sample-0001",
  "observedAt": "2026-12-15T12:00:00Z",
  "fuelPercent": 72,
  "fuelValid": true,
  "position": null,
  "gpsFix": false,
  "batteryMilliVolts": null,
  "batteryLow": false,
  "tamperConfirmed": false,
  "sensorFault": false,
  "sdReady": false,
  "alarmLatched": false,
  "eventKind": "heartbeat",
  "captureState": "not_requested"
}
```
Null means unknown. In real deployment choose a heartbeat interval from the tested link and explicitly define the age that counts as stale. Validate signed device identity on the server instead of trusting the deviceId field. Keep sample identity, locations, and events out of the production tenant.

## Bench test
From this project directory:
```sh
c++ -std=c++17 -Wall -Wextra -Werror iot/test_decision.cpp -o /tmp/tankx-test
/tmp/tankx-test
```
Before a pilot: verify on the specific ESP32 and sensors; test calibration, disconnection, power cycle, false alarms, SD full, stale GPS, lost signal, duplicate delivery, notification failure, and recovery. Separately test the UI with parked drivers who prefer each language and verify actual Telugu/Hindi audio playback on their phones.
