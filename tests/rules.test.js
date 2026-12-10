// Game rules: a fixed crash allowance. Kids get through 3 crashes and the 4th ends the run;
// Teen / Adult get 1 grace and the 2nd ends it. A fall into a pit counts as a crash. When the run
// ends, "Try again" restarts the stage from the beginning.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../src/game.js';
import { STAGES } from '../src/stages.js';
import { DIFFICULTY } from '../src/config.js';
import { buildLevel } from '../src/level.js';

const crash = (w, i = 0, pit = false) => w._damage(w.runners[i], i, pit ? 'pit' : 'test', pit);

for (const [diffId, allowed] of [['kids', 3], ['adult', 1]]) {
  test(`${diffId}: ${allowed} crash(es) allowed, the next one ends the run, solo and duo`, () => {
    for (const team of [['a'], ['a', 'b']]) {
      const w = new World({ stageIndex: 0, diffId, team });
      assert.equal(w.maxHearts, allowed + 1);
      for (let k = 0; k < allowed; k++) {
        crash(w, k % team.length);
        assert.notEqual(w.status, 'failed', `crash ${k + 1} of a team of ${team.length}`);
      }
      crash(w, team.length - 1);
      assert.equal(w.status, 'failed', `team of ${team.length}`);
    }
  });

  test(`${diffId}: falls into a pit count as crashes`, () => {
    const w = new World({ stageIndex: 0, diffId, team: ['a'] });
    for (let k = 0; k < allowed; k++) crash(w, 0, true);
    assert.notEqual(w.status, 'failed');
    crash(w, 0, true);
    assert.equal(w.status, 'failed');
  });

  test(`${diffId}: the endless road has the same allowance`, () => {
    assert.equal(new World({ endless: true, diffId, team: ['a'] }).maxHearts, allowed + 1);
    assert.equal(new World({ endless: true, diffId, team: ['a', 'b'] }).maxHearts, allowed + 1);
  });
}

test('Kids: the third star is for coins alone; Teen / Adult also need a clean run', () => {
  for (const [diffId, stars] of [['kids', 3], ['adult', 2]]) {
    const w = new World({ stageIndex: 0, diffId, team: ['a'] });
    crash(w);
    w.coins = w.L.coins.length;
    w.status = 'done';
    assert.equal(w.stars(), stars, diffId);
  }
});

test('no heart pickups: the allowance never refills', () => {
  for (const s of STAGES) {
    for (const d of [DIFFICULTY.kids, DIFFICULTY.adult]) {
      assert.equal(buildLevel(s, d).pickups.filter((p) => p.type === 'heart').length, 0, `${s.id} ${d.id}`);
    }
  }
});
