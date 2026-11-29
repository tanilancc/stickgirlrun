// Game rules: Teen / Adult is one-hit (the first hit or fall ends the run), Kids never ends.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../src/game.js';
import { STAGES } from '../src/stages.js';
import { DIFFICULTY } from '../src/config.js';
import { buildLevel } from '../src/level.js';

test('Teen / Adult: the first hit ends the run, solo and duo', () => {
  for (const team of [['a'], ['a', 'b']]) {
    const w = new World({ stageIndex: 0, diffId: 'adult', team });
    assert.equal(w.maxHearts, 1);
    w._damage(w.runners[team.length - 1], team.length - 1, 'test', false);
    assert.equal(w.status, 'failed', `team of ${team.length}`);
  }
});

test('Teen / Adult: falling in a pit also ends the run', () => {
  const w = new World({ stageIndex: 0, diffId: 'adult', team: ['a'] });
  w._damage(w.runners[0], 0, 'pit', true);
  assert.equal(w.status, 'failed');
});

test('Teen / Adult endless road is one-hit too; Kids keeps its hearts there', () => {
  assert.equal(new World({ endless: true, diffId: 'adult', team: ['a'] }).maxHearts, 1);
  assert.equal(new World({ endless: true, diffId: 'adult', team: ['a', 'b'] }).maxHearts, 1);
  assert.equal(new World({ endless: true, diffId: 'kids', team: ['a'] }).maxHearts, 5);
});

test('Kids: a hit spills coins and the run goes on', () => {
  const w = new World({ stageIndex: 0, diffId: 'kids', team: ['a'] });
  w.coins = 5;
  w._damage(w.runners[0], 0, 'test', false);
  assert.notEqual(w.status, 'failed');
  assert.equal(w.coins, 2);
});

test('no heart pickups in one-hit levels', () => {
  for (const s of STAGES) {
    assert.equal(buildLevel(s, DIFFICULTY.adult).pickups.filter((p) => p.type === 'heart').length, 0, s.id);
  }
});
