export function createAudio() {
  let ctx = null;
  let masterGain = null;
  let muted = false;
  let started = false;
  let chirpTimer = 3;
  let stepTimer = 0;

  let engineOsc = null;
  let engineGain = null;
  let waterfallGain = null;
  let fireGain = null;
  let creekGain = null;
  let stepNoiseBuffer = null;
  let shutterNoiseBuffer = null;
  let callTimer = 4.5;
  let frogTimer = 2.0;
  let howlTimer = 9.0;

  function ensureCtx() {
    try {
      if (!ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return false;
        ctx = new AudioCtx();
        masterGain = ctx.createGain();
        masterGain.gain.value = muted ? 0 : 1;
        masterGain.connect(ctx.destination);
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

    const outNode = masterGain || ctx.destination;
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(outNode);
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
    engineGain.connect(outNode);
    engineOsc.start();

    // Spatial Waterfall Roar layer (scales cleanly with distance in Wadi Darbat)
    const wfSrc = ctx.createBufferSource();
    wfSrc.buffer = buffer;
    wfSrc.loop = true;
    const wfFilter = ctx.createBiquadFilter();
    wfFilter.type = 'bandpass';
    wfFilter.frequency.value = 520;
    wfFilter.Q.value = 0.5;
    waterfallGain = ctx.createGain();
    waterfallGain.gain.value = 0;
    wfSrc.connect(wfFilter);
    wfFilter.connect(waterfallGain);
    waterfallGain.connect(outNode);
    wfSrc.start();

    // Soft Campfire Crackle layer (near Pinewood cabin firepit)
    const fireSrc = ctx.createBufferSource();
    fireSrc.buffer = buffer;
    fireSrc.loop = true;
    const fireFilter = ctx.createBiquadFilter();
    fireFilter.type = 'highpass';
    fireFilter.frequency.value = 1100;
    fireGain = ctx.createGain();
    fireGain.gain.value = 0;
    fireSrc.connect(fireFilter);
    fireFilter.connect(fireGain);
    fireGain.connect(outNode);
    fireSrc.start();

    // Gentle Creek & River Flow layer (scales smoothly near water)
    const creekSrc = ctx.createBufferSource();
    creekSrc.buffer = buffer;
    creekSrc.loop = true;
    const creekFilter = ctx.createBiquadFilter();
    creekFilter.type = 'bandpass';
    creekFilter.frequency.value = 680;
    creekFilter.Q.value = 0.7;
    creekGain = ctx.createGain();
    creekGain.gain.value = 0;
    creekSrc.connect(creekFilter);
    creekFilter.connect(creekGain);
    creekGain.connect(outNode);
    creekSrc.start();
  }

  function playPaddleSplash(intensity = 0.5) {
    if (!ctx || ctx.state !== 'running' || !stepNoiseBuffer) return;
    const src = ctx.createBufferSource();
    src.buffer = stepNoiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 520 + Math.random() * 240;
    filter.Q.value = 0.9;
    const g = ctx.createGain();
    const vol = Math.min(0.16, 0.04 + intensity * 0.11);
    g.gain.setValueAtTime(vol, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
    src.connect(filter);
    filter.connect(g);
    g.connect(masterGain || ctx.destination);
    src.start();
  }

  function playFishSplash() {
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.08);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.16);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.14, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(g);
    g.connect(masterGain || ctx.destination);
    osc.start(now);
    osc.stop(now + 0.22);
    playPaddleSplash(0.85);
  }

  function playWolfHowl() {
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const dest = createPanner((Math.random() - 0.5) * 1.4);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(290, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.65);
    osc.frequency.exponentialRampToValueAtTime(340, now + 2.2);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 620;
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.042, now + 0.5);
    g.gain.exponentialRampToValueAtTime(0.001, now + 2.3);
    osc.connect(lp);
    lp.connect(g);
    g.connect(dest);
    osc.start(now);
    osc.stop(now + 2.4);
  }

  function createPanner(panVal = 0) {
    const outNode = masterGain || ctx.destination;
    if (ctx && typeof ctx.createStereoPanner === 'function') {
      const p = ctx.createStereoPanner();
      p.pan.value = Math.max(-1, Math.min(1, panVal));
      p.connect(outNode);
      return p;
    }
    return outNode;
  }

  function playOwlHoot(pan = 0) {
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const dest = createPanner(pan);
    for (const [offset, dur, f0, f1] of [[0, 0.28, 360, 325], [0.46, 0.42, 340, 290]]) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f0, now + offset);
      osc.frequency.exponentialRampToValueAtTime(f1, now + offset + dur);
      gain.gain.setValueAtTime(0.001, now + offset);
      gain.gain.linearRampToValueAtTime(0.045, now + offset + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + dur);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(now + offset);
      osc.stop(now + offset + dur + 0.02);
    }
  }

  function playRaptorCry(pan = 0) {
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const dest = createPanner(pan);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(2150, now);
    osc.frequency.exponentialRampToValueAtTime(1180, now + 0.55);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.028, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.62);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + 0.65);
  }

  function playFrogCroak(pan = 0) {
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const dest = createPanner(pan);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 320;
    osc.frequency.setValueAtTime(92 + Math.random() * 20, now);
    osc.frequency.linearRampToValueAtTime(76, now + 0.16);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.022, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  function playWhistle() {
    if (!ensureCtx()) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1040, now);
    osc.frequency.exponentialRampToValueAtTime(1560, now + 0.16);
    osc.frequency.exponentialRampToValueAtTime(1280, now + 0.34);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.075, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.4);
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

  function update(dt, { isDriving, carSpeed, carRpm, isMovingOnFoot, isSprinting, isSneaking, surface, biomeId, timeId, playerPos }) {
    if (!started) return;

    chirpTimer -= dt;
    if (chirpTimer <= 0) {
      playChirp();
      chirpTimer = 3.5 + Math.random() * 6;
    }

    // Spatial distance-based soundscape & time-of-day wildlife calls
    callTimer -= dt;
    if (callTimer <= 0) {
      const pan = (Math.random() - 0.5) * 1.6;
      if (timeId === 'dusk' && biomeId === 'valley') {
        playOwlHoot(pan);
      } else if (biomeId === 'darbat' || biomeId === 'dahariz') {
        playRaptorCry(pan);
      } else if (Math.random() < 0.45) {
        playRaptorCry(pan);
      }
      callTimer = 9 + Math.random() * 11;
    }

    if (timeId === 'dusk' || timeId === 'morning') {
      frogTimer -= dt;
      if (frogTimer <= 0) {
        playFrogCroak((Math.random() - 0.5) * 1.5);
        frogTimer = biomeId === 'darbat' ? 2.2 + Math.random() * 2.5 : 3.5 + Math.random() * 4.0;
      }
    }
    if (timeId === 'dusk') {
      howlTimer -= dt;
      if (howlTimer <= 0) {
        playWolfHowl();
        howlTimer = 18 + Math.random() * 14;
      }
    }
    if (creekGain && ctx) {
      const targetCreek = surface === 'water' || surface === 'sand' ? 0.11 : 0.018;
      creekGain.gain.setTargetAtTime(targetCreek, ctx.currentTime, 0.35);
    }

    if (waterfallGain && ctx) {
      let targetWf = 0;
      if (biomeId === 'darbat' && playerPos) {
        const dWf = Math.hypot(playerPos.x, playerPos.z + 32);
        targetWf = Math.max(0, Math.min(0.22, (1 - dWf / 72) * 0.22));
      }
      waterfallGain.gain.setTargetAtTime(targetWf, ctx.currentTime, 0.2);
    }

    if (fireGain && ctx) {
      let targetFire = 0;
      if (biomeId === 'valley' && playerPos) {
        const dFire = Math.hypot(playerPos.x + 29, playerPos.z - 39);
        targetFire = Math.max(0, Math.min(0.085, (1 - dFire / 18) * 0.085));
      }
      fireGain.gain.setTargetAtTime(targetFire, ctx.currentTime, 0.15);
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

  function setMuted(nextMuted) {
    muted = Boolean(nextMuted);
    if (masterGain && ctx) {
      masterGain.gain.setTargetAtTime(muted ? 0 : 1, ctx.currentTime, 0.04);
    }
    return muted;
  }

  return {
    get isMuted() {
      return muted;
    },
    setMuted,
    startAmbience,
    playShutter,
    playDoorThud,
    playWhistle,
    playPaddleSplash,
    playFishSplash,
    playWolfHowl,
    silenceEngine,
    playDiscoveryChime: () => playChime([523.25, 659.25, 783.99, 1046.5]),
    playPurchaseChime: () => playChime([587.33, 739.99, 880, 1174.66]),
    playRestChime: () => playChime([392.0, 493.88, 587.33, 783.99]),
    update,
  };
}
