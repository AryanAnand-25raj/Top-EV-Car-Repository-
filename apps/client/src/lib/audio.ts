/**
 * Subtle synthesized electric-motor ambient bed unlocked strictly after an
 * explicit user gesture (clicking the Start button or Audio toggle).
 */
class AmbientAudioController {
  private ctx: AudioContext | null = null;
  private gainNode: GainNode | null = null;
  private oscPrimary: OscillatorNode | null = null;
  private oscHarmonic: OscillatorNode | null = null;
  private active = false;

  enable(): boolean {
    if (typeof window === 'undefined') return false;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return false;

    try {
      if (!this.ctx) {
        this.ctx = new AudioCtx();
        this.gainNode = this.ctx.createGain();
        this.gainNode.gain.value = 0.0001;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 240;

        this.oscPrimary = this.ctx.createOscillator();
        this.oscPrimary.type = 'sine';
        this.oscPrimary.frequency.value = 72;

        this.oscHarmonic = this.ctx.createOscillator();
        this.oscHarmonic.type = 'triangle';
        this.oscHarmonic.frequency.value = 144;

        this.oscPrimary.connect(filter);
        this.oscHarmonic.connect(filter);
        filter.connect(this.gainNode);
        this.gainNode.connect(this.ctx.destination);

        this.oscPrimary.start();
        this.oscHarmonic.start();
      }

      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }

      if (this.gainNode) {
        this.gainNode.gain.setTargetAtTime(0.028, this.ctx.currentTime, 0.25);
      }

      this.active = true;
      this.pulse(true);
      return true;
    } catch {
      return false;
    }
  }

  // Short motor swell for a panel opening or a change of car.
  pulse(forward = true): void {
    if (!this.active || !this.ctx || !this.gainNode) return;
    const t = this.ctx.currentTime;
    const motor = this.ctx.createOscillator();
    const envelope = this.ctx.createGain();
    motor.frequency.setValueAtTime(forward ? 110 : 295, t);
    motor.frequency.exponentialRampToValueAtTime(forward ? 295 : 110, t + .23);
    envelope.gain.setValueAtTime(0,t);
    envelope.gain.linearRampToValueAtTime(1.2,t+.025);
    envelope.gain.exponentialRampToValueAtTime(.001,t+.33);
    motor.connect(envelope).connect(this.gainNode);
    motor.start(t);
    motor.stop(t+.35);
  }

  disable(): void {
    if (this.ctx && this.gainNode) {
      this.gainNode.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.15);
    }
    this.active = false;
  }

  isEnabled(): boolean {
    return this.active;
  }

  dispose(): void {
    try {
      this.oscPrimary?.stop();
      this.oscHarmonic?.stop();
      void this.ctx?.close();
    } catch {
      // Ignore cleanup errors on already-closed contexts.
    }
    this.ctx = null;
    this.gainNode = null;
    this.oscPrimary = null;
    this.oscHarmonic = null;
    this.active = false;
  }
}

export const ambientAudio = new AmbientAudioController();
