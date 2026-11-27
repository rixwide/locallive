# Roadmap

| Version | Theme | Candidate features |
|---|---|---|
| **0.1** | Prove it works at scale on Windows | Everything in `docs/PRD.md` |
| **0.2** | Easy and trusted on Windows | Installer or single executable; apply for free code signing (SignPath Foundation); desktop shortcut; update check; diagnostics button; Electron wrapper only if spike S2 requires it |
| **0.3** | More systems and recording | macOS and Linux packages; recording to a file; push-to-talk |
| **0.4** | Sessions and control | Several rooms; host approval of each viewer (waiting room) |
| **0.5** | Hard networks | Low-latency HTTP stream fallback; multi-server setup for very large audiences |
| **1.0** | Dependable | Signed installers for all systems, accessibility review, documented support policy |
| **Not planned** | Handled in the room | Audience microphone, chat, in-app raise hand |

## How a feature gets added
1. **Propose:** an issue with the problem, who benefits, rough size and any effect on the API or network.
2. **Triage:** does it fit the purpose (offline, simple, local, easy for non-technical hosts)? If not, decline and record why.
3. **Design:** if it changes architecture, API or dependencies, write an ADR first.
4. **Build** on a branch, tests first for service and API changes.
5. **Done** means the definition of done in `docs/TESTING.md` plus a roadmap update.
6. **Release:** changelog, version bump, tag, update `PROJECT_CONTEXT.md`.

API changes are additive by default: new endpoints and optional fields, never changed meanings.
