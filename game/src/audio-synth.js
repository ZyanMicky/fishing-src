// audio-synth.js — every sound is synthesized with WebAudio; no audio files.
// Cast whoosh, splash, bite chirp, reel clicks, tension creak, catch jingle,
// coin clink and a soft lagoon pad under it all. M toggles mute.

export function createAudio() {
  let ctx = null;
  let master = null;
  let muted = false;
  let padNodes = null;

  function ensure() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(ctx.destination);
    return true;
  }

  function tone(freq, dur, { type = 'sine', gain = 0.2, slideTo = null, delay = 0 } = {}) {
    if (!ensure()) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(master);
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  }

  function noise(dur, { gain = 0.15, from = 1200, to = 300, delay = 0 } = {}) {
    if (!ensure()) return;
    const t0 = ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource(); src.buffer = buffer;
    const filter = ctx.createBiquadFilter(); filter.type = 'bandpass'; filter.Q.value = 0.9;
    filter.frequency.setValueAtTime(from, t0);
    filter.frequency.exponentialRampToValueAtTime(Math.max(40, to), t0 + dur);
    const g = ctx.createGain(); g.gain.value = gain;
    src.connect(filter).connect(g).connect(master);
    src.start(t0);
  }

  return {
    unlock: ensure,
    get muted() { return muted; },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.5;
      return muted;
    },
    cast()  { noise(0.35, { gain: 0.12, from: 500, to: 2400 }); },
    splash(big = false) { noise(big ? 0.5 : 0.3, { gain: big ? 0.3 : 0.18, from: 900, to: 220 }); tone(180, 0.18, { type: 'sine', gain: 0.08, slideTo: 70 }); },
    plip()  { tone(880, 0.09, { gain: 0.10, slideTo: 520 }); },
    bite()  { tone(1320, 0.12, { type: 'triangle', gain: 0.22 }); tone(1760, 0.16, { type: 'triangle', gain: 0.22, delay: 0.09 }); },
    hook()  { tone(520, 0.14, { type: 'square', gain: 0.10, slideTo: 980 }); noise(0.2, { gain: 0.16, from: 700, to: 200 }); },
    reelTick() { tone(2100, 0.03, { type: 'square', gain: 0.035 }); },
    creak(tension) { tone(90 + tension * 160, 0.16, { type: 'sawtooth', gain: 0.03 + tension * 0.05, slideTo: 70 + tension * 120 }); },
    snap()  { noise(0.12, { gain: 0.3, from: 3200, to: 500 }); tone(1400, 0.25, { gain: 0.14, slideTo: 180 }); },
    escape() { tone(660, 0.3, { type: 'triangle', gain: 0.14, slideTo: 330 }); },
    coin()  { tone(1568, 0.09, { type: 'square', gain: 0.07 }); tone(2093, 0.16, { type: 'square', gain: 0.07, delay: 0.06 }); },
    buy()   { tone(784, 0.1, { type: 'triangle', gain: 0.16 }); tone(1047, 0.14, { type: 'triangle', gain: 0.16, delay: 0.08 }); tone(1319, 0.2, { type: 'triangle', gain: 0.16, delay: 0.16 }); },
    denied() { tone(220, 0.16, { type: 'square', gain: 0.08 }); tone(185, 0.2, { type: 'square', gain: 0.08, delay: 0.1 }); },
    catchJingle(rarity) {
      const base = rarity === 'Legendary' ? 659 : rarity === 'Epic' ? 587 : rarity === 'Rare' ? 523 : 440;
      [0, 4, 7, 12].forEach((semi, i) =>
        tone(base * Math.pow(2, semi / 12), 0.34, { type: 'triangle', gain: 0.18, delay: i * 0.09 }));
      if (rarity === 'Legendary' || rarity === 'Epic') {
        [16, 19, 24].forEach((semi, i) =>
          tone(base * Math.pow(2, semi / 12), 0.5, { type: 'sine', gain: 0.14, delay: 0.36 + i * 0.1 }));
      }
    },
    questDone() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.3, { type: 'triangle', gain: 0.15, delay: i * 0.1 })); },
    dayEnd() { [392, 330, 262].forEach((f, i) => tone(f, 0.55, { type: 'sine', gain: 0.14, delay: i * 0.22 })); },
    // Gentle two-oscillator pad + slow filter breathing; started on first input.
    startPad() {
      if (!ensure() || padNodes) return;
      const g = ctx.createGain(); g.gain.value = 0.028;
      const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 620;
      const o1 = ctx.createOscillator(); o1.type = 'sine'; o1.frequency.value = 196;
      const o2 = ctx.createOscillator(); o2.type = 'sine'; o2.frequency.value = 294;
      const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07;
      const lfoGain = ctx.createGain(); lfoGain.gain.value = 260;
      lfo.connect(lfoGain).connect(filter.frequency);
      o1.connect(filter); o2.connect(filter); filter.connect(g).connect(master);
      o1.start(); o2.start(); lfo.start();
      padNodes = { o1, o2, lfo, g };
    },
  };
}
