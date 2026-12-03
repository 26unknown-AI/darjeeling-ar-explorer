let audioContext: AudioContext | null = null;
let chordTimer: number | null = null;
let musicEnabled = false;
const activeOscillators = new Set<OscillatorNode>();
const CHORDS = [
  [146.83, 220, 293.66],
  [130.81, 196, 261.63],
  [110, 164.81, 220],
  [123.47, 185, 246.94],
];

function playNextChord(chordIndex: number): void {
  if (!musicEnabled || !audioContext) return;
  const now = audioContext.currentTime;
  const gain = audioContext.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.025, now + 1.4);
  gain.gain.setTargetAtTime(0.0001, now + 5.2, 0.8);
  gain.connect(audioContext.destination);

  CHORDS[chordIndex].forEach((frequency, index) => {
    const oscillator = audioContext!.createOscillator();
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(frequency, now);
    oscillator.detune.setValueAtTime(index === 1 ? -5 : 4, now);
    oscillator.connect(gain);
    oscillator.onended = () => activeOscillators.delete(oscillator);
    activeOscillators.add(oscillator);
    oscillator.start(now);
    oscillator.stop(now + 7);
  });

  chordTimer = window.setTimeout(
    () => playNextChord((chordIndex + 1) % CHORDS.length),
    6500
  );
}

export async function setAmbientMusicEnabled(enabled: boolean): Promise<void> {
  if (!enabled) {
    musicEnabled = false;
    if (chordTimer !== null) window.clearTimeout(chordTimer);
    chordTimer = null;
    activeOscillators.forEach((oscillator) => oscillator.stop());
    activeOscillators.clear();
    return;
  }
  if (musicEnabled) return;
  if (!audioContext) audioContext = new AudioContext();
  await audioContext.resume();
  musicEnabled = true;
  playNextChord(0);
}
