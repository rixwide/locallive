export const APP_NAME = 'LocalLive';
export const DEFAULT_HTTP_PORT = 3000;
export const PASSKEY_LENGTH = 6;

/** A passkey is exactly PASSKEY_LENGTH digits. */
export function isValidPasskey(value: string): boolean {
  return new RegExp(`^\\d{${PASSKEY_LENGTH}}$`).test(value);
}
