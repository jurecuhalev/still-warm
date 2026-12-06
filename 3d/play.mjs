import { phaseAt, warmthAt, cuddlePose, shooPose, seatReturnPose, couchFilmMs, shooFilmMs, returnFilmMs, pounceBeats } from './timing.mjs?v=13';
import { stages, maxScore, heistRound, beginDetour, detourState, scoredRound, tally, runLength, recordRun, heistBadge, resumeClock } from './heist.mjs?v=13';
import { createRoom } from './room.mjs?v=13';
import { createFoley } from './foley.mjs?v=13';

const get=id=>document.getElementById(id);
const root=get('play'), canvas=get('room'), action=get('action'), slow=get('gentle'), bonus=get('bonus');
const steps=[...get('beats').children], practicePick=get('practice');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const storageKey='still-warm-3d-heist-best-v1';
const soundPreference='still-warm-sound';
const foley=createFoley(window.AudioContext??window.webkitAudioContext);
const sound=get('sound');
try {sound.checked=localStorage.getItem(soundPreference)==='on';} catch (_) {}
function confirmSound() { void foley.arm(sound.checked); }
const startPose={travel:0,lift:0};
const endPose=cuddlePose(1);
const messages={
  idle:['Definitely asleep.','Read the human, steal the cushion, and see what else you can snag over three rounds.','Begin heist','KASPI CAM'],
  paused:['Nap break.','The cushion won’t cool while you’re away.','Resume round','PAUSED'],
  waiting:['Nothing to see here.','Kaspi’s pretending to nap. Watch for the mug.','Pounce','OCCUPIED'],
  cue:['Clink.','The mug’s down. Wait until the human moves.','Pounce','EARS UP'],
  open:['Go, Kaspi!','Tap the warm cushion now.','Pounce now','SPOT OPEN'],
  won:['Still warm.','','Next round','CUSHION CLAIMED'],
  early:['Oh. Hello.','Too soon. The human shoos Kaspi off the cushion.','Next round','BUSTED'],
  late:['Out-sat.','The human sat back down. Kaspi is taking this personally.','Next round','RECLAIMED'],
  unsupported:['This room needs WebGL 2.','Try reloading, or play the original 2D game above.','Begin heist','KASPI CAM'],
};
let startup='download',phase='loading',round=null,stageIndex=0,mode='normal',results=[],detour=null,claimed=false;
let practice=null, pausedAt=null;
let nextReadyAt=-Infinity, animationAt=null,finishedAt=-Infinity,frame=0,shown=-1,room;
let best={normal:0,slow:0};
try {
  const saved=JSON.parse(localStorage.getItem(storageKey)||'{}');
  for(const key of ['normal','slow']) {
    if(Number.isInteger(saved?.[key])&&saved[key]>=0&&saved[key]<=maxScore) best[key]=saved[key];
  }
} catch (_) {}
const stage=()=>stages[stageIndex];
function showRecord() {
  const n=best[slow.checked?'slow':'normal'];
  get('record').textContent='Best heist: '+(n?n+' pts':'—');
}
function updateBoard() {
  const total=tally(results).total+(round&&claimed?(stage().bonus?.points??0):0);
  get('bank').textContent=total+' pts';
  steps.forEach((step,i)=>{
    const result=results[practice===null?i:i===practice?0:-1];
    if(i===stageIndex&&results.length<runLength(practice)) step.setAttribute('aria-current','step');
    else step.removeAttribute('aria-current');
    if(result) step.dataset.result=result.status;
    else delete step.dataset.result;
  });
}
function updateControls() {
  const playing=!!round||phase==='paused'||results.length>0&&results.length<runLength(practice);
  slow.disabled=playing||phase==='unsupported';
  practicePick.disabled=playing||phase==='unsupported'||phase==='loading';
  action.disabled=phase==='unsupported'||(phase!=='paused'&&!!detour)||performance.now()<nextReadyAt;
  get('pause').hidden=!round||phase==='paused'||phase==='unsupported';
  const what=stage().bonus;
  bonus.hidden=!round||!what||phase==='paused';
  bonus.disabled=phase!=='open'||!!detour||claimed||!what;
  if(what) {
    get('bonusText').textContent=claimed?what.result:detour?'On the detour…':what.label;
    get('bonusValue').textContent=claimed?'✓ +'+what.points:'+'+what.points+' pts';
  }
  if(round&&phase==='open') {
    get('actionText').textContent=detour?'Kaspi is busy…':'Pounce now';
    get('detail').textContent=detour?'The cushion is still cooling.':claimed?'Loot secured. Now steal the warm spot.':
      what?'Tap the cushion, or try the '+(what.kind==='mug'?'mug':'biscuit plate')+' first.':'Tap the warm cushion now.';
  }
}
function heat(n) {
  if(shown===n) return;
  shown=n;
  get('fill').style.transform='scaleX('+n/100+')';
  const show=phase==='open'||phase==='won', cooling=phase==='open'&&n<=30;
  get('warmth').textContent=show?n+'%':'—';
  get('heatLabel').textContent=cooling?'COOLING':'WARMTH';
  root.dataset.cooling=String(cooling);
}
function display(next,hint) {
  const [title,detail,button,tag]=messages[next];
  phase=next;root.dataset.phase=next;shown=-1;
  get('line').textContent=title;
  get('detail').textContent=hint??detail;
  get('cameraTag').textContent=tag;
  get('actionText').textContent=button;
  if(next==='cue') foley.play('clink');
  if(next!=='open'&&next!=='won') heat(0);
  updateControls();updateBoard();
}
function resolveDetour(now) {
  const status=detourState(detour,round,now);
  if(status==='claimed') {
    claimed=true;detour=null;delete root.dataset.detour;room.setStage(stageIndex,true);
    if(phase==='open') get('cameraTag').textContent=stage().bonus.result;
    updateControls();updateBoard();
  } else if(status==='missed') {
    detour=null;delete root.dataset.detour;
  }
}
function showReceipt(score) {
  get('badge').textContent=heistBadge(score)+' · '+score.total+' pts';
  get('roundReceipt').replaceChildren(...results.map((r,i)=>{
    const row=document.createElement('li');
    const name=document.createElement('strong');
    const outcome=document.createElement('span');
    name.textContent=stages[i].name;
    outcome.textContent=(r.status==='won'?r.warmth+' warmth':r.status==='early'?'Too early':'Too late')+(r.loot?' · +'+r.loot+' loot':'');
    row.append(name,outcome);return row;
  }));
  get('receipt').hidden=false;
}
function reportEnd(next,now) {
  const old=round;
  const result=scoredRound(stage(),old,now,next,claimed);
  results.push(result);
  round=null;detour=null;delete root.dataset.detour;finishedAt=now;
  cancelAnimationFrame(frame);
  const completed=results.length===runLength(practice);
  const warm=next==='won'?result.warmth+'% warmth. ':messages[next][1]+' ';
  let hint=warm+(result.loot?'+'+result.loot+' loot. ':'');
  if(completed) {
    const score=tally(results);
    const record=recordRun(best,mode,score.total,practice);
    if(record) try {localStorage.setItem(storageKey,JSON.stringify(best));} catch (_) {}
    showRecord();
    if(practice===null) showReceipt(score);
    if(practice===null) hint=score.seats+'/3 cushions · '+score.warmth+' warmth + '+score.loot+' loot = '+score.total+' pts.'+(record?' New best!':'');
    else hint=warm+score.total+' practice pts. Best heist unchanged.';
  }
  // A tap scores on this frame. Only advancing to the next round waits for
  // Kaspi’s feet to land; the optional cuddle is never a mandatory cutscene.
  nextReadyAt=next==='won'&&!motion.matches?now+couchFilmMs*pounceBeats.rear:now;
  display(next,hint.trim());
  if(completed) {
    get('cameraTag').textContent=practice===null?'HEIST COMPLETE':'PRACTICE COMPLETE';
    get('actionText').textContent=practice===null?'Play again':'Try again';
  } else {
    get('actionText').textContent='Next: '+stages[results.length].name;
  }
  if(next==='won') {
    heat(result.warmth);
    if(motion.matches) {room.setState(next,null,endPose,now);foley.play('land');}
    else animateEnd(next,old,couchFilmMs,cuddlePose,endPose,1250);
  } else if(next==='early'&&!motion.matches) {
    animateEnd(next,null,shooFilmMs,shooPose,startPose);
  } else if(next==='late'&&!motion.matches) {
    animateEnd(next,null,returnFilmMs,seatReturnPose,startPose);
  } else {
    room.setState(next,null,startPose,now);
  }
}
function animateEnd(next,old,duration,poseAt,terminal,linger=0) {
  animationAt=performance.now();
  let landed=false;
  function animate() {
    const now=performance.now(),p=Math.min(1,(now-animationAt)/duration);
    room.setState(next,p<1?old:null,p===1?terminal:poseAt(p),now);
    if(next==='won'&&!landed&&p>=pounceBeats.front) {landed=true;foley.play('land');}
    if(nextReadyAt>-Infinity&&now>=nextReadyAt) {
      nextReadyAt=-Infinity;
      updateControls();
    }
    if(now-animationAt<duration+linger) frame=requestAnimationFrame(animate);
    else animationAt=null;
  }
  animate();
}
function tick() {
  if(!round) return;
  const now=performance.now();
  resolveDetour(now);
  const next=phaseAt(round,now);
  if(next==='late') {reportEnd(next,now);return;}
  if(next!==phase) display(next);
  if(next==='open') heat(warmthAt(round,now));
  const progress=detour?(now-detour.start)/(detour.end-detour.start):0;
  if(detour&&!detour.heard&&progress>=.49) {
    detour.heard=true;foley.play(detour.kind);
  }
  const pose=detour?{...startPose,detour:detour.kind,detourT:progress}:startPose;
  room.setState(next,round,pose,now);
  frame=requestAnimationFrame(tick);
}
function takeDetour() {
  if(!round||phase==='paused') return;
  const next=beginDetour(stage(),round,performance.now(),claimed,!!detour);
  if(!next) return;
  detour=next;root.dataset.detour=next.kind;
  get('cameraTag').textContent=next.kind==='mug'?'SLURRRP':'BISCUIT RUN';
  updateControls();
}
function startRound(now) {
  get('receipt').hidden=true;
  get('receipt').open=false;
  cancelAnimationFrame(frame);
  animationAt=null;
  if(results.length>=runLength(practice)) results=[];
  if(!results.length) {
    mode=slow.checked?'slow':'normal';
    practice=practicePick.value==='heist'?null:Number(practicePick.value);
    root.dataset.practice=String(practice!==null);
  }
  stageIndex=practice??results.length;
  claimed=false;detour=null;delete root.dataset.detour;
  room.setStage(stageIndex,false);
  round=heistRound(stageIndex,now,Math.random,mode==='slow');
  tick();
}
function pauseRound() {
  if(!round||pausedAt!==null) return;
  pausedAt=performance.now();
  cancelAnimationFrame(frame);
  delete root.dataset.detour;
  room.freeze(true);
  display('paused');
}
function resumeRound(now) {
  ({round,detour}=resumeClock(round,detour,now-pausedAt));
  pausedAt=null;
  room.freeze(false);
  display(phaseAt(round,now));
  if(detour) root.dataset.detour=detour.kind;
  tick();
}
function play() {
  if(!room||phase==='unsupported') return;
  const now=performance.now();
  if(phase==='paused') {resumeRound(now);return;}
  if(round) {
    resolveDetour(now);
    if(detour) return;
    const status=phaseAt(round,now);
    reportEnd(status==='open'?'won':status==='late'?'late':'early',now);
  } else if(now>=nextReadyAt&&now-finishedAt>=200) startRound(now);
}
try {
  const T=await import('https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js');
  startup='renderer';
  room=createRoom(T,canvas,motion.matches,get('lootTag'));
  clearTimeout(window.stillWarmLoadTimeout);
  display('idle');
  room.setState('idle',null,startPose,performance.now());
  showRecord();
  get('soundOption').hidden=!foley.supported;
  sound.addEventListener('change',()=>{
    try {localStorage.setItem(soundPreference,sound.checked?'on':'off');} catch (_) {}
    confirmSound();
  });
  action.addEventListener('click',()=>{confirmSound();play();});
  bonus.addEventListener('click',takeDetour);
  canvas.addEventListener('click',e=>{
    if(!round||phase==='paused') return;
    const target=room.pick(e.clientX,e.clientY);
    if(target==='bonus') takeDetour();
    else if(target==='couch') play();
  });
  get('pause').addEventListener('click',()=>{
    pauseRound();
    action.focus({preventScroll:true});
  });
  document.addEventListener('keydown',e=>{
    if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.defaultPrevented||
      e.target?.matches?.('input:not([type="checkbox"]), select, textarea, [contenteditable]:not([contenteditable="false"])')) return;
    const key=e.key.toLowerCase();
    if(key==='p'&&!action.disabled) {
      e.preventDefault();confirmSound();play();
    } else if(key==='b'&&!bonus.hidden&&!bonus.disabled) {
      e.preventDefault();takeDetour();
    } else if(key==='escape'&&round&&phase!=='paused') {
      e.preventDefault();pauseRound();action.focus({preventScroll:true});
    }
  });
  slow.addEventListener('change',showRecord);
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden) return;
    cancelAnimationFrame(frame);
    if(round) pauseRound(); else if(animationAt!==null) {
      nextReadyAt=-Infinity;
      room.setState(phase,null,phase==='won'?endPose:startPose,performance.now());
      updateControls();
    }
    animationAt=null;
  });
  canvas.addEventListener('webglcontextlost',()=>{
    cancelAnimationFrame(frame);round=null;detour=null;animationAt=null;delete root.dataset.detour;
    display('unsupported','The 3D view stopped. Reload, or play the original 2D game above.');
  });
} catch(error) {
  console.warn('Still Warm 3D startup ('+startup+'):',error);
  clearTimeout(window.stillWarmLoadTimeout);
  display('unsupported',startup==='download'
    ? 'The 3D library couldn’t load. Reload, or play the original 2D game above.'
    : 'Reload with WebGL enabled, or play the original 2D game above.');
  get('line').textContent='The 3D room didn’t open.';
}
