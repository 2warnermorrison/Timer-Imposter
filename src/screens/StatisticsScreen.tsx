import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '../components/Card';
import { FadeSlideIn } from '../components/FadeSlideIn';
import { GradientBackground } from '../components/GradientBackground';
import { ScreenHeader } from '../components/ScreenHeader';
import { favoriteDifficulty, useStats } from '../state/StatsContext';
import { useStrings, useTheme } from '../state/SettingsContext';
import { spacing, typography } from '../theme';
import { Nav } from '../navigation/types';

export function StatisticsScreen() {
  const navigation = useNavigation<Nav>();
  const { colors } = useTheme();
  const { t } = useStrings();
  const { stats } = useStats();

  const favorite = favoriteDifficulty(stats);
  const rows: { label: string; value: string }[] = [
    { label: t('gamesPlayed'), value: String(stats.gamesPlayed) },
    { label: t('wins'), value: String(stats.wins) },
    { label: t('losses'), value: String(stats.losses) },
    { label: t('timesChosenAsImpostor'), value: String(stats.timesChosenAsImpostor) },
    { label: t('correctVotes'), value: String(stats.correctVotes) },
    { label: t('incorrectVotes'), value: String(stats.incorrectVotes) },
    {
      label: t('averageHoldAccuracy'),
      value: stats.holdSamples > 0 ? `${Math.round(stats.averageHoldAccuracy * 100)}%` : t('none'),
    },
    { label: t('longestWinStreak'), value: String(stats.longestWinStreak) },
    { label: t('favoriteDifficulty'), value: favorite ? t(favorite) : t('none') },
  ];

  return (
    <GradientBackground>
      <SafeAreaView style={styles.safe}>
        <ScreenHeader title={t('statistics')} onBack={() => navigation.goBack()} />
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {rows.map((row, i) => (
            <FadeSlideIn key={row.label} delay={60 + i * 60}>
              <Card style={styles.row}>
                <Text style={[typography.body, styles.label, { color: colors.textDim }]}>
                  {row.label}
                </Text>
                <Text
                  style={[
                    styles.value,
                    { color: colors.neon, textShadowColor: colors.neonGlow },
                  ]}
                >
                  {row.value}
                </Text>
              </Card>
            </FadeSlideIn>
          ))}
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
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    flexShrink: 1,
    marginRight: spacing.md,
  },
  value: {
    fontSize: 22,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    textShadowRadius: 10,
    textShadowOffset: { width: 0, height: 0 },
  },
});
