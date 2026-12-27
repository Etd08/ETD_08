(function (CR) {
  // All sounds are synthesised with the Web Audio API, so there are no audio files.
  let ctx, hum, humGain, noiseBuf;
  function ready() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = ctx || new AC();
    if (ctx.state === 'suspended') ctx.resume();
    return true;
  }
  // One note: start frequency, end frequency, length, delay, wave shape, volume.
  function tone(f1, f2, len, at = 0, type = 'triangle', vol = .08) {
    const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + len);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .01);
    g.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len + .02);
  }
  // Filtered noise for thunder, rain and rushing air.
  function noise(freq, len, vol = .15, at = 0) {
    if (!noiseBuf) {
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const t = ctx.currentTime + at, n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    n.buffer = noiseBuf; f.type = 'lowpass'; f.frequency.value = freq;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    n.connect(f).connect(g).connect(ctx.destination); n.start(t); n.stop(t + len);
  }
  const notes = (list, gap, len, type, vol) => list.forEach((f, i) => tone(f, f, len, i * gap, type, vol));

  const bank = {
    tab: () => tone(420, 760, .09),
    on: () => { tone(300, 620, .1, 0, 'square', .04); tone(900, 900, .05, .09); },
    off: () => tone(520, 180, .14, 0, 'square', .04),
    tick: () => tone(1500, 1100, .025, 0, 'square', .02),
    press: () => { tone(180, 90, .12, 0, 'sine', .2); tone(1200, 1200, .04, .02); },
    jump: () => tone(150, 1800, .45, 0, 'sawtooth', .05),
    inject: () => [0, .05, .1, .16, .23].forEach((d, i) => tone(500 + i * 130, 200, .07, d, 'sine', .1)),
    seed: () => noise(3500, 1.6, .09),
    reboot: () => notes([220, 330, 440, 660], .11, .18),
    listen: () => { noise(1200, .7, .05); tone(8 * 55, 8 * 55, .8, .1, 'sine', .06); },
    discovery: () => notes([523, 659, 784, 1047], .09, .35, 'triangle', .09),
    mission: () => notes([659, 988], .1, .25),
    alarm: () => [0, .36, .72].forEach(d => { tone(740, 740, .16, d, 'square', .05); tone(520, 520, .16, d + .18, 'square', .05); }),
    resolved: () => notes([440, 660, 880], .07, .2, 'sine', .1),
    failed: () => notes([330, 247, 165], .16, .28, 'sawtooth', .05),
    trip: () => { tone(400, 40, .8, 0, 'sawtooth', .12); noise(600, .5, .2); },
    thunder: () => { noise(2500, .12, .2); noise(220, 1.4, .4, .05); },
    boot: () => { tone(60, 240, .9, 0, 'sawtooth', .06); notes([392, 587, 784], .14, .4, 'sine', .08); },
    stage: (i = 0) => { tone(200 + i * 90, 400 + i * 180, .4, 0, 'sawtooth', .05); tone(100 + i * 45, 100 + i * 45, .5, 0, 'sine', .15); },
    keep: () => notes([262, 330, 392, 523], .2, 1.1, 'sine', .1),
    reset: () => tone(900, 60, 1.1, 0, 'triangle', .1),
    shutdown: () => { tone(220, 30, 2, 0, 'sawtooth', .08); noise(300, 1.5, .1); }
  };

  CR.sfx = (enabled, name, arg) => {
    if (!enabled) return;
    try { if (ready() && bank[name]) bank[name](arg); } catch (e) {}
  };

  // Low facility hum that rises with reactor output. Call with enabled=false to silence it.
  CR.hum = (enabled, reactor) => {
    try {
      if (!enabled && !hum) return;
      if (!ready()) return;
      if (!hum) {
        hum = ctx.createOscillator(); humGain = ctx.createGain();
        hum.type = 'sine'; humGain.gain.value = 0;
        hum.connect(humGain).connect(ctx.destination); hum.start();
      }
      hum.frequency.setTargetAtTime(48 + reactor * .6, ctx.currentTime, .2);
      humGain.gain.setTargetAtTime(enabled ? .025 + reactor * .0003 : 0, ctx.currentTime, .15);
    } catch (e) {}
  };
})(window.CR);
