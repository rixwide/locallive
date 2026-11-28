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

Status: implemented in Phase 2. The host and viewer pages arrive in Phase 3, which also replaces the placeholder viewer count.

## Passkey
- 6 digits, created at session start, kept in memory only.
- QR link: `http://<LAN-IP>:3000/#<passkey>`. The fragment is never sent to the server or logged. The viewer page reads it and submits it to `POST /api/token`.
- Wrong guesses are limited per device and across the network: 5 per minute per device, 30 per minute in total. A locked device gets `429` until the window frees.
- A door lock, not encryption (see `SECURITY.md`).

## Tokens
Short-lived (six hours). Viewer: subscribe only. Host: publish and subscribe, issued only to loopback requests. The room name is `main` in v0.1. Media server keys are random at every start and passed to the media server through the environment, never the command line.

## Shapes

### `POST /api/token`
```jsonc
// request
{ "role": "viewer", "passkey": "123456" }
{ "role": "host" }

// 200
{ "url": "ws://192.168.1.10:7880", "token": "<jwt>", "room": "main" }

// 400
{ "error": "invalid_role" }        // or "bad_request"
// 401
{ "error": "bad_passkey" }
// 403
{ "error": "host_loopback_only" }
// 429 (also sends Retry-After)
{ "error": "too_many_attempts", "retryAfterSeconds": 60 }
```

### `GET /api/session`
```jsonc
// 200
{
  "sessionRunning": true,
  "passkey": "123456",
  "viewers": 0,
  "links": [
    {
      "address": "192.168.1.10",
      "url": "http://192.168.1.10:3000/",
      "qrUrl": "http://192.168.1.10:3000/#123456"
    }
  ]
}
// 403
{ "error": "loopback_only" }
```

### `POST /api/session/rotate`
```jsonc
// request (body optional)
{ "disconnectAll": true }

// 200 — same fields as /api/session, plus
{ "disconnected": 3 }
```

### `GET /api/health`
```jsonc
// 200
{
  "mediaServer": { "state": "running", "restarts": 0 },
  "viewers": 0,
  "uptimeSeconds": 120
}
```

`mediaServer.state` is one of `stopped`, `starting`, `running`, `stopping`, `failed`.

### `GET /api/diagnostics`
```jsonc
// 200
{
  "version": "0.0.0",
  "node": "v22.19.0",
  "platform": "win32-x64",
  "addresses": ["192.168.1.10"],
  "ports": { "http": 3000, "mediaHttp": 7880, "mediaTcp": 7881, "mediaUdp": 7882 },
  "session": { "running": true, "rotations": 0, "uptimeSeconds": 120 },
  "mediaServer": { "state": "running", "pid": 4242, "restarts": 0, "logs": ["..."] }
}
```
Media server log lines are redacted for the API key and secret. The passkey never appears in this response.
