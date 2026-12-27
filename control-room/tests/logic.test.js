// Run with: node tests/logic.test.js
global.window = global;
const assert = require('assert');
['data/controls', 'data/content', 'engine/state', 'engine/sim', 'engine/core'].forEach(f => require('../js/' + f + '.js'));
const CR = window.CR;
assert(CR.combos.length >= 20);
for (const c of CR.combos) {
  const s = CR.defaults(); s.settings.events = false;
  for (let i = 0; i < 8; i++) if (c.dept === 'unknown') s.found[CR.combos[i].id] = true;
  Object.assign(s.v, { reactor: 75, cooling: 75 });
  for (const [id, op, val] of c.when) {
    const k = CR.controls[id];
    s.v[id] = op === '=' || op.length === 2 ? val : op === '<' ? Math.max(k.min, val - 5) : Math.min(k.max, val + 5);
  }
  const sim = CR.createSim(s, () => {});
  for (let i = 0; i < 200; i++) sim.step(.1);
  assert(s.found[c.id], 'not discoverable: ' + c.id);
  assert(sim.rt.active.includes(c), 'does not stay active: ' + c.id);
  assert.strictEqual(s.stats.trips, 0, 'trips the breaker: ' + c.id);
  sim.press('reboot');
  assert.strictEqual(s.v.reactor, 50);
}
// Master Control is reachable
const s = CR.defaults(); s.settings.events = false;
CR.combos.slice(0, 12).forEach(c => s.found[c.id] = true);
Object.assign(s.v, { reactor: 70, cooling: 70, shield: true });
const sim = CR.createSim(s, () => {});
for (let i = 0; i < 300; i++) sim.step(.1);
assert(CR.masterChecks(s).every(x => x[1]), 'master unreachable');
// Bad saves recover
const bad = CR.sanitize({ v: { gravity: 'x', flow: 9999 }, found: { nope: true } });
assert.strictEqual(bad.v.gravity, 100); assert.strictEqual(bad.v.flow, 200); assert.strictEqual(CR.n(bad), 0);
console.log('All logic tests passed:', CR.combos.length, 'combinations');
