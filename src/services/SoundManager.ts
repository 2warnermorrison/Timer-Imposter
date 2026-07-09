import { AudioPlayer, createAudioPlayer, setAudioModeAsync } from 'expo-audio';

export type SoundName =
  | 'click'
  | 'release'
  | 'tick'
  | 'heartbeat'
  | 'buzzer'
  | 'victory'
  | 'defeat'
  | 'correct'
  | 'wrong'
  | 'menu';

const SOURCES: Record<SoundName, number> = {
  click: require('../../assets/sounds/click.wav'),
  release: require('../../assets/sounds/release.wav'),
  tick: require('../../assets/sounds/tick.wav'),
  heartbeat: require('../../assets/sounds/heartbeat.wav'),
  buzzer: require('../../assets/sounds/buzzer.wav'),
  victory: require('../../assets/sounds/victory.wav'),
  defeat: require('../../assets/sounds/defeat.wav'),
  correct: require('../../assets/sounds/correct.wav'),
  wrong: require('../../assets/sounds/wrong.wav'),
  menu: require('../../assets/sounds/menu.wav'),
};

/**
 * Preloads one player per effect and replays from the start on demand.
 * All failures are swallowed: audio problems must never break gameplay.
 */
class SoundManager {
  private players = new Map<SoundName, AudioPlayer>();
  private music: AudioPlayer | null = null;
  private musicVolume = 0.5;
  private enabled = true;
  private volume = 1;
  private initialized = false;

  async init(): Promise<void> {
    if (this.initialized) return;
    this.initialized = true;
    try {
      await setAudioModeAsync({ playsInSilentMode: true });
      for (const [name, source] of Object.entries(SOURCES) as [SoundName, number][]) {
        this.players.set(name, createAudioPlayer(source));
      }
      this.music = createAudioPlayer(require('../../assets/sounds/music.wav'));
      this.music.loop = true;
      this.applyMusicVolume();
    } catch {
      // Sounds unavailable; the game continues silently.
    }
  }

  /** Sets the ambient music level (0 stops playback entirely). */
  setMusicVolume(volume: number): void {
    this.musicVolume = Math.max(0, Math.min(1, volume));
    this.applyMusicVolume();
  }

  private applyMusicVolume(): void {
    if (!this.music) return;
    try {
      if (this.musicVolume === 0) {
        this.music.pause();
      } else {
        this.music.volume = this.musicVolume * 0.6;
        if (!this.music.playing) this.music.play();
      }
    } catch {
      // Ignore.
    }
  }

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  setVolume(volume: number): void {
    this.volume = Math.max(0, Math.min(1, volume));
  }

  play(name: SoundName): void {
    if (!this.enabled || this.volume === 0) return;
    const player = this.players.get(name);
    if (!player) return;
    try {
      player.volume = this.volume;
      void player.seekTo(0);
      player.play();
    } catch {
      // Ignore playback failures.
    }
  }

  stop(name: SoundName): void {
    const player = this.players.get(name);
    if (!player) return;
    try {
      player.pause();
      void player.seekTo(0);
    } catch {
      // Ignore.
    }
  }
}

export const soundManager = new SoundManager();
