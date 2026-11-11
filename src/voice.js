// Plays a spoken reply. The server turns the text into an MP3 and hands back a
// short-lived address; the phone's audio player streams it from there.
import { BASE } from './api';

let current = null;

function release(p) {
  if (!p) return;
  try { p.pause(); } catch { /* already stopped */ }
  try { if (typeof p.remove === 'function') p.remove(); else if (typeof p.release === 'function') p.release(); } catch { /* ignore */ }
}

export function stopVoice() {
  const p = current;
  current = null;
  release(p);
}

/** Starts playback; onEnd runs when the clip finishes. Throws if audio is unavailable. */
export function playVoice(audioId, onEnd) {
  stopVoice();
  // loaded here (not at the top) so a problem in the audio module can never stop the app from starting
  const { createAudioPlayer } = require('expo-audio');
  const player = createAudioPlayer({ uri: `${BASE}/api/voice/file/${audioId}.mp3` });
  current = player;
  let ended = false;
  const finish = () => {
    if (ended) return;
    ended = true;
    if (current === player) current = null;
    release(player);
    if (onEnd) onEnd();
  };
  try {
    player.addListener('playbackStatusUpdate', (st) => { if (st && st.didJustFinish) finish(); });
  } catch { /* no status events: the safety timer below still resets the button */ }
  setTimeout(finish, 90000);
  player.play();
}
