import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FadeSlideIn } from '../components/FadeSlideIn';
import { GradientBackground } from '../components/GradientBackground';
import { NeonButton } from '../components/NeonButton';
import { formatHoldTime } from '../logic/gameLogic';
import { haptics } from '../services/haptics';
import { useGame } from '../state/GameContext';
import { useStrings, useTheme } from '../state/SettingsContext';
import { spacing, typography } from '../theme';
import { Nav } from '../navigation/types';

type Stage = 'pass' | 'role';

/**
 * Pass-the-phone role reveal. Each player sees "Pass the phone to X", taps
 * reveal, privately reads their secret hold time, and hides it again before
 * handing the phone on.
 */
export function RoleRevealScreen() {
  const navigation = useNavigation<Nav>();
  const { colors } = useTheme();
  const { t } = useStrings();
  const { state, nextRole, beginPlaying } = useGame();
  const [stage, setStage] = useState<Stage>('pass');
  const [index, setIndex] = useState(0);

  const player = state.players[index];
  if (!player) return <GradientBackground>{null}</GradientBackground>;

  const isLast = index === state.players.length - 1;

  const reveal = () => {
    haptics.medium();
    setStage('role');
  };

  const hideAndAdvance = () => {
    if (isLast) {
      beginPlaying();
      navigation.replace('Gameplay');
      return;
    }
    nextRole();
    setIndex(index + 1);
    setStage('pass');
  };

  return (
    <GradientBackground>
      <SafeAreaView style={styles.safe}>
        {stage === 'pass' ? (
          <View style={styles.center} key={`pass-${index}`}>
            <FadeSlideIn>
              <Text style={[typography.subheading, styles.passLabel, { color: colors.textDim }]}>
                {t('passPhoneTo')}
              </Text>
            </FadeSlideIn>
            <FadeSlideIn delay={120}>
              <Text style={[typography.title, styles.playerName, { color: colors.text }]}>
                {player.name}
              </Text>
            </FadeSlideIn>
            <FadeSlideIn delay={260} style={styles.actionBlock}>
              <NeonButton title={t('revealMyRole')} onPress={reveal} />
            </FadeSlideIn>
          </View>
        ) : (
          <View style={styles.center} key={`role-${index}`}>
            <FadeSlideIn>
              <Text
                style={[
                  typography.title,
                  styles.roleTitle,
                  {
                    color: player.isImpostor ? colors.danger : colors.neon,
                    textShadowColor: player.isImpostor ? colors.dangerGlow : colors.neonGlow,
                  },
                ]}
              >
                {player.isImpostor ? t('impostorRole') : t('normalPlayer')}
              </Text>
            </FadeSlideIn>
            <FadeSlideIn delay={140}>
              <Text style={[typography.subheading, styles.holdLabel, { color: colors.textDim }]}>
                {t('holdTheButtonFor')}
              </Text>
            </FadeSlideIn>
            <FadeSlideIn delay={240}>
              <Text
                style={[
                  styles.holdTime,
                  {
                    color: player.isImpostor ? colors.danger : colors.neon,
                    textShadowColor: player.isImpostor ? colors.dangerGlow : colors.neonGlow,
                  },
                ]}
              >
                {formatHoldTime(player.assignedHoldTime)}
              </Text>
            </FadeSlideIn>
            <FadeSlideIn delay={300}>
              <Text style={[typography.subheading, { color: colors.text }]}>{t('seconds')}</Text>
            </FadeSlideIn>
            <FadeSlideIn delay={420}>
              <Text style={[typography.caption, styles.secret, { color: colors.textFaint }]}>
                {t('keepItSecret')}
              </Text>
            </FadeSlideIn>
            <FadeSlideIn delay={500} style={styles.actionBlock}>
              <NeonButton
                title={isLast ? t('continue_') : t('gotIt')}
                onPress={hideAndAdvance}
                variant={player.isImpostor ? 'danger' : 'primary'}
              />
            </FadeSlideIn>
          </View>
        )}
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  passLabel: {
    textAlign: 'center',
  },
  playerName: {
    textAlign: 'center',
    marginTop: spacing.md,
    fontSize: 48,
  },
  actionBlock: {
    marginTop: spacing.xxl,
    alignSelf: 'stretch',
  },
  roleTitle: {
    textAlign: 'center',
    fontSize: 36,
    textShadowRadius: 20,
    textShadowOffset: { width: 0, height: 0 },
  },
  holdLabel: {
    marginTop: spacing.xl,
  },
  holdTime: {
    fontSize: 88,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    textShadowRadius: 24,
    textShadowOffset: { width: 0, height: 0 },
    marginVertical: spacing.xs,
  },
  secret: {
    marginTop: spacing.xl,
    textAlign: 'center',
  },
});
