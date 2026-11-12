// Web version: plays the spoken reply with the browser's own audio player.
import { BASE } from './api';

let current = null;

export function stopVoice() {
  const a = current;
  current = null;
  if (a) { try { a.pause(); a.src = ''; } catch { /* ignore */ } }
}

export function playVoice(audioId, onEnd) {
  stopVoice();
  const audio = new Audio(`${BASE}/api/voice/file/${audioId}.mp3`);
  current = audio;
  let ended = false;
  const finish = () => {
    if (ended) return;
    ended = true;
    if (current === audio) current = null;
    if (onEnd) onEnd();
  };
  audio.addEventListener('ended', finish);
  audio.addEventListener('error', finish);
  setTimeout(finish, 90000);
  const p = audio.play();
  if (p && p.catch) p.catch(finish);
}
