export function createAudio() {
  let ctx = null;
  let started = false;
  let chirpTimer = 3;
  let stepTimer = 0;

  let engineOsc = null;
  let engineGain = null;
  let stepNoiseBuffer = null;
  let shutterNoiseBuffer = null;

  function ensureCtx() {
    try {
      if (!ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return false;
        ctx = new AudioCtx();
      }
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      if (!stepNoiseBuffer) {
        const stepLen = Math.floor(ctx.sampleRate * 0.06);
        stepNoiseBuffer = ctx.createBuffer(1, stepLen, ctx.sampleRate);
        const sd = stepNoiseBuffer.getChannelData(0);
        for (let i = 0; i < stepLen; i++) {
          sd[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.015));
        }
      }
      if (!shutterNoiseBuffer) {
        const shutLen = Math.floor(ctx.sampleRate * 0.07);
        shutterNoiseBuffer = ctx.createBuffer(1, shutLen, ctx.sampleRate);
        const shd = shutterNoiseBuffer.getChannelData(0);
        for (let i = 0; i < shutLen; i++) {
          shd[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.012));
        }
      }
      return true;
    } catch {
      return false;
    }
  }

  function startAmbience() {
    if (!ensureCtx() || started) return;
    started = true;

    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 0.35;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 340;

    const gain = ctx.createGain();
    gain.gain.value = 0.075;

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();

    engineOsc = ctx.createOscillator();
    engineOsc.type = 'sawtooth';
    engineOsc.frequency.value = 46;

    const engFilter = ctx.createBiquadFilter();
    engFilter.type = 'lowpass';
    engFilter.frequency.value = 140;

    engineGain = ctx.createGain();
    engineGain.gain.value = 0;

    engineOsc.connect(engFilter);
    engFilter.connect(engineGain);
    engineGain.connect(ctx.destination);
    engineOsc.start();
  }

  function playChirp() {
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const baseFreq = 1800 + Math.random() * 1400;

    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.35, now + 0.07);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.9, now + 0.14);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.024, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  function playFootstep(surface, isSneaking) {
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;

    if (surface === 'wood') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(120 + Math.random() * 25, now);
      osc.frequency.exponentialRampToValueAtTime(55, now + 0.07);
      gain.gain.setValueAtTime(isSneaking ? 0.035 : 0.085, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.09);
      return;
    }

    if (!stepNoiseBuffer) return;
    const src = ctx.createBufferSource();
    src.buffer = stepNoiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = surface === 'dirt' ? 900 : 650;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(isSneaking ? 0.04 : 0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
  }

  function playShutter() {
    if (!ensureCtx() || !shutterNoiseBuffer) return;
    const now = ctx.currentTime;
    const noise = ctx.createBufferSource();
    noise.buffer = shutterNoiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 2200;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.07);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
  }

  function playDoorThud() {
    if (!ensureCtx()) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.12);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  function playChime(notes = [523.25, 659.25, 783.99, 1046.5]) {
    if (!ensureCtx()) return;
    const now = ctx.currentTime;
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      const t = now + idx * 0.075;
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.085, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.36);
    });
  }

  function silenceEngine() {
    if (engineGain && ctx) {
      engineGain.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
    }
  }

  function update(dt, { isDriving, carSpeed, carRpm, isMovingOnFoot, isSprinting, isSneaking, surface }) {
    if (!started) return;

    chirpTimer -= dt;
    if (chirpTimer <= 0) {
      playChirp();
      chirpTimer = 3.5 + Math.random() * 6;
    }

    if (engineGain && engineOsc) {
      if (isDriving) {
        const rpmFactor = carRpm ?? Math.min(carSpeed / 18, 1);
        const targetFreq = 40 + rpmFactor * 88;
        engineOsc.frequency.setTargetAtTime(targetFreq, ctx.currentTime, 0.08);
        engineGain.gain.setTargetAtTime(0.05 + rpmFactor * 0.045, ctx.currentTime, 0.1);
      } else {
        engineGain.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
      }
    }

    if (!isDriving && isMovingOnFoot) {
      stepTimer -= dt;
      const interval = isSprinting ? 0.3 : isSneaking ? 0.62 : 0.45;
      if (stepTimer <= 0) {
        playFootstep(surface, isSneaking);
        stepTimer = interval;
      }
    } else {
      stepTimer = 0.08;
    }
  }

  return {
    startAmbience,
    playShutter,
    playDoorThud,
    silenceEngine,
    playDiscoveryChime: () => playChime([523.25, 659.25, 783.99, 1046.5]),
    playPurchaseChime: () => playChime([587.33, 739.99, 880, 1174.66]),
    playRestChime: () => playChime([392.0, 493.88, 587.33, 783.99]),
    update,
  };
}
