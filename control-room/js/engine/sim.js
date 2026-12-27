(function (CR) {
  CR.check = ([id, op, val], v) => {
    const x = v[id];
    return op === '=' ? x === val : op === '<' ? x < val : op === '>' ? x > val : op === '<=' ? x <= val : x >= val;
  };
  CR.matches = (combo, v) => combo.when.every(c => CR.check(c, v));
  CR.unknownOpen = s => Object.keys(s.found).length >= 8;

  CR.createSim = (s, emit) => {
    const rt = { clock: 0, loopT: 0, rain: 0, hold: {}, over: 0, hot: 0, event: null, nextEvent: 75, penalty: 0, active: [] };
    s.d = { heat: 25, load: 0, cap: 100, stab: 100, time: 1 };

    function derive() {
      const v = s.v, fx = { cap: 0, heat: 0, stab: 0 };
      rt.active.forEach(c => { for (const k in c.fx) fx[k] += c.fx[k]; });
      const load = 10 + v.cooling * .3 + (v.shield ? 15 : 0) + v.magnet * .15 + v.sing * .15 +
        Math.abs(v.flow - 100) * .05 + (v.freeze ? 8 : 0) + (v.warp ? 15 : 0) + (v.beacon ? 5 : 0) +
        Math.abs(v.gravity - 100) * .05 + Math.abs(v.temp - 20) * .1 + v.wind * .05 + v.charge * .08 + v.amp * .08;
      const cap = v.reactor * 1.6 + 20 + (v.backup ? 20 : 0) + fx.cap;
      const heatGoal = Math.max(0, Math.min(100, 20 + v.reactor * .9 - v.cooling * .55 + fx.heat));
      let stab = 100 - v.sing * .2 - Math.abs(v.gravity - 100) * .04 - Math.abs(v.flow - 100) * .03 -
        Math.max(0, s.d.heat - 60) * .8 - Math.max(0, load - cap) * .6 - rt.penalty +
        (v.shield ? 8 : 0) + (v.backup ? 3 : 0) + (v.seal ? 0 : -6) + fx.stab;
      Object.assign(s.d, { load: Math.round(load), cap: Math.round(cap), heatGoal,
        stab: Math.round(Math.max(0, Math.min(100, stab))), time: v.freeze ? 0 : v.flow / 100 });
    }

    // Recovery: returns every control to its safe default. Discoveries are untouched.
    function safe() {
      Object.assign(s.v, CR.defaults().v);
      rt.penalty = 0; rt.event = null; rt.over = rt.hot = 0; rt.active = []; rt.hold = {};
      s.d.heat = 25; derive();
    }

    function step(dt) {
      s.stats.seconds += dt;
      rt.clock += dt * s.d.time;
      if (s.v.loop) { rt.loopT += dt * s.d.time; if (Math.abs(rt.loopT) >= 10) { rt.clock -= rt.loopT; rt.loopT = 0; } }
      else rt.loopT = 0;
      rt.rain = Math.max(0, rt.rain - dt);
      rt.penalty = Math.max(0, rt.penalty - dt * .6);

      const open = CR.unknownOpen(s);
      rt.active = CR.combos.filter(c => (c.dept !== 'unknown' || open) && CR.matches(c, s.v));
      CR.combos.forEach(c => {
        if (!rt.active.includes(c)) { rt.hold[c.id] = 0; return; }
        rt.hold[c.id] = (rt.hold[c.id] || 0) + dt;
        if (rt.hold[c.id] >= 1 && !s.found[c.id]) { s.found[c.id] = true; emit('combo', c); }
      });

      derive();
      s.d.heat += (s.d.heatGoal - s.d.heat) * Math.min(1, dt * .35);

      rt.over = s.d.load > s.d.cap ? rt.over + dt : 0;
      if (rt.over > 5) {
        Object.assign(s.v, { reactor: 50, cooling: 50, shield: false, warp: false, magnet: 0, sing: 0, flow: 100, freeze: false, gravity: 100, temp: 20, charge: 0, amp: 0, wind: 15, beacon: false });
        rt.over = 0; s.stats.trips++; derive(); emit('trip');
      }
      rt.hot = s.d.heat > 80 ? rt.hot + dt : 0;
      if (rt.hot > 5) { s.v.cooling = 90; s.v.reactor = 40; rt.hot = 0; emit('scram'); }

      if (rt.event) {
        rt.event.left -= dt;
        if (CR.check(rt.event.fix, s.v)) { s.stats.events++; emit('resolved', rt.event); rt.event = null; }
        else if (rt.event.left <= 0) { rt.penalty = 25; emit('failed', rt.event); rt.event = null; }
      } else if (s.settings.events) {
        rt.nextEvent -= dt;
        if (rt.nextEvent <= 0) {
          const pool = CR.events.filter(e => !CR.check(e.fix, s.v));
          if (pool.length) { rt.event = Object.assign({ left: 45 }, pool[Math.random() * pool.length | 0]); emit('event', rt.event); }
          rt.nextEvent = 70 + Math.random() * 60;
        }
      }

      CR.missions.forEach(m => { if (!s.done[m.id] && m.test(s)) { s.done[m.id] = true; emit('mission', m); } });
      Object.entries(CR.logAt).forEach(([id, at]) => { if (CR.n(s) >= at) unlock(id); });
      CR.achievements.forEach(a => { if (!s.ach[a.id] && a.test(s)) { s.ach[a.id] = true; emit('achievement', a); } });
    }
    function unlock(id) { if (!s.logs[id]) { s.logs[id] = true; emit('log', id); } }

    function press(id) {
      if (id === 'jump') { rt.clock += 3600; s.stats.jumps++; return 'Facility clock advanced one hour.'; }
      if (id === 'inject') { emit('inject'); return 'Test matter injected.'; }
      if (id === 'seed') { rt.rain = 12; return 'Clouds seeded for 12 seconds.'; }
      if (id === 'reboot') { safe(); emit('reboot'); return 'All controls returned to safe values.'; }
      if (id === 'listen') {
        if (s.v.freq !== 8 || s.v.amp <= 50) return 'Only static. The carrier is weak or off-number.';
        s.flags.listened = true; unlock('l6'); if (s.v.phase === 180) unlock('l7');
        return s.v.phase === 180 ? 'A full message was recorded. Check Logs.' : 'A fragment was recorded. Try turning the phase halfway.';
      }
    }
    derive();
    return { rt, step, press, safe, unlock, derive };
  };

  CR.masterChecks = s => [
    ['12 combinations discovered', CR.n(s) >= 12],
    ['Stability 70 or higher', s.d.stab >= 70],
    ['Reactor at 60% or more', s.v.reactor >= 60],
    ['Coolant at 60% or more', s.v.cooling >= 60],
    ['Containment shield raised', s.v.shield],
    ['Time flowing forward', s.d.time > 0]
  ];
})(window.CR);
