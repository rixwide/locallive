# Host service API (v0)

Base: `http://<host>:3000`. Every response carries `X-LocalLive-Version`. Changes are additive by default and recorded here in the same pull request.

| Endpoint | Who may call it | Purpose |
|---|---|---|
| `GET /api/info` | Anyone on the network | Version and whether a session is running. Never reveals the passkey. |
| `POST /api/token` | Viewers: only with the correct passkey. Host: this machine only | Returns the media server address and a short-lived join token |
| `GET /api/session` | This machine only | Current passkey, viewer links for every LAN address (QR link carries the passkey), viewer count |
| `POST /api/session/rotate` | This machine only | New passkey; optionally disconnect all viewers |
| `GET /api/health` | Anyone | Media server status and connected viewer count |
| `GET /api/diagnostics` | This machine only | Support bundle: versions, adapters, ports, recent log lines (never the passkey) |

Status: only `GET /api/info` exists (Phase 0). The rest arrive in Phase 2.

## Passkey
- 6 digits, created at session start, kept in memory only.
- QR link: `http://<LAN-IP>:3000/#<passkey>`. The fragment is never sent to the server or logged. The viewer page reads it and submits it to `POST /api/token`.
- Wrong guesses are limited per device and across the network (for example 5 per minute per device, 30 per minute in total).
- A door lock, not encryption (see `SECURITY.md`).

## Tokens
Short-lived (about 6 hours). Viewer: subscribe only. Host: publish and subscribe, issued only to loopback requests. The room name is `main` in v0.1.

## Planned request and response shapes (draft, finalise in Phase 2)
```
POST /api/token   { "role": "viewer", "passkey": "123456" }
200 { "url": "ws://<host-ip>:7880", "token": "<jwt>", "room": "main" }
401 { "error": "bad_passkey" }
429 { "error": "too_many_attempts", "retryAfterSeconds": 60 }
```
