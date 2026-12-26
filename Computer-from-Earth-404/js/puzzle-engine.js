/* Unlock rules and story progression. UI files ask; this file decides. */
const Engine = (() => {
  const solved = id => Save.state.solved.includes(id);
  const events = {
    personal: ['File system', 'Folder "Personal" unlocked. 5 entries found.'],
    research: ['Research', 'Owner research opened.'],
    cipher: ['System', 'A drive that was not listed is waiting to be mounted.'],
    sanctum: ['Unknown process', 'Sanctum mounted. Recording devices: none. Are you sure?'],
    archive: ['Browser', 'Signed in as a researcher whose access was revoked.'],
    unknown: ['Unknown.exe', 'Application unlocked.']
  };
  function solve(id) {
    if (!Save.add('solved', id)) return;
    if (events[id]) setTimeout(() => Notify.push(...events[id]), 500);
  }
  function unlock(id, attempt) {
    if (norm(attempt) !== norm(PUZZLES[id])) { Sound.play('error'); return false; }
    Save.add('unlocked', id); solve(id);
    WM.refreshAll();
    return true;
  }
  const isOpen = id => Save.state.unlocked.includes(id);
  function egg(id) {
    if (Save.add('eggs', id)) Notify.toast('Discovery', 'Something odd, noted (' + Save.state.eggs.length + ').');
  }
  /* Unsettling one-off notifications tied to how far the player has read. */
  function opened(fileId) {
    Save.add('read', fileId);
    const n = Save.state.read.length;
    const beats = { 5: ['System', 'You have been reading for a while. He did too.'], 14: ['Lumen', 'Device "Lumen" tried to reconnect. Radio not found.'], 24: ['Clock', 'Internal clock cannot confirm the year.'] };
    if (beats[n] && Save.add('events', 'read' + n)) Notify.push(...beats[n]);
    if (['egg_cat', 'egg_404', 'poem'].includes(fileId)) egg(fileId);
  }
  function hint() {
    const s = Save.state;
    const step = PUZZLES.hints.find(h => !solved(h.done));
    if (!step) return 'There is nothing left to hint at.';
    const i = Math.min(s.hintStep[step.done] || 0, step.list.length - 1);
    s.hintStep[step.done] = i + 1; Save.write();
    return 'Hint ' + (i + 1) + '/' + step.list.length + ': ' + step.list[i] + (solved('archive') ? '' : '\n(Optional: ' + PUZZLES.optional + ')');
  }
  return { solve, solved, unlock, isOpen, egg, opened, hint };
})();
