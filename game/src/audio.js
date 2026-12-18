// MARIGOLD MARKET — tiny WebAudio synth: card snap, coin, win/lose stings.
// No audio files. M toggles mute (handled in main.js).

let ctx = null;
export let muted = false;
export function setMuted(v) { muted = v; }

function tone(freq, dur, type = 'sine', gain = 0.12, when = 0, slide = 0) {
  if (muted) return;
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator(), amp = ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t0);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t0 + dur);
    amp.gain.setValueAtTime(gain, t0);
    amp.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  } catch { /* audio is decoration only */ }
}

export const sfx = {
  select: () => tone(660, 0.07, 'triangle', 0.08),
  snap:   () => { tone(220, 0.09, 'square', 0.07, 0, -120); tone(880, 0.08, 'triangle', 0.09, 0.03); },
  coin:   () => { tone(1320, 0.09, 'sine', 0.1); tone(1760, 0.14, 'sine', 0.1, 0.07); },
  hurt:   () => tone(160, 0.22, 'sawtooth', 0.09, 0, -70),
  combo:  () => [523, 659, 784].forEach((f, i) => tone(f, 0.14, 'triangle', 0.11, i * 0.07)),
  win:    () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.3, 'triangle', 0.13, i * 0.11)),
  lose:   () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.34, 'triangle', 0.12, i * 0.14)),
};
