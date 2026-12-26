/* All progress lives under one namespaced, versioned LocalStorage key. */
const Save = (() => {
  const KEY = 'computerFromEarth404.v2';
  const fresh = () => ({
    v: 2, seenIntro: false, initialized: false, loggedIn: false,
    unlocked: [], restored: [], read: [], visited: [], solved: [], eggs: [], events: [],
    notes: '', alerts: [], unread: 0, commands: [], hintStep: {}, showHidden: false,
    finale: null, icons: {}, wallpaper: 'deep',
    settings: { volume: 0.7, sfxVol: 0.9, musicVol: 0.7, sfx: true, music: true, muted: false, brightness: 1, large: false }
  });
  let state = fresh(), ok = true;
  function load() {
    try {
      const data = JSON.parse(localStorage.getItem(KEY));
      if (data && data.v === 2) state = Object.assign(fresh(), data, { settings: Object.assign(fresh().settings, data.settings) });
    } catch (e) { ok = false; }
  }
  function write() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); ok = true; } catch (e) { ok = false; }
  }
  /* Removes only this game's key. */
  function reset() {
    const settings = state.settings;
    state = fresh(); state.settings = settings;
    try { localStorage.removeItem(KEY); } catch (e) { ok = false; }
  }
  function add(list, value) {
    if (state[list].includes(value)) return false;
    state[list].push(value); write(); return true;
  }
  return { load, write, reset, add, get state() { return state; }, get ok() { return ok; } };
})();
