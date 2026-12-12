// audio-synth.js — all CINDERPATH sound is synthesized with WebAudio:
// card whooshes, hits, blocks, coin chimes and a slow ember-pad ambience.
// No audio files, no network. Starts lazily on the first user gesture.
'use strict';
const AUDIO = (() => {
  let ctx = null, master = null, muted = false, padTimer = null;

  function ensure() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(ctx.destination);
    startPad();
    return true;
  }

  function tone(freq, dur, type, vol, slideTo, delay) {
    if (!ctx || muted) return;
    const t0 = ctx.currentTime + (delay || 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(vol || 0.2, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain); gain.connect(master);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  }

  function noise(dur, vol, filterFreq, delay) {
    if (!ctx || muted) return;
    const t0 = ctx.currentTime + (delay || 0);
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource(); src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass'; filter.frequency.value = filterFreq || 900;
    const gain = ctx.createGain(); gain.gain.value = vol || 0.2;
    src.connect(filter); filter.connect(gain); gain.connect(master);
    src.start(t0);
  }

  // Slow two-oscillator pad cycling through a minor progression.
  const CHORDS = [[110, 164.8, 261.6], [87.3, 130.8, 220],
                  [98, 146.8, 246.9], [82.4, 123.5, 196]];
  let chordIdx = 0;
  function startPad() {
    if (padTimer) return;
    const playChord = () => {
      if (!ctx) return;
      const chord = CHORDS[chordIdx % CHORDS.length];
      chordIdx++;
      for (const f of chord) tone(f, 4.6, 'triangle', 0.035);
      tone(chord[0] / 2, 4.6, 'sine', 0.05);
    };
    playChord();
    padTimer = setInterval(playChord, 4200);
  }

  const sfx = {
    card()   { noise(0.16, 0.16, 1600); tone(520, 0.12, 'triangle', 0.06, 760); },
    hit()    { noise(0.14, 0.3, 500); tone(140, 0.18, 'square', 0.12, 70); },
    bigHit() { noise(0.3, 0.4, 350); tone(90, 0.35, 'square', 0.18, 45); },
    block()  { tone(320, 0.14, 'square', 0.1, 240); noise(0.08, 0.1, 2400); },
    hurt()   { tone(220, 0.22, 'sawtooth', 0.12, 110); },
    heal()   { tone(523, 0.25, 'sine', 0.12); tone(784, 0.35, 'sine', 0.1, null, 0.1); },
    coin()   { tone(988, 0.1, 'square', 0.07); tone(1319, 0.22, 'square', 0.07, null, 0.08); },
    poison() { tone(300, 0.3, 'sawtooth', 0.06, 150); noise(0.25, 0.08, 700); },
    buff()   { tone(392, 0.2, 'triangle', 0.12); tone(587, 0.3, 'triangle', 0.12, null, 0.1); },
    death()  { noise(0.5, 0.3, 300); tone(180, 0.6, 'triangle', 0.14, 40); },
    click()  { tone(700, 0.06, 'triangle', 0.08); },
    error()  { tone(160, 0.16, 'square', 0.09, 130); },
    victory(){ [523, 659, 784, 1047].forEach((f, i) =>
                 tone(f, 0.5, 'triangle', 0.14, null, i * 0.16)); },
    defeat() { [392, 330, 262, 196].forEach((f, i) =>
                 tone(f, 0.6, 'triangle', 0.13, null, i * 0.22)); },
  };

  function play(name) { if (ensure() && sfx[name]) sfx[name](); }
  function setMuted(m) {
    muted = m;
    if (master) master.gain.value = muted ? 0 : 0.5;
  }
  function isMuted() { return muted; }

  return { play, setMuted, isMuted, ensure };
})();
