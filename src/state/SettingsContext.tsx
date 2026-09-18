import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Language, StringTable, TABLES, interpolate } from '../i18n/strings';
import { haptics } from '../services/haptics';
import { soundManager } from '../services/SoundManager';
import { STORAGE_KEYS, loadJson, saveJson } from '../services/storage';
import { Theme, darkTheme, lightTheme } from '../theme';

export interface Settings {
  darkMode: boolean;
  musicVolume: number;
  soundEffects: boolean;
  vibration: boolean;
  language: Language;
}

const DEFAULT_SETTINGS: Settings = {
  darkMode: true,
  musicVolume: 0.4,
  soundEffects: true,
  vibration: true,
  language: 'en',
};

interface SettingsContextValue {
  settings: Settings;
  theme: Theme;
  strings: StringTable;
  t: (key: keyof StringTable, params?: Record<string, string | number>) => string;
  updateSettings: (patch: Partial<Settings>) => void;
  ready: boolean;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const stored = await loadJson(STORAGE_KEYS.settings, DEFAULT_SETTINGS);
      await soundManager.init();
      if (!mounted) return;
      setSettings(stored);
      setReady(true);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // Push the current settings into the sound/haptics services whenever they
  // change so every corner of the app respects them immediately.
  useEffect(() => {
    soundManager.setEnabled(settings.soundEffects);
    soundManager.setMusicVolume(ready ? settings.musicVolume : 0);
    haptics.setEnabled(settings.vibration);
  }, [settings, ready]);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      void saveJson(STORAGE_KEYS.settings, next);
      return next;
    });
  }, []);

  const value = useMemo<SettingsContextValue>(() => {
    const strings = TABLES[settings.language];
    return {
      settings,
      theme: settings.darkMode ? darkTheme : lightTheme,
      strings,
      t: (key, params) => interpolate(strings[key], params),
      updateSettings,
      ready,
    };
  }, [settings, updateSettings, ready]);

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider');
  return ctx;
}

export function useTheme(): Theme {
  return useSettings().theme;
}

export function useStrings() {
  const { strings, t } = useSettings();
  return { strings, t };
}
