/* The only ending. One clock drives the whole timeline, so steps cannot overlap.
   Times are seconds from the moment the command is accepted. */
const Ending = (() => {
  let timer = null, elapsed = 0, last = 0, next = 0, locked = false;
  const block = e => { if (locked) { e.preventDefault(); e.stopImmediatePropagation(); } };
  ['keydown', 'keyup', 'keypress', 'click', 'dblclick', 'pointerdown', 'pointerup', 'contextmenu', 'wheel'].forEach(n => window.addEventListener(n, block, { capture: true, passive: false }));

  const clockText = s => '00:' + String(s).padStart(2, '0');
  const overlay = () => $('#finale');
  const show = s => { const c = $('#count b'); if (c) c.textContent = clockText(s); };

  const flicker = () => { const f = el('div', { class: 'blackout' }); overlay().append(f); setTimeout(() => f.remove(), 160); Sound.play('glitch'); };
  function takeover() {
    locked = true;
    if (document.activeElement) document.activeElement.blur();
    ['menu', 'startmenu', 'panel', 'modal'].forEach(id => { $('#' + id).hidden = true; });
    $('#desktop').setAttribute('inert', '');
    document.body.classList.add('unstable');
  }
  function intrude(i) {
    const seen = Save.state.read.map(Explorer.get).filter(Boolean);
    const f = (seen.length ? seen : FILES)[i % (seen.length || FILES.length)];
    const w = el('div', { class: 'intruder' }, [el('b', { text: i % 3 === 2 ? 'SYSTEM FAULT 0x404' : f.name }), el('pre', { text: i % 3 === 2 ? 'source: unknown\naccess: granted\nby: ??????' : (f.text || f.meta && f.meta.Title || f.name).slice(0, 180) })]);
    w.style.left = (i * 17 + 4) % 64 + '%';
    w.style.top = (i * 29 + 8) % 62 + '%';
    overlay().append(w);
    Sound.play('open');
  }
  function hacked() {
    overlay().append(el('div', { class: 'hacked', id: 'hacked', role: 'alert', text: 'HACKED' }));
    Sound.play('warn');
  }
  function deletion() {
    $('#hacked').remove();
    overlay().innerHTML = '';
    overlay().append(el('div', { class: 'wipe' }, [el('h2', { text: 'DELETING FILE SYSTEM' }), el('div', { class: 'progress' }, el('i', { id: 'wipebar' })), el('div', { id: 'wipelog' })]));
  }
  function wipeLine(i) {
    const read = Save.state.read.map(Explorer.get).filter(Boolean);
    const all = read.concat(FILES.filter(f => !read.includes(f)));
    const extra = ['unknown.exe', 'genesis.key', 'kernel.sys', 'owner_profile.dat', 'clock.bin'];
    const name = i % 7 === 6 ? extra[i % extra.length] : all[i % all.length].name;
    const log = $('#wipelog');
    log.prepend(el('p', {}, [el('span', { text: name }), el('em', { text: i % 4 ? 'deleting…' : 'REMOVED' })]));
    while (log.children.length > 16) log.lastChild.remove();
    if (i % 3 === 0) Sound.play('tick');
  }
  function shutdown() {
    overlay().innerHTML = '';
    overlay().classList.add('dead');
    $('#desktop').hidden = true;
    Sound.play('shutdown');
  }

  function timeline() {
    const t = [];
    const at = (time, fn) => t.push([time, fn]);
    for (let s = 1; s <= 28; s++) at(s, () => { show(30 - s); Sound.play(s >= 15 ? 'warn' : 'tick'); });
    at(15, () => { document.body.classList.add('glitching'); Sound.play('glitch'); }); /* 00:15 */
    [19, 21].forEach(s => at(s, () => Sound.play('glitch')));
    at(23, flicker); at(23.45, flicker);                                              /* 00:07, exactly twice */
    at(28, takeover);                                                                 /* 00:02, countdown stops */
    for (let i = 0; i < 12; i++) at(28.1 + i * 0.32, () => intrude(i));               /* 4 s */
    at(32, hacked);                                                                   /* 3 s */
    at(35, deletion);                                                                 /* 9 s */
    for (let i = 0; i < 60; i++) at(35.05 + i * 0.148, () => wipeLine(i));
    at(44, shutdown);
    at(46, finished);
    return t.sort((a, b) => a[0] - b[0]);
  }
  function start() {
    if (timer) return;
    Save.state.finale = 'running'; Save.write();
    const o = overlay();
    o.hidden = false; o.className = ''; o.innerHTML = '';
    o.append(el('div', { id: 'count' }, [el('b', { text: clockText(30) }), el('span', { text: 'DESTROY MAIN CORE' })]));
    const steps = timeline();
    elapsed = 0; next = 0; last = performance.now();
    Sound.play('warn');
    timer = setInterval(() => {
      const now = performance.now();
      /* Time spent in a background tab does not count. */
      if (!document.hidden) elapsed += Math.min(now - last, 250) / 1000;
      last = now;
      const bar = $('#wipebar');
      if (bar) bar.style.width = Math.min(100, (elapsed - 35) / 9 * 100) + '%';
      while (next < steps.length && steps[next][0] <= elapsed) steps[next++][1]();
    }, 50);
  }
  function finished() {
    stop();
    Save.state.finale = 'done'; Save.write();
    screen();
  }
  function stop() {
    clearInterval(timer); timer = null; locked = false;
    document.body.classList.remove('glitching', 'unstable');
    $('#desktop').removeAttribute('inert');
    overlay().hidden = true; overlay().innerHTML = '';
  }
  function screen() {
    WM.closeAll();
    const box = $('#end');
    box.innerHTML = '';
    box.append(el('div', {}, [el('h1', { text: 'THE END' }), el('h2', { text: 'System Failure' }),
      el('p', { text: 'You reached the final ending. Your laptop has been hacked by Unknown source. All the files has been deleted and removed, OS has crashed.' }),
      el('button', { class: 'primary', text: 'New Game', onclick: () => Game.confirmReset('Start a new game?') })]));
    Game.show('end');
  }
  return { start, screen, stop };
})();
