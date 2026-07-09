import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '../components/Card';
import { FadeSlideIn } from '../components/FadeSlideIn';
import { GradientBackground } from '../components/GradientBackground';
import { NeonButton } from '../components/NeonButton';
import { PressableScale } from '../components/PressableScale';
import { haptics } from '../services/haptics';
import { useGame } from '../state/GameContext';
import { useStrings, useTheme } from '../state/SettingsContext';
import { radii, spacing, typography } from '../theme';
import { Nav } from '../navigation/types';

type Stage = 'pass' | 'vote' | 'locked' | 'votesIn' | 'revealVotes';

/**
 * Secret pass-the-phone ballot. Every player votes in private; nothing is
 * shown until the whole table has voted, then the tallies animate in.
 */
export function VotingScreen() {
  const navigation = useNavigation<Nav>();
  const { colors } = useTheme();
  const { t } = useStrings();
  const { state, castVote, finishVoting } = useGame();
  const [stage, setStage] = useState<Stage>('pass');

  const voter = state.players[state.voterIndex];
  const allVoted = state.result !== null;

  const vote = (targetId: string) => {
    haptics.medium();
    castVote(targetId);
    setStage('locked');
    setTimeout(() => {
      // castVote already advanced voterIndex; if that was the last ballot the
      // result exists on the next render.
      setStage(state.voterIndex + 1 >= state.players.length ? 'votesIn' : 'pass');
    }, 900);
  };

  const goToReveal = () => {
    finishVoting();
    navigation.replace('Reveal');
  };

  const maxVotes = state.result
    ? Math.max(1, ...Object.values(state.result.voteCounts))
    : 1;

  return (
    <GradientBackground>
      <SafeAreaView style={styles.safe}>
        {stage === 'pass' && voter && !allVoted ? (
          <View style={styles.center} key={`pass-${state.voterIndex}`}>
            <FadeSlideIn>
              <Text style={[typography.subheading, styles.dim, { color: colors.textDim }]}>
                {t('passPhoneTo')}
              </Text>
            </FadeSlideIn>
            <FadeSlideIn delay={120}>
              <Text style={[typography.title, styles.voterName, { color: colors.text }]}>
                {voter.name}
              </Text>
            </FadeSlideIn>
            <FadeSlideIn delay={220}>
              <Text style={[typography.subheading, styles.dim, { color: colors.neon }]}>
                {t('castYourVote')}
              </Text>
            </FadeSlideIn>
            <FadeSlideIn delay={340} style={styles.wide}>
              <NeonButton title={t('continue_')} onPress={() => setStage('vote')} />
            </FadeSlideIn>
          </View>
        ) : null}

        {stage === 'vote' && voter ? (
          <View style={styles.flex} key={`vote-${state.voterIndex}`}>
            <View style={styles.voteHeader}>
              <FadeSlideIn>
                <Text style={[typography.heading, styles.centerText, { color: colors.text }]}>
                  {voter.name}
                </Text>
                <Text style={[typography.caption, styles.centerText, styles.hint, { color: colors.textDim }]}>
                  {t('tapNameToVote')}
                </Text>
              </FadeSlideIn>
            </View>
            <ScrollView contentContainerStyle={styles.ballot} showsVerticalScrollIndicator={false}>
              {state.players
                .filter((p) => p.id !== voter.id)
                .map((candidate, i) => (
                  <FadeSlideIn key={candidate.id} delay={100 + i * 70}>
                    <PressableScale onPress={() => vote(candidate.id)}>
                      <View
                        style={[
                          styles.candidate,
                          { backgroundColor: colors.surface, borderColor: colors.border },
                        ]}
                      >
                        <Text style={[typography.subheading, { color: colors.text }]} numberOfLines={1}>
                          {candidate.name}
                        </Text>
                      </View>
                    </PressableScale>
                  </FadeSlideIn>
                ))}
            </ScrollView>
          </View>
        ) : null}

        {stage === 'locked' ? (
          <View style={styles.center}>
            <FadeSlideIn>
              <Text
                style={[
                  typography.heading,
                  styles.centerText,
                  { color: colors.neon, textShadowColor: colors.neonGlow, textShadowRadius: 14 },
                ]}
              >
                {t('voteLocked')}
              </Text>
            </FadeSlideIn>
            <FadeSlideIn delay={150}>
              <Text style={[typography.body, styles.dim, { color: colors.textDim }]}>
                {t('nextVoter')}
              </Text>
            </FadeSlideIn>
          </View>
        ) : null}

        {stage === 'votesIn' && allVoted ? (
          <View style={styles.center}>
            <FadeSlideIn>
              <Text
                style={[
                  typography.title,
                  styles.centerText,
                  { color: colors.text },
                ]}
              >
                {t('theVotesAreIn')}
              </Text>
            </FadeSlideIn>
            <FadeSlideIn delay={250} style={styles.wide}>
              <NeonButton title={t('revealVotes')} onPress={() => setStage('revealVotes')} />
            </FadeSlideIn>
          </View>
        ) : null}

        {stage === 'revealVotes' && state.result ? (
          <View style={styles.flex}>
            <View style={styles.voteHeader}>
              <Text style={[typography.heading, styles.centerText, { color: colors.text }]}>
                {t('theVotesAreIn')}
              </Text>
            </View>
            <ScrollView contentContainerStyle={styles.ballot} showsVerticalScrollIndicator={false}>
              {[...state.players]
                .sort(
                  (a, b) =>
                    (state.result!.voteCounts[b.id] ?? 0) - (state.result!.voteCounts[a.id] ?? 0)
                )
                .map((player, i) => {
                  const count = state.result!.voteCounts[player.id] ?? 0;
                  return (
                    <FadeSlideIn key={player.id} delay={150 + i * 140}>
                      <Card style={styles.tallyRow}>
                        <View style={styles.tallyTop}>
                          <Text style={[typography.subheading, { color: colors.text }]} numberOfLines={1}>
                            {player.name}
                          </Text>
                          <Text style={[styles.tallyCount, { color: colors.neon }]}>
                            {count} {t('votes')}
                          </Text>
                        </View>
                        <View style={[styles.barTrack, { backgroundColor: colors.surfaceRaised }]}>
                          <View
                            style={[
                              styles.barFill,
                              {
                                backgroundColor: count > 0 ? colors.neon : 'transparent',
                                width: `${(count / maxVotes) * 100}%`,
                                shadowColor: colors.neon,
                              },
                            ]}
                          />
                        </View>
                      </Card>
                    </FadeSlideIn>
                  );
                })}
              <FadeSlideIn delay={250 + state.players.length * 140}>
                <NeonButton title={t('revealImpostor')} onPress={goToReveal} style={styles.revealButton} />
              </FadeSlideIn>
            </ScrollView>
          </View>
        ) : null}
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    gap: spacing.md,
  },
  centerText: {
    textAlign: 'center',
  },
  dim: {
    textAlign: 'center',
  },
  voterName: {
    textAlign: 'center',
    fontSize: 44,
  },
  wide: {
    alignSelf: 'stretch',
    marginTop: spacing.lg,
  },
  voteHeader: {
    paddingVertical: spacing.md,
    gap: spacing.xs,
  },
  hint: {
    marginTop: spacing.xs,
    paddingHorizontal: spacing.lg,
  },
  ballot: {
    padding: spacing.lg,
    paddingTop: spacing.sm,
    gap: spacing.sm,
  },
  candidate: {
    borderRadius: radii.md,
    borderWidth: 1,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
  },
  tallyRow: {
    gap: spacing.sm,
  },
  tallyTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tallyCount: {
    fontSize: 15,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  barTrack: {
    height: 10,
    borderRadius: radii.pill,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: radii.pill,
    shadowOpacity: 0.6,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 0 },
  },
  revealButton: {
    marginTop: spacing.md,
  },
});
