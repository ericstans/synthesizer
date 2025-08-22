// src/filter.js
export function createFilter(context, type = 'lowpass', frequency = 1000, Q = 1) {
  const filter = context.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = frequency;
  filter.Q.value = Q;
  return filter;
}
