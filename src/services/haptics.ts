import * as Haptics from 'expo-haptics';

/**
 * Central haptics gate. Every vibration in the app goes through here so the
 * settings toggle can silence them all, and failures never propagate.
 */
class HapticsService {
  private enabled = true;

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  light(): void {
    this.fire(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light));
  }

  medium(): void {
    this.fire(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium));
  }

  heavy(): void {
    this.fire(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy));
  }

  success(): void {
    this.fire(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success));
  }

  warning(): void {
    this.fire(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning));
  }

  error(): void {
    this.fire(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error));
  }

  selection(): void {
    this.fire(() => Haptics.selectionAsync());
  }

  private fire(action: () => Promise<void>): void {
    if (!this.enabled) return;
    action().catch(() => {
      // Haptics unsupported on this device; ignore.
    });
  }
}

export const haptics = new HapticsService();
