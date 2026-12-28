let ctx;
export function unlock() { try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state !== 'running') ctx.resume(); } catch (e) { /* 沒有聲音也能操作 */ } }
export function beep() {
  if (!ctx || ctx.state !== 'running') return;
  for (const d of [0, .25, .5]) { const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + d; o.frequency.value = 2800; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.06, t + .01); g.gain.setValueAtTime(.06, t + .12); g.gain.linearRampToValueAtTime(0, t + .14); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + .15); }
}
