import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { formatCountdown, isFinalCountdown } from '../logic/timerLogic';
import { useTheme } from '../state/SettingsContext';
import { radii, spacing, typography } from '../theme';

interface Props {
  secondsRemaining: number;
}

/**
 * LED-style digital countdown: bright green digits on a near-black panel,
 * flashing red through the final five seconds.
 */
export function LEDTimer({ secondsRemaining }: Props) {
  const { colors } = useTheme();
  const flash = useRef(new Animated.Value(1)).current;
  const panic = isFinalCountdown(secondsRemaining);

  useEffect(() => {
    if (!panic) {
      flash.setValue(1);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(flash, { toValue: 0.25, duration: 240, useNativeDriver: true }),
        Animated.timing(flash, { toValue: 1, duration: 240, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [panic, flash]);

  const color = panic ? colors.danger : colors.neon;
  const glow = panic ? colors.dangerGlow : colors.neonGlow;

  return (
    <View
      style={[
        styles.panel,
        {
          backgroundColor: colors.ledBackground,
          borderColor: glow,
          shadowColor: color,
        },
      ]}
    >
      <Animated.View style={{ opacity: flash }}>
        <Text
          style={[
            typography.led,
            styles.digits,
            {
              color,
              textShadowColor: glow,
            },
          ]}
        >
          {formatCountdown(secondsRemaining)}
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    alignSelf: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
    borderWidth: 1,
    shadowOpacity: 0.6,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 0 },
    elevation: 10,
  },
  digits: {
    fontSize: 64,
    textShadowRadius: 18,
    textShadowOffset: { width: 0, height: 0 },
  },
});
