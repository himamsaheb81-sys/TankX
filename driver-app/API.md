# TankX pilot HTTP API (v1)

Use HTTPS outside localhost. Send the matching key as `Authorization: Bearer …`. Use distinct device, driver, and owner keys. Do not embed real keys in firmware committed to Git or in frontend code. See [IoT handoff](iot/HANDOFF.md) for packet fields, signing context, and hardware checks.

| Method and path | Access | Result |
|---|---|---|
| GET /api/health | Public | Service health only; no device data |
| POST /api/v1/telemetry | Device | Validated JSON reading; 202 for new packet, 200 for a duplicate |
| GET /api/v1/dashboard | Driver or owner | Current reading, last-seen time and recent alerts; stale reading and location omitted |
| POST /api/v1/alerts/:eventId/ack | Owner | Marks the alert seen; does not stop the alarm |
| POST /api/v1/bench/sample/:scenario | Owner in bench mode only | Sends a synthetic normal, tamper, or fuel_drop reading; never exposes a truck pin |

The free bench instance uses ephemeral storage and may sleep. Its data is clearly marked as sample data. A field installation needs authenticated hardware, storage/uptime appropriate for a truck, and separate configuration and testing for any notifications or camera service. Google Maps opens only when explicitly selected; a Maps API key or browser plug-in is not needed for this flow.

## Fleet console (v1 extension)
- `GET /api/v1/stream` returns a dashboard snapshot immediately and every three seconds over an authenticated Server-Sent Events stream. The console uses fetch headers for the key rather than putting a key in a URL. There are at most 12 viewers and each stream expires after 90 seconds; visible consoles reconnect. This is not Socket.IO.
- Optional telemetry fields: `temperatureC`, `vibrationHz`, `fuelDropPct`, `tamperSwitch`, `powerCut`; position can include `speedKmh` and `headingDeg`. Missing values stay unknown. See `dist/risk.mjs` for the transparent prototype scoring rules, which are not calibrated for a truck and cannot activate anything.
- Optional `TANKX_FLEET_KEY` and `TANKX_ADMIN_KEY` enable authenticated viewer roles. These are separate from the driver/owner/device keys. The owner alone acknowledges or sends bench samples. This is still a one-device pilot; role tabs in practice only preview layouts.
- Leaflet ships with this build. An OpenStreetMap base layer can be requested for sample locations only; map requests are not sent for connected truck coordinates. No reverse geocoder is configured. The console has a sample map circle, not live geofence notifications.
- The sample gallery, soft browser tone, and delivery previews make no MQTT, SMS, push, call or vehicle siren requests. CSV and browser print-to-PDF work without a paid service. The hosted bench uses in-memory SQLite; local persistent SQLite is supported. MongoDB Atlas is not connected.
