'use strict';

function makeRound(start, random, slow) {
  const cueAt = start + 850 + Math.floor(random() * 2100);
  const openAt = cueAt + 420 + Math.floor(random() * 620);
  return { cueAt, openAt, closeAt: openAt + (slow ? 4600 : 2100) };
}

function phaseAt(round, now) {
  if (now < round.cueAt) return 'waiting';
  if (now < round.openAt) return 'cue';
  if (now < round.closeAt) return 'open';
  return 'late';
}

function warmthAt(round, now) {
  if (phaseAt(round, now) !== 'open') return 0;
  return Math.max(1, Math.ceil(100 * (round.closeAt - now) / (round.closeAt - round.openAt)));
}

function attempt(round, now) {
  const phase = phaseAt(round, now);
  if (phase === 'open') return { phase: 'won', warmth: warmthAt(round, now) };
  return { phase: phase === 'late' ? 'late' : 'early', warmth: 0 };
}

if (typeof module !== 'undefined') module.exports = { makeRound, phaseAt, warmthAt, attempt };

if (typeof document !== 'undefined') {
  const get = id => document.getElementById(id);
  const game = get('game');
  const scene = get('scene');
  const action = get('action');
  const slow = get('gentle');
  const storageKey = 'still-warm-best-v1';
  const lines = {
    idle: ['That’s your spot, Kaspi.', 'Wait until the human stands. Then tap to steal the cushion.', 'Begin heist', 'NOSE CAM'],
    waiting: ['Hold that thought.', 'Human still planted. Keep one eye on the mug.', 'Pounce', 'OCCUPIED'],
    cue: ['Clink.', 'The mug’s down. Wait for the seat to clear.', 'Pounce', 'EARS UP'],
    open: ['Go, go, go!', 'The human’s up. Tap now while the cushion is warm.', 'Pounce now', 'SPOT OPEN'],
    won: ['Still warm.', '', 'Again?', 'CUSHION CLAIMED'],
    early: ['Oh. Hello.', 'Too early. Kaspi was obviously just stretching.', 'Try again', 'BUSTED'],
    late: ['You snooze, you lose.', 'Human sat back down. Kaspi would like to file a complaint.', 'Try again', 'RECLAIMED'],
  };
  let round = null;
  let phase = 'idle';
  let frame = 0;
  let resultAt = -Infinity;
  let lastWarmth = -1;
  let best = { normal: 0, slow: 0 };
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || '{}');
    for (const key of ['normal', 'slow']) {
      if (Number.isInteger(saved?.[key]) && saved[key] >= 0 && saved[key] <= 100) best[key] = saved[key];
    }
  } catch (_) { /* Storage is optional. */ }

  function showRecord() {
    const value = best[slow.checked ? 'slow' : 'normal'];
    get('record').textContent = 'Best warmth: ' + (value ? value + '%' : '—');
  }

  function meter(value) {
    if (value === lastWarmth) return;
    lastWarmth = value;
    get('fill').style.transform = 'scaleX(' + value / 100 + ')';
    get('heatText').textContent = phase === 'open' || phase === 'won' ? value + '%' : '—';
    game.style.setProperty('--spark', String(.3 + .7 * value / 100));
  }

  function say(next, detail) {
    phase = next;
    game.dataset.phase = next;
    const [title, hint, button, view] = lines[next];
    get('line').textContent = title;
    get('detail').textContent = detail ?? hint;
    get('actionText').textContent = button;
    get('view').textContent = view;
    scene.setAttribute('aria-label', button);
    slow.disabled = round !== null;
    lastWarmth = -1;
    if (next !== 'won' && next !== 'open') meter(0);
  }

  function finish(now, result) {
    round = null;
    resultAt = now;
    cancelAnimationFrame(frame);
    if (result.phase === 'won') {
      const mode = slow.checked ? 'slow' : 'normal';
      const record = result.warmth > best[mode];
      best[mode] = Math.max(best[mode], result.warmth);
      try { localStorage.setItem(storageKey, JSON.stringify(best)); } catch (_) {}
      showRecord();
      const quip = result.warmth >= 85 ? 'Prime napping temperature.' :
        result.warmth >= 45 ? 'A respectable bit of toastiness.' : 'Just enough to curl up.';
      say('won', result.warmth + '% warmth. ' + (record ? 'New best. ' : '') + quip);
      meter(result.warmth);
    } else {
      say(result.phase);
    }
  }

  function tick() {
    if (!round) return;
    const now = performance.now();
    const next = phaseAt(round, now);
    if (next === 'late') {
      finish(now, { phase: 'late', warmth: 0 });
      return;
    }
    if (next !== phase) say(next);
    if (next === 'open') meter(warmthAt(round, now));
    frame = requestAnimationFrame(tick);
  }

  function play() {
    const now = performance.now();
    if (round) {
      finish(now, attempt(round, now));
    } else if (now - resultAt >= 180) {
      round = makeRound(now, Math.random, slow.checked);
      tick();
    }
  }

  action.addEventListener('click', play);
  scene.addEventListener('click', play);
  slow.addEventListener('change', showRecord);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && round) {
      round = null;
      cancelAnimationFrame(frame);
      say('idle', 'The human can wait. Tap when you’re ready for another go.');
    }
  });
  showRecord();
}
