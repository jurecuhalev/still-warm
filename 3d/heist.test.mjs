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

test('longer detour animation preserves the available time after a perfect bonus tap',()=>{
  assert.equal(stages[1].window-stages[1].bonus.duration,2080);
  assert.equal(stages[2].window-stages[2].bonus.duration,1520);
});

test('practice is one round and can never overwrite the best heist',async()=>{
  const {runLength,recordRun}=await import('./heist.mjs');
  const best={normal:200,slow:205};
  assert.equal(runLength(null),3);
  assert.equal(runLength(0),1);
  assert.equal(recordRun(best,'normal',300,0),false);
  assert.equal(best.normal,200);
  assert.equal(recordRun(best,'slow',290,null),true);
  assert.equal(best.slow,290);
  assert.equal(best.normal,200);
});

test('badges distinguish a perfect heist from saving only the snacks',async()=>{
  const {heistBadge}=await import('./heist.mjs');
  assert.equal(heistBadge({seats:3,loot:85}),'The full heist');
  assert.equal(heistBadge({seats:0,loot:85}),'Snack specialist');
  assert.equal(heistBadge({seats:0,loot:0}),'An excellent fake nap');
});

test('resuming shifts warmth and every detour deadline by the same pause',async()=>{
  const {resumeClock}=await import('./heist.mjs');
  const round={cueAt:100,openAt:200,closeAt:2200},detour={kind:'mug',start:300,end:1390};
  const shifted=resumeClock(round,detour,5000);
  assert.deepEqual(shifted.round,{cueAt:5100,openAt:5200,closeAt:7200});
  assert.deepEqual(shifted.detour,{kind:'mug',start:5300,end:6390});
  assert.equal(detourState(detour,round,1000),detourState(shifted.detour,shifted.round,6000));
});
