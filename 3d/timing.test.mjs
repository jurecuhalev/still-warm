import assert from 'node:assert/strict';
import test from 'node:test';
import { roundAt, phaseAt, warmthAt, jumpPose, shooPose, cuddlePose } from './timing.mjs';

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

test('a shoo takes Kaspi to the seat edge and then back to the floor',()=>{
  assert.equal(shooPose(0).travel,0);
  assert.equal(shooPose(.43).travel,1);
  assert.ok(shooPose(.49).shoo>.9);
  assert.ok(shooPose(.74).travel<.6);
  assert.equal(shooPose(1).travel,0);
  assert.equal(shooPose(1).shoo,0);
});

test('the cuddle starts on the cushion after the leap and finishes curled',()=>{
  assert.equal(cuddlePose(.4).curl,0);
  assert.ok(cuddlePose(.25).lift>0);
  assert.equal(cuddlePose(.48).travel,1);
  assert.equal(cuddlePose(.48).curl,0);
  assert.ok(cuddlePose(.78).curl>.5);
  assert.deepEqual(cuddlePose(1),{travel:1,lift:0,progress:1,curl:1,contact:1});
});

test('the cushion impact starts at seat contact, not during the jump',()=>{
  assert.equal(cuddlePose(.35).contact,undefined);
  assert.equal(cuddlePose(.47).travel,1);
  assert.equal(cuddlePose(.47).contact,0);
  assert.ok(cuddlePose(.56).contact>.5);
});
