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
  assert.equal(cuddlePose(.49).travel,1);
  assert.equal(cuddlePose(.48).curl,0);
  assert.equal(cuddlePose(.74).curl,0);
  assert.ok(cuddlePose(.90).curl>.5);
  assert.ok(cuddlePose(.73).nudge>0);
  assert.ok(cuddlePose(.68).pawWindow>.9);
  assert.equal(cuddlePose(1).curl,1);
  assert.equal(cuddlePose(1).snooze,1);
  assert.equal(cuddlePose(1).pawWindow,0);
});

test('the cushion impact starts at seat contact, not during the jump',()=>{
  assert.equal(cuddlePose(.35).contact,undefined);
  assert.equal(cuddlePose(.49).travel,1);
  assert.equal(cuddlePose(.367).contact,0);
  assert.ok(cuddlePose(.56).contact>.5);
});

test('the detour pauses to eat, turns, and returns to the rug',async()=>{
  const {scamperPose}=await import('./timing.mjs');
  assert.equal(scamperPose(0).reach,0);
  assert.ok(scamperPose(.2).pace>.9);
  assert.equal(scamperPose(.48).reach,1);
  assert.equal(scamperPose(.48).pace,0);
  assert.equal(scamperPose(.48).gotLoot,false);
  assert.equal(scamperPose(.50).gotLoot,true);
  assert.equal(scamperPose(.70).turn,1);
  assert.equal(scamperPose(1).reach,0);
});

test('the human walks back from offscreen before the timeout pose settles',async()=>{
  const {seatReturnPose}=await import('./timing.mjs');
  assert.equal(seatReturnPose(0).returning,1);
  assert.equal(seatReturnPose(.5).returning,.5);
  assert.equal(seatReturnPose(1).returning,0);
});

test('Kaspi sneaks a peek before the human looks, then plays innocent',async()=>{
  const {fakeNapPose}=await import('./timing.mjs');
  assert.equal(fakeNapPose(0).peek,0);
  assert.equal(fakeNapPose(420).peek,1);
  assert.equal(fakeNapPose(420).check,0);
  assert.equal(fakeNapPose(910).check,1);
  assert.ok(fakeNapPose(910).peek<.25);
  assert.equal(fakeNapPose(1310).yawn,1);
  assert.deepEqual(fakeNapPose(1700),{peek:0,check:0,yawn:0,tail:0});
});

test('coffee lap starts at the mug, then shakes on the retreat',async()=>{
  const {coffeePose}=await import('./timing.mjs');
  assert.equal(coffeePose(.15).lip,0);
  assert.ok(coffeePose(.46).lip>.95);
  assert.equal(coffeePose(.46).reach,1);
  assert.equal(coffeePose(.46).gotLoot,false);
  assert.equal(coffeePose(.53).gotLoot,true);
  assert.notEqual(coffeePose(.62).shake,0);
  assert.equal(coffeePose(.82).shake,0);
});

test('pounce compresses on the rug, extends in the air, and brakes on the cushion',async()=>{
  const {pouncePose,pounceBeats:{launch,front,rear,settle}}=await import('./timing.mjs');
  const load=pouncePose(launch/2);
  assert.equal(load.travel,0);
  assert.equal(load.lift,0);
  assert.equal(load.leap.load,1);
  assert.ok(pouncePose(.14).leap.kick>.85);
  assert.ok(pouncePose(.225).lift>.79);
  assert.ok(pouncePose(.18).takeoffDust>0);
  assert.ok(pouncePose(.35).leap.pitch<0);
  assert.equal(pouncePose(front).contact,0);
  assert.ok(pouncePose(front).travel<1);
  assert.ok(pouncePose((front+rear)/2).impact>.5);
  assert.equal(pouncePose(rear).travel,1);
  assert.ok(pouncePose(settle).impact<1e-8);
});
