// src/synth.js
import { createOscillator } from './oscillator.js';
import { applyEnvelope, releaseEnvelope } from './envelope.js';
import { createFilter } from './filter.js';

export class Synth {
  constructor(context) {
    this.context = context;
    this.activeNotes = new Map(); // frequency -> { osc, gain, filter }
    this.filterType = 'lowpass';
    this.filterFreq = 1000;
    this.filterQ = 1;
  }

  setFilter(type, frequency, Q) {
    this.filterType = type;
    this.filterFreq = frequency;
    this.filterQ = Q;
  }

  noteOn(frequency, envelope, waveform = 'sine', volume = 0.8) {
    if (this.activeNotes.has(frequency)) return; // already playing
    const osc = createOscillator(this.context, waveform, frequency);
    const gain = this.context.createGain();
    const filter = createFilter(this.context, this.filterType, this.filterFreq, this.filterQ);
    gain.gain.value = 0;
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.context.destination);
    osc.start();
    applyEnvelope(this.context, gain, envelope);
    // Set the target volume after envelope attack
    setTimeout(() => {
      gain.gain.value = volume;
    }, (envelope.attack || 0.1) * 1000);
    this.activeNotes.set(frequency, { osc, gain, filter });
  }

  noteOff(frequency, release = 0.5) {
    const note = this.activeNotes.get(frequency);
    if (!note) return;
    releaseEnvelope(this.context, note.gain, release);
    setTimeout(() => {
      note.osc.stop();
      note.osc.disconnect();
      note.filter.disconnect();
      note.gain.disconnect();
      this.activeNotes.delete(frequency);
    }, release * 1000);
  }
}
