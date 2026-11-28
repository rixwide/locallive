import { RoomServiceClient } from 'livekit-server-sdk';
import { MEDIA_SERVER, type MediaServerKeys } from './config.js';

/**
 * Removes every viewer from the room, leaving the host connected.
 * Returns how many were removed. Errors are the caller's to handle.
 */
export async function disconnectViewers(
  keys: MediaServerKeys,
  room: string = MEDIA_SERVER.room,
): Promise<number> {
  const client = new RoomServiceClient(
    `http://127.0.0.1:${MEDIA_SERVER.httpPort}`,
    keys.apiKey,
    keys.apiSecret,
  );
  const participants = await client.listParticipants(room);
  let removed = 0;
  for (const participant of participants) {
    if (!participant.identity.startsWith('viewer-')) continue;
    await client.removeParticipant(room, participant.identity);
    removed += 1;
  }
  return removed;
}
