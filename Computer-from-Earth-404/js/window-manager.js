/* One window per key. Opening an open app just focuses it. */
const WM = (() => {
  const wins = new Map();
  let z = 10, offset = 0;
  const small = () => window.matchMedia('(max-width: 700px)').matches;

  function focus(key) {
    const w = wins.get(key);
    if (!w) return;
    w.node.hidden = false;
    w.node.style.zIndex = ++z;
    wins.forEach((o, k) => { o.node.classList.toggle('active', k === key); o.task.classList.toggle('active', k === key); });
  }
  function focusTop() {
    let best = null, bz = -1;
    wins.forEach((w, k) => { if (!w.node.hidden && +w.node.style.zIndex > bz) { bz = +w.node.style.zIndex; best = k; } });
    wins.forEach(w => { w.node.classList.remove('active'); w.task.classList.remove('active'); });
    if (best) focus(best);
  }
  function close(key, silent) {
    const w = wins.get(key);
    if (!w) return;
    w.node.remove(); w.task.remove(); wins.delete(key);
    if (!silent) Sound.play('close');
    focusTop();
  }
  function minimize(key) { wins.get(key).node.hidden = true; focusTop(); }
  function maximize(key) { wins.get(key).node.classList.toggle('max'); focus(key); }

  /* render(body, api) builds the content; api.refresh() rebuilds it. */
  function open(key, title, render, size = {}) {
    if (wins.has(key)) { focus(key); return wins.get(key).api; }
    const area = $('#windows');
    const width = Math.min(size.w || 620, area.clientWidth - 24);
    const height = Math.min(size.h || 440, area.clientHeight - 24);
    offset = (offset + 1) % 6;
    const titleEl = el('span', { class: 'win-title', text: title });
    const body = el('div', { class: 'win-body' });
    const btn = (label, name, fn) => el('button', { class: 'win-btn ' + name, text: label, 'aria-label': name, onclick: fn });
    const bar = el('header', { class: 'win-bar' }, [titleEl,
      btn('–', 'minimize', () => minimize(key)),
      btn('□', 'maximize', () => maximize(key)),
      btn('×', 'close', () => close(key))]);
    const grip = el('div', { class: 'win-grip' });
    const node = el('section', { class: 'win', 'data-key': key }, [bar, body, grip]);
    Object.assign(node.style, {
      width: width + 'px', height: height + 'px',
      left: Math.max(8, Math.min(110 + offset * 34, area.clientWidth - width - 8)) + 'px',
      top: Math.max(8, Math.min(20 + offset * 30, area.clientHeight - height - 8)) + 'px'
    });
    if (small()) node.classList.add('max');
    const task = el('button', { class: 'task', text: title, onclick: () => {
      const w = wins.get(key);
      if (!w.node.hidden && w.node.classList.contains('active')) minimize(key); else focus(key);
    } });
    const api = {
      body,
      refresh() { const top = body.scrollTop; body.innerHTML = ''; render(body, api); body.scrollTop = top; },
      title(t) { titleEl.textContent = t; task.textContent = t; },
      close: () => close(key)
    };
    wins.set(key, { node, task, api });
    area.append(node);
    $('#running').append(task);
    node.addEventListener('pointerdown', () => focus(key), true);
    bar.addEventListener('dblclick', e => { if (e.target === bar || e.target === titleEl) maximize(key); });
    drag(bar, e => {
      if (e.target.closest('button') || node.classList.contains('max')) return null;
      const x = node.offsetLeft, y = node.offsetTop;
      return (dx, dy) => {
        node.style.left = Math.max(60 - node.offsetWidth, Math.min(x + dx, area.clientWidth - 60)) + 'px';
        node.style.top = Math.max(0, Math.min(y + dy, area.clientHeight - 36)) + 'px';
      };
    });
    drag(grip, () => {
      const w = node.offsetWidth, h = node.offsetHeight;
      return (dx, dy) => { node.style.width = Math.max(300, w + dx) + 'px'; node.style.height = Math.max(220, h + dy) + 'px'; };
    });
    render(body, api);
    focus(key);
    Sound.play('open');
    return api;
  }
  /* begin(event) returns a move(dx, dy) function, or null to ignore. */
  function drag(handle, begin) {
    handle.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      const move = begin(e);
      if (!move) return;
      const sx = e.clientX, sy = e.clientY;
      handle.setPointerCapture(e.pointerId);
      const onMove = ev => move(ev.clientX - sx, ev.clientY - sy);
      const onUp = () => {
        handle.removeEventListener('pointermove', onMove);
        handle.removeEventListener('pointerup', onUp);
        handle.removeEventListener('pointercancel', onUp);
      };
      handle.addEventListener('pointermove', onMove);
      handle.addEventListener('pointerup', onUp);
      handle.addEventListener('pointercancel', onUp);
    });
  }
  return {
    open, close, focus,
    refresh: key => { if (wins.has(key)) wins.get(key).api.refresh(); },
    refreshAll: () => wins.forEach(w => { if (!w.api.keep) w.api.refresh(); }),
    closeAll: () => Array.from(wins.keys()).forEach(k => close(k, true))
  };
})();
