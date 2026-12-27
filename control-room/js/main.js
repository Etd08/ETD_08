(function (CR) {
  const $ = q => document.querySelector(q);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  const btn = (text, fn, cls) => { const b = el('button', cls || 'btn', text); b.type = 'button'; b.onclick = fn; return b; };

  let s = CR.load(), dept = 'time', coreHold = 0, lastSave = 0, off = false;
  let sim = CR.createSim(s, onEvent);
  const vis = CR.createVisuals($('#screen'));
  const motion = matchMedia('(prefers-reduced-motion: reduce)');

  function say(text, hold = 6) { coreHold = hold; if ($('#coreText').textContent !== text) $('#coreText').textContent = text; }
  function toast(title, text) {
    const t = el('div', 'toast'); t.append(el('b', '', title), el('span', '', text || ''));
    $('#toasts').append(t); while ($('#toasts').children.length > 3) $('#toasts').firstChild.remove();
    setTimeout(() => t.remove(), 5000);
  }
  function onEvent(type, x) {
    const snd = s.settings.sound;
    const cue = { combo: 'discovery', mission: 'mission', achievement: 'mission', trip: 'trip', scram: 'alarm', event: 'alarm', resolved: 'resolved', failed: 'failed' }[type];
    if (cue) CR.sfx(snd, cue);
    if (type === 'combo') { toast('Discovery: ' + x.name, x.log); say(x.say, 9); if (CR.n(s) === 8) { toast('Sixth door unlocked', 'The Unknown Department is open.'); nav(); } }
    if (type === 'mission') toast('Mission complete', x.name);
    if (type === 'achievement') toast('Achievement', x.name);
    if (type === 'log') toast('Log recovered', CR.logs[x][0]);
    if (type === 'trip') { toast('Breaker tripped', 'Heavy systems returned to safe values.'); say('I pulled the breaker. Nothing you discovered was lost.', 8); sync(); }
    if (type === 'scram') { toast('Thermal scram', 'Reactor lowered, coolant raised.'); sync(); }
    if (type === 'event') { toast(x.name, x.text); }
    if (type === 'resolved') { toast('Resolved', x.name); say('Handled. I will note that you were quick.'); }
    if (type === 'failed') { toast('Missed: ' + x.name, 'Stability dropped. It will recover.'); say('That one got through. We recover, slowly.'); }
    if (type === 'inject') vis.addBalls(10);
    if (type === 'reboot') { say('Safe values restored.'); sync(); }
  }

  function nav() {
    const box = $('#nav'); box.textContent = '';
    CR.departments.forEach(d => {
      const locked = d.id === 'unknown' && !CR.unknownOpen(s);
      const b = btn('', () => { if (locked) return say(`Sealed. ${CR.n(s)} of 8 discoveries made.`); dept = d.id; nav(); panel(); CR.sfx(s.settings.sound, 'tab'); }, 'tab');
      b.append(el('small', '', d.code), el('span', '', locked ? 'Sealed ' + CR.n(s) + '/8' : d.name.replace(/ (Control|Department)/, '')));
      b.style.setProperty('--c', d.color);
      if (d.id === dept) b.setAttribute('aria-current', 'page');
      if (locked) b.classList.add('locked');
      box.append(b);
    });
  }

  let lastTick = 0;
  const tick = () => { const now = performance.now(); if (now - lastTick > 60) { lastTick = now; CR.sfx(s.settings.sound, 'tick'); } };

  // One switch for the header button and the Settings panel.
  function setSound(on) {
    s.settings.sound = on; CR.save(s);
    const b = $('#sound'); b.textContent = 'Sound: ' + (on ? 'on' : 'off'); b.setAttribute('aria-pressed', on);
    CR.sfx(on, 'on'); if (!on) CR.hum(false, 0);
  }

  function panel() {
    const d = CR.departments.find(x => x.id === dept), box = $('#controls'); box.textContent = '';
    document.documentElement.style.setProperty('--accent', d.color);
    $('#title').textContent = d.name;
    $('#screen').setAttribute('aria-label', d.name + ' live monitor');
    d.controls.forEach(c => {
      const row = el('div', 'control ' + c.type);
      if (c.type === 'range') {
        const lab = el('label', '', c.label); lab.htmlFor = 'c_' + c.id;
        const out = el('output'); out.id = 'o_' + c.id;
        const input = el('input'); Object.assign(input, { type: 'range', id: 'c_' + c.id, min: c.min, max: c.max, step: 1 });
        input.oninput = () => { s.v[c.id] = +input.value; changed(); tick(); };
        const nudge = n => btn(n < 0 ? '−' : '+', () => { s.v[c.id] = Math.max(c.min, Math.min(c.max, s.v[c.id] + n)); changed(); tick(); }, 'nudge');
        const minus = nudge(-1), plus = nudge(1);
        minus.setAttribute('aria-label', 'Decrease ' + c.label); plus.setAttribute('aria-label', 'Increase ' + c.label);
        const track = el('div', 'track'); track.append(minus, input, plus);
        row.append(lab, out, track);
      } else if (c.type === 'toggle') {
        const b = btn('', () => { s.v[c.id] = !s.v[c.id]; changed(); CR.sfx(s.settings.sound, s.v[c.id] ? 'on' : 'off'); }, 'switch');
        b.id = 'c_' + c.id; b.setAttribute('role', 'switch'); b.append(el('i'), el('span', '', c.label));
        row.append(b);
      } else {
        const b = btn(c.label, () => { say(sim.press(c.id)); changed(); CR.sfx(s.settings.sound, ['jump', 'inject', 'seed', 'reboot', 'listen'].includes(c.id) ? c.id : 'press'); });
        b.id = 'c_' + c.id; row.append(b);
      }
      row.append(el('p', 'note', c.note));
      box.append(row);
    });
    sync();
  }
  function sync() {
    CR.departments.find(x => x.id === dept).controls.forEach(c => {
      const e = $('#c_' + c.id); if (!e) return;
      if (c.type === 'range') { e.value = s.v[c.id]; $('#o_' + c.id).textContent = s.v[c.id] + c.unit; }
      if (c.type === 'toggle') e.setAttribute('aria-checked', s.v[c.id]);
    });
  }
  function changed() { sim.derive(); sync(); readouts(); }

  function readouts() {
    const d = s.d;
    [['#rStab', d.stab + '%', d.stab < 50], ['#rPower', d.load + '/' + d.cap, d.load > d.cap], ['#rHeat', Math.round(d.heat), d.heat > 70], ['#rFound', CR.n(s) + '/' + CR.combos.length, false]]
      .forEach(([q, text, bad]) => { $(q).textContent = text; $(q).parentNode.classList.toggle('bad', bad); });
    const a = $('#alert');
    a.hidden = !sim.rt.event;
    if (sim.rt.event) a.textContent = `⚠ ${sim.rt.event.name}: ${sim.rt.event.text} (${Math.ceil(sim.rt.event.left)}s)`;
    $('#active').textContent = sim.rt.active.filter(c => s.found[c.id]).map(c => c.name).join(' · ') || 'No active combination';
  }

  /* Modal panels */
  const modal = $('#modal');
  function open(title, build) {
    $('#modalTitle').textContent = title; const body = $('#modalBody'); body.textContent = '';
    build(body); if (!modal.open) modal.showModal();
  }
  const card = (title, text, done) => { const c = el('div', 'card' + (done ? ' done' : '')); c.append(el('b', '', title), el('p', '', text)); return c; };
  const symbols = { '=': '=', '<': 'below', '>': 'above', '<=': 'at most', '>=': 'at least' };
  const recipe = c => c.when.map(([id, op, val]) => `${CR.controls[id].label} ${symbols[op]} ${typeof val === 'boolean' ? (val ? 'on' : 'off') : val}`).join(', ');

  const views = {
    discoveries: ['Discovery log', b => CR.combos.forEach(c => b.append(s.found[c.id]
      ? card(c.name, `${c.log} Recipe: ${recipe(c)}. “${c.say}”`, true)
      : card('Unrecorded', 'Hint: involves ' + CR.controls[c.when[0][0]].label + '.')))],
    missions: ['Missions and achievements', b => {
      b.append(el('h3', '', 'Missions (optional)'));
      CR.missions.forEach(m => b.append(card((s.done[m.id] ? '✓ ' : '') + m.name, m.text, s.done[m.id])));
      b.append(el('h3', '', 'Achievements'));
      CR.achievements.forEach(a => b.append(card((s.ach[a.id] ? '★ ' : '☆ ') + a.name, a.text, s.ach[a.id])));
    }],
    logs: ['Recovered logs', b => Object.entries(CR.logs).forEach(([id, [t, text]]) => b.append(s.logs[id] ? card(t, text, true) : card('Encrypted', 'Keep experimenting.')))],
    master: ['Master Control', masterView],
    settings: ['Settings', b => {
      const flip = (key, name) => b.append(btn(`${name}: ${s.settings[key] ? 'on' : 'off'}`, () => { if (key === 'sound') setSound(!s.settings.sound); else s.settings[key] = !s.settings[key]; if (key === 'events' && !s.settings[key]) sim.rt.event = null; CR.save(s); open(...views.settings); }));
      flip('sound', 'Sound'); flip('events', 'Random events');
      b.append(el('p', '', `Facility cycle ${s.stats.cycle}. Progress saves automatically in this browser.`));
      b.append(btn('Erase all progress…', () => confirmAct(b, 'This permanently deletes discoveries, logs and achievements.', 'Yes, erase everything', () => { CR.erase(); off = true; location.reload(); }), 'btn danger'));
    }]
  };
  function confirmAct(body, text, yes, fn) {
    body.textContent = '';
    body.append(el('p', '', text), btn(yes, fn, 'btn danger'), btn('Cancel', () => modal.close()));
  }

  function masterView(b) {
    const checks = CR.masterChecks(s), ready = checks.every(c => c[1]);
    checks.forEach(([name, ok]) => b.append(el('p', 'check' + (ok ? ' ok' : ''), (ok ? '● ' : '○ ') + name)));
    const go = btn(ready ? 'Begin facility-wide activation' : 'Checks incomplete', () => activate(b), 'btn master');
    go.disabled = !ready; b.append(go);
  }
  // Six stages: the operator engages each department while conditions still hold.
  function activate(body, stage = 0) {
    if (!CR.masterChecks(s).every(c => c[1])) { body.textContent = ''; body.append(el('p', '', 'Sequence aborted: a check failed. Restore it and begin again.')); masterView(body); return; }
    if (stage === CR.departments.length) return endings(body);
    body.textContent = '';
    const meter = el('progress'); meter.max = 6; meter.value = stage;
    body.append(el('p', '', `Stage ${stage + 1} of 6`), meter, btn('Engage ' + CR.departments[stage].name, () => { CR.sfx(s.settings.sound, 'stage', stage); activate(body, stage + 1); }, 'btn master'));
    body.lastChild.focus();
  }
  function endings(body) {
    s.stats.master++; s.logs.l8 = true; CR.save(s);
    body.textContent = '';
    body.append(el('p', '', 'All six departments are speaking at once. The voice from the sixth room asks what you want to do.'));
    const end = (id, name, text, fn) => { const c = card(name, text); c.append(btn(name, () => { s.endings[id] = true; CR.hum(false, 0); CR.sfx(s.settings.sound, id); fn(); CR.save(s); })); body.append(c); };
    end('keep', 'KEEP RUNNING', 'The facility stays awake. Keep experimenting.', () => finale('KEEP RUNNING', '“Good,” it says. “Then I will keep learning your rhythm.” C.O.R.E. leaves the lights on.', 'Return to the control room', () => {}));
    end('reset', 'RESET FACILITY', 'Controls and clock restart as a new cycle. Discoveries, logs and achievements are kept.', () => {
      sim.safe(); sim.rt.clock = 0; s.stats.cycle++; sync();
      finale('RESET FACILITY', `Cycle ${s.stats.cycle} begins. The handover note is waiting, and this time it is in your handwriting.`, 'Start the new cycle', () => boot());
    });
    end('shutdown', 'SHUTDOWN', 'Power everything down. Your progress is saved.', () => {
      sim.safe(); off = true; sync();
      finale('SHUTDOWN', 'One by one the monitors go dark. C.O.R.E.: “Goodnight, Operator. It was good not being alone.”', 'Restore power', () => { off = false; boot(); });
    });
  }
  function finale(title, text, action, fn) {
    modal.close();
    const f = $('#finale'); f.textContent = ''; f.hidden = false; $('#app').inert = true;
    const b = btn(action, () => { f.hidden = true; $('#app').inert = false; fn(); });
    f.append(el('h2', '', title), el('p', '', text), b); b.focus();
  }

  function boot() {
    const screen = $('#boot'), list = $('#bootLog'), go = $('#enter');
    screen.hidden = false; $('#app').inert = true; list.textContent = '';
    const lines = ['ETD_08 FACILITY KERNEL', 'Reactor ........ ONLINE', 'Time Control ... SYNCED', 'Physics ........ BOUND', 'Weather ........ CONTAINED', 'Space .......... TRACKING', 'Sector 06 ...... [ NO RECORD ]', 'C.O.R.E. ....... AWAKE', CR.storageNote || `Operator recognised. Cycle ${s.stats.cycle}.`];
    let i = 0, timer;
    const add = () => { list.append(el('p', '', lines[i++])); };
    if (motion.matches) while (i < lines.length) add();
    else timer = setInterval(() => { add(); if (i >= lines.length) clearInterval(timer); }, 260);
    go.onclick = () => { CR.sfx(s.settings.sound, 'boot'); clearInterval(timer); screen.hidden = true; $('#app').inert = false; sim.unlock('boot'); say('Welcome, Operator. Move anything. I will tell you what it does to my building.', 8); };
    go.focus();
  }

  $('#sound').onclick = () => setSound(!s.settings.sound);
  $('#sound').textContent = 'Sound: ' + (s.settings.sound ? 'on' : 'off');
  $('#sound').setAttribute('aria-pressed', s.settings.sound);
  document.querySelectorAll('[data-view]').forEach(b => b.onclick = () => open(...views[b.dataset.view]));
  $('#close').onclick = () => modal.close();
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || modal.open || $('#app').inert) return;
    const d = CR.departments[+e.key - 1];
    if (d && (d.id !== 'unknown' || CR.unknownOpen(s))) { dept = d.id; nav(); panel(); }
  });
  addEventListener('resize', () => vis.size());
  addEventListener('pagehide', () => { CR.save(s); CR.hum(false, 0); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { CR.save(s); CR.hum(false, 0); } });

  let last = performance.now(), acc = 0;
  function frame(now) {
    const dt = Math.min(.1, (now - last) / 1000); last = now;
    if (!off && $('#boot').hidden && $('#finale').hidden) {
      // Modal open pauses the facility so reading is safe.
      if (!modal.open) {
        acc += dt;
        while (acc >= .1) { sim.step(.1); acc -= .1; coreHold -= .1; }
        readouts();
        if (coreHold <= 0) say(CR.advise(s, sim.rt, dept), 3);
        vis.draw(dept, s, sim.rt, dt, motion.matches);
        // Thunder now and then while the ion charge is high.
        if (dept === 'weather' && s.v.charge > 60 && !s.v.freeze && Math.random() < dt / 4) CR.sfx(s.settings.sound, 'thunder');
        lastSave += dt; if (lastSave > 3) { CR.save(s); lastSave = 0; }
      }
    }
    // The hum stops while paused, in menus or when the tab is hidden.
    CR.hum(s.settings.sound && !off && !document.hidden && !modal.open && $('#boot').hidden && $('#finale').hidden, s.v.reactor);
    requestAnimationFrame(frame);
  }
  nav(); panel(); readouts(); boot(); requestAnimationFrame(frame);
})(window.CR);
