# LocalLive: project context

Paste or read this first in any new working session, with a collaborator or an AI assistant.

## What this is
LocalLive lets a host share their screen, screen audio and microphone with people in the same room over a local Wi-Fi network, with no internet. Viewers join by QR code or a 6-digit passkey and only watch and listen. Target: up to 100 viewers on a suitable network. Open source (Apache-2.0).

## Current state
- Version: 0.0.0. Phase 0 (repository and tooling) done: install, lint, typecheck and tests pass.
- Phase 1: S1 passed on 2026-11-27 (HTTP viewing, offline, ports, TCP fallback with one phone on a hotspot). S2 passed on Brave/Windows (mic, tab and system audio audible on the phone, sync fine, echo with laptop speakers). Still open: Chrome/Edge, the non-technical tester, and S3 capacity (needs a router). See `docs/SPIKES.md`.
- Phase 2: host service has the passkey, `POST /api/token` with per-device and network rate limits, `GET /api/session`, `POST /api/session/rotate`, `GET /api/health`, `GET /api/diagnostics`, LAN detection and the media server supervisor. Covered by tests. Next: Phase 3, the host and viewer pages.
- Build plan and decisions: `docs/PRD.md`, `docs/adr/`.

## How to run and test
```bash
npm install
npm run lint && npm run typecheck && npm test
npm run dev   # http://localhost:3000/api/info
```

## Folder map
- `apps/host-service`: Node + TypeScript service (API, passkey, LAN detection, media server supervisor).
- `apps/web` (Phase 3): Vite + TypeScript host page and viewer page.
- `packages/shared`: shared constants and types.
- `spikes/`: throw-away experiments. Never import from here.
- `docs/`: all documentation. `docs/adr/` holds decisions.

## Rules that must not be broken
1. The host service never touches media. The media server (LiveKit) does.
2. Never ship LiveKit's development keys. Keys and the passkey are random at every start.
3. Viewer tokens can only subscribe. Host tokens are issued only to requests from this machine.
4. The passkey in a QR link goes in the URL fragment (`#`), and is never logged.
5. No audience microphone, chat or in-app raise hand. Out of scope by decision.
6. No database and no stored data in v0.1.
7. Any API change updates `docs/API.md` in the same pull request.
8. Do not use "LiveKit" in the product name or imply affiliation.

## Decisions in short (details in `docs/adr/`)
SFU on the host, not peer-to-peer. LiveKit bundled and version-pinned. Plain HTTP; host page on `localhost`. TypeScript + Vite + npm workspaces. Web first, Windows first, portable folder with a Start script. Separate mic and screen-audio tracks. Passkey or QR join.

## Open decisions
- Spike S1: does the viewer library work over plain HTTP on a LAN address?
- Spike S2: can non-technical hosts find "Share system audio"? If not, an Electron wrapper moves into v0.2.
- Spike S3: real capacity numbers on a real router.

## Known issues
None yet.
