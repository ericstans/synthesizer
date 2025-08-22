
import { setupMIDI } from './midi.js';
import { Synth } from './synth.js';
// --- Audio context starter (must be defined before MIDI code) ---
let audioStarted = false;
function startAudioContext() {
  if (audioStarted) return;
  audioStarted = true;
  context.resume().then(() => {
    console.log('Audio context resumed');
  });
}

// Utility: MIDI note number to frequency
const midiToFreq = midi => 440 * Math.pow(2, (midi - 69) / 12);

window.addEventListener('DOMContentLoaded', () => {

  // Helper functions to highlight keys
  function highlightKey(midi) {
    const key = document.querySelector(`[data-midi='${midi}']`);
    if (key) {
      const isSharp = key.classList.contains('black-key');
      key.style.background = isSharp ? '#444' : '#eee';
    }
  }
  function unhighlightKey(midi) {
    const key = document.querySelector(`[data-midi='${midi}']`);
    if (key) {
      const isSharp = key.classList.contains('black-key');
      key.style.background = isSharp ? '#222' : '#fff';
    }
  }

  setupMIDI({
    synth,
    envelope: () => envelope,
    waveform: () => waveform,
    filterType: () => filterType,
    filterFreq: () => filterFreq,
    filterQ: () => filterQ,
    startAudioContext,
    midiToFreq,
    onKeyDown: highlightKey,
    onKeyUp: unhighlightKey
  });

  // Simple UI: play note on button press
  const keyboard = document.getElementById('keyboard');
  // 3 octaves: C4 (60) to B6 (83)
  const notes = [
    'C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'
  ];
  const startMidi = 48; // C3
  const endMidi = 83;   // B6

  for (let midi = startMidi; midi <= endMidi; midi++) {
    const noteName = notes[midi % 12];
    const octave = Math.floor(midi / 12) - 1;
    const isSharp = noteName.includes('#');
    const key = document.createElement('div');
    key.className = isSharp ? 'black-key' : 'white-key';
    key.dataset.midi = midi;
    key.title = noteName + octave;
    key.style.display = 'inline-block';
    key.style.position = 'relative';
    key.style.width = isSharp ? '24px' : '40px';
    key.style.height = isSharp ? '120px' : '200px';
    key.style.marginLeft = isSharp ? '-12px' : '0';
    key.style.marginRight = isSharp ? '-12px' : '0';
    key.style.background = isSharp ? '#222' : '#fff';
    key.style.border = '1px solid #000';
    key.style.zIndex = isSharp ? 2 : 1;
    key.style.verticalAlign = 'bottom';
    key.style.cursor = 'pointer';

    // Mouse events
    key.addEventListener('mousedown', e => {
      startAudioContext();
      const midi = parseInt(e.target.dataset.midi);
      const freq = midiToFreq(midi);
      synth.setFilter(filterType, filterFreq, filterQ);
      synth.noteOn(freq, envelope, waveform);
      key.style.background = isSharp ? '#444' : '#eee';
    });
    key.addEventListener('mouseup', e => {
      const midi = parseInt(e.target.dataset.midi);
      const freq = midiToFreq(midi);
      synth.noteOff(freq, envelope.release);
      key.style.background = isSharp ? '#222' : '#fff';
    });

    keyboard.appendChild(key);
  }

  // UI event listeners (same as before)
  waveformSel.addEventListener('change', e => {
    waveform = e.target.value;
  });
  freqSlider.addEventListener('input', e => {
    frequency = parseFloat(e.target.value);
    freqValue.textContent = frequency;
  });
  attackSlider.addEventListener('input', e => {
    envelope.attack = parseFloat(e.target.value);
    attackValue.textContent = envelope.attack;
  });
  decaySlider.addEventListener('input', e => {
    envelope.decay = parseFloat(e.target.value);
    decayValue.textContent = envelope.decay;
  });
  sustainSlider.addEventListener('input', e => {
    envelope.sustain = parseFloat(e.target.value);
    sustainValue.textContent = envelope.sustain;
  });
  releaseSlider.addEventListener('input', e => {
    envelope.release = parseFloat(e.target.value);
    releaseValue.textContent = envelope.release;
  });
  filterTypeSel.addEventListener('change', e => {
    filterType = e.target.value;
  });
  filterFreqSlider.addEventListener('input', e => {
    filterFreq = parseFloat(e.target.value);
    filterFreqValue.textContent = filterFreq;
  });
  filterQSlider.addEventListener('input', e => {
    filterQ = parseFloat(e.target.value);
    filterQValue.textContent = filterQ;
  });
});

const context = new (window.AudioContext || window.webkitAudioContext)();
const synth = new Synth(context);

// Example envelope
let envelope = { attack: 0.1, decay: 0.2, sustain: 0.7, release: 0.5 };
let waveform = 'sine';
let frequency = 440;
let filterType = 'lowpass';
let filterFreq = 1000;
let filterQ = 1;

// Simple UI: play note on button press

window.addEventListener('DOMContentLoaded', () => {
  // UI controls
  const waveformSel = document.getElementById('waveform');
  const freqSlider = document.getElementById('frequency');
  const freqValue = document.getElementById('freqValue');
  const attackSlider = document.getElementById('attack');
  const attackValue = document.getElementById('attackValue');
  const decaySlider = document.getElementById('decay');
  const decayValue = document.getElementById('decayValue');
  const sustainSlider = document.getElementById('sustain');
  const sustainValue = document.getElementById('sustainValue');
  const releaseSlider = document.getElementById('release');
  const releaseValue = document.getElementById('releaseValue');
  const filterTypeSel = document.getElementById('filterType');
  const filterFreqSlider = document.getElementById('filterFreq');
  const filterFreqValue = document.getElementById('filterFreqValue');
  const filterQSlider = document.getElementById('filterQ');
  const filterQValue = document.getElementById('filterQValue');
  let audioStarted = false;

  // Audio context starter
  function startAudioContext() {
    if (!audioStarted && context.state !== 'running') {
      context.resume().then(() => {
        audioStarted = true;
        console.log('AudioContext resumed');
      });
    }
  }

  // Piano keyboard rendering
  const keyboard = document.getElementById('keyboard');
  // 3 octaves: C4 (60) to B6 (83)
  const notes = [
    'C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'
  ];
  const startMidi = 48; // C3
  const endMidi = 83;   // B6
  const midiToFreq = midi => 440 * Math.pow(2, (midi - 69) / 12);

  for (let midi = startMidi; midi <= endMidi; midi++) {
    const noteName = notes[midi % 12];
    const octave = Math.floor(midi / 12) - 1;
    const isSharp = noteName.includes('#');
    const key = document.createElement('div');
    key.className = isSharp ? 'black-key' : 'white-key';
    key.dataset.midi = midi;
    key.title = noteName + octave;
    key.style.display = 'inline-block';
    key.style.position = 'relative';
    key.style.width = isSharp ? '24px' : '40px';
    key.style.height = isSharp ? '120px' : '200px';
    key.style.marginLeft = isSharp ? '-12px' : '0';
    key.style.marginRight = isSharp ? '-12px' : '0';
    key.style.background = isSharp ? '#222' : '#fff';
    key.style.border = '1px solid #000';
    key.style.zIndex = isSharp ? 2 : 1;
    key.style.verticalAlign = 'bottom';
    key.style.cursor = 'pointer';

    // Mouse events
    key.addEventListener('mousedown', e => {
      startAudioContext();
      const midi = parseInt(e.target.dataset.midi);
      const freq = midiToFreq(midi);
      synth.setFilter(filterType, filterFreq, filterQ);
      synth.noteOn(freq, envelope, waveform);
      key.style.background = isSharp ? '#444' : '#eee';
    });
    key.addEventListener('mouseup', e => {
      const midi = parseInt(e.target.dataset.midi);
      const freq = midiToFreq(midi);
      synth.noteOff(freq, envelope.release);
      key.style.background = isSharp ? '#222' : '#fff';
    });

    keyboard.appendChild(key);
  }

  // UI event listeners (same as before)
  waveformSel.addEventListener('change', e => {
    waveform = e.target.value;
  });
  freqSlider.addEventListener('input', e => {
    frequency = parseFloat(e.target.value);
    freqValue.textContent = frequency;
  });
  attackSlider.addEventListener('input', e => {
    envelope.attack = parseFloat(e.target.value);
    attackValue.textContent = envelope.attack;
  });
  decaySlider.addEventListener('input', e => {
    envelope.decay = parseFloat(e.target.value);
    decayValue.textContent = envelope.decay;
  });
  sustainSlider.addEventListener('input', e => {
    envelope.sustain = parseFloat(e.target.value);
    sustainValue.textContent = envelope.sustain;
  });
  releaseSlider.addEventListener('input', e => {
    envelope.release = parseFloat(e.target.value);
    releaseValue.textContent = envelope.release;
  });
  filterTypeSel.addEventListener('change', e => {
    filterType = e.target.value;
  });
  filterFreqSlider.addEventListener('input', e => {
    filterFreq = parseFloat(e.target.value);
    filterFreqValue.textContent = filterFreq;
  });
  filterQSlider.addEventListener('input', e => {
    filterQ = parseFloat(e.target.value);
    filterQValue.textContent = filterQ;
  });
});
