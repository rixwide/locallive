# ADR-002: LiveKit as the bundled media server

- **Status:** accepted
- **Date:** 2026-11-18

## Context
We need a self-hostable SFU that works offline, is easy to package for non-technical users and has browser client libraries.

## Decision
Bundle the LiveKit server binary (Apache-2.0), version-pinned and unmodified, and use its JavaScript client and token model.

## Alternatives considered
mediasoup (a library; more code, harder to package). MediaMTX (simpler; adaptive quality per viewer not verified; worth a one-day check if LiveKit packaging proves heavy).

## Consequences
We depend on LiveKit's release cycle. Coupling is limited to the client library and token format. Never use its development keys in releases.
