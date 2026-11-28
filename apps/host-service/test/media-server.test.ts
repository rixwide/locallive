import { describe, expect, it } from 'vitest';
import { buildMediaServerArgs, mediaServerEnv } from '../src/media-server.js';

describe('buildMediaServerArgs', () => {
  it('binds all interfaces and uses the documented UDP port', () => {
    expect(buildMediaServerArgs({})).toEqual(['--bind', '0.0.0.0', '--udp-port', '7882']);
  });

  it('advertises the LAN address when one is known', () => {
    expect(buildMediaServerArgs({ nodeIp: '192.168.1.10' })).toEqual([
      '--bind',
      '0.0.0.0',
      '--udp-port',
      '7882',
      '--node-ip',
      '192.168.1.10',
    ]);
  });

  it('accepts a custom UDP port', () => {
    expect(buildMediaServerArgs({ udpPort: 9000 })).toContain('9000');
  });
});

describe('mediaServerEnv', () => {
  it('passes keys through the environment, not the command line', () => {
    const env = mediaServerEnv({ apiKey: 'key123', apiSecret: 'secret456' }, { PATH: '/bin' });
    expect(env.LIVEKIT_KEYS).toBe('key123: secret456');
    expect(env.PATH).toBe('/bin');
  });
});
