/**
 * 《996世代》纯 Web Audio API 程序化音效引擎（零外部音频依赖，离线秒响）
 */
(function (global) {
  const Gen996 = (global.Gen996 = global.Gen996 || {});
  let ctx = null;
  let enabled = true;

  function ensureCtx() {
    if (!enabled) return null;
    if (!ctx) {
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function setEnabled(flag) {
    enabled = !!flag;
  }

  function playTearTick(progress) {
    const c = ensureCtx();
    if (!c) return;
    const dur = 0.055;
    const buffer = c.createBuffer(1, c.sampleRate * dur, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (data.length * 0.45));
    }
    const src = c.createBufferSource();
    src.buffer = buffer;

    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1400 + progress * 1800;
    filter.Q.value = 1.6;

    const gain = c.createGain();
    gain.gain.value = 0.14;

    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start();
  }

  function playPackBurst(highestRarity) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const freqs =
      highestRarity === 'UR'
        ? [523.25, 659.25, 783.99, 1046.5, 1318.5]
        : highestRarity === 'SSR'
        ? [440, 554.37, 659.25, 880]
        : highestRarity === 'SR'
        ? [392, 493.88, 587.33]
        : [330, 440];

    freqs.forEach((f, idx) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = highestRarity === 'UR' || highestRarity === 'SSR' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.055);
      gain.gain.setValueAtTime(0.001, now + idx * 0.055);
      gain.gain.exponentialRampToValueAtTime(0.14, now + idx * 0.055 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.055 + 0.48);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now + idx * 0.055);
      osc.stop(now + idx * 0.055 + 0.52);
    });
  }

  function playCardFlip(rarity) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;

    if (rarity === 'SSR' || rarity === 'UR') {
      playPackBurst(rarity);
      return;
    }

    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sine';
    const base = rarity === 'SR' ? 620 : rarity === 'R' ? 480 : 380;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.45, now + 0.12);
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  function playCoin() {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    [880, 1318.5].forEach((f, i) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.07);
      gain.gain.setValueAtTime(0.09, now + i * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.22);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now + i * 0.07);
      osc.stop(now + i * 0.07 + 0.24);
    });
  }

  Gen996.SFX = {
    setEnabled,
    playTearTick,
    playPackBurst,
    playCardFlip,
    playCoin
  };
})(window);
