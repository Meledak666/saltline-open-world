// Synthesized harbor sound, no audio files: wind over salt, rigging creaks,
// a bell for each lighthouse and the great Harbor Bell at the end of the chain.
let ctx = null, windGain = null;

export function startHarborAudio() {
  if (ctx) { ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i++) { last = last * 0.96 + (Math.random() * 2 - 1) * 0.04; data[i] = last * 3; }
    const src = ctx.createBufferSource(); src.buffer = buffer; src.loop = true;
    const filter = ctx.createBiquadFilter(); filter.type = "bandpass"; filter.frequency.value = 480;
    windGain = ctx.createGain(); windGain.gain.value = 0.05;
    src.connect(filter).connect(windGain).connect(ctx.destination);
    src.start();
  } catch { ctx = null; }
}

export function setWindLevel(level) {
  if (windGain && ctx) windGain.gain.setTargetAtTime(0.03 + level * 0.09, ctx.currentTime, 0.4);
}

export function ringBell(pitch = 660, seconds = 1.6) {
  if (!ctx) return;
  const t = ctx.currentTime;
  for (const [mult, gain] of [[1, 0.16], [2.76, 0.05], [5.4, 0.02]]) {
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.frequency.value = pitch * mult;
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
    osc.connect(g).connect(ctx.destination);
    osc.start(t); osc.stop(t + seconds);
  }
}

export function pearlChime() { ringBell(1180, 0.5); }
export function riggingCreak() { ringBell(190 + Math.random() * 60, 0.35); }
export function harborBellFinale() {
  [392, 523, 659, 784].forEach((p, i) => setTimeout(() => ringBell(p, 2.4), i * 260));
}
