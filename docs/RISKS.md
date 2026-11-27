# Risk register

| ID | Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|---|
| R1 | Wi-Fi cannot carry the audience (airtime, access point limits) | High | Critical | Network tiers in DEPLOYMENT.md; load tests; presets; simulcast; real-device test before each big event |
| R2 | Host laptop overloaded by capture, encoding and the media server together | Medium | High | Test on a low-end laptop; presets; hardware encoding where available; use a dedicated machine for large events |
| R3 | System audio capture differs by operating system | High | Medium | Spike S2; on-screen guidance; Electron wrapper decision |
| R4 | Viewer library does not work over plain HTTP | Medium | High | Spike S1; fallback is a local HTTPS setup (new ADR) |
| R5 | Unsigned app scares non-technical users | High | Medium | Ship unsigned with a step-by-step first-run guide; apply to the SignPath Foundation once the repository has history |
| R6 | Host firewall blocks the media ports | High | Medium | First-run help; TCP fallback port; runbook |
| R7 | Someone obtains or shares the passkey | Medium | Medium | Passkey or QR required; attempt limits; host can change the passkey; Wi-Fi password; waiting room in v0.4 |
| R8 | Browser changes break capture or autoplay | Medium | Medium | Four-weekly browser check; isolate browser-specific code |
| R9 | Upstream media server changes or is no longer maintained | Low | High | Pin the version; coupling limited to the viewer library and token format (ADR-002) |
| R10 | Echo and feedback annoy the audience | Medium | Low | Confirmed in S2 with laptop speakers; echo cancellation defaults; on-screen tips to use headphones or mute the mic |
| R11 | Single maintainer unavailable | Medium | High | Documentation set; small codebase; CI; contributor guide |
| R12 | Scope creep | High | Medium | Intake process in ROADMAP.md |
