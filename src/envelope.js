// src/envelope.js
export function applyEnvelope(context, gainNode, { attack = 0.1, decay = 0.2, sustain = 0.7, release = 0.5 }, time) {
  const now = time || context.currentTime;
  gainNode.gain.cancelScheduledValues(now);
  gainNode.gain.setValueAtTime(0, now);
  gainNode.gain.linearRampToValueAtTime(1, now + attack);
  gainNode.gain.linearRampToValueAtTime(sustain, now + attack + decay);
  // Release phase should be triggered separately
}

export function releaseEnvelope(context, gainNode, release = 0.5, time) {
  const now = time || context.currentTime;
  gainNode.gain.cancelScheduledValues(now);
  gainNode.gain.setValueAtTime(gainNode.gain.value, now);
  gainNode.gain.linearRampToValueAtTime(0, now + release);
}
