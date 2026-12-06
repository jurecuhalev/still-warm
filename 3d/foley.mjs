export function createFoley(AudioClass) {
  let context=null, master=null, enabled=false;
  async function arm(on) {
    enabled=on;
    if(!on) {
      if(master) master.gain.setTargetAtTime(0,context.currentTime,.01);
      return;
    }
    try {
      if(!context) {
        context=new AudioClass();
        master=context.createGain();
        master.gain.value=0;
        master.connect(context.destination);
      }
      if(context.state!=='running') await context.resume();
      master.gain.setTargetAtTime(enabled?.30:0,context.currentTime,.02);
    } catch (_) {
      // Audio must never prevent the heist.
      enabled=false;
    }
  }
  function play(kind) {
    if(!enabled||context?.state!=='running') return;
    function tone(delay,start,end,duration,level,type='sine') {
      const t=context.currentTime+delay, osc=context.createOscillator(), amp=context.createGain();
      osc.type=type;
      osc.frequency.setValueAtTime(start,t);
      osc.frequency.exponentialRampToValueAtTime(end,t+duration);
      amp.gain.setValueAtTime(.0001,t);
      amp.gain.exponentialRampToValueAtTime(level,t+.012);
      amp.gain.exponentialRampToValueAtTime(.0001,t+duration);
      osc.connect(amp);amp.connect(master);
      osc.onended=()=>{osc.disconnect();amp.disconnect();};
      osc.start(t);osc.stop(t+duration+.01);
    }
    if(kind==='clink') {
      tone(0,1730,1400,.19,.12,'triangle');tone(.043,2570,2100,.13,.048);
    } else if(kind==='land') {
      tone(0,165,47,.22,.25);tone(.025,450,86,.12,.02,'triangle');
    } else if(kind==='mug') {
      tone(0,780,370,.12,.045,'triangle');tone(.07,520,170,.10,.043);
    } else if(kind==='biscuit') {
      tone(0,980,110,.066,.044,'triangle');tone(.06,677,160,.052,.04,'triangle');
    }
  }
  return {arm,play,supported:typeof AudioClass==='function'};
}
