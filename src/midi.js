// src/midi.js
// Handles MIDI input and routes to the synth

export function setupMIDI({ synth, envelope, waveform, filterType, filterFreq, filterQ, startAudioContext, midiToFreq, onKeyDown, onKeyUp, getVolume }) {
  if (!navigator.requestMIDIAccess) {
    console.warn('Web MIDI API not supported in this browser.');
    return;
  }
  navigator.requestMIDIAccess().then(midiAccess => {
    function handleMIDIMessage(msg) {
      const [status, data1, data2] = msg.data;
      const command = status & 0xf0;
      if (command === 0x90 && data2 > 0) { // note on
        startAudioContext();
        const freq = midiToFreq(data1);
        synth.setFilter(filterType(), filterFreq(), filterQ());
        const volume = getVolume ? getVolume() : 0.8;
        synth.noteOn(freq, envelope(), waveform(), volume);
        if (onKeyDown) onKeyDown(data1);
      } else if ((command === 0x80) || (command === 0x90 && data2 === 0)) { // note off
        const freq = midiToFreq(data1);
        synth.noteOff(freq, envelope().release);
        if (onKeyUp) onKeyUp(data1);
      }
    }
    for (let input of midiAccess.inputs.values()) {
      input.onmidimessage = handleMIDIMessage;
    }
    midiAccess.onstatechange = () => {
      for (let input of midiAccess.inputs.values()) {
        if (!input.onmidimessage) {
          input.onmidimessage = handleMIDIMessage;
        }
      }
    };
  }, err => {
    console.warn('MIDI not available', err);
  });
}
