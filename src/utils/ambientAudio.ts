/**
 * Trilha sonora ambiente suave (fallback via Web Audio API).
 * Usada automaticamente apenas quando `MUSICA_URL` ainda estiver vazio
 * ou não puder ser carregado, garantindo uma experiência funcional
 * até que o arquivo .mp3 personalizado seja configurado.
 */
class RunwayAmbientSynth {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private intervalId: number | null = null;
  private step = 0;

  // Progressão suave estilo passarela minimalista (Cmaj9 -> Am9 -> Fmaj7 -> G6)
  private readonly chords: number[][] = [
    [130.81, 196.0, 246.94, 293.66, 329.63],
    [110.0, 164.81, 220.0, 246.94, 329.63],
    [87.31, 174.61, 220.0, 261.63, 329.63],
    [98.0, 196.0, 246.94, 293.66, 329.63],
  ];

  public start(): void {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    if (this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.11, now, 0.4);
    }

    this.playChord();
    if (this.intervalId !== null) {
      window.clearInterval(this.intervalId);
    }
    this.intervalId = window.setInterval(() => this.playChord(), 4200);
  }

  public stop(): void {
    if (this.intervalId !== null) {
      window.clearInterval(this.intervalId);
      this.intervalId = null;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.0001, now, 0.25);
    }
  }

  private playChord(): void {
    if (!this.ctx || !this.masterGain) return;

    const chord = this.chords[this.step % this.chords.length];
    this.step += 1;
    const now = this.ctx.currentTime;

    chord.forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const noteGain = this.ctx.createGain();

      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(640, now);

      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.linearRampToValueAtTime(idx === 0 ? 0.28 : 0.14, now + 1.1);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 4.4);

      osc.connect(filter);
      filter.connect(noteGain);
      noteGain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + 4.5);
    });
  }
}

export const ambientSynth = new RunwayAmbientSynth();
