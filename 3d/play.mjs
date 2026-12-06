import { phaseAt, warmthAt, cuddlePose, shooPose, seatReturnPose } from './timing.mjs?v=12';
import { stages, maxScore, heistRound, beginDetour, detourState, scoredRound, tally } from './heist.mjs?v=12';
import { createRoom } from './room.mjs?v=12';

const get=id=>document.getElementById(id);
const root=get('play'), canvas=get('room'), action=get('action'), slow=get('gentle'), bonus=get('bonus');
const steps=[...get('beats').children];
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const storageKey='still-warm-3d-heist-best-v1';
const startPose={travel:0,lift:0};
const endPose=cuddlePose(1);
const messages={
  idle:['Definitely asleep.','Read the human, steal the cushion, and see what else you can snag over three rounds.','Begin heist','KASPI CAM'],
  paused:['Nap break.','Your score is safe. Restart this round when you’re ready.','Resume round','KASPI CAM'],
  waiting:['Nothing to see here.','Kaspi’s pretending to nap. Watch for the mug.','Pounce','OCCUPIED'],
  cue:['Clink.','The mug’s down. Wait until the human moves.','Pounce','EARS UP'],
  open:['Go, Kaspi!','Tap the warm cushion now.','Pounce now','SPOT OPEN'],
  won:['Still warm.','','Next round','CUSHION CLAIMED'],
  early:['Oh. Hello.','Too soon. The human shoos Kaspi off the cushion.','Next round','BUSTED'],
  late:['Out-sat.','The human sat back down. Kaspi is taking this personally.','Next round','RECLAIMED'],
  unsupported:['This room needs WebGL 2.','Try reloading, or play the original 2D game above.','Begin heist','KASPI CAM'],
};
let startup='download',phase='loading',round=null,stageIndex=0,mode='normal',results=[],detour=null,claimed=false;
let animationAt=null,finishedAt=-Infinity,frame=0,shown=-1,room;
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
    if(i===stageIndex&&results.length<stages.length) step.setAttribute('aria-current','step');
    else step.removeAttribute('aria-current');
    if(results[i]) step.dataset.result=results[i].status;
    else delete step.dataset.result;
  });
}
function updateControls() {
  slow.disabled=(!!round||results.length>0&&results.length<stages.length)&&phase!=='unsupported';
  action.disabled=phase==='unsupported'||!!detour;
  const what=stage().bonus;
  bonus.hidden=!round||!what;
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
  get('warmth').textContent=(phase==='open'||phase==='won')?n+'%':'—';
}
function display(next,hint) {
  const [title,detail,button,tag]=messages[next];
  phase=next;root.dataset.phase=next;shown=-1;
  get('line').textContent=title;
  get('detail').textContent=hint??detail;
  get('cameraTag').textContent=tag;
  get('actionText').textContent=button;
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
function reportEnd(next,now) {
  const old=round;
  const result=scoredRound(stage(),old,now,next,claimed);
  results.push(result);
  round=null;detour=null;delete root.dataset.detour;finishedAt=now;
  cancelAnimationFrame(frame);
  const completed=results.length===stages.length;
  const warm=next==='won'?result.warmth+'% warmth. ':messages[next][1]+' ';
  let hint=warm+(result.loot?'+'+result.loot+' loot. ':'');
  if(completed) {
    const score=tally(results);
    const record=score.total>best[mode];
    best[mode]=Math.max(best[mode],score.total);
    try {localStorage.setItem(storageKey,JSON.stringify(best));} catch (_) {}
    showRecord();
    hint=score.seats+'/3 cushions · '+score.warmth+' warmth + '+score.loot+' loot = '+score.total+' pts.'+(record?' New best!':'');
  }
  display(next,hint.trim());
  if(completed) {
    get('cameraTag').textContent='HEIST COMPLETE';
    get('actionText').textContent='Play again';
  } else {
    get('actionText').textContent='Next: '+stages[results.length].name;
  }
  if(next==='won') {
    heat(result.warmth);
    if(motion.matches) room.setState(next,null,endPose,now);
    else animateEnd(next,old,1700,cuddlePose,endPose,1520);
  } else if(next==='early'&&!motion.matches) {
    animateEnd(next,null,935,shooPose,startPose);
  } else if(next==='late'&&!motion.matches) {
    animateEnd(next,null,710,seatReturnPose,startPose);
  } else {
    room.setState(next,null,startPose,now);
  }
}
function animateEnd(next,old,duration,poseAt,terminal,linger=0) {
  animationAt=performance.now();
  function animate() {
    const now=performance.now(),p=Math.min(1,(now-animationAt)/duration);
    room.setState(next,p<1?old:null,p===1?terminal:poseAt(p),now);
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
  const pose=detour?{...startPose,detour:detour.kind,detourT:(now-detour.start)/(detour.end-detour.start)}:startPose;
  room.setState(next,round,pose,now);
  frame=requestAnimationFrame(tick);
}
function takeDetour() {
  if(!round) return;
  const next=beginDetour(stage(),round,performance.now(),claimed,!!detour);
  if(!next) return;
  detour=next;root.dataset.detour=next.kind;
  get('cameraTag').textContent=next.kind==='mug'?'SLURRRP':'BISCUIT RUN';
  updateControls();
}
function startRound(now) {
  cancelAnimationFrame(frame);
  animationAt=null;
  if(results.length>=stages.length) results=[];
  if(!results.length) mode=slow.checked?'slow':'normal';
  stageIndex=results.length;
  claimed=false;detour=null;delete root.dataset.detour;
  room.setStage(stageIndex,false);
  round=heistRound(stageIndex,now,Math.random,mode==='slow');
  tick();
}
function play() {
  if(!room||phase==='unsupported') return;
  const now=performance.now();
  if(round) {
    resolveDetour(now);
    if(detour) return;
    const status=phaseAt(round,now);
    reportEnd(status==='open'?'won':status==='late'?'late':'early',now);
  } else if(now-finishedAt>=200) startRound(now);
}
try {
  const T=await import('https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js');
  startup='renderer';
  room=createRoom(T,canvas,motion.matches);
  clearTimeout(window.stillWarmLoadTimeout);
  display('idle');
  room.setState('idle',null,startPose,performance.now());
  showRecord();
  action.addEventListener('click',play);
  bonus.addEventListener('click',takeDetour);
  canvas.addEventListener('click',e=>{
    if(!round) return;
    const target=room.pick(e.clientX,e.clientY);
    if(target==='bonus') takeDetour();
    else if(target==='couch') play();
  });
  slow.addEventListener('change',showRecord);
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden) return;
    cancelAnimationFrame(frame);
    if(round) {
      round=null;detour=null;claimed=false;delete root.dataset.detour;
      room.setStage(stageIndex,false);
      display('paused');
      room.setState('idle',null,startPose,performance.now());
    } else if(animationAt!==null) room.setState(phase,null,phase==='won'?endPose:startPose,performance.now());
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
