/* Intro note, boot animation, initialising bar and login. */
const Boot = (() => {
  let timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const clear = () => { timers.forEach(clearTimeout); timers.forEach(clearInterval); timers = []; };

  function intro() {
    const box = $('#intro');
    box.innerHTML = `<div class="note-card">
      <svg viewBox="0 0 320 190" aria-label="A metal box stamped Victrack">
        <path d="M50 60l110-30 110 30v85l-110 32-110-32z" fill="#1a2730" stroke="#57d6e8" stroke-opacity=".5"/>
        <path d="M50 60l110 30 110-30M160 90v87" fill="none" stroke="#57d6e8" stroke-opacity=".5"/>
        <path d="M70 80l20 6M70 92l12 4M232 100l22-6" stroke="#8aa6b5" stroke-width="3"/>
        <text x="160" y="67" text-anchor="middle" fill="#e8f8fb" font-size="24" font-weight="800">Victrack</text>
        <text x="215" y="150" text-anchor="middle" fill="#57d6e8" font-size="10" transform="rotate(-16 215 150)">EARTH_404</text>
      </svg>
      <p>You were wandering in the forest and found an old computer in a weird box, on which was written <strong>'Victrack'</strong> in bold.<br><br>You took that laptop home and powered it on...</p>
      <button class="primary">Continue</button></div>`;
    $('button', box).addEventListener('click', () => {
      Sound.start();
      Save.state.seenIntro = true; Save.write();
      start();
    });
    Game.show('intro');
  }
  /* The first start is longer. After a reload it is only a short boot. */
  function start() {
    clear();
    const first = !Save.state.initialized;
    const box = $('#boot');
    box.innerHTML = `<div class="boot-core"><div class="rings"><i></i><i></i><i></i><span>V</span></div>
      <h1>VICTRACK</h1><p class="boot-line">Field Series FS-9</p><pre></pre></div>`;
    Game.show('boot');
    Sound.play('startup');
    const log = $('pre', box);
    ['CO2 cell ............ charging', 'memory lattice ...... ok', 'radios .............. missing', 'owner profile ....... Atrox', 'origin .............. EARTH_404']
      .forEach((line, i) => later(() => { log.textContent += line + '\n'; Sound.play('type'); }, 500 + i * 420));
    later(() => first ? initialise() : finish(), 3400);
  }
  function initialise() {
    const box = $('#boot');
    box.innerHTML = '<div class="boot-core"><h2 id="init-label">Initializing</h2><div class="progress"><i></i></div><p id="pct">95%</p></div>';
    const bar = $('.progress i', box), pct = $('#pct');
    const began = performance.now();
    const id = setInterval(() => {
      const k = Math.min(1, (performance.now() - began) / 10000);
      const value = 95 + k * 5;
      bar.style.width = value + '%';
      pct.textContent = Math.floor(value) + '%';
      if (k < 1) return;
      clearInterval(id);
      Save.state.initialized = true; Save.write();
      $('#init-label').textContent = 'Passkey Protected';
      Sound.play('warn');
      later(login, 1800);
    }, 100);
    timers.push(id);
  }
  function finish() {
    if (Save.state.loggedIn) Game.enter(); else login();
  }
  function login() {
    clear();
    const box = $('#login');
    box.innerHTML = '';
    const user = el('input', { value: PUZZLES.login.user, 'aria-label': 'Username', autocomplete: 'off' });
    const pass = el('input', { type: 'password', placeholder: 'Passkey', 'aria-label': 'Passkey', autocomplete: 'off' });
    const error = el('p', { class: 'error', role: 'alert' });
    const form = el('form', { class: 'login-card', onsubmit: e => {
      e.preventDefault();
      if (norm(user.value) !== norm(PUZZLES.login.user) || pass.value.trim() !== PUZZLES.login.pass) {
        Sound.play('error'); error.textContent = 'Passkey rejected. Check the hint.';
        form.classList.remove('shake'); void form.offsetWidth; form.classList.add('shake');
        return;
      }
      Save.state.loggedIn = true; Save.write(); Sound.play('login');
      Game.enter();
    } }, [el('div', { class: 'avatar', text: 'A' }), el('h2', { text: 'Passkey Protected' }), user, pass, el('button', { class: 'primary', text: 'Log in' }), error,
      el('p', { class: 'muted' }, ['Hint: ', el('button', { type: 'button', class: 'link', text: 'User Info', onclick: userInfo })])]);
    box.append(form);
    Game.show('login');
    pass.focus();
  }
  function userInfo() {
    const box = $('#login'), card = $('.login-card', box);
    card.hidden = true;
    const rows = [['Name', 'Atrox'], ['DOB', '20 Gartian 2099'], ['Height', '5.7tor'], ['Weight', '98hx'], ['Origin', 'Earth_404'], ['Occupation', 'Researcher']];
    const panel = el('div', { class: 'profile' }, [el('h3', { text: 'USER RECORD' }), el('div', { class: 'avatar', text: 'A' }),
      el('table', {}, rows.map(([k, v]) => el('tr', {}, [el('th', { text: k }), el('td', { text: v })]))),
      el('button', { text: '← Back to login', onclick: () => { panel.remove(); card.hidden = false; } })]);
    box.append(panel);
  }
  return { intro, start, login, clear };
})();
