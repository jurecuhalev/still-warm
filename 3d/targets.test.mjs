import test from 'node:test';
import assert from 'node:assert/strict';
import { withinSnackTarget } from './targets.mjs';
import { biscuitPose } from './timing.mjs';

test('a phone tap can miss the saucer by a thumb width, but not a whole prop',()=>{
  const hit=(dx,dy)=>withinSnackTarget(276+dx,155+dy,276,155,350,298);
  assert(hit(43,0));
  assert(hit(0,40));
  assert(hit(-28,29));
  assert(!hit(-50,0));
  assert(!hit(45,34));
});
test('biscuit snatch plants, takes the biscuit, then bounds home',()=>{
  assert.equal(biscuitPose(0).reach,0);
  assert(biscuitPose(.25).sneak>.7);
  assert(biscuitPose(.39).paw>.9);
  assert(!biscuitPose(.48).gotLoot);
  assert(biscuitPose(.50).gotLoot);
  assert.equal(biscuitPose(.50).reach,1);
  assert(biscuitPose(.75).hop>.10);
  assert.equal(biscuitPose(1).reach,0);
  assert.equal(biscuitPose(1).turn,1);
  assert.equal(biscuitPose(1).hop,0);
});

test('the mug accepts a fingertip outside the rim and rejects off-canvas taps',()=>{
  const hit=(x,y)=>withinSnackTarget(x,y,78,158,350,298,'mug');
  assert(hit(33,171));
  assert(hit(78,201));
  assert(!hit(144,163));
  assert(!withinSnackTarget(-1,40,18,40,350,298,'mug'));
});
