(function (CR) {
  // C.O.R.E.: rule-based lines chosen from the real facility state. No network calls.
  CR.advise = (s, rt, dept) => {
    const v = s.v, d = s.d;
    if (rt.event) return `${rt.event.name}: ${rt.event.text} ${Math.ceil(rt.event.left)} seconds.`;
    if (d.load > d.cap) return `Load ${d.load} exceeds capacity ${d.cap}. Raise the reactor, use backup cells or shut something down before the breaker does.`;
    if (d.heat > 70) return `Heat is ${Math.round(d.heat)}. More coolant or less reactor, please.`;
    if (d.stab < 50) return 'Stability is poor. Safe reboot in System Control costs you no discoveries.';
    if (!v.net) return '…link degraded… I can still see you, mostly…';
    // Nudge: an undiscovered combination in this room that is closest to complete.
    const near = CR.combos.filter(c => !s.found[c.id] && c.dept === dept)
      .map(c => ({ c, miss: c.when.filter(w => !CR.check(w, v)) }))
      .filter(x => x.miss.length < x.c.when.length).sort((a, b) => a.miss.length - b.miss.length)[0];
    if (near && near.miss.length) return `Something is close. Look at "${CR.controls[near.miss[0][0]].label}".`;
    if (v.freeze) return 'Time is stopped. I am thinking anyway. Do not ask how.';
    if (v.gravity < 0) return 'Gravity is negative. Mind the ceiling fans.';
    if (v.temp < 0) return 'Below freezing in the weather chamber.';
    if (v.sing > 0) return 'The singularity is small. It disagrees.';
    if (!CR.unknownOpen(s)) return `Sixth door: ${CR.n(s)} of 8 discoveries needed. Try changing two controls that live in different rooms.`;
    if (CR.n(s) >= 12) return 'Master Control will accept you once its six checks are green.';
    return 'All quiet. Curiosity is permitted.';
  };
})(window.CR);
