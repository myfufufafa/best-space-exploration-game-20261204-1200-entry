// Sound effects, synthesized: no audio files, no network. One lazy
// WebAudio context, created on the first player gesture; every call is
// guarded, so a browser without audio (or a headless screenshot run)
// simply stays silent.
let ctx = null;

function audio() {
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

/** One tone sliding from `from` Hz to `to` Hz over `dur` seconds. */
function tone(from, to, dur, type, gainValue, when = 0) {
  const ac = audio();
  if (!ac) return;
  try {
    const t0 = ac.currentTime + when;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), t0 + dur);
    gain.gain.setValueAtTime(gainValue, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  } catch {
    // A failed blip is never worth breaking the game over.
  }
}

/** Engine burn on launch: a low saw rising. */
export function launchSound() {
  tone(180, 420, 0.28, 'sawtooth', 0.05);
}

/** The scan ping: two clear sines, question then answer. */
export function scanSound() {
  tone(880, 880, 0.12, 'sine', 0.06);
  tone(1318, 1318, 0.18, 'sine', 0.05, 0.14);
}

/** A discovery lands: a small major arpeggio. */
export function discoverySound() {
  tone(523, 523, 0.16, 'triangle', 0.07);
  tone(659, 659, 0.16, 'triangle', 0.07, 0.12);
  tone(784, 784, 0.3, 'triangle', 0.07, 0.24);
}

/** Docking clunk: low, warm, done. */
export function dockSound() {
  tone(330, 220, 0.2, 'triangle', 0.06);
}
