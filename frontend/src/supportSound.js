let supportAudio = null;
let supportAudioCtor = null;

const SUPPORT_SOUND_URL = `${process.env.PUBLIC_URL}/sound%20to%20use.mp3`;

function getSupportAudio() {
  const ctor =
    typeof window !== 'undefined' && typeof window.Audio === 'function'
      ? window.Audio
      : null;
  if (!ctor) return null;

  if (!supportAudio || supportAudioCtor !== ctor) {
    try {
      const audio = new ctor(SUPPORT_SOUND_URL);
      audio.preload = 'auto';
      supportAudio = audio;
      supportAudioCtor = ctor;
    } catch (e) {
      supportAudio = null;
      supportAudioCtor = null;
    }
  }
  return supportAudio;
}

export function playSupportSound() {
  const audio = getSupportAudio();
  if (!audio) return;
  try {
    audio.currentTime = 0;
    const promise = audio.play();
    if (promise && typeof promise.catch === 'function') {
      promise.catch(() => {});
    }
  } catch (e) {
    // Autoplay restrictions must never break the modal.
  }
}

export function stopSupportSound() {
  if (!supportAudio) return;
  try {
    supportAudio.pause();
    supportAudio.currentTime = 0;
  } catch (e) {
    // ignore
  }
}