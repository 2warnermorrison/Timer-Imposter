import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '../components/Card';
import { FadeSlideIn } from '../components/FadeSlideIn';
import { GradientBackground } from '../components/GradientBackground';
import { NeonButton } from '../components/NeonButton';
import { ScreenHeader } from '../components/ScreenHeader';
import { SegmentedControl } from '../components/SegmentedControl';
import { Stepper } from '../components/Stepper';
import { ToggleRow } from '../components/ToggleRow';
import { STORAGE_KEYS, loadJson } from '../services/storage';
import { useGame } from '../state/GameContext';
import { useStrings } from '../state/SettingsContext';
import { spacing } from '../theme';
import {
  DEFAULT_CONFIG,
  Difficulty,
  GameConfig,
  ImpostorTimeMode,
  MAX_HOLD_TIME,
  MAX_IMPOSTORS,
  MAX_PLAYERS,
  MIN_HOLD_TIME,
  MIN_IMPOSTORS,
  MIN_PLAYERS,
  ROUND_OPTIONS,
  RoundCount,
} from '../types/game';
import { Nav } from '../navigation/types';

export function CreateGameScreen() {
  const navigation = useNavigation<Nav>();
  const { t } = useStrings();
  const { configure, startGame } = useGame();
  const [config, setConfig] = useState<GameConfig>(DEFAULT_CONFIG);

  // Restore the host's last game setup.
  useEffect(() => {
    let mounted = true;
    loadJson(STORAGE_KEYS.lastConfig, DEFAULT_CONFIG).then((stored) => {
      if (mounted) setConfig(stored);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const patch = (partial: Partial<GameConfig>) =>
    setConfig((prev) => {
      const next = { ...prev, ...partial };
      // Never allow impostors to reach player count.
      next.impostorCount = Math.min(next.impostorCount, Math.max(1, next.playerCount - 1), 3);
      return next;
    });

  const goToPlayerSetup = () => {
    configure(config);
    navigation.navigate('PlayerSetup');
  };

  const quickStart = () => {
    configure(config);
    const names = Array.from({ length: config.playerCount }, (_, i) =>
      t('playerNamePlaceholder', { n: i + 1 })
    );
    startGame(names);
    navigation.navigate('RoleReveal');
  };

  const maxImpostors = Math.min(MAX_IMPOSTORS, Math.max(1, config.playerCount - 1));

  return (
    <GradientBackground>
      <SafeAreaView style={styles.safe}>
        <ScreenHeader title={t('createGame')} onBack={() => navigation.goBack()} />
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <FadeSlideIn>
            <Card>
              <Stepper
                label={t('numberOfPlayers')}
                value={config.playerCount}
                min={MIN_PLAYERS}
                max={MAX_PLAYERS}
                onChange={(playerCount) => patch({ playerCount })}
              />
              <Stepper
                label={t('numberOfImpostors')}
                value={config.impostorCount}
                min={MIN_IMPOSTORS}
                max={maxImpostors}
                onChange={(impostorCount) => patch({ impostorCount })}
              />
            </Card>
          </FadeSlideIn>

          <FadeSlideIn delay={80}>
            <Card>
              <Stepper
                label={t('normalHoldTime')}
                value={config.normalHoldTime}
                displayValue={`${config.normalHoldTime.toFixed(1)}${t('secondsSuffix')}`}
                min={MIN_HOLD_TIME}
                max={MAX_HOLD_TIME}
                step={0.5}
                onChange={(normalHoldTime) => patch({ normalHoldTime })}
              />
              <SegmentedControl<ImpostorTimeMode>
                label={t('impostorHoldTime')}
                value={config.impostorTimeMode}
                options={[
                  { value: 'random', label: t('random') },
                  { value: 'manual', label: t('manual') },
                ]}
                onChange={(impostorTimeMode) => patch({ impostorTimeMode })}
              />
              {config.impostorTimeMode === 'manual' ? (
                <Stepper
                  label={t('impostorHoldTime')}
                  value={config.manualImpostorHoldTime}
                  displayValue={`${config.manualImpostorHoldTime.toFixed(1)}${t('secondsSuffix')}`}
                  min={0.5}
                  max={MAX_HOLD_TIME}
                  step={0.1}
                  onChange={(manualImpostorHoldTime) => patch({ manualImpostorHoldTime })}
                />
              ) : (
                <SegmentedControl<Difficulty>
                  label={t('difficulty')}
                  value={config.difficulty}
                  options={[
                    { value: 'easy', label: t('easy') },
                    { value: 'medium', label: t('medium') },
                    { value: 'hard', label: t('hard') },
                    { value: 'extreme', label: t('extreme') },
                  ]}
                  onChange={(difficulty) => patch({ difficulty })}
                />
              )}
              <SegmentedControl<RoundCount>
                label={t('rounds')}
                value={config.rounds}
                options={ROUND_OPTIONS.map((value) => ({ value, label: String(value) }))}
                onChange={(rounds) => patch({ rounds })}
              />
            </Card>
          </FadeSlideIn>

          <FadeSlideIn delay={160}>
            <Card>
              <ToggleRow
                label={t('enableSounds')}
                value={config.soundsEnabled}
                onChange={(soundsEnabled) => patch({ soundsEnabled })}
              />
              <ToggleRow
                label={t('enableVibrations')}
                value={config.vibrationsEnabled}
                onChange={(vibrationsEnabled) => patch({ vibrationsEnabled })}
              />
            </Card>
          </FadeSlideIn>

          <FadeSlideIn delay={240}>
            <View style={styles.actions}>
              <NeonButton title={t('setUpPlayers')} onPress={goToPlayerSetup} />
              <NeonButton title={t('quickStart')} variant="ghost" onPress={quickStart} />
            </View>
          </FadeSlideIn>
        </ScrollView>
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
    paddingTop: spacing.sm,
    gap: spacing.md,
  },
  actions: {
    gap: spacing.md,
    marginTop: spacing.sm,
  },
});
