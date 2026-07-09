import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FadeSlideIn } from '../components/FadeSlideIn';
import { GradientBackground } from '../components/GradientBackground';
import { NeonButton } from '../components/NeonButton';
import { averageHoldTime, formatHoldTime } from '../logic/gameLogic';
import { haptics } from '../services/haptics';
import { soundManager } from '../services/SoundManager';
import { useGame } from '../state/GameContext';
import { useStats } from '../state/StatsContext';
import { useStrings, useTheme } from '../state/SettingsContext';
import { spacing, typography } from '../theme';
import { Nav } from '../navigation/types';

const SUSPENSE_MS = 1600;

/**
 * The dramatic finale: a beat of suspense, then the impostor's name, their
 * secret time versus what they actually held, and the win/lose banner.
 */
export function RevealScreen() {
  const navigation = useNavigation<Nav>();
  const { colors } = useTheme();
  const { t } = useStrings();
  const { state, playAgain, reset } = useGame();
  const { recordGame } = useStats();
  const [revealed, setRevealed] = useState(false);
  const nameScale = useRef(new Animated.Value(0.2)).current;
  const recorded = useRef(false);

  const result = state.result;
  const impostors = state.players.filter((p) => p.isImpostor);
  const crewWon = result?.outcome === 'crewWins';

  // Autosave statistics exactly once per game.
  useEffect(() => {
    if (!result || recorded.current) return;
    recorded.current = true;
    recordGame(state.players, state.votes, result, state.config.difficulty);
  }, [result, state.players, state.votes, state.config.difficulty, recordGame]);

  // Hold the suspense, then slam the name in with sound and haptics.
  useEffect(() => {
    const timeout = setTimeout(() => {
      setRevealed(true);
      soundManager.play(crewWon ? 'victory' : 'defeat');
      if (crewWon) haptics.success();
      else haptics.error();
      Animated.spring(nameScale, {
        toValue: 1,
        useNativeDriver: true,
        speed: 10,
        bounciness: 16,
      }).start();
    }, SUSPENSE_MS);
    return () => clearTimeout(timeout);
  }, [crewWon, nameScale]);

  if (!result) return <GradientBackground>{null}</GradientBackground>;

  const impostorAverages = impostors
    .map((p) => averageHoldTime(p))
    .filter((avg): avg is number => avg !== null);
  const actualAverage =
    impostorAverages.length > 0
      ? impostorAverages.reduce((s, v) => s + v, 0) / impostorAverages.length
      : null;

  const again = () => {
    playAgain();
    navigation.replace('RoleReveal');
  };

  const home = () => {
    reset();
    navigation.popToTop();
  };

  return (
    <GradientBackground>
      <SafeAreaView style={styles.safe}>
        <View style={styles.center}>
          <FadeSlideIn distance={-14}>
            <Text style={[typography.heading, styles.centerText, { color: colors.textDim }]}>
              {impostors.length > 1 ? t('theImpostorsWere') : t('theImpostorWas')}
            </Text>
          </FadeSlideIn>

          <Animated.View style={{ transform: [{ scale: nameScale }], opacity: revealed ? 1 : 0 }}>
            <Text
              style={[
                typography.title,
                styles.impostorName,
                { color: colors.danger, textShadowColor: colors.dangerGlow },
              ]}
            >
              {impostors.map((p) => p.name).join('  ·  ')}
            </Text>
          </Animated.View>

          {revealed ? (
            <>
              <FadeSlideIn delay={250} style={styles.times}>
                <View style={styles.timeBlock}>
                  <Text style={[typography.caption, { color: colors.textDim }]}>
                    {t('assignedHoldTime')}
                  </Text>
                  <Text style={[styles.timeValue, { color: colors.text }]}>
                    {formatHoldTime(impostors[0]?.assignedHoldTime ?? 0)} {t('seconds')}
                  </Text>
                </View>
                <View style={styles.timeBlock}>
                  <Text style={[typography.caption, { color: colors.textDim }]}>
                    {t('actualAverage')}
                  </Text>
                  <Text style={[styles.timeValue, { color: colors.text }]}>
                    {actualAverage === null
                      ? t('noHold')
                      : `${formatHoldTime(actualAverage)} ${t('seconds')}`}
                  </Text>
                </View>
              </FadeSlideIn>

              <FadeSlideIn delay={500}>
                <View style={styles.outcome}>
                  <Text
                    style={[
                      typography.title,
                      styles.centerText,
                      {
                        color: crewWon ? colors.neon : colors.danger,
                        textShadowColor: crewWon ? colors.neonGlow : colors.dangerGlow,
                        textShadowRadius: 22,
                        textShadowOffset: { width: 0, height: 0 },
                      },
                    ]}
                  >
                    {crewWon ? t('crewWins') : t('impostorWins')}
                  </Text>
                  <Text style={[typography.body, styles.centerText, { color: colors.textDim }]}>
                    {crewWon ? t('crewWinsSubtitle') : t('impostorWinsSubtitle')}
                  </Text>
                </View>
              </FadeSlideIn>
            </>
          ) : null}
        </View>

        {revealed ? (
          <FadeSlideIn delay={800} style={styles.actions}>
            <NeonButton title={t('playAgain')} onPress={again} />
            <NeonButton title={t('backToHome')} variant="ghost" onPress={home} />
          </FadeSlideIn>
        ) : null}
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    padding: spacing.lg,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
  },
  centerText: {
    textAlign: 'center',
  },
  impostorName: {
    textAlign: 'center',
    fontSize: 46,
    textShadowRadius: 26,
    textShadowOffset: { width: 0, height: 0 },
  },
  times: {
    flexDirection: 'row',
    gap: spacing.xl,
    marginTop: spacing.sm,
  },
  timeBlock: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  timeValue: {
    fontSize: 20,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  outcome: {
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  actions: {
    gap: spacing.md,
    paddingBottom: spacing.md,
  },
});
