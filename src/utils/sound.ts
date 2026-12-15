import { GAME_CONFIG } from '../config/gameConfig';

class SoundEngine {
  private audioCtx: AudioContext | null = null;
  private bgmAudio: HTMLAudioElement | null = null;
  private bgmMuted = false;
  private sfxMuted = false;
  private bgmStarted = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.audioCtx) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (Ctx) {
        this.audioCtx = new Ctx();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }
    return this.audioCtx;
  }

  public initBgm() {
    if (typeof window === 'undefined') return;
    if (!this.bgmAudio) {
      const audio = new Audio(GAME_CONFIG.backgroundMusicUrl);
      audio.loop = true;
      audio.volume = 0.32;
      audio.preload = 'auto';
      this.bgmAudio = audio;
    }
  }

  public startBgm() {
    this.initBgm();
    if (!this.bgmAudio) return;
    this.bgmAudio.loop = true;
    this.bgmAudio.muted = this.bgmMuted;
    this.bgmAudio
      .play()
      .then(() => {
        this.bgmStarted = true;
      })
      .catch(() => {
        // Browser autoplay blocked until next user gesture; retry on click
      });
  }

  public pauseBgm() {
    if (this.bgmAudio) {
      this.bgmAudio.pause();
    }
  }

  public setBgmMuted(muted: boolean) {
    this.bgmMuted = muted;
    if (this.bgmAudio) {
      this.bgmAudio.muted = muted;
      if (!muted && !this.bgmStarted) {
        this.startBgm();
      }
    }
  }

  public isBgmMuted(): boolean {
    return this.bgmMuted;
  }

  public setSfxMuted(muted: boolean) {
    this.sfxMuted = muted;
  }

  public isSfxMuted(): boolean {
    return this.sfxMuted;
  }

  public toggleAllMute(mute: boolean) {
    this.setBgmMuted(mute);
    this.setSfxMuted(mute);
  }

  private playTone(freq: number, duration: number, type: OscillatorType = 'sine', gainVal = 0.14, delay = 0) {
    if (this.sfxMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playClick() {
    this.playTone(540, 0.06, 'triangle', 0.08);
  }

  public playSliderTick() {
    this.playTone(680, 0.035, 'sine', 0.04);
  }

  public playCorrect() {
    this.playTone(523.25, 0.14, 'triangle', 0.16, 0);
    this.playTone(659.25, 0.14, 'triangle', 0.16, 0.09);
    this.playTone(783.99, 0.24, 'triangle', 0.18, 0.18);
  }

  public playWrong() {
    this.playTone(240, 0.18, 'sawtooth', 0.09, 0);
    this.playTone(190, 0.25, 'sawtooth', 0.08, 0.14);
  }

  public playBadge() {
    this.playTone(587.33, 0.12, 'sine', 0.15, 0);
    this.playTone(783.99, 0.12, 'sine', 0.15, 0.1);
    this.playTone(987.77, 0.15, 'sine', 0.16, 0.2);
    this.playTone(1174.66, 0.3, 'triangle', 0.18, 0.3);
  }

  public playLevelUp() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.22, 'triangle', 0.16, idx * 0.11);
    });
  }
}

export const soundEngine = new SoundEngine();
