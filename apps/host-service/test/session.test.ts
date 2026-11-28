import { describe, expect, it } from 'vitest';
import { Session, generatePasskey } from '../src/session.js';

describe('generatePasskey', () => {
  it('always produces six digits', () => {
    for (let i = 0; i < 200; i += 1) {
      expect(generatePasskey()).toMatch(/^\d{6}$/);
    }
  });
});

describe('Session', () => {
  it('accepts only the exact passkey', () => {
    const session = new Session('123456');
    expect(session.check('123456')).toBe(true);
    expect(session.check('123457')).toBe(false);
    expect(session.check('12345')).toBe(false);
    expect(session.check('1234567')).toBe(false);
    expect(session.check('abcdef')).toBe(false);
  });

  it('rotates to a new passkey and invalidates the old one', () => {
    const session = new Session('123456');
    const next = session.rotate();
    expect(next).toMatch(/^\d{6}$/);
    expect(session.passkey).toBe(next);
    expect(session.check('123456')).toBe(false);
    expect(session.check(next)).toBe(true);
    expect(session.rotations).toBe(1);
  });

  it('is not running until the host joins', () => {
    const session = new Session('123456');
    expect(session.sessionRunning).toBe(false);
    session.markHostJoined(1000);
    expect(session.sessionRunning).toBe(true);
    session.markHostJoined(2000);
    expect(session.hostJoinedAt).toBe(1000);
  });
});
