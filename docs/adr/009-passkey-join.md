# ADR-009: Join by passkey or QR code

- **Status:** accepted
- **Date:** 2026-11-18

## Context
Viewers must not join just because they are on the Wi-Fi. Hosts are non-technical and the audience is physically present.

## Decision
Each session has a 6-digit passkey kept in memory. The QR code links to http://<LAN-IP>:3000/#<passkey>; the fragment is never sent to the server or logged. Wrong guesses are rate-limited per device and overall. The host can change the passkey and disconnect everyone.

## Alternatives considered
Per-viewer approval (waiting room) is planned for v0.4. Accounts (too heavy). Open join (rejected).

## Consequences
A door lock, not encryption: the page and passkey travel over plain HTTP on the local network. Recommend a router Wi-Fi password and sharing the passkey only in the room.
