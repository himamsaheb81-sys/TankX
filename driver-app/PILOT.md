# TankX: run the browser app and pilot API
## Fastest: one command, no account or cost
1. Install a current Node.js 24 release.
2. Extract the ZIP and open PowerShell in the driver-app folder.
3. Run `node server/start-bench.mjs`.
4. Open http://127.0.0.1:3000. Tap Owner setup, paste the server address and the temporary owner key printed in PowerShell, and connect.
5. Type w then Enter in PowerShell for a warning. Open Alerts to acknowledge it. Type p then Enter and wait about 30 seconds for the app to show no signal. Type q then Enter to shut down. The data and temporary keys are for this run only.

## Engineering handoff
This is a one-device pilot with separate driver view, owner acknowledgement, and device ingest keys. All API data calls require the correct key. The app reads updates every three seconds. It removes the position and readings when there is no fresh device data. Acknowledging an alert does not clear the alarm, record an actual camera capture, or transmit anything to the truck. The keys are supplied at runtime, not saved by the browser. Do not paste them into chat, screenshots, GitHub, or public browser code.

Use a private persistent storage directory for TANKX_DB, configure different 32+ character base64url keys, TANKX_DEVICE_ID, TANKX_DATA_MODE=field only for real packets, and start `node server/pilot.mjs`. Leave the server bound to localhost and front it with a trusted HTTPS proxy, or use an equivalent secured deployment platform; use short credential rotation windows for a pilot. Set TANKX_WEB_ORIGIN to the exact HTTPS hosted frontend origin if the frontend and backend are separate. Do not open firewall ports or expose a plaintext service. Verify identity/device and security requirements before a real deployment. Camera images, real push/SMS, multi-fleet management and remote controls are not part of this pilot.

POST JSON to /api/v1/telemetry with Authorization: Bearer DEVICE_KEY. Use the packet schema and hardware checklist in iot/HANDOFF.md. Set position to null until GPS has a fix; with a fix use position.latitude, position.longitude, and position.fixAt (UTC ISO timestamp with Z). Camera files, and arbitrary device fields are not accepted as a substitute for real telemetry. Never label generated or bench readings as field data.

## Hosting and GitHub
- GitHub holds this source. GitHub Pages can serve dist/ as a static website but cannot run the Node device API.
- render-pilot.yaml is an optional Render Free bench template. It explicitly uses memory only; free Render services can sleep and do not provide a durable disk. It is not a production or always-on deployment. Use the app owner key in the browser and keep the device key only on the ingest client. Paste the exact website origin as TANKX_WEB_ORIGIN if the app and API are on separate origins.
- For a real internet pilot, first choose a host with persistent storage and acceptable uptime, or build a managed-database adapter. Verify that your particular ESP32/modem or secure gateway can reach the HTTPS endpoint. Then test one parked truck before expanding.
- To test without hardware, run `node tests/pilot.test.mjs` and `node tests/maps.test.cjs`; the first exercises a real local HTTP server with temporary SQLite storage.

Generate a fresh hosting key for each role with `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"`. Keep the resulting values in your host's secret settings; never commit them.

## Try the hosted test server
Open the app, select **Owner setup**, and copy the owner key from Render Environment straight into the app. On Render Free the first connection can take about a minute after an idle period. Once connected, **Sample device tests** can send a normal reading, tank movement, or sudden fuel drop. Close setup to see the reading and open Alerts to review it. These owner-only controls are disabled in field mode. Sample data has no truck coordinates or physical device output.

No browser plug-in is required. The manifest includes home-screen icons. Live sensors, camera footage, SMS and push still require field integration.

Open **Fleet console** for the English-language advanced dashboard. Leave `TANKX_DATA_MODE=bench` untouched until a parked hardware test and deployment review have passed. The dark console's local practice controls do not actuate, call, capture, or notify a real device.

The Fleet Console's **Admin controls** are local browser settings. **Demo device** displays only built-in samples; turning it off clears the visible sample values. **Real-time connection** reveals the sign-in form and reads from the chosen server after authentication. Switching it off closes the stream and removes its readings. Turning either feed on does not change server mode, roles, access keys, or truck hardware.

**Admin device controls** are visible in the Admin, Fleet Manager and Vehicle Owner layouts. Truck Driver sees **Driver connection** only. After sign-in, the role from the server controls the layout; the preview selector does not grant privileges.

The Fleet Console map offers Google Maps and driving directions for the selected sample pin. The connected field view and the Driver Maps screen show truck directions only with a fresh GPS fix. Google Maps opens only after an explicit click and may show a route preview if current location is unavailable. This is standard driving navigation, not truck-height, weight, or hazardous-load routing. No Maps API key is needed for these links.
