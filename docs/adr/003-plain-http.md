# ADR-003: Plain HTTP for viewers; host page on localhost

- **Status:** accepted (pending spike S1)
- **Date:** 2026-11-18

## Context
Screen and microphone capture need a secure context, and localhost counts as one. Viewers only receive media. Self-signed certificates would show a security warning on every viewer's phone.

## Decision
Serve plain HTTP. The host page runs at http://localhost:3000/host on the host machine. Viewers use http://<LAN-IP>:3000/.

## Alternatives considered
HTTPS with a self-signed or local CA certificate on all pages.

## Consequences
No certificate warnings. The host page must run on the host machine. If spike S1 shows the viewer library needs a secure context, supersede this ADR with a local HTTPS design.
