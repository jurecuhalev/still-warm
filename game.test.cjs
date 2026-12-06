const test = require('node:test');
const assert = require('node:assert/strict');
const { makeRound, phaseAt, warmthAt, attempt } = require('./game.js');

test('the mug cue is distinct from a clear seat', () => {
  const round = makeRound(0, () => .5, false);
  assert.equal(phaseAt(round, round.cueAt - 1), 'waiting');
  assert.equal(phaseAt(round, round.cueAt), 'cue');
  assert.equal(attempt(round, round.openAt - 1).phase, 'early');
  assert.deepEqual(attempt(round, round.openAt), { phase: 'won', warmth: 100 });
});
test('warmth decreases and a tap at the deadline loses', () => {
  const round = makeRound(0, () => .5, false);
  assert.equal(warmthAt(round, round.openAt + 1050), 50);
  assert.deepEqual(attempt(round, round.closeAt - 1), { phase: 'won', warmth: 1 });
  assert.deepEqual(attempt(round, round.closeAt), { phase: 'late', warmth: 0 });
});
test('slow mode extends the pounce but does not change the cue', () => {
  const fast = makeRound(100, () => .5, false);
  const slow = makeRound(100, () => .5, true);
  assert.equal(slow.openAt, fast.openAt);
  assert.equal(slow.closeAt - slow.openAt, 4600);
  assert.equal(attempt(slow, fast.closeAt).phase, 'won');
});
