let audio: AudioContext | null = null;
export function unlockWorkoutAudio() {
  try { audio ??= new AudioContext(); void audio.resume().catch(() => undefined); } catch { /* Sound is optional on unsupported browsers. */ }
}
export function workoutSound(kind: 'countdown' | 'go' | 'complete') {
  if (!audio || audio.state !== 'running') return;
  const notes = kind === 'complete' ? [523,659,784] : [kind === 'go' ? 880 : 660];
  notes.forEach((frequency, i) => {
    if (!audio) return;
    const oscillator = audio.createOscillator(), gain = audio.createGain(), start = audio.currentTime+i*.16;
    oscillator.frequency.value = frequency;
    oscillator.connect(gain); gain.connect(audio.destination);
    gain.gain.setValueAtTime(.0001,start); gain.gain.exponentialRampToValueAtTime(.12,start+.01); gain.gain.exponentialRampToValueAtTime(.0001,start+.15);
    oscillator.start(start); oscillator.stop(start+.16);
  });
}