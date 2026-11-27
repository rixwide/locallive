# Runbook: operating and troubleshooting

| Symptom | Likely cause | Check or fix |
|---|---|---|
| Viewer cannot open the link | Wrong address, firewall, or the router blocks device-to-device traffic | Try each listed address; allow the app through the firewall; turn off client isolation; check the host is on the same network |
| Viewer says the passkey is wrong | Typo, an old passkey after the host changed it, or too many attempts | Re-scan the QR code; read the current passkey from the host page; wait a minute after repeated wrong tries |
| Windows warns when starting the app | The download is unsigned | Click More info, then Run anyway |
| Viewer stuck on connecting | UDP blocked | Open the TCP fallback port in the firewall; check the health panel |
| No sound on viewer | Viewer has not tapped, or host did not share audio | Tap the audio button; host re-shares and ticks the audio box |
| Echo for the audience | Host speakers feed the mic | Use headphones |
| Viewers hear no voice | Mic muted or wrong device | Check the mute button and mic picker on the host page |
| Choppy video with many viewers | Wi-Fi congestion | Use the Text and slides preset; wire the host; add an access point |
| Sharing stops after a while | Laptop went to sleep | Plug in power, disable sleep, keep the host page visible |
| Wrong address in the QR code | Several network adapters | Pick the right adapter in the host page |
| Port already in use | Another program | Change the port in settings and restart |

## Routine maintenance
- **Monthly:** `npm audit`, dependency updates, run tests, a 10-minute real-device check.
- **Every 4 weeks:** quick check on current Chrome, Edge, Safari and Firefox.
- **Quarterly:** review the pinned media server version; read release notes; upgrade on a branch; re-run integration and load tests before merging.
- **Per release:** follow `docs/RELEASE.md`.

## Support flow
Every bug report attaches the diagnostics bundle (`GET /api/diagnostics` on the host) and states the router or access point used.
