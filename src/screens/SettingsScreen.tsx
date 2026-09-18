import Slider from '@react-native-community/slider';
import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '../components/Card';
import { FadeSlideIn } from '../components/FadeSlideIn';
import { GradientBackground } from '../components/GradientBackground';
import { NeonButton } from '../components/NeonButton';
import { ScreenHeader } from '../components/ScreenHeader';
import { SegmentedControl } from '../components/SegmentedControl';
import { ToggleRow } from '../components/ToggleRow';
import { LANGUAGE_NAMES, Language } from '../i18n/strings';
import { useSettings } from '../state/SettingsContext';
import { useStats } from '../state/StatsContext';
import { spacing } from '../theme';
import { Nav } from '../navigation/types';

export function SettingsScreen() {
  const navigation = useNavigation<Nav>();
  const { settings, theme, t, updateSettings } = useSettings();
  const { resetStats } = useStats();
  const { colors } = theme;

  const confirmReset = () => {
    Alert.alert(t('resetStatsTitle'), t('resetStatsBody'), [
      { text: t('cancel'), style: 'cancel' },
      { text: t('reset'), style: 'destructive', onPress: resetStats },
    ]);
  };

  return (
    <GradientBackground>
      <SafeAreaView style={styles.safe}>
        <ScreenHeader title={t('settings')} onBack={() => navigation.goBack()} />
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <FadeSlideIn>
            <Card>
              <ToggleRow
                label={t('darkMode')}
                value={settings.darkMode}
                onChange={(darkMode) => updateSettings({ darkMode })}
              />
              <ToggleRow
                label={t('soundEffects')}
                value={settings.soundEffects}
                onChange={(soundEffects) => updateSettings({ soundEffects })}
              />
              <ToggleRow
                label={t('vibration')}
                value={settings.vibration}
                onChange={(vibration) => updateSettings({ vibration })}
              />
              <View style={styles.sliderBlock}>
                <Text style={[styles.sliderLabel, { color: colors.text }]}>
                  {t('musicVolume')}
                </Text>
                <Slider
                  style={styles.slider}
                  minimumValue={0}
                  maximumValue={1}
                  value={settings.musicVolume}
                  onSlidingComplete={(musicVolume) => updateSettings({ musicVolume })}
                  minimumTrackTintColor={colors.neon}
                  maximumTrackTintColor={colors.border}
                  thumbTintColor={colors.neon}
                />
              </View>
            </Card>
          </FadeSlideIn>

          <FadeSlideIn delay={100}>
            <Card>
              <SegmentedControl<Language>
                label={t('language')}
                value={settings.language}
                options={(Object.keys(LANGUAGE_NAMES) as Language[]).map((lang) => ({
                  value: lang,
                  label: LANGUAGE_NAMES[lang],
                }))}
                onChange={(language) => updateSettings({ language })}
              />
            </Card>
          </FadeSlideIn>

          <FadeSlideIn delay={180}>
            <NeonButton title={t('resetStatistics')} variant="danger" onPress={confirmReset} />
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
  sliderBlock: {
    paddingVertical: spacing.sm,
  },
  sliderLabel: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: spacing.xs,
  },
  slider: {
    width: '100%',
    height: 36,
  },
});
