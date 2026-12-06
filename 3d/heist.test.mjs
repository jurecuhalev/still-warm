import assert from 'node:assert/strict';
import test from 'node:test';
import {stages,heistRound,beginDetour,detourState,scoredRound,tally,maxScore} from './heist.mjs';

test('rounds introduce optional loot and progressively shorter windows',()=>{
  const [a,b,c]=stages.map((_,i)=>heistRound(i,100,()=>.5,false));
  assert.ok(a.closeAt-a.openAt>b.closeAt-b.openAt);
  assert.ok(b.closeAt-b.openAt>c.closeAt-c.openAt);
  assert.equal(stages[0].bonus,null);
  assert.equal(stages[1].bonus.kind,'mug');
  assert.equal(stages[2].bonus.kind,'biscuit');
  assert.equal(heistRound(2,100,()=>.5,true).closeAt-c.closeAt,2150);
});
test('a detour is optional, cannot be farmed, and costs warmth',()=>{
  const stage=stages[1], r=heistRound(1,0,()=>.5,false);
  assert.equal(beginDetour(stage,r,r.openAt-1,false,false),null);
  assert.equal(beginDetour(stage,r,r.openAt,true,false),null);
  assert.equal(beginDetour(stage,r,r.openAt,false,true),null);
  const d=beginDetour(stage,r,r.openAt,false,false);
  assert.equal(detourState(d,r,d.end-1),'running');
  assert.equal(detourState(d,r,d.end),'claimed');
  const direct=scoredRound(stage,r,r.openAt,'won',false);
  const richer=scoredRound(stage,r,d.end,'won',true);
  assert.ok(richer.warmth<direct.warmth&&richer.total>direct.total);
  assert.equal(richer.loot,37);
});
test('a late detour earns no loot, a completed one can survive a missed couch',()=>{
  const stage=stages[2],r=heistRound(2,0,()=>.5,false);
  const d=beginDetour(stage,r,r.closeAt-400,false,false);
  assert.equal(detourState(d,r,r.closeAt),'missed');
  assert.deepEqual(scoredRound(stage,r,r.closeAt,'late',true),{status:'late',warmth:0,loot:48,total:48});
});
test('totals independently track warmth, loot, and won seats',()=>{
  const outcomes=stages.map((s,i)=>scoredRound(s,heistRound(i,0,()=>.5,false),i===0?0:10000,i===0?'early':'late',i!==0));
  assert.deepEqual(tally(outcomes),{total:85,loot:85,warmth:0,seats:0});
  assert.equal(maxScore,385);
});
