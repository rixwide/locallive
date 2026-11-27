# ADR-006: Microphone and screen audio as separate tracks

- **Status:** accepted
- **Date:** 2026-11-18

## Context
The host needs independent mute and volume for voice and screen sound.

## Decision
Publish the microphone and the screen audio as two separate audio tracks in the same room.

## Alternatives considered
Mix both in the browser with the Web Audio API into one track.

## Consequences
Simpler muting and balance. If lip-sync drifts in testing, fall back to one mixed track and record a new ADR.
