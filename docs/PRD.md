# Product requirements: LocalLive v0.1

## Problem
Show one computer's screen and voice to people in the same room on their own devices, with no internet.

## Users
- **Host:** a teacher or presenter, often non-technical, on a Windows laptop.
- **Viewers:** students or stakeholders on phones and laptops.

## Venues
Classrooms (20 to 60 devices) and in-person stakeholder meetings (5 to 20 devices). Venue Wi-Fi cannot be relied on. The host brings a router.

## In scope for v0.1
- Portable Windows folder (Windows 10 and 11) with a Start script that launches everything and opens the host page. macOS and Linux later.
- Host page: share a screen, window or tab; screen audio where the system allows; microphone with mute, device picker, level meter, separate volumes, echo cancellation and noise suppression.
- Quality presets (Text and slides; Video playback), viewer count, health indicator.
- Join control: per-session 6-digit passkey and QR code. The host can change the passkey and disconnect everyone.
- Viewer page: live video, tap-to-hear audio, volume, full-screen, clear status messages. Late join, leave and rejoin. Waiting state if the host has not started.
- Target: 100 simultaneous viewers on a suitable network.
- Venue setup guide.

## Out of scope for v0.1
Audience microphone, chat, in-app raise hand (decided: hands are raised in the room); recording; HTTPS; accounts; multiple rooms; per-viewer approval; installer, code signing, macOS or Linux packages; phone as host; automatic updates; multi-server scaling.

## Success criteria
- A viewer with the passkey or QR code sees the screen within 5 seconds of opening the link.
- A device without the passkey cannot watch or obtain a token; wrong guesses are rate-limited.
- Delay from host to viewer under 1.5 seconds on a healthy network.
- Mic mute reaches viewers within 0.5 seconds.
- 30 real devices for 30 minutes with no freeze longer than 3 seconds.
- 100 simulated viewers while the host laptop stays responsive.
- Three non-technical testers go from download to sharing in under 5 minutes using only the README.

## Constraints
Offline at run time. Open source (Apache-2.0). No budget for code signing initially. Solo developer, about 16 to 21 working days to v0.1.
