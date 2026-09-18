import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '../components/Card';
import { FadeSlideIn } from '../components/FadeSlideIn';
import { GradientBackground } from '../components/GradientBackground';
import { NeonButton } from '../components/NeonButton';
import { ScreenHeader } from '../components/ScreenHeader';
import { STORAGE_KEYS, loadJson } from '../services/storage';
import { useGame } from '../state/GameContext';
import { useStrings, useTheme } from '../state/SettingsContext';
import { radii, spacing, typography } from '../theme';
import { Nav } from '../navigation/types';

export function PlayerSetupScreen() {
  const navigation = useNavigation<Nav>();
  const { colors } = useTheme();
  const { t } = useStrings();
  const { state, startGame } = useGame();
  const [names, setNames] = useState<string[]>(() =>
    Array.from({ length: state.config.playerCount }, () => '')
  );

  // Prefill with the last crew if the player count matches.
  useEffect(() => {
    let mounted = true;
    loadJson<string[]>(STORAGE_KEYS.lastPlayerNames, []).then((stored) => {
      if (mounted && stored.length === state.config.playerCount) {
        setNames(stored);
      }
    });
    return () => {
      mounted = false;
    };
  }, [state.config.playerCount]);

  const setName = (index: number, name: string) => {
    setNames((prev) => prev.map((n, i) => (i === index ? name : n)));
  };

  const finalNames = names.map(
    (name, i) => name.trim() || t('playerNamePlaceholder', { n: i + 1 })
  );

  const begin = () => {
    startGame(finalNames);
    navigation.navigate('RoleReveal');
  };

  return (
    <GradientBackground>
      <SafeAreaView style={styles.safe}>
        <ScreenHeader title={t('playerSetup')} onBack={() => navigation.goBack()} />
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            <FadeSlideIn>
              <Text style={[typography.body, styles.hint, { color: colors.textDim }]}>
                {t('playerSetupHint')}
              </Text>
            </FadeSlideIn>
            <FadeSlideIn delay={100}>
              <Card style={styles.card}>
                {names.map((name, i) => (
                  <View
                    key={i}
                    style={[
                      styles.inputRow,
                      { backgroundColor: colors.surfaceRaised, borderColor: colors.border },
                    ]}
                  >
                    <Text style={[styles.index, { color: colors.neon }]}>{i + 1}</Text>
                    <TextInput
                      style={[styles.input, { color: colors.text }]}
                      value={name}
                      onChangeText={(text) => setName(i, text)}
                      placeholder={t('playerNamePlaceholder', { n: i + 1 })}
                      placeholderTextColor={colors.textFaint}
                      maxLength={16}
                      autoCorrect={false}
                      returnKeyType={i === names.length - 1 ? 'done' : 'next'}
                    />
                  </View>
                ))}
              </Card>
            </FadeSlideIn>
            <FadeSlideIn delay={180}>
              <NeonButton title={t('revealRoles')} onPress={begin} />
            </FadeSlideIn>
          </ScrollView>
        </KeyboardAvoidingView>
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
  content: {
    padding: spacing.lg,
    paddingTop: spacing.sm,
    gap: spacing.md,
  },
  hint: {
    lineHeight: 22,
  },
  card: {
    gap: spacing.sm,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radii.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
  },
  index: {
    width: 24,
    fontSize: 15,
    fontWeight: '800',
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingVertical: spacing.sm + 4,
  },
});
