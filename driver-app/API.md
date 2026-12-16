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
