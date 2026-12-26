/* My Computer, Notepad, Settings, Unknown.exe */
const Apps = (() => {
  function computer() {
    WM.open('computer', 'My Computer', body => {
      const drive = (name, used, info, fn) => el('button', { class: 'drive', onclick: fn }, [el('b', { text: name }), el('span', { class: 'bar' }, el('i', { style: 'width:' + used + '%' })), el('small', { text: info })]);
      const table = el('table', {}, [['Manufacturer', 'VICTRACK'], ['Model', 'Field Series FS-9'], ['Owner', 'Atrox'], ['System', 'VICTRACK AXIS 9'], ['Power', 'CO2 cell'], ['Radios', 'Removed by owner'], ['Origin', 'Earth_404']]
        .map(([k, v]) => el('tr', {}, [el('th', { text: k }), el('td', { text: v })])));
      body.append(el('div', { class: 'pad' }, [
        el('h3', { text: 'Drives' }),
        drive('Local Disk', 63, '63% used', () => Explorer.show()),
        Engine.isOpen('sanctum') ? drive('Sanctum', 41, 'mounted', () => Explorer.show('Sanctum')) : drive('Unlabelled volume', 41, 'not mounted', () => Notify.modal('Unlabelled volume', 'This drive is not mounted and cannot be opened from here.')),
        el('h3', { text: 'Directories' }),
        el('div', { class: 'row' }, ['Documents', 'Downloads', 'Pictures', 'System', 'Archive'].map(d => el('button', { text: d, onclick: () => Explorer.show(d) }))),
        el('h3', { text: 'System' }), table
      ]));
    }, { w: 520, h: 460 });
  }
  function notepad() {
    WM.open('notepad', 'Notepad', (body, api) => {
      api.keep = true;
      const area = el('textarea', { placeholder: 'Names, dates, commands, connections…', 'aria-label': 'Notes' });
      area.value = Save.state.notes;
      const status = el('span', { class: 'muted', text: 'Saves as you type' });
      const store = () => { Save.state.notes = area.value; Save.write(); status.textContent = Save.ok ? 'Saved' : 'Could not save'; };
      area.addEventListener('input', () => { Sound.play('type'); store(); });
      body.append(el('div', { class: 'note' }, [area, el('div', { class: 'row' }, [status, el('button', { text: 'Save', onclick: store })])]));
    }, { w: 460, h: 360 });
  }
  function settings() {
    WM.open('settings', 'Settings', body => {
      const s = Save.state.settings;
      const changed = () => { Save.write(); Sound.apply(); Shell.apply(); };
      const set = (label, input) => el('label', { class: 'set' }, [el('span', { text: label }), input]);
      const range = (label, key, min = 0) => {
        const i = el('input', { type: 'range', min, max: 1, step: 0.05, value: s[key], 'aria-label': label });
        i.addEventListener('input', () => { s[key] = +i.value; changed(); });
        return set(label, i);
      };
      const check = (label, key) => {
        const i = el('input', { type: 'checkbox' });
        i.checked = s[key];
        i.addEventListener('change', () => { s[key] = i.checked; Sound.start(); changed(); });
        return set(label, i);
      };
      const st = Save.state;
      body.append(el('div', { class: 'pad' }, [
        el('h3', { text: 'Sound' }), range('Master volume', 'volume'), range('Music volume', 'musicVol'), range('Effects volume', 'sfxVol'), check('Music', 'music'), check('Sound effects', 'sfx'), check('Mute all', 'muted'),
        el('h3', { text: 'Display' }), range('Brightness', 'brightness', 0.5), check('Larger text', 'large'),
        el('div', { class: 'row' }, [el('button', { text: 'Toggle fullscreen', onclick: () => {
          const r = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen && document.documentElement.requestFullscreen();
          if (r) r.catch(() => Notify.toast('Display', 'Fullscreen is not available here.'));
        } }), ...['deep', 'aurora', 'graphite'].map(w => el('button', { text: 'Wallpaper: ' + w, onclick: () => Shell.wallpaper(w) }))]),
        el('h3', { text: 'Save information' }),
        el('p', { class: 'muted', text: (Save.ok ? 'Saved automatically in this browser.' : 'Storage is blocked: progress will be lost on reload.') + `\nFiles read: ${st.read.length} · Pages visited: ${st.visited.length} · Oddities found: ${st.eggs.length}` }),
        el('div', { class: 'row' }, el('button', { class: 'danger', text: 'Reset game', onclick: () => Game.confirmReset() }))
      ]));
    }, { w: 460, h: 480 });
  }
  function unknown() {
    if (!Engine.isOpen('unknown')) {
      Sound.play('error');
      Notify.modal('Unknown.exe', 'PROTECTED APPLICATION\n\nThis program does not respond to being clicked.');
      return;
    }
    Engine.solve('genesis');
    let tab = Object.keys(GENESIS)[0];
    WM.open('unknown', 'Unknown.exe', (body, api) => {
      body.append(el('div', { class: 'genesis' }, [
        el('aside', {}, Object.keys(GENESIS).map(name => el('button', { class: name === tab ? 'on' : '', text: name, onclick: () => { tab = name; api.refresh(); } }))),
        el('article', { html: GENESIS[tab] })
      ]));
    }, { w: 760, h: 480 });
  }
  return { computer, notepad, settings, unknown };
})();
