/**
 * Zero-dependency Web Audio API tactile sound synthesizer.
 * Produces a realistic subtle paper tear + rubber ink stamp thud on stub punch.
 * Gracefully degrades to no-op in headless/jsdom environments.
 */
function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  try {
    return new AudioCtx();
  } catch {
    return null;
  }
}

export function playTearAndStampSound(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;

    // 1. Crisp perforated paper rip (bandpass-filtered short white noise burst)
    const tearDuration = 0.14;
    const bufferSize = Math.floor(ctx.sampleRate * tearDuration);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      const env = Math.sin((i / bufferSize) * Math.PI);
      const flutter = 0.65 + 0.35 * Math.sin(i * 0.09);
      data[i] = (Math.random() * 2 - 1) * env * flutter;
    }

    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2200, now);
    filter.frequency.exponentialRampToValueAtTime(900, now + tearDuration);
    filter.Q.value = 1.4;

    const tearGain = ctx.createGain();
    tearGain.gain.setValueAtTime(0.001, now);
    tearGain.gain.linearRampToValueAtTime(0.14, now + 0.02);
    tearGain.gain.exponentialRampToValueAtTime(0.001, now + tearDuration);

    noiseSrc.connect(filter);
    filter.connect(tearGain);
    tearGain.connect(ctx.destination);
    noiseSrc.start(now);
    noiseSrc.stop(now + tearDuration);

    // 2. Soft rubber stamp thud 95ms later
    const stampStart = now + 0.095;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(145, stampStart);
    osc.frequency.exponentialRampToValueAtTime(52, stampStart + 0.09);

    const thudGain = ctx.createGain();
    thudGain.gain.setValueAtTime(0.001, stampStart);
    thudGain.gain.linearRampToValueAtTime(0.18, stampStart + 0.01);
    thudGain.gain.exponentialRampToValueAtTime(0.001, stampStart + 0.1);

    osc.connect(thudGain);
    thudGain.connect(ctx.destination);
    osc.start(stampStart);
    osc.stop(stampStart + 0.11);

    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 400);
  } catch {
    // Ignore autoplay or restricted audio contexts silently
  }
}

export function playPaperClickSound(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.035);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.045);

    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 150);
  } catch {
    // Ignore silently
  }
}
