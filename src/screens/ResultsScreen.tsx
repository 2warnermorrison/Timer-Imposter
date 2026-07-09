import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '../components/Card';
import { FadeSlideIn } from '../components/FadeSlideIn';
import { GradientBackground } from '../components/GradientBackground';
import { NeonButton } from '../components/NeonButton';
import { averageHoldTime, formatHoldTime } from '../logic/gameLogic';
import { useGame } from '../state/GameContext';
import { useStrings, useTheme } from '../state/SettingsContext';
import { spacing, typography } from '../theme';
import { Nav } from '../navigation/types';

/**
 * Post-round reveal of everyone's actual hold times — but not who the
 * impostor is. This is where the table argues.
 */
export function ResultsScreen() {
  const navigation = useNavigation<Nav>();
  const { colors } = useTheme();
  const { t } = useStrings();
  const { state, beginVoting } = useGame();

  const goVote = () => {
    beginVoting();
    navigation.replace('Voting');
  };

  return (
    <GradientBackground>
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <FadeSlideIn distance={-16}>
            <Text style={[typography.heading, styles.title, { color: colors.text }]}>
              {t('results')}
            </Text>
          </FadeSlideIn>
        </View>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {state.players.map((player, i) => {
            const avg = averageHoldTime(player);
            return (
              <FadeSlideIn key={player.id} delay={150 + i * 110}>
                <Card style={styles.row}>
                  <Text style={[typography.subheading, { color: colors.text }]} numberOfLines={1}>
                    {player.name}
                  </Text>
                  <Text
                    style={[
                      styles.time,
                      { color: colors.neon, textShadowColor: colors.neonGlow },
                    ]}
                  >
                    {avg === null ? t('noHold') : formatHoldTime(avg)}
                  </Text>
                </Card>
              </FadeSlideIn>
            );
          })}

          <FadeSlideIn delay={200 + state.players.length * 110}>
            <View style={styles.question}>
              <Text
                style={[
                  typography.heading,
                  styles.questionText,
                  { color: colors.neon, textShadowColor: colors.neonGlow },
                ]}
              >
                {t('whoIsTheImpostor')}
              </Text>
              <Text style={[typography.body, styles.hint, { color: colors.textDim }]}>
                {t('discussThenVote')}
              </Text>
              <NeonButton title={t('startVoting')} onPress={goVote} style={styles.voteButton} />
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
  header: {
    paddingVertical: spacing.md,
  },
  title: {
    textAlign: 'center',
  },
  content: {
    padding: spacing.lg,
    paddingTop: spacing.sm,
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  time: {
    fontSize: 28,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    textShadowRadius: 12,
    textShadowOffset: { width: 0, height: 0 },
  },
  question: {
    alignItems: 'center',
    marginTop: spacing.lg,
    gap: spacing.sm,
  },
  questionText: {
    textAlign: 'center',
    textShadowRadius: 16,
    textShadowOffset: { width: 0, height: 0 },
  },
  hint: {
    textAlign: 'center',
  },
  voteButton: {
    alignSelf: 'stretch',
    marginTop: spacing.md,
  },
});
