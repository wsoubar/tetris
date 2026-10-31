import type { GameEvent } from '../game/types';

type Note = readonly [frequency: number, offset: number, duration: number];
const melodies: Record<GameEvent, readonly Note[]> = {
  move: [[170, 0, .025]],
  rotate: [[370, 0, .045], [510, .025, .055]],
  lock: [[125, 0, .08], [85, .025, .09]],
  clear: [[523.25, 0, .1], [659.25, .065, .1], [783.99, .13, .15]],
  tetris: [[523.25, 0, .1], [659.25, .07, .1], [783.99, .14, .1], [1046.5, .21, .24]],
  level: [[659.25, 0, .12], [783.99, .1, .12], [1046.5, .2, .25]],
  over: [[392, 0, .18], [329.63, .16, .18], [261.63, .32, .18], [196, .48, .35]],
  drop: [[240, 0, .04], [120, .035, .1]],
  hold: [[440, 0, .06], [330, .045, .08]],
};

/** The context is created/resumed exclusively by unlock(), called from a user gesture. */
export class AudioManager {
  private context: AudioContext | null = null;
  private enabled = true;
  private lastMove = -Infinity;
  private voices = new Set<OscillatorNode>();

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) {
      for (const voice of this.voices) {
        try { voice.stop(); } catch { /* Already finished. */ }
      }
      this.voices.clear();
    }
  }

  unlock(): void {
    if (!this.enabled) return;
    try {
      if (!this.context) {
        if (typeof window === 'undefined') return;
        const Constructor = window.AudioContext ??
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Constructor) return;
        this.context = new Constructor();
      }
      if (this.context.state === 'suspended') void this.context.resume().catch(() => {});
    } catch { /* Audio is optional, including browsers without Web Audio. */ }
  }

  play(event: GameEvent): void {
    const context = this.context;
    if (!this.enabled || !context || context.state !== 'running') return;
    const now = context.currentTime;
    if (event === 'move') {
      if (now - this.lastMove < .075) return;
      this.lastMove = now;
    }
    try {
      for (const [frequency, offset, duration] of melodies[event]) {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        const start = now + offset;
        oscillator.type = event === 'lock' || event === 'drop' ? 'triangle' : 'sine';
        oscillator.frequency.setValueAtTime(frequency, start);
        if (event === 'drop') oscillator.frequency.exponentialRampToValueAtTime(frequency / 2, start + duration);
        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(event === 'move' ? .025 : .075, start + .005);
        gain.gain.exponentialRampToValueAtTime(.0001, start + duration);
        oscillator.connect(gain);
        gain.connect(context.destination);
        this.voices.add(oscillator);
        oscillator.onended = () => {
          this.voices.delete(oscillator);
          oscillator.disconnect();
          gain.disconnect();
        };
        oscillator.start(start);
        oscillator.stop(start + duration + .01);
      }
    } catch { /* Failed audio playback must not affect input or the game loop. */ }
  }

  dispose(): void {
    this.setEnabled(false);
    const context = this.context;
    this.context = null;
    if (context && context.state !== 'closed') void context.close().catch(() => {});
  }
}
