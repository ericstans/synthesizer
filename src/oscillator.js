// src/oscillator.js
export function createOscillator(context, type = 'sine', frequency = 440) {
  const osc = context.createOscillator();
  osc.type = type;
  osc.frequency.value = frequency;
  return osc;
}
