# Spike S1 (untested draft)

Goal: answer the S1 and S2 questions in `docs/SPIKES.md`. Throw-away code. It uses LiveKit's development keys, which must never ship.

## Steps
1. Download the `livekit-server` binary for your system from https://github.com/livekit/livekit/releases and unzip it to `.tools/livekit/` at the repo root (Windows: `livekit-server.exe`).
2. Find the host's LAN address (`ipconfig` on Windows).
3. Start the media server in dev mode on the LAN address (confirm flags with `livekit-server --help`):
   `livekit-server --dev --bind 0.0.0.0 --node-ip <HOST-LAN-IP>`
4. In this folder: `npm install`, `npm run build`, `npm start`.

Shortcut for steps 2–4 on Windows: `powershell -ExecutionPolicy Bypass -File spikes\s1\start.ps1` detects the LAN address, builds if needed, and opens the host page.

5. On the host, open `http://localhost:3000/host.html`, click **Start sharing**, choose a screen, and tick the audio box. Click **Toggle mic** and allow the microphone.
6. On a phone on the same network (internet off), open `http://<HOST-LAN-IP>:3000/viewer.html`. Tap the audio button.
7. Record what happened in `docs/SPIKES.md`. Things to note from the on-page logs:
   - `secure context: false` on the phone is expected. Does it still connect and show video?
   - Which tracks were published and subscribed?
8. Block UDP 7882 in the host firewall and retry to test the TCP fallback.
9. Disable the internet (unplug the WAN cable or use a phone hotspot with data off) and repeat.

If the Windows firewall asks, allow Node.js and the media server on private networks.
