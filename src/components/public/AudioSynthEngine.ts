/**
 * Moteur audio de démonstration intégré (Web Audio API).
 * Produit une ambiance musicale douce (accords Rhodes / nappe chill filtrée)
 * lorsqu'aucun serveur AzuraCast/Icecast externe n'est encore connecté,
 * afin que les débutants puissent tester immédiatement le lecteur et l'anti-écho.
 */
export class DemoRadioAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private chordTimer: ReturnType<typeof setInterval> | null = null;
  private chordStep = 0;
  private volume = 0.7;
  private running = false;

  // Progression d'accords chaleureuse (Fmaj7 -> Em7 -> Dm7 -> Cmaj7) en Hz
  private readonly chords: number[][] = [
    [174.61, 220.0, 261.63, 329.63], // Fmaj7
    [164.81, 196.0, 246.94, 293.66], // Em7
    [146.83, 174.61, 220.0, 261.63], // Dm7
    [130.81, 164.81, 196.0, 246.94], // Cmaj7
  ];

  public start(initialVolume: number): boolean {
    if (this.running) return true;
    if (typeof window === "undefined") return false;

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return false;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.filter = this.ctx.createBiquadFilter();

    this.filter.type = "lowpass";
    this.filter.frequency.value = 950;
    this.filter.Q.value = 0.7;

    this.volume = initialVolume;
    this.masterGain.gain.setValueAtTime(0.001, this.ctx.currentTime);
    this.masterGain.gain.exponentialRampToValueAtTime(
      Math.max(0.001, this.volume * 0.16),
      this.ctx.currentTime + 0.6
    );

    this.filter.connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);

    this.playWarmChord();
    this.chordTimer = setInterval(() => {
      this.playWarmChord();
    }, 3600);

    this.running = true;
    return true;
  }

  private playWarmChord(): void {
    if (!this.ctx || !this.filter || !this.running) return;
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }

    const now = this.ctx.currentTime;
    const notes = this.chords[this.chordStep % this.chords.length];
    this.chordStep++;

    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.filter) return;
      const osc = this.ctx.createOscillator();
      const noteGain = this.ctx.createGain();

      osc.type = idx === 0 ? "sine" : "triangle";
      osc.frequency.setValueAtTime(freq, now);
      // Légère chaleur analogique
      osc.detune.setValueAtTime((idx - 1.5) * 4, now);

      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.linearRampToValueAtTime(idx === 0 ? 0.34 : 0.18, now + 0.35);
      noteGain.gain.exponentialRampToValueAtTime(0.0008, now + 3.45);

      osc.connect(noteGain);
      noteGain.connect(this.filter);

      osc.start(now);
      osc.stop(now + 3.5);
    });
  }

  public setVolume(vol: number): void {
    this.volume = vol;
    if (this.ctx && this.masterGain) {
      const target = Math.max(0.0001, vol * 0.16);
      this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.08);
    }
  }

  public stop(): void {
    this.running = false;
    if (this.chordTimer) {
      clearInterval(this.chordTimer);
      this.chordTimer = null;
    }
    if (this.ctx) {
      try {
        void this.ctx.close();
      } catch {
        // ignore
      }
      this.ctx = null;
    }
    this.masterGain = null;
    this.filter = null;
  }
}
