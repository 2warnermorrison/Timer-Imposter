import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '../components/Card';
import { FadeSlideIn } from '../components/FadeSlideIn';
import { GradientBackground } from '../components/GradientBackground';
import { ScreenHeader } from '../components/ScreenHeader';
import { useStrings, useTheme } from '../state/SettingsContext';
import { spacing, typography } from '../theme';
import { Nav } from '../navigation/types';

export function HowToPlayScreen() {
  const navigation = useNavigation<Nav>();
  const { colors } = useTheme();
  const { t } = useStrings();

  const steps = [
    { title: t('howToPlayStep1Title'), body: t('howToPlayStep1') },
    { title: t('howToPlayStep2Title'), body: t('howToPlayStep2') },
    { title: t('howToPlayStep3Title'), body: t('howToPlayStep3') },
    { title: t('howToPlayStep4Title'), body: t('howToPlayStep4') },
  ];

  return (
    <GradientBackground>
      <SafeAreaView style={styles.safe}>
        <ScreenHeader title={t('howToPlay')} onBack={() => navigation.goBack()} />
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <FadeSlideIn>
            <Text style={[typography.body, styles.intro, { color: colors.textDim }]}>
              {t('howToPlayIntro')}
            </Text>
          </FadeSlideIn>
          {steps.map((step, i) => (
            <FadeSlideIn key={step.title} delay={120 + i * 90}>
              <Card style={styles.card}>
                <Text style={[typography.subheading, { color: colors.neon }]}>{step.title}</Text>
                <Text style={[typography.body, styles.body, { color: colors.text }]}>
                  {step.body}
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
    gap: spacing.md,
  },
  intro: {
    marginBottom: spacing.sm,
    lineHeight: 24,
  },
  card: {
    gap: spacing.sm,
  },
  body: {
    lineHeight: 23,
  },
});
