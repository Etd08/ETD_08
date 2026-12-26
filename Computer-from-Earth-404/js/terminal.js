/* A pretend shell. Input is matched against this table and never evaluated. */
const Terminal = (() => {
  let lines = [], past = [], cursor = 0, cwd = '', api = null;
  const out = (text, cls) => { lines.push({ text, cls }); if (lines.length > 300) lines.shift(); };
  const visible = () => Explorer.filesIn(cwd);
  const findFile = name => FILES.find(f => !Explorer.lockFor(Explorer.dirOf(f)) && norm(f.name) === norm(name || ''));

  const commands = {
    help: () => 'help   ls [-a]   cd FOLDER   cat FILE   pwd\nwhoami   date   scan   history   hint   clear\n\nOther commands exist. They are not listed.',
    pwd: () => '/' + cwd,
    ls: args => {
      const all = args[0] === '-a';
      const files = FILES.filter(f => Explorer.dirOf(f) === cwd && (!f.hidden || all || Save.state.showHidden)).map(f => '  ' + f.name);
      return Explorer.foldersIn(cwd).map(d => '  ' + d.split('/').pop() + '/' + (Explorer.lockFor(d) ? '  [locked]' : '')).concat(files).join('\n') || '(empty)';
    },
    cd: args => {
      const t = args.join(' ');
      if (!t || t === '/' || t === '~') { cwd = ''; return '/'; }
      if (t === '..') { cwd = cwd.split('/').slice(0, -1).join('/'); return '/' + cwd; }
      const dir = Explorer.foldersIn(cwd).find(d => norm(d.split('/').pop()) === norm(t));
      if (!dir) return 'cd: no such folder';
      if (Explorer.lockFor(dir)) return 'cd: ' + t + ': locked. Open it from File Explorer.';
      cwd = dir; return '/' + cwd;
    },
    cat: args => {
      const f = findFile(args.join(' '));
      if (!f) return 'cat: file not found or locked';
      if (f.type && f.type !== 'enc') return 'cat: binary recording or image. Open it from File Explorer.';
      Engine.opened(f.id); return Explorer.contentOf(f);
    },
    whoami: () => 'Atrox (session). Biometric check: skipped.',
    date: () => 'Internal clock only. Year recorded at launch: 2150.',
    scan: () => 'network adapter : destroyed\nbeacon adapter  : destroyed\nremote sessions : none\n' + (Engine.isOpen('sanctum') ? 'hidden drive    : Sanctum (mounted)' : 'hidden drive    : 1 (not mounted)'),
    history: () => past.map((c, i) => (i + 1) + '  ' + c).join('\n'),
    hint: () => Engine.hint(),
    clear: () => { lines = []; return ''; },
    decrypt: args => {
      const f = findFile(args[0]);
      if (!f || f.type !== 'enc') return 'usage: decrypt FILE WORD';
      if (!args[1]) return 'decrypt: a cipher word is required';
      if (norm(args[1]) !== norm(f.key)) { Sound.play('error'); return Explorer.vigenere(Explorer.vigenere(f.text, f.key, 1), args[1], -1); }
      Engine.solve('cipher'); return f.text;
    },
    mount: args => {
      if (norm(args[0] || '') !== 'sanctum') return 'mount: unknown drive';
      if (Engine.isOpen('sanctum')) return 'Sanctum is already mounted.';
      if (!args[1]) return 'mount: sanctum requires a four digit passkey';
      return Engine.unlock('sanctum', args[1]) ? 'Sanctum mounted. It now appears in File Explorer.' : 'mount: passkey rejected';
    },
    authenticate: args => {
      if (norm(args[0] || '') !== 'unknown.exe') return 'authenticate: unknown target';
      if (!args[1]) return 'authenticate: passkey required';
      if (args[1].toUpperCase() !== PUZZLES.unknown) { Sound.play('error'); return 'Rejected.'; }
      if (!Engine.isOpen('sanctum')) return 'Rejected. The procedure has not been read.';
      Engine.unlock('unknown', args[1]); Shell.renderDesktop();
      return 'Accepted. Unknown.exe is unlocked. Open it from the desktop or Start menu.';
    },
    /* The final command. It only exists once Genesis has been opened. */
    [PUZZLES.command]: () => {
      if (!Engine.solved('genesis')) return 'No authority. Genesis is not loaded.';
      Engine.solve('finale'); setTimeout(() => Ending.start(), 700);
      return 'Reviewer key accepted.\nInstruction issued.';
    },
    /* Easter eggs */
    lumen: () => { Engine.egg('lumen'); return '  .--.\n-(  o )-   bzzt. thunk.\n  `--`\nLumen has bumped into the door.'; },
    coffee: () => { Engine.egg('coffee'); return 'Only the bad substitute remains.'; },
    sudo: () => { Engine.egg('sudo'); return 'The last thing that had all permissions is why he left.'; },
    hello: () => { Engine.egg('hello'); return 'Nothing answers. On this machine, that is good news.'; },
    concord: () => { Engine.egg('concord'); return 'That name is not installed. He made sure.'; },
    genesis: () => 'genesis: command not found. (It was never written down here either.)'
  };

  function run(input) {
    const [name, ...args] = input.trim().split(/\s+/);
    if (!name) return;
    past.push(input.trim()); cursor = past.length;
    out(`atrox@victrack:/${cwd}$ ${input.trim()}`, 'cmd');
    const key = name.toLowerCase();
    if (!Object.prototype.hasOwnProperty.call(commands, key)) { out(name + ': command not found'); return; }
    const result = commands[key](args);
    if (result) out(result);
  }
  function render(body) {
    const log = el('div', {}, lines.map(l => el('pre', { class: l.cls || '', text: l.text })));
    const input = el('input', { 'aria-label': 'Command', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' });
    const term = el('div', { class: 'term' }, [log, el('form', { class: 'term-line', onsubmit: e => {
      e.preventDefault(); run(input.value); api.refresh(); $('.term-line input', body).focus();
    } }, [el('span', { text: '$' }), input])]);
    input.addEventListener('keydown', e => {
      Sound.play('type');
      if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
      e.preventDefault();
      cursor = Math.max(0, Math.min(past.length, cursor + (e.key === 'ArrowUp' ? -1 : 1)));
      input.value = past[cursor] || '';
    });
    term.addEventListener('click', () => { if (!String(getSelection())) input.focus(); });
    body.append(term);
    requestAnimationFrame(() => { body.scrollTop = body.scrollHeight; });
  }
  function open() {
    if (!lines.length) out('VICTRACK shell. Type help.');
    api = WM.open('terminal', 'Terminal', render, { w: 660, h: 420 });
    setTimeout(() => { const i = $('.term-line input', api.body); if (i) i.focus(); }, 30);
  }
  const reset = () => { lines = []; past = []; cursor = 0; cwd = ''; };
  return { open, reset };
})();
