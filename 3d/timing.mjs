export function roundAt(start, random, gentle = false) {
  const cueAt = start + 850 + random() * 1750;
  const openAt = cueAt + 500 + random() * 420;
  return { cueAt, openAt, closeAt: openAt + (gentle ? 4800 : 2550) };
}
export function phaseAt(r, time) {
  if (time < r.cueAt) return 'waiting';
  if (time < r.openAt) return 'cue';
  if (time < r.closeAt) return 'open';
  return 'late';
}
export function warmthAt(r, time) {
  if (phaseAt(r, time) !== 'open') return 0;
  return Math.max(1, Math.ceil(100 * (r.closeAt - time) / (r.closeAt - r.openAt)));
}
export function jumpPose(t) {
  const p = Math.min(1, Math.max(0, t));
  return { travel: 1 - (1 - p) ** 2, lift: Math.sin(Math.PI * p) };
}

export function shooPose(t) {
  const p=Math.min(1,Math.max(0,t));
  const ease=x=>x*x*(3-2*x);
  const on=p<.43, step=on?p/.43:(p-.43)/.57;
  const travel=on?ease(step):1-ease(step);
  const lift=Math.sin(step*Math.PI)*(on?.86:.43);
  const wave=Math.max(0,1-Math.abs(p-.49)/.29);
  return {travel,lift,shoo:wave};
}

export function cuddlePose(value) {
  const t=Math.max(0,Math.min(1,value));
  const takeoff=.47;
  if(t<takeoff) {
    const progress=t/takeoff;
    return {...jumpPose(progress),progress,curl:0};
  }
  const progress=1;
  const x=Math.max(0,Math.min(1,(t-.52)/.48));
  return {travel:1,lift:0,progress,curl:x*x*(3-2*x),contact:Math.min(1,(t-takeoff)/.17)};
}
