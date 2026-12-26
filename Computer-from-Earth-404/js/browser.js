const Browser = (() => {
  let current = 'home.404', query = '', api = null, back = [];
  function go(url, noPush) {
    url = url.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/$/, '');
    if (!noPush && url !== current) back.push(current);
    current = url;
    if (SITES[url]) Save.add('visited', url);
    if (api) { api.refresh(); api.body.scrollTop = 0; }
  }
  const link = url => el('a', { 'data-go': url, text: SITES[url].title });
  function page() {
    const p = SITES[current];
    const box = el('div', { class: 'page ' + (p ? p.cls : '') });
    if (!p) {
      box.append(el('h2', { text: 'No route' }), el('p', { text: current + ' is not in this machine\'s cache.' }), el('a', { 'data-go': 'home.404', text: 'Back to start' }));
    } else if (p.lock && !Engine.isOpen(p.lock)) {
      const input = el('input', { placeholder: 'Archive access ID', 'aria-label': 'Access ID' });
      const note = el('p', { class: 'muted', text: 'Staff only.' });
      box.append(el('h2', { text: p.title }), note, el('form', { onsubmit: e => {
        e.preventDefault();
        if (!Engine.unlock(p.lock, input.value)) note.textContent = 'ID not recognised.';
      } }, [input, el('button', { text: 'Sign in' })]));
    } else if (p.search) {
      const input = el('input', { placeholder: 'Search the cached web', value: query, 'aria-label': 'Search' });
      box.append(el('h1', { text: 'Offline cache' }), el('p', { class: 'muted', text: 'No connection. Showing pages stored on this device.' }),
        el('form', { onsubmit: e => { e.preventDefault(); query = input.value; api.refresh(); } }, [input, el('button', { text: 'Search' })]));
      if (query) {
        const words = query.toLowerCase().split(/\W+/).filter(Boolean);
        const hits = Object.keys(SITES).filter(u => { const all = (SITES[u].words || '').split(' '); return words.some(w => all.includes(w)); });
        hits.forEach(u => box.append(el('p', {}, [link(u), el('small', { text: '  ' + u })])));
        if (!hits.length) box.append(el('p', { class: 'muted', text: 'Nothing cached matches.' }));
      } else {
        box.append(el('div', { class: 'marks' }, ['news.404', 'victrack.404', 'forum.404', 'tech.404', 'gov.404', 'mirror.404'].map(link)));
      }
    } else box.innerHTML = p.html;
    return box;
  }
  function render(body) {
    const address = el('input', { value: current, class: 'address', 'aria-label': 'Address' });
    body.append(el('div', { class: 'toolbar' }, [
      el('button', { text: '←', 'aria-label': 'Back', onclick: () => { if (back.length) go(back.pop(), true); } }),
      el('button', { text: '⌂', 'aria-label': 'Home', onclick: () => { query = ''; go('home.404'); } }),
      el('form', { onsubmit: e => { e.preventDefault(); go(address.value); } }, address)
    ]), page());
  }
  function open() {
    api = WM.open('browser', 'Browser', render, { w: 760, h: 500 });
    api.body.onclick = e => { const a = e.target.closest('[data-go]'); if (a) go(a.dataset.go); };
  }
  const reset = () => { current = 'home.404'; query = ''; back = []; api = null; };
  return { open, go, reset };
})();
