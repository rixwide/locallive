# Deployment and venue guide

## What limits the audience size
Wi-Fi airtime, not software. All devices on one access point share one radio channel. The figures below are planning estimates and rules of thumb, to be replaced by measurements from Phase 1 and Phase 7.

| Audience | Network equipment | Notes |
|---|---|---|
| Up to about 8 | Phone or laptop hotspot | Hotspots usually cap connected devices at roughly 8 to 10. Check yours. |
| Up to about 30 | One decent router, host plugged in by Ethernet | Use 5 GHz. Typical stakeholder meeting. |
| 30 to 100 | A dedicated Wi-Fi 5 or Wi-Fi 6 access point or router, host wired, 5 GHz with 40 or 80 MHz channels | Typical classroom. Make sure the address pool is larger than the audience. |
| 100 to 300 | Several access points on one switch, one network name, host on gigabit Ethernet | About 25 to 50 active devices per access point. |
| 300 and above | Not a v0.1 target | Needs professional Wi-Fi design. |

Bandwidth budget: slides and documents need about 0.5 to 1.5 Mbps per viewer; audio about 0.04 Mbps; video playback needs more. 100 viewers is roughly 50 to 150 Mbps leaving the host.

## Choosing equipment
Look for Wi-Fi 5 or Wi-Fi 6 with a 5 GHz band, a gigabit Ethernet port, and a setting to turn off client isolation (also called AP isolation). Small travel routers are fine for early tests, but do not rely on one above roughly 20 devices.

## Do not rely on a venue's existing Wi-Fi
School and office networks often block device-to-device traffic, sit behind login pages or restrict ports. Bring your own router. Treat venue Wi-Fi as unsupported until tested.

## Venue checklist
- [ ] Use your own router or access point, powered and plugged in.
- [ ] Plug the host laptop into it with an Ethernet cable.
- [ ] Use 5 GHz. Set the Wi-Fi password (WPA2 or WPA3).
- [ ] Turn client isolation OFF.
- [ ] Make sure the address pool is larger than the audience.
- [ ] Laptop: plug in power, turn off sleep, close heavy apps.
- [ ] Use a headset to avoid echo.
- [ ] Allow LocalLive through the Windows firewall on private networks.
- [ ] Test with five devices before the audience arrives.
- [ ] Show the QR code and passkey on screen; tell people to join with those only.

## Firewall ports (defaults, verify in S1)
Host service TCP 3000; media server TCP 7880 (signaling), TCP 7881 (media fallback), UDP 7882 (media).
