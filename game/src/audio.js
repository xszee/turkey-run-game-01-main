// All sound is synthesized with WebAudio — no audio files, no network.
// Gobbles, jumps, hits, the farmer alarm and the escape jingle are each a
// short chain of oscillators, so the game stays silent until the player
// first interacts (browsers require a gesture before audio starts).
export function createSoundBank() {
  let context = null;
  let muted = false;
  let alarmTimer = null;

  function ensureContext() {
    if (!context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    }
    if (context.state === 'suspended') void context.resume();
    return context;
  }

  function tone(freq, dur, type, volume, when = 0, slideTo = null) {
    if (muted) return;
    const ctx = ensureContext();
    if (!ctx) return;
    const start = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + dur);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + dur + 0.05);
  }

  function gobbleSound() {
    // Three quick low "gob-gob-gob" blips.
    tone(220, 0.09, 'square', 0.12, 0, 160);
    tone(220, 0.09, 'square', 0.12, 0.11, 160);
    tone(180, 0.14, 'square', 0.14, 0.22, 120);
  }

  function jumpSound() {
    tone(320, 0.16, 'sine', 0.16, 0, 620);
  }

  function cornSound() {
    tone(880, 0.08, 'sine', 0.14);
    tone(1320, 0.12, 'sine', 0.12, 0.07);
  }

  function featherSound() {
    tone(660, 0.1, 'triangle', 0.14);
    tone(990, 0.1, 'triangle', 0.14, 0.09);
    tone(1320, 0.16, 'triangle', 0.12, 0.18);
  }

  function hitSound() {
    tone(140, 0.3, 'sawtooth', 0.22, 0, 60);
    tone(90, 0.25, 'square', 0.16, 0.05, 50);
  }

  function alarmSound() {
    // Two-note "he's close!" sting, throttled by the caller.
    tone(520, 0.12, 'square', 0.1);
    tone(392, 0.16, 'square', 0.1, 0.13);
  }

  function winJingle() {
    const notes = [523, 659, 784, 1047, 784, 1047];
    notes.forEach((freq, i) => tone(freq, 0.22, 'triangle', 0.16, i * 0.14));
  }

  function loseSound() {
    const notes = [392, 330, 262, 196];
    notes.forEach((freq, i) => tone(freq, 0.3, 'sawtooth', 0.1, i * 0.18));
  }

  function startAlarmLoop() {
    if (alarmTimer) return;
    alarmTimer = window.setInterval(() => alarmSound(), 900);
  }

  function stopAlarmLoop() {
    if (alarmTimer) {
      window.clearInterval(alarmTimer);
      alarmTimer = null;
    }
  }

  function toggleMute() {
    muted = !muted;
    if (muted) stopAlarmLoop();
    return muted;
  }

  function unlockAudio() {
    ensureContext();
  }

  return {
    gobbleSound,
    jumpSound,
    cornSound,
    featherSound,
    hitSound,
    alarmSound,
    winJingle,
    loseSound,
    startAlarmLoop,
    stopAlarmLoop,
    toggleMute,
    unlockAudio,
    isMuted: () => muted,
  };
}
