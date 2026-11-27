# Phase 1 feasibility spikes

Throw-away experiments. Record every answer here before building Phase 2. Draft code for S1 is in `spikes/s1/` (untested; fix as needed).

## S1: Network and viewer
**Questions**
1. Does the LiveKit client library work for a viewer over plain HTTP on a LAN address?
2. Does it connect with the internet disabled (no external lookup servers)?
3. Does it fall back to TCP if UDP is blocked?
4. Do the default ports match `docs/ARCHITECTURE.md`?

**Procedure:** see `spikes/s1/README.md`. Use a phone hotspot first, then a router when you have one.

| Question | Result | Date | Notes |
|---|---|---|---|
| 1 HTTP viewer works | | | |
| 2 Works offline | | | |
| 3 TCP fallback works | | | |
| 4 Ports confirmed | | | |

If any answer is "no", write an ADR with the fallback (for example local HTTPS) before continuing.

## S2: Audio
**Test on:** Windows Chrome, Windows Edge (then macOS Chrome when available).

| Check | Windows Chrome | Windows Edge | Notes |
|---|---|---|---|
| Mic captured and publishes | | | |
| Tab audio captured | | | |
| Full-screen system audio captured (tick "Share system audio") | | | |
| Mic and screen audio stay in sync | | | |
| Echo with speakers | | | |

**Non-technical test:** ask one person who has not seen the project to share a screen with sound. Do they find the "Share system audio" box without help? Result: ______

**Decision gate:** if they cannot, plan an Electron wrapper for v0.2 (ADR-005).

## S3: Capacity
1. Run the media server on the host laptop. Install the LiveKit CLI (`lk`).
2. Simulated viewers (check `lk load-test --help` for the exact flags):
   `lk load-test --url ws://localhost:7880 --api-key devkey --api-secret secret --room load --video-publishers 1 --subscribers 50 --duration 2m`
   Repeat for 100 and 200. Watch CPU, memory and network use on the host.
3. Real devices: connect 10, then 20, then 30 phones to the target router. Record freezes.

| Viewers (simulated) | Host CPU % | Host outbound Mbps | Notes |
|---|---|---|---|
| 50 | | | |
| 100 | | | |
| 200 | | | |

| Real devices | Router | Band | Host wired? | Worst freeze (s) | Notes |
|---|---|---|---|---|---|
| 10 | | | | | |
| 20 | | | | | |
| 30 | | | | | |

Simulated viewers prove the media server copes. Only real phones prove the Wi-Fi copes.

## Exit
All three answered in writing. Write ADR-010 with the outcomes.
