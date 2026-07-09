import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Thin JSON wrapper around AsyncStorage. Every call is guarded so a storage
 * failure can never crash the game — worst case we fall back to defaults.
 */
export async function loadJson<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (raw === null) return fallback;
    return { ...fallback, ...JSON.parse(raw) };
  } catch {
    return fallback;
  }
}

export async function saveJson(key: string, value: unknown): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Non-fatal: stats/settings just won't persist this time.
  }
}

export async function removeKey(key: string): Promise<void> {
  try {
    await AsyncStorage.removeItem(key);
  } catch {
    // Non-fatal.
  }
}

export const STORAGE_KEYS = {
  settings: '@timerImpostor/settings',
  statistics: '@timerImpostor/statistics',
  lastConfig: '@timerImpostor/lastConfig',
  lastPlayerNames: '@timerImpostor/lastPlayerNames',
} as const;
