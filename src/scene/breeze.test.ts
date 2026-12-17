import test from 'node:test';
import assert from 'node:assert/strict';
import { computeFoliageFlutter, computeVineBreeze } from './breeze';

test('computeVineBreeze keeps u = 0 strictly pinned across all times', () => {
  for (const t of [0, 1.5, 6.2, 19.8]) {
    const sample = computeVineBreeze({ time: t, u: 0, phase: 2.3 });
    assert.deepEqual(sample, { dx: 0, dy: 0, dz: 0, rotX: 0, rotY: 0, rotZ: 0 });
  }
});

test('computeVineBreeze increases gentle drift smoothly from stem base to hanging tip within realistic bounds', () => {
  const mid = computeVineBreeze({ time: 3.1, u: 0.35, phase: 0.4 });
  const tip = computeVineBreeze({ time: 3.1, u: 1.0, phase: 0.4 });

  const midMag = Math.hypot(mid.dx, mid.dy, mid.dz);
  const tipMag = Math.hypot(tip.dx, tip.dy, tip.dz);
  assert.ok(midMag > 0);
  assert.ok(tipMag > midMag);
  assert.ok(tipMag < 0.035, `Expected calm drift (< 0.035), got ${tipMag}`);
  assert.ok(Math.abs(tip.rotZ) <= 0.055, 'Expected angular sway within ~3 degrees');
});

test('computeVineBreeze keeps clinging pillar vines tighter than trailing shelf vines', () => {
  const trailing = computeVineBreeze({ time: 4.5, u: 1, phase: 1.1, clinging: false });
  const clinging = computeVineBreeze({ time: 4.5, u: 1, phase: 1.1, clinging: true });

  assert.ok(
    Math.hypot(clinging.dx, clinging.dz) < Math.hypot(trailing.dx, trailing.dz)
  );
});

test('computeFoliageFlutter produces subtle bounded angles (~1-3 degrees)', () => {
  for (let t = 0; t < 20; t += 1.25) {
    const f = computeFoliageFlutter({ time: t, phase: 1.7 });
    assert.ok(Math.abs(f.rotX) < 0.055);
    assert.ok(Math.abs(f.rotY) < 0.055);
    assert.ok(Math.abs(f.rotZ) < 0.055);
  }
});
