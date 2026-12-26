/* Desktop icons, taskbar and Start menu. */
const Shell = (() => {
  const APPS = [
    ['computer', 'My Computer', '▣', () => Apps.computer()],
    ['explorer', 'File Explorer', '🗀', () => Explorer.show()],
    ['documents', 'Documents', '≡', () => Explorer.show('Documents')],
    ['downloads', 'Downloads', '↓', () => Explorer.show('Downloads')],
    ['pictures', 'Pictures', '◩', () => Explorer.show('Pictures')],
    ['recycle', 'Recycle Bin', '↺', () => Explorer.show('Recycle Bin')],
    ['browser', 'Browser', '◎', () => Browser.open()],
    ['terminal', 'Terminal', '>_', () => Terminal.open()],
    ['notepad', 'Notepad', '✎', () => Apps.notepad()],
    ['settings', 'Settings', '⚙', () => Apps.settings()],
    ['unknown', 'Unknown.exe', '?', () => Apps.unknown()]
  ];
  const touch = () => window.matchMedia('(pointer: coarse)').matches;
  function activate(node, open) {
    node.addEventListener('click', e => { if (node.dataset.moved) return; if (touch() || e.detail === 0) open(); });
    node.addEventListener('dblclick', () => { if (!touch()) open(); });
  }
  function menu(x, y, entries) {
    const m = $('#menu');
    m.innerHTML = '';
    entries.forEach(([label, fn]) => m.append(el('button', { text: label, onclick: () => { m.hidden = true; fn(); } })));
    m.hidden = false;
    m.style.left = Math.min(x, innerWidth - m.offsetWidth - 8) + 'px';
    m.style.top = Math.min(y, innerHeight - m.offsetHeight - 8) + 'px';
  }
  function context(node, entries) {
    let timer;
    node.addEventListener('contextmenu', e => { e.preventDefault(); e.stopPropagation(); menu(e.clientX, e.clientY, entries()); });
    node.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') timer = setTimeout(() => menu(e.clientX, e.clientY, entries()), 550); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => node.addEventListener(n, () => clearTimeout(timer)));
  }
  function renderDesktop() {
    const area = $('#icons');
    area.innerHTML = '';
    const perCol = Math.max(1, Math.floor((area.clientHeight - 12) / 92)) || 6;
    APPS.forEach(([id, label, glyph, open], i) => {
      const locked = id === 'unknown' && !Engine.isOpen('unknown');
      const node = el('button', { class: 'icon', 'data-app': id }, [el('i', { class: 'glyph g-' + id + (locked ? ' locked' : ''), text: glyph }), el('span', { text: label })]);
      const p = Save.state.icons[id] || { x: 12 + Math.floor(i / perCol) * 92, y: 12 + (i % perCol) * 92 };
      node.style.left = Math.max(0, Math.min(p.x, area.clientWidth - 84)) + 'px';
      node.style.top = Math.max(0, Math.min(p.y, area.clientHeight - 88)) + 'px';
      activate(node, open);
      context(node, () => [['Open', open], ['Arrange icons', arrange]]);
      node.addEventListener('pointerdown', e => {
        if (e.button !== 0) return;
        delete node.dataset.moved;
        const sx = e.clientX, sy = e.clientY, x = node.offsetLeft, y = node.offsetTop;
        node.setPointerCapture(e.pointerId);
        const move = ev => {
          if (!node.dataset.moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 8) return;
          node.dataset.moved = '1';
          node.style.left = Math.max(0, Math.min(x + ev.clientX - sx, area.clientWidth - 84)) + 'px';
          node.style.top = Math.max(0, Math.min(y + ev.clientY - sy, area.clientHeight - 88)) + 'px';
        };
        const up = () => {
          ['pointermove', 'pointerup', 'pointercancel'].forEach((n, k) => node.removeEventListener(n, k ? up : move));
          if (node.dataset.moved) { Save.state.icons[id] = { x: node.offsetLeft, y: node.offsetTop }; Save.write(); }
        };
        node.addEventListener('pointermove', move);
        node.addEventListener('pointerup', up);
        node.addEventListener('pointercancel', up);
      });
      area.append(node);
    });
  }
  function arrange() { Save.state.icons = {}; Save.write(); renderDesktop(); }
  function wallpaper(w) { Save.state.wallpaper = w; Save.write(); apply(); }
  function apply() {
    const s = Save.state;
    $('#desktop').dataset.wall = s.wallpaper;
    $('#brightness').style.opacity = 1 - s.settings.brightness;
    document.body.classList.toggle('large', s.settings.large);
    $('#btn-sound').textContent = s.settings.muted || !Sound.ready ? '🔇' : '🔊';
  }
  function startMenu() {
    const m = $('#startmenu');
    m.hidden = !m.hidden;
    if (m.hidden) return;
    m.innerHTML = '';
    const item = ([, label, glyph, fn]) => el('button', { onclick: () => { m.hidden = true; fn(); } }, [el('i', { text: glyph }), label]);
    const results = el('div');
    const search = el('input', { placeholder: 'Search apps and files', 'aria-label': 'Search apps and files' });
    const draw = () => {
      const q = search.value.toLowerCase();
      results.innerHTML = '';
      if (!q) {
        results.append(el('h4', { text: 'Pinned' }), el('div', { class: 'pins' }, APPS.filter(a => ['explorer', 'browser', 'terminal', 'notepad', 'documents', 'computer'].includes(a[0])).map(item)),
          el('h4', { text: 'Recently Added' }), item(APPS[APPS.length - 1]));
        return;
      }
      APPS.filter(a => a[1].toLowerCase().includes(q)).forEach(a => results.append(item(a)));
      FILES.filter(f => !f.hidden && !Explorer.lockFor(Explorer.dirOf(f)) && f.name.toLowerCase().includes(q)).slice(0, 8)
        .forEach(f => results.append(item([f.id, f.name, '📄', () => Explorer.open(f)])));
      if (!results.children.length) results.append(el('p', { class: 'muted', text: 'Nothing found.' }));
    };
    search.addEventListener('input', draw);
    m.append(el('div', { class: 'user' }, [el('i', { text: 'A' }), el('b', { text: 'Atrox' })]), search, results,
      el('div', { class: 'power' }, [
        el('button', { text: 'Settings', onclick: () => { m.hidden = true; Apps.settings(); } }),
        el('button', { text: 'Lock', onclick: () => Game.lock() }),
        el('button', { text: 'Restart', onclick: () => Game.restart() }),
        el('button', { text: 'Shut down', onclick: () => Game.shutdown() })
      ]));
    draw();
  }
  function clock() {
    const d = new Date(), start = new Date(d.getFullYear(), 0, 0);
    const day = Math.floor((d - start) / 86400000) - 1;
    $('#clock b').textContent = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    /* Real day of year shown in the ten-month Earth_404 calendar. */
    $('#clock small').textContent = (day % 37 + 1) + ' ' + MONTHS[Math.min(9, Math.floor(day / 37))] + ' 2150';
  }
  function init() {
    $('#btn-start').addEventListener('click', startMenu);
    $('#btn-notes').addEventListener('click', Notify.toggle);
    $('#btn-network').addEventListener('click', () => Notify.modal('Network', 'Unknown Location\nNo adapters found. They appear to have been removed by hand.'));
    $('#btn-battery').addEventListener('click', () => Notify.modal('Battery', 'Charging via CO2\nThe cell is drawing from the air around it. Someone near the laptop is breathing.'));
    $('#btn-sound').addEventListener('click', () => {
      const s = Save.state.settings;
      s.muted = Sound.ready ? !s.muted : false;
      Sound.start(); Save.write(); apply(); WM.refreshAll();
    });
    let taps = 0;
    $('#clock').addEventListener('click', () => { if (++taps === 5) { Engine.egg('clock'); Notify.push('Clock', 'You keep checking. It is later than this shows.'); } });
    $('#desktop').addEventListener('contextmenu', e => {
      if (e.target.closest('input, textarea')) return;
      e.preventDefault();
      if (e.target.id === 'icons' || e.target.id === 'windows') menu(e.clientX, e.clientY, [['New note', () => Apps.notepad()], ['Arrange icons', arrange], ['Display settings', () => Apps.settings()]]);
    });
    document.addEventListener('pointerdown', e => {
      if (!e.target.closest('#menu')) $('#menu').hidden = true;
      if (!e.target.closest('#startmenu, #btn-start')) $('#startmenu').hidden = true;
      if (!e.target.closest('#panel, #btn-notes')) $('#panel').hidden = true;
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') $('#menu').hidden = $('#startmenu').hidden = $('#panel').hidden = true; });
    setInterval(clock, 1000); clock();
  }
  return { init, renderDesktop, apply, activate, context, wallpaper };
})();
