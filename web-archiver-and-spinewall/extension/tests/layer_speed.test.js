// Per-layer speed: Scene.step advances each rig by scene speed x its layer's speed.
//   node --test tests/
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path'), vm = require('vm');
const src = fs.readFileSync(path.join(__dirname, '..', 'engine.js'), 'utf8');
const ctx = vm.createContext({ console, window: {}, document: {}, localStorage: {} });
vm.runInContext('var spine = {}, window = this;', ctx);
vm.runInContext(src, ctx);

test('each layer runs at scene speed times its own speed', () => {
  const got = vm.runInContext(`(() => {
    const seen = {}, rig = (id, layer) => [id, { layer, v: { st: { update: dt => { seen[id] = dt; } } } }];
    const sc = { paused: false, t: 0, speed: 2, rt: new Map([rig('plain', {}), rig('fast', { speed: 3 }), rig('slow', { speed: 0.5 })]) };
    Scene.prototype.step.call(sc, 0.1);
    return [sc.t, seen.plain, seen.fast, seen.slow];
  })()`, ctx);
  [0.2, 0.2, 0.6, 0.1].forEach((v, i) => assert.ok(Math.abs(got[i] - v) < 1e-9));
});
