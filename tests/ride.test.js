import test from 'node:test';
import assert from 'node:assert/strict';
import { createAnim, updateAnim } from '../src/figure.js';
import { STAGES } from '../src/stages.js';

// Joint slots in the world array (x, y pairs): hip, neck, head first, then the limbs.
const HEAD = 4;
const HEAD_R = 8.6;
const OVERHEAD_CLEAR = 43; // adult clearance under an overhead (level.js placeOver)

const runner = (o = {}) => ({ down: false, gliding: false, sliding: false, onGround: true, flipT: -1, vy: 0, stumble: 0, ...o });

function settle(a, r, speed, n = 60) {
  for (let k = 0; k < n; k++) updateAnim(a, r, 0, 0, speed, 1 / 60);
}

test('every stage that rides names a machine the figure can draw', () => {
  const rides = STAGES.filter((s) => s.ride);
  assert.equal(rides.length, 24);
  for (const s of rides) assert.ok(['bike', 'moto', 'sub', 'rocket', 'dino'].includes(s.ride), s.id);
  assert.deepEqual(
    rides.map((s) => s.ride),
    ['bike', 'bike', 'bike', 'bike', 'moto', 'moto', 'sub', 'sub', 'sub', 'sub', 'sub', 'sub', 'rocket', 'rocket', 'rocket', 'rocket', 'rocket', 'rocket', 'dino', 'dino', 'dino', 'dino', 'dino', 'dino'],
  );
});

for (const ride of ['bike', 'moto', 'sub', 'rocket', 'dino']) {
  test(`${ride}: a tucked rider fits under an overhead`, () => {
    const a = createAnim('girl');
    a.ride = ride;
    settle(a, runner({ sliding: true }), 700);
    const top = -(a.W[HEAD + 1]) + HEAD_R; // world y is down; feet at 0
    assert.ok(top < OVERHEAD_CLEAR, `head top ${top.toFixed(1)} must stay under ${OVERHEAD_CLEAR}`);
  });

  test(`${ride}: no footsteps while riding, and every joint stays finite`, () => {
    const a = createAnim('girl');
    a.ride = ride;
    let steps = 0;
    for (const r of [runner(), runner({ onGround: false, vy: -500 }), runner({ onGround: false, flipT: 0.2 }), runner({ gliding: true }), runner({ down: true })]) {
      for (let k = 0; k < 40; k++) updateAnim(a, r, 0, 0, 700, 1 / 60, () => steps++);
      for (const v of a.W) assert.ok(Number.isFinite(v));
    }
    assert.equal(steps, 0);
  });
}

for (const ride of ['sub', 'rocket', 'dino']) test(`${ride}: nobody climbs out at the finish`, () => {
  const a = createAnim('girl');
  a.ride = ride;
  settle(a, runner(), 0);
  assert.equal(a.park, 0);
  settle(a, runner({ down: true }), 0);
  assert.equal(a.park, 0);
});

test('on foot the runner still plants her feet', () => {
  const a = createAnim('girl');
  let steps = 0;
  for (let k = 0; k < 120; k++) updateAnim(a, runner(), 0, 0, 700, 1 / 60, () => steps++);
  assert.ok(steps > 4);
});
