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

// Outbound dash, one readable bite/sip, then the turn and dash back.
export function scamperPose(value) {
  const t=Math.max(0,Math.min(1,value));
  const ease=x=>{const p=Math.max(0,Math.min(1,x));return p*p*(3-2*p);};
  const go=ease(t/.39), turn=ease((t-.53)/.15), back=ease((t-.61)/.39);
  const reach=go*(1-back);
  const wave=x=>x>0&&x<1?Math.sin(Math.PI*x):0;
  const pace=Math.max(wave(go),wave(back));
  return {reach,turn,pace,step:t*3.35,taste:ease((t-.38)/.09)*(1-ease((t-.59)/.13)),gotLoot:t>=.49};
}

export function seatReturnPose(value) {
  const x=Math.max(0,Math.min(1,value));
  const ease=x*x*(3-2*x);
  return {travel:0,lift:0,returning:1-ease};
}

// A low approach, a pause with one paw suspended, and a spring back to base.
export function biscuitPose(value) {
  const t=Math.max(0,Math.min(1,value));
  const ease=(a,b)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u);};
  const go=ease(0,.35), back=ease(.66,1);
  const pulse=(a,b)=>t>a&&t<b?Math.sin(Math.PI*(t-a)/(b-a)):0;
  return {
    reach:go*(1-back), turn:ease(.55,.74), pace:.54*pulse(0,.35)+pulse(.66,1),
    step:go*1.35+back*1.75, taste:ease(.30,.43)*(1-ease(.53,.66)),
    sneak:ease(0,.15)*(1-ease(.36,.44)), paw:pulse(.28,.51),
    snap:pulse(.435,.555), recoil:pulse(.49,.69), hop:.12*pulse(.62,.87),
    gotLoot:t>=.49,
  };
}
