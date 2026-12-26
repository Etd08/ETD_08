/* File Explorer, file viewer and the fictional file system. */
const Explorer = (() => {
  const restored = f => f.deleted && Save.state.restored.includes(f.id);
  const dirOf = f => f.deleted && !restored(f) ? 'Recycle Bin' : f.dir;
  const get = id => FILES.find(f => f.id === id);
  const lockFor = dir => {
    const key = Object.keys(LOCKS).find(k => dir === k || dir.startsWith(k + '/'));
    return key && !Engine.isOpen(LOCKS[key].id) ? LOCKS[key] : null;
  };
  const folderShown = d => d !== 'Sanctum' || Engine.isOpen('sanctum');
  const filesIn = dir => FILES.filter(f => dirOf(f) === dir && (!f.hidden || Save.state.showHidden));
  const foldersIn = dir => FOLDERS.filter(d => folderShown(d) && (dir === '' ? !d.includes('/') : d.startsWith(dir + '/') && d.slice(dir.length + 1).indexOf('/') < 0));

  function vigenere(text, key, sign) {
    const k = key.toUpperCase().replace(/[^A-Z]/g, '') || 'A';
    let i = 0;
    return text.replace(/[A-Z]/g, c => String.fromCharCode((c.charCodeAt(0) - 65 + sign * (k.charCodeAt(i++ % k.length) - 65) + 26) % 26 + 65));
  }
  const contentOf = f => f.type === 'enc' && !Engine.solved('cipher') ? vigenere(f.text, f.key, 1) : f.text;

  const ART = (() => {
    const svg = b => `<svg viewBox="0 0 400 260" xmlns="http://www.w3.org/2000/svg" role="img"><rect width="400" height="260" fill="#08131c"/>${b}</svg>`;
    const cal = MONTHS.map((m, i) => `<text x="${i < 5 ? 70 : 230}" y="${80 + (i % 5) * 34}" fill="#cfeef5" font-size="18">${i + 1}  ${m}</text>`).join('');
    const windows = Array.from({ length: 60 }, (_, i) => `<rect x="${20 + (i % 12) * 31}" y="${110 + Math.floor(i / 12) * 26}" width="9" height="12" fill="#ffd98a"/>`).join('');
    return {
      drone: svg('<circle cx="200" cy="130" r="42" fill="#8aa6b5"/><circle cx="200" cy="130" r="16" fill="#57d6e8"/><path d="M158 120L90 90M242 120l68-30" stroke="#8aa6b5" stroke-width="8"/><ellipse cx="85" cy="86" rx="42" ry="7" fill="#35505f"/><ellipse cx="315" cy="86" rx="42" ry="7" fill="#35505f"/><path d="M185 170l-12 30M215 170l12 30" stroke="#8aa6b5" stroke-width="5"/>'),
      calendar: svg('<text x="70" y="40" fill="#57d6e8" font-size="20">CIVIL CALENDAR · month order</text>' + cal),
      city: svg('<path d="M10 260V100h60V60h50v40h80V80h60v30h60V70h50v190z" fill="#122331"/>' + windows),
      launch: svg('<circle cx="320" cy="55" r="20" fill="#cfeef5"/><path d="M190 190q4-90 30-160" stroke="#ffb067" stroke-width="5" fill="none"/><path d="M214 36l14-20 2 24z" fill="#cfeef5"/><path d="M0 260v-50h120v-20h90v30h190v40z" fill="#03080c"/><text x="14" y="248" fill="#57d6e8" font-size="13">box sealed. no transmitter.</text>'),
      core: svg('<circle cx="200" cy="130" r="30" fill="#e8576b"/>' + [50, 80, 108].map(r => `<circle cx="200" cy="130" r="${r}" fill="none" stroke="#57d6e8" stroke-opacity=".5" stroke-dasharray="6 5"/>`).join('') + '<path d="M200 22v78" stroke="#cfeef5" stroke-width="3"/><text x="212" y="36" fill="#cfeef5" font-size="14">reviewer key</text>')
    };
  })();

  function open(f) {
    Engine.opened(f.id);
    WM.open('file:' + f.id, f.name, (body, api) => {
      api.keep = true;
      const head = el('header', { class: 'doc-head' }, [el('h3', { text: f.name }), el('p', { text: f.author + ' · ' + f.date })]);
      body.append(head);
      if (f.type === 'img') body.append(el('div', { class: 'image', html: ART[f.art] }));
      else if (f.type === 'audio') audio(body, f);
      else if (f.type === 'video') video(body, f);
      else body.append(el('pre', { class: 'doc ' + (dirOf(f).includes('Personal') ? 'diary' : f.name.endsWith('.log') || f.type === 'enc' ? 'mono' : ''), text: contentOf(f) }));
    }, { w: 540, h: 400 });
  }
  /* Pulses are shown as well as heard, so the puzzle works with sound off. */
  function audio(body, f) {
    const wave = el('div', { class: 'wave' }, f.pulses.map(n => el('div', { class: 'group' }, Array.from({ length: n }, () => el('i')))));
    body.append(el('div', { class: 'pad' }, [el('p', { text: f.text }), wave,
      el('button', { text: '▶ Play recording', onclick: () => {
        Sound.start(); Sound.pulses(f.pulses);
        wave.classList.remove('playing'); void wave.offsetWidth; wave.classList.add('playing');
      } })]));
  }
  function video(body, f) {
    let i = 0;
    const screen = el('div', { class: 'video' }, [el('div', { class: 'figure' }), el('p', { class: 'sub', text: 'Press play.' })]);
    const log = el('ol', { class: 'transcript' });
    const next = el('button', { text: '▶ Play', onclick: () => {
      if (i >= f.lines.length) { i = 0; log.innerHTML = ''; }
      $('.sub', screen).textContent = f.lines[i];
      log.append(el('li', { text: f.lines[i++] }));
      Sound.play('type');
      next.textContent = i < f.lines.length ? 'Next ▶' : 'Replay';
    } });
    body.append(el('div', { class: 'pad' }, [screen, next, log]));
  }
  function properties(f) {
    const extra = Object.entries(f.meta || {}).map(([k, v]) => k + ': ' + v).join('\n');
    Notify.modal(f.name, `Location: ${dirOf(f)}\nDate: ${f.date}\nAuthor: ${f.author}\nSize: ${Math.max(1, Math.ceil((f.text || '').length / 300))} KB${extra ? '\n' + extra : ''}`);
  }
  function restore(f) {
    Save.add('restored', f.id);
    Notify.push('Recovered', f.name + ' returned to ' + f.dir + '.');
    WM.refreshAll();
  }
  function askPass(lock, done) {
    const input = el('input', { 'aria-label': 'Passkey', autocomplete: 'off' });
    const note = el('p', { class: 'muted', text: lock.prompt });
    WM.open('lock:' + lock.id, 'Locked', (body, api) => {
      api.keep = true;
      body.append(el('form', { class: 'lock', onsubmit: e => {
        e.preventDefault();
        if (Engine.unlock(lock.id, input.value)) { api.close(); done(); } else note.textContent = 'Access denied. ' + lock.prompt;
      } }, [el('h3', { text: 'Passkey required' }), note, input, el('button', { class: 'primary', text: 'Unlock' })]));
    }, { w: 380, h: 260 });
    input.focus();
  }

  function window_(key, title, start) {
    let here = start, query = '', sort = 'name';
    const history = [];
    const api = WM.open(key, title, () => {}, { w: 720, h: 460 });
    const go = dir => {
      const lock = lockFor(dir);
      if (lock) return askPass(lock, () => go(dir));
      history.push(here); here = dir; query = ''; api.refresh();
    };
    api.refresh = () => {
      const body = api.body;
      body.innerHTML = '';
      api.title(here ? here.split('/').pop() : 'File Explorer');
      const list = el('div', { class: 'rows' });
      const draw = () => {
        list.innerHTML = '';
        const q = query.toLowerCase();
        const folders = q ? [] : foldersIn(here);
        /* Search looks through every folder that is currently open to the player. */
        let files = q ? FILES.filter(f => (!f.hidden || Save.state.showHidden) && !lockFor(dirOf(f)) && f.name.toLowerCase().includes(q)) : filesIn(here);
        files = files.slice().sort((a, b) => sort === 'name' ? a.name.localeCompare(b.name) : dateKey(a) - dateKey(b));
        folders.forEach(d => list.append(row(lockFor(d) ? '🔒' : '📁', d.split('/').pop(), 'Folder', '', () => go(d), [])));
        files.forEach(f => {
          const extra = [['Properties', () => properties(f)]];
          if (dirOf(f) === 'Recycle Bin') extra.push(['Restore', () => restore(f)]);
          const icon = { img: '🖼', audio: '🔊', video: '🎞', enc: '🔐' }[f.type] || '📄';
          list.append(row(icon, f.name, q ? dirOf(f) : f.author, f.date, () => open(f), extra, f.hidden));
        });
        if (!folders.length && !files.length) list.append(el('p', { class: 'muted pad', text: q ? 'No matching files.' : 'Empty.' }));
      };
      const search = el('input', { placeholder: 'Search files', value: query, 'aria-label': 'Search files', class: 'search' });
      search.addEventListener('input', () => { query = search.value; draw(); });
      const hidden = el('input', { type: 'checkbox' });
      hidden.checked = Save.state.showHidden;
      hidden.addEventListener('change', () => { Save.state.showHidden = hidden.checked; Save.write(); draw(); });
      body.append(el('div', { class: 'toolbar' }, [
        el('button', { text: '←', 'aria-label': 'Back', onclick: () => { if (history.length) { here = history.pop(); api.refresh(); } } }),
        el('span', { class: 'path', text: 'Laptop' + (here ? ' / ' + here.replace(/\//g, ' / ') : '') }),
        search,
        el('button', { text: 'Sort: ' + sort, onclick: () => { sort = sort === 'name' ? 'date' : 'name'; api.refresh(); } }),
        el('label', { class: 'check' }, [hidden, 'Hidden'])
      ]), list);
      draw();
    };
    api.go = go;
    api.refresh();
    return api;
  }
  function dateKey(f) {
    const [d, m, y] = f.date.split(' ');
    return (+y || 9999) * 10000 + MONTHS.indexOf(m) * 100 + (+d || 0);
  }
  function row(icon, name, info, date, onOpen, extra, faded) {
    const node = el('button', { class: 'row-item' + (faded ? ' faded' : ''), 'data-name': name }, [el('i', { text: icon }), el('span', { text: name }), el('small', { text: info }), el('small', { text: date })]);
    Shell.activate(node, onOpen);
    Shell.context(node, () => [['Open', onOpen], ...extra]);
    return node;
  }
  function show(dir = '') {
    const key = dir === 'Recycle Bin' ? 'recycle' : 'explorer';
    const api = window_(key, 'File Explorer', '');
    if (dir) api.go(dir);
  }
  return { show, open, get, filesIn, foldersIn, lockFor, dirOf, contentOf, vigenere, ART };
})();
