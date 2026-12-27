(function (CR) {
  const KEY = 'etd08.controlroom.save', VERSION = 1;
  const num = (x, min, max, def) => Number.isFinite(x) ? Math.min(max, Math.max(min, x)) : def;

  CR.defaults = () => {
    const v = {};
    Object.values(CR.controls).forEach(c => { if (c.type !== 'button') v[c.id] = c.def; });
    return { version: VERSION, v, found: {}, done: {}, ach: {}, logs: {}, endings: {}, flags: {},
      stats: { trips: 0, events: 0, jumps: 0, master: 0, cycle: 1, seconds: 0 },
      settings: { sound: false, events: true } };
  };

  // Rebuild a clean state from anything; invalid fields fall back to defaults.
  CR.sanitize = raw => {
    const s = CR.defaults();
    if (!raw || typeof raw !== 'object') return s;
    Object.keys(s.v).forEach(id => {
      const c = CR.controls[id], x = raw.v && raw.v[id];
      if (c.type === 'toggle') { if (typeof x === 'boolean') s.v[id] = x; }
      else s.v[id] = num(x, c.min, c.max, c.def);
    });
    ['found','done','ach','logs','endings','flags'].forEach(k => {
      if (raw[k] && typeof raw[k] === 'object') Object.keys(raw[k]).forEach(i => { if (raw[k][i]) s[k][i] = true; });
    });
    const known = new Set(CR.combos.map(c => c.id));
    Object.keys(s.found).forEach(i => { if (!known.has(i)) delete s.found[i]; });
    Object.keys(s.stats).forEach(k => { s.stats[k] = num(raw.stats && raw.stats[k], 0, 1e9, s.stats[k]); });
    Object.keys(s.settings).forEach(k => { if (raw.settings && typeof raw.settings[k] === 'boolean') s.settings[k] = raw.settings[k]; });
    return s;
  };

  CR.storageNote = '';
  CR.load = () => {
    let text = null;
    try { text = localStorage.getItem(KEY); } catch (e) { CR.storageNote = 'Storage is blocked. Progress will not be saved.'; }
    if (!text) return CR.defaults();
    try {
      const raw = JSON.parse(text);
      if (raw.version > VERSION) { CR.readOnly = true; CR.storageNote = 'Save is from a newer version. It will not be overwritten.'; }
      return CR.sanitize(raw);
    } catch (e) {
      // Keep the damaged copy so nothing is silently lost.
      try { localStorage.setItem(KEY + '.damaged.' + Date.now(), text); } catch (_) { CR.readOnly = true; }
      CR.storageNote = 'Save was damaged. A backup copy was kept and safe defaults loaded.';
      return CR.defaults();
    }
  };
  CR.save = s => {
    if (CR.readOnly) return;
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
  };
  CR.erase = () => { try { localStorage.removeItem(KEY); } catch (e) {} };
})(window.CR);
