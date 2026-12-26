const Game = (() => {
  const SCREENS = ['intro', 'boot', 'login', 'desktop', 'off', 'end'];
  const show = id => SCREENS.forEach(s => { $('#' + s).hidden = s !== id; });
  function clean() {
    Boot.clear(); Ending.stop(); WM.closeAll(); Terminal.reset(); Browser.reset();
    $('#toasts').innerHTML = '';
    ['menu', 'startmenu', 'panel', 'modal'].forEach(id => { $('#' + id).hidden = true; });
  }
  function enter() {
    if (Save.state.finale === 'done') return Ending.screen();
    show('desktop');
    Shell.renderDesktop(); Shell.apply(); Notify.badge();
    if (Save.add('events', 'welcome')) {
      Notify.push('VICTRACK', 'Welcome back, Atrox. It has been an unknown amount of time.');
      setTimeout(() => { if (!$('#desktop').hidden) Notify.push('Recently Added', 'Unknown.exe'); }, 2500);
    }
    if (Save.state.finale === 'running') Ending.start();
  }
  /* Runs on page load, after a restart and after power on. */
  function boot() {
    if (!Save.state.seenIntro) return Boot.intro();
    if (Save.state.finale === 'done') return Ending.screen();
    Boot.start();
  }
  function lock() { clean(); Save.state.loggedIn = false; Save.write(); Boot.login(); }
  function restart() { clean(); boot(); }
  function shutdown() { clean(); Sound.play('shutdown'); show('off'); }
  function confirmReset(title = 'Reset the game?') {
    Notify.modal(title, 'This erases this playthrough: discoveries, unlocks and notes.',
      [['Cancel'], ['Erase and restart', () => { clean(); Save.reset(); Shell.apply(); Boot.intro(); }, 'danger']]);
  }
  function init() {
    Save.load();
    Shell.init(); Shell.apply();
    $('#power').addEventListener('click', boot);
    /* Browsers only allow audio after the player has interacted. */
    window.addEventListener('pointerdown', () => { if (!Save.state.settings.muted) { Sound.start(); Shell.apply(); } }, { once: true });
    window.addEventListener('resize', () => { if (!$('#desktop').hidden) Shell.renderDesktop(); });
    boot();
  }
  return { init, show, enter, lock, restart, shutdown, confirmReset };
})();
Game.init();
