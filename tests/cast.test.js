import test from 'node:test';
import assert from 'node:assert/strict';
import { ROSTER, ROSTER_ORDER, DEFAULT_TEAM } from '../src/cast.js';
import { World } from '../src/game.js';
import { STAGES } from '../src/stages.js';

test('the cast screen lists every runner exactly once, and only runners that exist', () => {
  assert.equal(new Set(ROSTER_ORDER).size, ROSTER_ORDER.length);
  assert.deepEqual([...ROSTER_ORDER].sort(), Object.keys(ROSTER).sort());
  for (const id of DEFAULT_TEAM) assert.ok(ROSTER[id]);
  for (const id of ROSTER_ORDER) {
    const c = ROSTER[id];
    assert.ok(c.name && c.tag && c.accent && c.accent2, `${id} needs a name, tag and colours`);
    if (c.face) assert.ok(c.skin && c.hair && c.hair.style && c.top && c.bottom, `${id} needs a full look`);
  }
});

test('a team of two cast members runs as a duo, and one runs alone', () => {
  const duo = new World({ team: ['braids', 'curly'] });
  assert.deepEqual(duo.runners.map((r) => r.kind), ['braids', 'curly']);
  assert.equal(duo.mode, 'duo');
  const solo = new World({ team: ['tutu'], diffId: 'adult' });
  assert.deepEqual(solo.runners.map((r) => r.kind), ['tutu']);
  assert.notEqual(solo.mode, 'duo');
  assert.equal(solo.maxHearts, duo.diff.hearts);
});

test('saves from before the cast keep their progress and get the default pair', async () => {
  const mem = new Map();
  globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)) };
  mem.set('long-run-home.v1', JSON.stringify({ settings: { runner: 'boy', diff: 'adult', muted: true }, progress: { adult: { unlocked: 4, stars: [3, 2, 1, 0, 0, 0], coins: [9, 9, 9, 0, 0, 0] } } }));
  const { load } = await import('../src/storage.js');
  const s = load();
  assert.equal(s.settings.runner, 'b');
  assert.deepEqual(s.settings.team, DEFAULT_TEAM);
  assert.deepEqual(s.settings.names, {});
  assert.equal(s.progress.adult.unlocked, 4);
  assert.equal(s.progress.adult.stars.length, STAGES.length);
  assert.deepEqual(s.progress.adult.stars.slice(0, 3), [3, 2, 1]);
  // an unknown runner in a saved team falls back to the default pair
  mem.set('long-run-home.v1', JSON.stringify({ settings: { runner: 'duo', team: ['nobody', 'curly'] } }));
  assert.deepEqual(load().settings.team, DEFAULT_TEAM);
  // a save still on the old default pair (Mila and Arlo) moves to Nini and Tami...
  mem.set('long-run-home.v1', JSON.stringify({ settings: { runner: 'a', team: ['girl', 'boy'] } }));
  assert.deepEqual(load().settings.team, ['tutu', 'pinafore']);
  // ...unless the player chose that pair themselves in the cast screen
  mem.set('long-run-home.v1', JSON.stringify({ settings: { runner: 'a', team: ['girl', 'boy'], teamChosen: true } }));
  assert.deepEqual(load().settings.team, ['girl', 'boy']);
  delete globalThis.localStorage;
});

test('stages added mid-game keep old saves lined up with the right stages', async () => {
  const mem = new Map();
  globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)) };
  const { INSERTED_STAGES } = await import('../src/stages.js');
  const legacy = STAGES.map((s) => s.id).filter((id) => !INSERTED_STAGES.includes(id));
  // a save with no order, made when Bonfire Point was the last stage reached
  const stars = legacy.map((id, i) => (i < 24 ? 1 + (i % 3) : 0));
  mem.set('long-run-home.v1', JSON.stringify({ progress: { adult: { unlocked: 24, stars, coins: stars } } }));
  const { load, save } = await import('../src/storage.js');
  const s = load();
  const at = (id) => STAGES.findIndex((st) => st.id === id);
  for (let i = 0; i < 24; i++) assert.equal(s.progress.adult.stars[at(legacy[i])], stars[i], legacy[i]);
  for (const id of INSERTED_STAGES) assert.equal(s.progress.adult.stars[at(id)], 0, id);
  assert.equal(s.progress.adult.unlocked, at('bonfire') + 1);
  // once saved again it carries its order, and loads back unchanged
  save(s);
  assert.deepEqual(JSON.parse(mem.get('long-run-home.v1')).order, STAGES.map((st) => st.id));
  assert.deepEqual(load().progress.adult.stars, s.progress.adult.stars);
  delete globalThis.localStorage;
});

test('?unlock=all opens every stage and the endless road, and keeps stars', async () => {
  const mem = new Map();
  globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)) };
  const { load, applyUnlock, endlessOpen } = await import('../src/storage.js');
  const s = load();
  s.progress.kids.stars[2] = 3;
  assert.equal(applyUnlock(s, '?lang=en'), false);
  assert.equal(applyUnlock(s, '?unlock=some'), false);
  assert.equal(s.progress.kids.unlocked, 1);
  assert.equal(endlessOpen(s, 'kids'), false);
  assert.equal(applyUnlock(s, '?unlock=all'), true);
  for (const d of ['kids', 'adult']) {
    assert.equal(s.progress[d].unlocked, STAGES.length);
    assert.equal(endlessOpen(s, d), true);
  }
  assert.equal(s.progress.kids.stars[2], 3);
  assert.equal(applyUnlock(s, '?unlock=all'), false, 'nothing left to change');
  delete globalThis.localStorage;
});
