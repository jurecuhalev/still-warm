import { phaseAt, warmthAt } from './timing.mjs?v=10';

export const stages=Object.freeze([
  Object.freeze({name:'The fake nap',wait:1750,jitter:2400,window:3300,bonus:null}),
  Object.freeze({name:'The foam caper',wait:2300,jitter:2250,window:2900,
    bonus:Object.freeze({kind:'mug',label:'Slurp the foam',result:'Foam slurped',duration:820,points:37})}),
  Object.freeze({name:'Last biscuit',wait:2450,jitter:2450,window:2450,
    bonus:Object.freeze({kind:'biscuit',label:'Swipe the biscuit',result:'Biscuit stolen',duration:930,points:48})}),
]);
export const maxScore=stages.reduce((x,s)=>x+100+(s.bonus?.points??0),0);

export function heistRound(index,start,random,slow) {
  const stage=stages[index];
  const cueAt=start+stage.wait+random()*stage.jitter;
  const openAt=cueAt+540+random()*460;
  return {cueAt,openAt,closeAt:openAt+stage.window+(slow?2150:0)};
}

export function beginDetour(stage,round,now,claimed,inProgress) {
  if(!stage.bonus||claimed||inProgress||phaseAt(round,now)!=='open') return null;
  return {start:now,end:now+stage.bonus.duration,kind:stage.bonus.kind};
}

export function detourState(detour,round,now) {
  if(!detour) return 'none';
  if(detour.end<round.closeAt&&now>=detour.end) return 'claimed';
  return now>=round.closeAt?'missed':'running';
}

export function scoredRound(stage,round,now,status,claimed) {
  const warmth=status==='won'?warmthAt(round,now):0;
  const loot=claimed?(stage.bonus?.points??0):0;
  return {status,warmth,loot,total:warmth+loot};
}

export function tally(results) {
  return results.reduce((sum,r)=>({
    warmth:sum.warmth+r.warmth, loot:sum.loot+r.loot,
    total:sum.total+r.total, seats:sum.seats+(r.status==='won'?1:0),
  }),{warmth:0,loot:0,total:0,seats:0});
}
