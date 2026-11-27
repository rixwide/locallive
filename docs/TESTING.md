# Testing

## Automated
- **Unit:** passkey rules, token rules, LAN adapter selection, configuration, supervisor logic (`npm test`).
- **Integration (Phase 2 on):** CI starts the real media server, a headless Chromium host with fake devices (`--use-fake-device-for-media-stream --use-fake-ui-for-media-stream`) and several viewer pages. Assert that video and audio arrive and that mute reaches viewers.
- **Load:** simulated viewers at 50, 100 and 200 before each release and after every media server upgrade (see `docs/SPIKES.md`, S3).

## Manual test matrix (record in `docs/TEST_REPORT_vX.Y.md`)
| Host | Viewers | Network | Pass criteria |
|---|---|---|---|
| Windows, Chrome | Android Chrome, 1 | Phone hotspot, no data | Live in under 5 s, audio after tap |
| Windows, Edge | iPhone Safari, 1 | Router, internet unplugged | Live in under 5 s, audio after tap |
| Windows, Chrome | Laptop Firefox, 1 | Router | Live; tab audio works |
| Any | 30 mixed real devices | Dedicated access point | 30 min, no freeze over 3 s |
| Any | Viewer joins before host | Any | Auto-connects when host starts |
| Any | Host stops and restarts | Any | Viewers recover without refreshing |
| Any | Host toggles mic repeatedly | Any | Mute reaches viewers within 0.5 s |
| Any | Phone locked 1 minute, then unlocked | Any | Recovers or says clearly it lost the connection |
| Any | Wrong passkey, then 10 more wrong guesses | Any | Rejected, then rate-limited |
| Low-end laptop | 30 viewers | Any | Host stays responsive, no dropped capture |

## Definition of done
Lint, typecheck and tests pass; docs updated in the same PR; CHANGELOG entry; media-affecting changes tried on a real phone.
