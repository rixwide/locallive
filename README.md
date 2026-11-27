# LocalLive

Share your screen and your voice with everyone in the room. No internet needed.

LocalLive runs on one computer (the host) connected to a local Wi-Fi network. The host shares a screen, window or browser tab, with sound and microphone. People in the room scan a QR code or type a passkey on their own phones or laptops and watch live.

> **Status: pre-alpha (Phase 0).** Nothing is usable yet. See [docs/ROADMAP.md](docs/ROADMAP.md) for what is coming and [the build plan](docs/PRD.md) for the scope of version 0.1.

## What it is for

- Classrooms: show the teacher's screen on every student's device.
- In-person presentations to stakeholders, without relying on venue Wi-Fi or the internet.

Viewers only watch and listen. There is no audience microphone, chat or raise-hand feature: questions happen in the room.

## Planned quickstart (version 0.1, Windows)

1. Download the latest release zip and unzip it.
2. Double-click **Start**. If Windows warns that it protected your PC, click **More info**, then **Run anyway** (the first releases are unsigned).
3. Allow the app through the firewall on **private** networks when asked.
4. In the browser page that opens, click **Start sharing** and choose what to share. Tick **Share system audio** if you want the computer's sound.
5. Show the QR code and passkey to the room. Viewers scan the code or type the passkey.

## How it works

A small host service and a bundled media server run on the host computer. The host's browser sends one stream to the media server, which copies it to every viewer. Everything stays on the local network. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Network advice in one paragraph

Wi-Fi capacity, not software, limits the audience size. Use your own router, plug the host in by Ethernet, use 5 GHz, and turn off client isolation. Do not rely on a venue's existing Wi-Fi. Details and audience-size tiers are in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Requirements

- Host: Windows 10 or 11 and Chrome or Edge (macOS and Linux come later).
- Viewers: any current phone or laptop browser. Phones can watch but cannot share their screen.

## For developers

```bash
npm install      # Node.js 22 or newer
npm run lint
npm run typecheck
npm test
npm run dev      # starts the host service on http://localhost:3000
```

Start with [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md) and [CONTRIBUTING.md](CONTRIBUTING.md). Run the three feasibility spikes in [docs/SPIKES.md](docs/SPIKES.md) before building anything beyond Phase 0.

## Documentation

| Document | Purpose |
|---|---|
| [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md) | One-page briefing for new contributors |
| [docs/PRD.md](docs/PRD.md) | Problem, scope, success criteria |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Components and design principles |
| [docs/API.md](docs/API.md) | Host service HTTP API |
| [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) | Venue and network guide |
| [docs/TESTING.md](docs/TESTING.md) | Test strategy and manual matrix |
| [docs/SPIKES.md](docs/SPIKES.md) | Phase 1 feasibility experiments |
| [docs/ROADMAP.md](docs/ROADMAP.md) | Versions and feature intake |
| [docs/RUNBOOK.md](docs/RUNBOOK.md) | Troubleshooting |
| [docs/RISKS.md](docs/RISKS.md) | Risk register |
| [docs/RELEASE.md](docs/RELEASE.md) | Release checklist |
| [docs/adr/](docs/adr/) | Architecture decision records |

## Licence

Apache-2.0. See `LICENSE` (add the standard Apache-2.0 text, or let GitHub add it when you create the repository). Bundled third-party components are listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

LocalLive is not affiliated with LiveKit, Google, Microsoft or any browser vendor.
