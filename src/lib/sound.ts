/**
 * Synthesized Web Audio API chimes (zero audio files, works completely offline).
 */

export const SOUND_ENABLED = true;

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  try {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as Window & {webkitAudioContext?: typeof AudioContext})
        .webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sharedCtx || sharedCtx.state === 'closed') {
      sharedCtx = new AudioCtx();
    }
    return sharedCtx;
  } catch {
    return null;
  }
}

/**
 * Call inside a user gesture handler (e.g. "Pay" button click) so mobile/desktop
 * autoplay policies unlock the AudioContext before playback.
 */
export function prepareSuccessAudio(): void {
  if (!SOUND_ENABLED) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {
        // Ignore resume rejection in restricted environments
      });
    }
  } catch {
    // Ignore audio initialization failures
  }
}

/**
 * Soft, ascending confirmation chime (~1.4s total, master gain 0.18):
 * C5 -> E5 -> G5 -> sustained C6 with a light low-pass filter and faint high shimmer.
 */
export function playSuccessChime(): void {
  if (!SOUND_ENABLED) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {
        // Ignore resume errors
      });
    }

    const now = ctx.currentTime + 0.02;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.18, now);
    master.connect(ctx.destination);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2600, now);
    filter.Q.setValueAtTime(0.7, now);
    filter.connect(master);

    const notes: Array<{
      freq: number;
      start: number;
      duration: number;
      peak: number;
      type: OscillatorType;
      harmGain: number;
    }> = [
      {freq: 523.25, start: 0.0, duration: 0.56, peak: 0.52, type: 'sine', harmGain: 0.14}, // C5
      {freq: 659.25, start: 0.11, duration: 0.62, peak: 0.56, type: 'sine', harmGain: 0.14}, // E5
      {freq: 783.99, start: 0.22, duration: 0.72, peak: 0.60, type: 'sine', harmGain: 0.15}, // G5
      {freq: 1046.5, start: 0.34, duration: 1.06, peak: 0.68, type: 'sine', harmGain: 0.16}, // C6 sustained
    ];

    for (const note of notes) {
      const t0 = now + note.start;
      const tEnd = t0 + note.duration;

      const osc = ctx.createOscillator();
      osc.type = note.type;
      osc.frequency.setValueAtTime(note.freq, t0);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, t0);
      env.gain.linearRampToValueAtTime(note.peak, t0 + 0.018);
      env.gain.exponentialRampToValueAtTime(0.0008, tEnd);

      osc.connect(env);
      env.connect(filter);
      osc.start(t0);
      osc.stop(tEnd + 0.04);

      // Soft triangle overtone for warmth
      const overtone = ctx.createOscillator();
      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(note.freq, t0);

      const overtoneEnv = ctx.createGain();
      overtoneEnv.gain.setValueAtTime(0.0001, t0);
      overtoneEnv.gain.linearRampToValueAtTime(note.harmGain, t0 + 0.016);
      overtoneEnv.gain.exponentialRampToValueAtTime(0.0006, tEnd * 0.96);

      overtone.connect(overtoneEnv);
      overtoneEnv.connect(filter);
      overtone.start(t0);
      overtone.stop(tEnd + 0.04);
    }

    // Very faint high shimmer layered under the sustained C6
    const shimmerStart = now + 0.36;
    const shimmerEnd = now + 1.42;
    const shimmer = ctx.createOscillator();
    shimmer.type = 'sine';
    shimmer.frequency.setValueAtTime(2093.0, shimmerStart); // C7

    const shimmerEnv = ctx.createGain();
    shimmerEnv.gain.setValueAtTime(0.0001, shimmerStart);
    shimmerEnv.gain.linearRampToValueAtTime(0.06, shimmerStart + 0.09);
    shimmerEnv.gain.exponentialRampToValueAtTime(0.0005, shimmerEnd);

    shimmer.connect(shimmerEnv);
    shimmerEnv.connect(master);
    shimmer.start(shimmerStart);
    shimmer.stop(shimmerEnd + 0.04);
  } catch {
    // Missing or blocked audio context must never break the checkout flow
  }
}
