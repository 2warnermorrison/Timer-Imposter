import { useNavigation } from '@react-navigation/native';
import { useKeepAwake } from 'expo-keep-awake';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FadeSlideIn } from '../components/FadeSlideIn';
import { GradientBackground } from '../components/GradientBackground';
import { HoldButton } from '../components/HoldButton';
import { LEDTimer } from '../components/LEDTimer';
import { NeonButton } from '../components/NeonButton';
import { computeRoundSeconds } from '../logic/gameLogic';
import { FINAL_COUNTDOWN_SECONDS } from '../logic/timerLogic';
import { haptics } from '../services/haptics';
import { soundManager } from '../services/SoundManager';
import { useGame } from '../state/GameContext';
import { useSettings, useStrings, useTheme } from '../state/SettingsContext';
import { spacing, typography } from '../theme';
import { Nav } from '../navigation/types';

/**
 * The table screen: LED countdown on top, the giant hold button in the
 * middle, and the current player's name. Runs the whole timed phase,
 * including the final-seconds panic state and the TIME'S UP blast.
 */
export function GameplayScreen() {
  useKeepAwake();
  const navigation = useNavigation<Nav>();
  const { colors } = useTheme();
  const { t } = useStrings();
  const { settings } = useSettings();
  const { state, recordHold, timeUp } = useGame();
  const { config } = state;

  const totalSeconds = computeRoundSeconds(config.playerCount, config.normalHoldTime) * config.rounds;
  const [started, setStarted] = useState(false);
  const [secondsRemaining, setSecondsRemaining] = useState(totalSeconds);
  const [showTimesUp, setShowTimesUp] = useState(false);

  const endTimeRef = useRef(0);
  const lastWholeSecond = useRef(totalSeconds);
  const flash = useRef(new Animated.Value(0)).current;
  const timesUpScale = useRef(new Animated.Value(0.3)).current;

  // Honor this game's own sound/vibration switches while the table screen
  // is up, then hand control back to the global settings.
  useEffect(() => {
    soundManager.setEnabled(settings.soundEffects && config.soundsEnabled);
    haptics.setEnabled(settings.vibration && config.vibrationsEnabled);
    return () => {
      soundManager.setEnabled(settings.soundEffects);
      haptics.setEnabled(settings.vibration);
    };
  }, [settings.soundEffects, settings.vibration, config.soundsEnabled, config.vibrationsEnabled]);

  // Millisecond-accurate countdown driven off a wall-clock end time.
  useEffect(() => {
    if (!started || showTimesUp) return;
    const interval = setInterval(() => {
      const remaining = Math.max(0, (endTimeRef.current - Date.now()) / 1000);
      setSecondsRemaining(remaining);

      const whole = Math.ceil(remaining);
      if (whole !== lastWholeSecond.current) {
        lastWholeSecond.current = whole;
        if (whole > 0 && whole <= FINAL_COUNTDOWN_SECONDS) {
          soundManager.play('heartbeat');
          haptics.heavy();
        } else if (whole > 0) {
          soundManager.play('tick');
        }
      }
      if (remaining <= 0) {
        timeUp();
      }
    }, 100);
    return () => clearInterval(interval);
  }, [started, showTimesUp, timeUp]);

  // All players done (or clock hit zero) → TIME'S UP blast, then results.
  useEffect(() => {
    if (state.phase !== 'results' || showTimesUp) return;
    setShowTimesUp(true);
    soundManager.play('buzzer');
    haptics.error();

    Animated.parallel([
      Animated.sequence([
        Animated.timing(flash, { toValue: 1, duration: 80, useNativeDriver: true }),
        Animated.timing(flash, { toValue: 0, duration: 220, useNativeDriver: true }),
        Animated.timing(flash, { toValue: 0.8, duration: 80, useNativeDriver: true }),
        Animated.timing(flash, { toValue: 0, duration: 320, useNativeDriver: true }),
      ]),
      Animated.spring(timesUpScale, {
        toValue: 1,
        useNativeDriver: true,
        speed: 14,
        bounciness: 14,
      }),
    ]).start();

    const timeout = setTimeout(() => navigation.replace('Results'), 2000);
    return () => clearTimeout(timeout);
  }, [state.phase, showTimesUp, flash, timesUpScale, navigation]);

  const start = () => {
    endTimeRef.current = Date.now() + totalSeconds * 1000;
    lastWholeSecond.current = totalSeconds;
    setStarted(true);
    haptics.success();
  };

  const currentPlayer = state.players[state.turnIndex];
  const playing = started && !showTimesUp && state.phase === 'playing';

  return (
    <GradientBackground>
      <SafeAreaView style={styles.safe}>
        <View style={styles.timerBlock}>
          <LEDTimer secondsRemaining={started ? secondsRemaining : totalSeconds} />
          {config.rounds > 1 ? (
            <Text style={[typography.caption, styles.round, { color: colors.textDim }]}>
              {t('round', { n: state.round, m: config.rounds })}
            </Text>
          ) : null}
        </View>

        <View style={styles.turnBlock}>
          {playing && currentPlayer ? (
            <FadeSlideIn key={`${state.round}-${state.turnIndex}`} distance={-16}>
              <Text style={[typography.title, styles.turnName, { color: colors.text }]}>
                {t('turnOf', { name: currentPlayer.name })}
              </Text>
            </FadeSlideIn>
          ) : null}
        </View>

        <View style={styles.buttonBlock}>
          <HoldButton disabled={!playing} onHoldEnd={(seconds) => recordHold(seconds)} />
        </View>

        <View style={styles.footer}>
          {playing ? (
            <Text style={[typography.caption, { color: colors.textFaint }]}>
              {t('holdAndRelease')}
            </Text>
          ) : null}
        </View>

        {!started ? (
          <View style={[styles.overlay, { backgroundColor: colors.overlay }]}>
            <FadeSlideIn>
              <Text style={[typography.subheading, styles.placeHint, { color: colors.text }]}>
                {t('placePhoneOnTable')}
              </Text>
            </FadeSlideIn>
            <FadeSlideIn delay={150} style={styles.startButton}>
              <NeonButton title={t('startGame')} onPress={start} />
            </FadeSlideIn>
          </View>
        ) : null}

        {showTimesUp ? (
          <View style={[styles.overlay, { backgroundColor: colors.overlay }]}>
            <Animated.Text
              style={[
                typography.title,
                styles.timesUp,
                {
                  color: colors.danger,
                  textShadowColor: colors.dangerGlow,
                  transform: [{ scale: timesUpScale }],
                },
              ]}
            >
              {t('timesUp')}
            </Animated.Text>
          </View>
        ) : null}

        <Animated.View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, { backgroundColor: colors.danger, opacity: flash }]}
        />
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    padding: spacing.lg,
  },
  timerBlock: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  round: {
    textTransform: 'uppercase',
  },
  turnBlock: {
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.md,
  },
  turnName: {
    fontSize: 34,
    textAlign: 'center',
  },
  buttonBlock: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    alignItems: 'center',
    height: 24,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  placeHint: {
    textAlign: 'center',
    lineHeight: 26,
  },
  startButton: {
    alignSelf: 'stretch',
    marginTop: spacing.xl,
  },
  timesUp: {
    fontSize: 56,
    textShadowRadius: 30,
    textShadowOffset: { width: 0, height: 0 },
  },
});
