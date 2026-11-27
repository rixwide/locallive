import { Room } from 'livekit-client';

const logEl = document.getElementById('log');
const log = (m) => { logEl.textContent += `${m}\n`; };
log(`secure context: ${window.isSecureContext}`);
log(`getDisplayMedia available: ${Boolean(navigator.mediaDevices?.getDisplayMedia)}`);

const room = new Room();

document.getElementById('start').onclick = async () => {
  try {
    const { url, token } = await (await fetch('/token?role=host')).json();
    await room.connect(url, token);
    log(`connected as ${room.localParticipant.identity}`);
    // S2: tick "Share system audio" or "Share tab audio" in the browser picker
    await room.localParticipant.setScreenShareEnabled(true, { audio: true });
    log('screen share started (audio requested)');
    const audioPubs = [...room.localParticipant.trackPublications.values()].map(
      (p) => `${p.source}:${p.kind}`,
    );
    log(`published: ${audioPubs.join(', ')}`);
  } catch (e) {
    log(`error: ${e}`);
  }
};

document.getElementById('mic').onclick = async () => {
  try {
    const on = room.localParticipant.isMicrophoneEnabled;
    await room.localParticipant.setMicrophoneEnabled(!on);
    log(`mic ${on ? 'off' : 'on'}`);
  } catch (e) {
    log(`error: ${e}`);
  }
};
