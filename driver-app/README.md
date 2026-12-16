# TankX Driver
A separate driver-first web app. Telugu is the default, and the language selector is remembered on the device. The status combines an icon, text and color. Drivers can press Listen to hear the current example using a matching voice installed on their device.

## Try it
Open `dist/index.html` or serve `dist/` with any static HTTP server. Switch languages, try all three practice states, then open Alerts. The Get help screen is a practice guide; no calls are placed. If the phone has no matching voice, the app says so instead of reading Telugu with an English voice.

## From demo to a real pilot
1. Ask parked drivers to show, without coaching, how they recognize a warning, hear it, and find help. Test on their actual phones. Add professionally reviewed, bundled Telugu recordings for reliable spoken guidance.
2. Connect an authenticated, read-only TankX data source after pairing a device. Require recent telemetry before showing a normal status; show No signal for missing or stale readings. Never mix demo and live alerts.
3. Test hardware, false alarms, phone connectivity, notifications, owner contact, permission and recovery flows in a controlled truck pilot. Avoid requiring a screen while driving.
4. Before public rollout, review access controls and data retention, test updates and rollback, and verify behavior during power and network loss.

The hosted page starts in practice mode. The included pilot server accepts authenticated device packets. No physical truck, notification service, or phone calling is connected by this package alone.

## Device workshop
Open **Truck & device**, pair the demo unit, arm it, and try normal, tampering, sudden fuel drop, low battery, sensor fault, and no signal. Arming affects the simulated buzzer and queued alerts. Marking an alert seen does not clear its underlying condition. The buzzer remains latched until simulated disarm, device removal, or full reset. When the device goes offline, readings are hidden rather than inventing a normal condition. The sample map is not a tracker. The workshop and the driver's simple practice buttons are separate practice tools. Nothing is sent to a real truck.

The interface supports Telugu, Hindi, and English. Listen uses a matching system voice when available. See the IoT handoff for the recommended hardware-to-app contract and real-truck acceptance gates.

## Maps
The Maps panel separates **Truck location** (unavailable until a real device and GPS backend are connected) and **My live location**. Phone position is permission-based and browser-only. It is neither uploaded nor saved; closing the panel, changing to Truck location, or leaving the active tab stops the watch and clears the pin. Old fixes are not offered to Maps. Tap **Open in Google Maps** to pass the current coordinates to Google as a one-time pin; that map does not follow later updates.

For the working browser + telemetry bench, follow [PILOT.md](PILOT.md). The hosted preview remains in practice until you connect a server.
