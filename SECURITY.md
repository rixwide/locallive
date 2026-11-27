# Security policy

## Reporting a vulnerability
Please do not open a public issue. Use GitHub's private vulnerability reporting for this repository (Security tab, "Report a vulnerability"). Include steps to reproduce and the version. We aim to acknowledge reports within 7 days.

## Threat model in short
LocalLive is built for a trusted room on a local network, not for the open internet. Never expose it to the internet.

- The passkey keeps out people who are merely on the Wi-Fi. It is a door lock, not encryption.
- The web page and passkey travel over plain HTTP on the local network. Use a router with a Wi-Fi password and share the passkey only with people in the room.
- Video and audio are encrypted by WebRTC between the browsers and the media server.
- Viewer tokens cannot publish. Host tokens are issued only to requests from the host machine.
- Keys and the passkey are random at every start and kept in memory only.

## Supported versions
Only the latest release receives fixes while the project is pre-1.0.
