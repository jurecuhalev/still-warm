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

const unit=x=>Math.max(0,Math.min(1,x));
const smooth01=x=>{const p=unit(x);return p*p*(3-2*p);};

export const couchFilmMs=2160;
export const shooFilmMs=1250;
export const returnFilmMs=960;

export const pounceBeats=Object.freeze({launch:.064, front:.367, rear:.435, settle:.58});

export function pouncePose(t) {
  const {launch,front,rear,settle}=pounceBeats;
  if(t<launch) {
    // All four feet remain on the rug while the haunches compress.
    const load=Math.sin(Math.PI*unit(t/launch))**1.25;
    return {travel:0,lift:0,follow:0,leap:{load}};
  }
  if(t<front) {
    const x=unit((t-launch)/(front-launch));
    const arc=4*x*(1-x);
    const travel=.935*(x+.11*Math.sin(Math.PI*x));
    const reach=smooth01(x/.33)*(1-.55*smooth01((x-.80)/.20));
    return {travel,lift:arc*.81,follow:smooth01(travel*.89),takeoffDust:unit(x*2.7),leap:{
      pitch:(.55-x)*Math.sin(Math.PI*x)*1.80-.16*smooth01((x-.68)/.32),
      kick:smooth01(x/.13)*(1-smooth01((x-.22)/.43)),
      tuck:smooth01((x-.20)/.34)*(1-smooth01((x-.86)/.20))+.40*smooth01((x-.74)/.26),
      reach,
    }};
  }
  const brake=smooth01((t-front)/(rear-front));
  const contact=unit((t-front)/(settle-front));
  const impact=.64*Math.sin(contact*Math.PI)**1.25+.36*Math.sin(brake*Math.PI);
  return {travel:.935+.065*brake,lift:0,follow:smooth01(.935*.89)+(1-smooth01(.935*.89))*smooth01(contact),contact,impact,leap:{
    pitch:-.16*(1-brake),reach:.45*(1-brake),tuck:.4*(1-brake),absorb:impact,
  }};
}

export function cuddlePose(value) {
  const t=Math.max(0,Math.min(1,value));
  const leap=pouncePose(t);
  const smooth=(a,b)=>smooth01((t-a)/(b-a));
  const turn=smooth(.52,.70);
  const pawWindow=smooth(.58,.65)*(1-smooth(.73,.80));
  const nudge=smooth(.69,.78), curl=smooth(.75,1);
  return {...leap,progress:leap.travel,curl,
    turn, pawWindow, steps:turn*.87, nudge, snooze:smooth(.87,1)};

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

// A little silent exchange: Kaspi peeks, the human glances down, Kaspi goes limp again.
export function fakeNapPose(elapsed) {
  const smooth=(a,b)=>{const t=Math.max(0,Math.min(1,(elapsed-a)/(b-a)));return t*t*(3-2*t);};
  const peek=smooth(100,375)*(1-smooth(765,965));
  const check=smooth(577,817)*(1-smooth(1110,1390));
  const yawn=smooth(1060,1250)*(1-smooth(1420,1630));
  return {peek,check,yawn,tail:peek*(1-check)};
}

export function coffeePose(value) {
  const t=Math.max(0,Math.min(1,value));
  const run=scamperPose(t);
  const lip=t>.36&&t<.58?Math.sin((t-.36)/.22*Math.PI):0;
  const time=(t-.49)/.26;
  const shake=time>0&&time<1?Math.sin(time*Math.PI*4)*(1-time):0;
  return {...run,lip,shake};
}
