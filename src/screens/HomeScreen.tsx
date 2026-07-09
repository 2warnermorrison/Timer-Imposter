import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FadeSlideIn } from '../components/FadeSlideIn';
import { GradientBackground } from '../components/GradientBackground';
import { NeonButton } from '../components/NeonButton';
import { useStrings, useTheme } from '../state/SettingsContext';
import { spacing, typography } from '../theme';
import { Nav } from '../navigation/types';

export function HomeScreen() {
  const navigation = useNavigation<Nav>();
  const { colors } = useTheme();
  const { t } = useStrings();
  const glow = useRef(new Animated.Value(0)).current;

  // Slow neon shimmer on the title.
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(glow, {
          toValue: 1,
          duration: 2600,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(glow, {
          toValue: 0,
          duration: 2600,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [glow]);

  return (
    <GradientBackground>
      <SafeAreaView style={styles.safe}>
        <View style={styles.titleBlock}>
          <FadeSlideIn distance={-20}>
            <Animated.Text
              style={[
                typography.title,
                styles.title,
                {
                  color: colors.neon,
                  textShadowColor: colors.neonGlow,
                  opacity: glow.interpolate({ inputRange: [0, 1], outputRange: [0.82, 1] }),
                },
              ]}
            >
              {t('appTitle')}
            </Animated.Text>
          </FadeSlideIn>
          <FadeSlideIn delay={150} distance={-10}>
            <Text style={[typography.body, styles.tagline, { color: colors.textDim }]}>
              {t('appTagline')}
            </Text>
          </FadeSlideIn>
        </View>

        <View style={styles.menu}>
          <FadeSlideIn delay={250}>
            <NeonButton title={t('play')} onPress={() => navigation.navigate('CreateGame')} />
          </FadeSlideIn>
          <FadeSlideIn delay={330}>
            <NeonButton
              title={t('settings')}
              variant="ghost"
              onPress={() => navigation.navigate('Settings')}
            />
          </FadeSlideIn>
          <FadeSlideIn delay={410}>
            <NeonButton
              title={t('statistics')}
              variant="ghost"
              onPress={() => navigation.navigate('Statistics')}
            />
          </FadeSlideIn>
          <FadeSlideIn delay={490}>
            <NeonButton
              title={t('howToPlay')}
              variant="ghost"
              onPress={() => navigation.navigate('HowToPlay')}
            />
          </FadeSlideIn>
        </View>
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    justifyContent: 'space-between',
    padding: spacing.lg,
  },
  titleBlock: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    textAlign: 'center',
    textShadowRadius: 24,
    textShadowOffset: { width: 0, height: 0 },
  },
  tagline: {
    marginTop: spacing.md,
    textAlign: 'center',
  },
  menu: {
    gap: spacing.md,
    paddingBottom: spacing.lg,
  },
});
