# Architecture

```
HOST LAPTOP (wired to the router when possible)
  Start script (v0.1) / launcher (later)
    starts and watches the media server and the host service, opens the host page
  Host service (Node.js, TypeScript)
    serves the host and viewer pages; HTTP API; finds the LAN address;
    creates random media server keys and a fresh passkey at every start
  Media server (livekit-server binary, bundled, version-pinned)
    signaling WebSocket :7880, media UDP :7882, TCP fallback :7881  (defaults; verify in S1)
  Browser tab (Chrome or Edge): http://localhost:3000/host
    captures screen, screen audio and microphone, publishes once

VIEWERS (phones, laptops): http://<LAN-IP>:3000/
    scan the QR code or type the passkey, receive a subscribe-only token,
    then receive video and audio from the media server

Media path: host browser --1 stream--> media server --copies--> N viewers
```

## Principles
1. **The media server is bundled, pinned and unmodified.** Upgrading is a version bump plus tests.
2. **The host service is stateless.** Secrets live in memory and change at every start.
3. **Least privilege.** Viewer tokens only subscribe. Host tokens only go to the host machine.
4. **One room in v0.1, but the room name travels in every token**, so rooms can be added later without a rewrite.
5. **No development keys in releases.**
6. **Keep the host awake** (screen wake lock plus runbook guidance).
7. **Choose the right network adapter.** Detect all, guess the best, let the host change it.
8. **Quality settings live in one file** (`config.ts`): resolution, frame rate and bitrate per preset.

## Why a media server
A host browser cannot upload 100 separate streams. The media server (an SFU) receives one stream and copies it to each viewer. The limit becomes Wi-Fi airtime, not software. See ADR-001 and `docs/DEPLOYMENT.md`.

## Audio
Microphone and screen audio are separate tracks in the same room (ADR-006). Viewers start muted for autoplay rules and tap to hear.

## Security model
See `SECURITY.md` and ADR-009.
