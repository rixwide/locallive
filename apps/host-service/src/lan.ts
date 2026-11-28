import { networkInterfaces } from 'node:os';

export interface LanAddress {
  address: string;
  interfaceName: string;
}

/** Every usable IPv4 address on this machine, excluding loopback and link-local. */
export function listLanAddresses(): LanAddress[] {
  const result: LanAddress[] = [];
  for (const [interfaceName, addresses] of Object.entries(networkInterfaces())) {
    for (const entry of addresses ?? []) {
      if (entry.family !== 'IPv4' || entry.internal) continue;
      if (entry.address.startsWith('169.254.')) continue;
      result.push({ address: entry.address, interfaceName });
    }
  }
  return result;
}

/** Best guess for the address viewers should use. */
export function primaryLanAddress(): string | null {
  return listLanAddresses()[0]?.address ?? null;
}
