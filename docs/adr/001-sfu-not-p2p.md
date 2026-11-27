# ADR-001: Media server (SFU) on the host, not peer-to-peer

- **Status:** accepted
- **Date:** 2026-11-18

## Context
The audience may reach 100 or more devices. A host browser would have to encode and upload one stream per viewer, about 100 Mbps at 1 Mbps each. Peer-to-peer tops out around 5 to 8 viewers.

## Decision
Run a media server on the host machine. The host publishes one stream; the server copies it to every viewer.

## Alternatives considered
Peer-to-peer from the host browser (does not scale). A cloud relay (needs internet, against the purpose).

## Consequences
One upload from the host regardless of audience size. A second program runs on the host and must be packaged. The limit becomes Wi-Fi airtime.
