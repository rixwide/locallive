# ADR-007: Stateless host service with in-memory secrets

- **Status:** accepted
- **Date:** 2026-11-18

## Context
No accounts or stored data are needed in v0.1. Stored secrets would be a liability.

## Decision
No database. Media server keys and the passkey are generated at every start and kept in memory.

## Alternatives considered
A small local database or config file for settings.

## Consequences
A restart drops all connections, so clients must reconnect automatically. Settings that must persist (port, adapter) go in a plain config file without secrets.
