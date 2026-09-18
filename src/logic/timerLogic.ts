/** Seconds remaining below which the timer enters its red "panic" state. */
export const FINAL_COUNTDOWN_SECONDS = 5;

/** Formats whole seconds as M:SS for the LED countdown display. */
export function formatCountdown(secondsRemaining: number): string {
  const clamped = Math.max(0, Math.ceil(secondsRemaining));
  const minutes = Math.floor(clamped / 60);
  const seconds = clamped % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

export function isFinalCountdown(secondsRemaining: number): boolean {
  return secondsRemaining > 0 && secondsRemaining <= FINAL_COUNTDOWN_SECONDS;
}

/**
 * Millisecond-precision stopwatch for measuring button holds.
 * Uses Date.now so it keeps counting even if JS frames drop.
 */
export class HoldStopwatch {
  private startedAt: number | null = null;

  start(): void {
    this.startedAt = Date.now();
  }

  /** Stops and returns the elapsed hold in seconds (0 if never started). */
  stop(): number {
    if (this.startedAt === null) return 0;
    const elapsed = (Date.now() - this.startedAt) / 1000;
    this.startedAt = null;
    return elapsed;
  }

  get running(): boolean {
    return this.startedAt !== null;
  }
}
