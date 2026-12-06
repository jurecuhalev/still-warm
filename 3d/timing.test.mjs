import assert from 'node:assert/strict';
import test from 'node:test';
import { roundAt, phaseAt, warmthAt, jumpPose } from './timing.mjs';

test('cushion stays occupied at the mug cue and until opening',()=>{
  const r=roundAt(100,()=>.5);
  assert.equal(phaseAt(r,r.cueAt-1),'waiting');
  assert.equal(phaseAt(r,r.cueAt),'cue');
  assert.equal(phaseAt(r,r.openAt-1),'cue');
  assert.equal(phaseAt(r,r.openAt),'open');
  assert.equal(phaseAt(r,r.closeAt),'late');
});
test('warmth cools and slow mode extends the pounce window',()=>{
  const normal=roundAt(100,()=>.5), gentle=roundAt(100,()=>.5,true);
  assert.equal(warmthAt(normal,normal.openAt),100);
  assert.equal(warmthAt(normal,normal.closeAt-1),1);
  assert.equal(warmthAt(normal,normal.closeAt),0);
  assert.equal(phaseAt(gentle,normal.closeAt),'open');
});
test('jump camera travels forward, arcs up, and settles',()=>{
  assert.equal(jumpPose(-1).travel,0);
  assert.equal(jumpPose(.5).lift,1);
  assert.equal(jumpPose(1).travel,1);
  assert.ok(jumpPose(1).lift<.000001);
});
