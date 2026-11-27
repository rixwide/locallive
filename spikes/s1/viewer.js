import { Room, RoomEvent } from 'livekit-client';

const logEl = document.getElementById('log');
const stage = document.getElementById('stage');
const audioBtn = document.getElementById('audio');
const log = (m) => { logEl.textContent += `${m}\n`; };
log(`secure context: ${window.isSecureContext}`);

const room = new Room();

room.on(RoomEvent.TrackSubscribed, (track) => {
  const el = track.attach();
  el.style.maxWidth = '100%';
  stage.appendChild(el);
  log(`subscribed: ${track.source} (${track.kind})`);
});
room.on(RoomEvent.Disconnected, () => log('disconnected'));
room.on(RoomEvent.AudioPlaybackStatusChanged, () => { audioBtn.hidden = room.canPlaybackAudio; });
audioBtn.onclick = () => room.startAudio();

try {
  const { url, token } = await (await fetch('/token?role=viewer')).json();
  await room.connect(url, token);
  log('connected to media server');
} catch (e) {
  log(`error: ${e}`);
}
