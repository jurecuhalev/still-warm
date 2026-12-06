import { roundAt, phaseAt, warmthAt, cuddlePose, shooPose } from './timing.mjs?v=6';
import { createRoom } from './room.mjs?v=6';

const get = id => document.getElementById(id);
const root = get('play');
const canvas = get('room');
const action = get('action');
const slow = get('gentle');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const storageKey = 'still-warm-3d-best-v1';
const startPose = { travel: 0, lift: 0 };
const endPose = { travel: 1, lift: 0, progress: 1, curl: 1 };
const messages = {
  idle: ['Definitely asleep.', 'One eye on the couch. Wait for the human to leave, then pounce.', 'Begin heist', 'KASPI CAM'],
  waiting: ['Nothing to see here.', 'Kaspi’s pretending to nap. Watch for the mug.', 'Pounce', 'OCCUPIED'],
  cue: ['Clink.', 'The mug’s down. Wait until the human moves.', 'Pounce', 'EARS UP'],
  open: ['Go, Kaspi!', 'Tap the warm cushion now.', 'Pounce now', 'SPOT OPEN'],
  won: ['Still warm.', '', 'Again?', 'CUSHION CLAIMED'],
  early: ['Oh. Hello.', 'Too soon. The human shoos Kaspi off the cushion.', 'Try again', 'BUSTED'],
  late: ['Out-sat.', 'The human sat back down. Kaspi is taking this personally.', 'Try again', 'RECLAIMED'],
  unsupported: ['This room needs WebGL 2.', 'Try reloading, or play the original 2D game above.', 'Begin heist', 'KASPI CAM'],
};

let startup='download';
let phase='loading', round=null, jumpAt=null, finishedAt=-Infinity, frame=0, shown=-1, room;
let best={ normal:0, slow:0 };
try {
  const saved=JSON.parse(localStorage.getItem(storageKey)||'{}');
  for(const key of ['normal','slow']) {
    if(Number.isInteger(saved?.[key])&&saved[key]>=0&&saved[key]<=100) best[key]=saved[key];
  }
} catch (_) {}
function showRecord() {
  const n=best[slow.checked?'slow':'normal'];
  get('record').textContent='Best warmth: '+(n?n+'%':'—');
}
function heat(n) {
  if(shown===n) return;
  shown=n;
  get('fill').style.transform='scaleX('+n/100+')';
  get('warmth').textContent=(phase==='open'||phase==='won')?n+'%':'—';
}
function display(next,hint) {
  const [title,detail,button,tag]=messages[next];
  phase=next; root.dataset.phase=next; shown=-1;
  get('line').textContent=title;
  get('detail').textContent=hint??detail;
  get('cameraTag').textContent=tag;
  get('actionText').textContent=button;
  slow.disabled=round!==null||next==='unsupported';
  action.disabled=next==='unsupported';
  if(next!=='open'&&next!=='won') heat(0);
}
function reportEnd(next, now, score=0) {
  const old=round;
  round=null; finishedAt=now;
  cancelAnimationFrame(frame);
  if(next==='won') {
    const key=slow.checked?'slow':'normal';
    const record=score>best[key];
    best[key]=Math.max(best[key],score);
    try { localStorage.setItem(storageKey,JSON.stringify(best)); } catch (_) {}
    showRecord();
    display(next,score+'% warmth. '+(record?'New best. ':'')+(score>=85?'Prime cuddling temperature.':'Still worth it.'));
    heat(score);
    if(motion.matches) room.setState(next,null,endPose,now);
    else {
      jumpAt=now;
      function animate() {
        const t=performance.now();
        const p=Math.min(1,(t-jumpAt)/1260);
        room.setState(next,p<1?old:null,p===1?endPose:cuddlePose(p),t);
        if(p<1) frame=requestAnimationFrame(animate);
        else jumpAt=null;
      }
      animate();
    }
  } else {
    display(next);
    if(next==='early'&&!motion.matches) {
      jumpAt=now;
      function retreat() {
        const t=performance.now(), p=Math.min(1,(t-jumpAt)/935);
        room.setState(next,null,shooPose(p),t);
        if(p<1) frame=requestAnimationFrame(retreat);
        else jumpAt=null;
      }
      retreat();
    } else {
      room.setState(next,null,startPose,now);
    }
  }
}
function tick() {
  if(!round) return;
  const now=performance.now();
  const next=phaseAt(round,now);
  if(next==='late') { reportEnd(next,now); return; }
  if(next!==phase) display(next);
  if(next==='open') heat(warmthAt(round,now));
  room.setState(next,round,startPose,now);
  frame=requestAnimationFrame(tick);
}
function play() {
  if(!room||phase==='unsupported') return;
  const now=performance.now();
  if(round) {
    const status=phaseAt(round,now);
    if(status==='open') reportEnd('won',now,warmthAt(round,now));
    else reportEnd(status==='late'?'late':'early',now);
  } else if(now-finishedAt>=200) {
    cancelAnimationFrame(frame);
    jumpAt=null;
    round=roundAt(now,Math.random,slow.checked);
    tick();
  }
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
  canvas.addEventListener('click',e=>{
    if(round&&room.pick(e.clientX,e.clientY)) play();
  });
  slow.addEventListener('change',showRecord);
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden||(!round&&jumpAt===null)) return;
    cancelAnimationFrame(frame);
    round=null; jumpAt=null;
    display('idle','Take your time. Tap when you’re ready to heist again.');
    room.setState('idle',null,startPose,performance.now());
  });
  canvas.addEventListener('webglcontextlost',()=>{
    cancelAnimationFrame(frame); round=null; jumpAt=null;
    display('unsupported','The 3D view stopped. Reload, or play the original 2D game above.');
  });
} catch (error) {
  console.warn('Still Warm 3D startup ('+startup+'):',error);
  clearTimeout(window.stillWarmLoadTimeout);
  display('unsupported',startup==='download'
    ? 'The 3D library couldn’t load. Reload, or play the original 2D game above.'
    : 'Reload with WebGL enabled, or play the original 2D game above.');
  get('line').textContent='The 3D room didn’t open.';
}
