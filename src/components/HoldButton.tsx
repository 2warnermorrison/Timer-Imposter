import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { HoldStopwatch } from '../logic/timerLogic';
import { haptics } from '../services/haptics';
import { soundManager } from '../services/SoundManager';
import { useTheme } from '../state/SettingsContext';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/** The progress ring takes this long to fill; identical for every player so it leaks no hints about secret times. */
const RING_FILL_SECONDS = 5;

interface Props {
  size?: number;
  disabled?: boolean;
  onHoldStart?: () => void;
  onHoldEnd: (seconds: number) => void;
}

/**
 * The giant neon hold button at the heart of the game. Pulses gently while
 * idle, glows and fills a circular progress ring while held, and pops on
 * release, reporting the exact hold duration in seconds.
 */
export function HoldButton({ size = 260, disabled, onHoldStart, onHoldEnd }: Props) {
  const { colors } = useTheme();
  const [holding, setHolding] = useState(false);

  const stopwatch = useRef(new HoldStopwatch()).current;
  const scale = useRef(new Animated.Value(1)).current;
  const pulse = useRef(new Animated.Value(0)).current;
  const glow = useRef(new Animated.Value(0)).current;
  const ring = useRef(new Animated.Value(0)).current;

  // Gentle breathing while waiting for a press.
  useEffect(() => {
    if (holding || disabled) {
      pulse.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 1400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [holding, disabled, pulse]);

  const ringRadius = size / 2 - 10;
  const circumference = 2 * Math.PI * ringRadius;

  const handlePressIn = () => {
    if (disabled || stopwatch.running) return;
    setHolding(true);
    stopwatch.start();
    soundManager.play('click');
    haptics.medium();
    onHoldStart?.();

    Animated.parallel([
      Animated.spring(scale, { toValue: 0.94, useNativeDriver: true, speed: 50, bounciness: 4 }),
      Animated.timing(glow, { toValue: 1, duration: 120, useNativeDriver: true }),
    ]).start();
    ring.setValue(0);
    Animated.timing(ring, {
      toValue: 1,
      duration: RING_FILL_SECONDS * 1000,
      easing: Easing.linear,
      useNativeDriver: false,
    }).start();
  };

  const handlePressOut = () => {
    if (!stopwatch.running) return;
    const seconds = stopwatch.stop();
    setHolding(false);
    soundManager.play('release');
    haptics.light();

    ring.stopAnimation();
    ring.setValue(0);
    // Release pop: overshoot slightly, then settle.
    Animated.sequence([
      Animated.timing(scale, { toValue: 1.08, duration: 110, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 30, bounciness: 12 }),
    ]).start();
    Animated.timing(glow, { toValue: 0, duration: 250, useNativeDriver: true }).start();

    onHoldEnd(seconds);
  };

  const pulseScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.035] });
  const idleGlowOpacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.25, 0.5] });
  const dashOffset = ring.interpolate({
    inputRange: [0, 1],
    outputRange: [circumference, 0],
  });

  return (
    <View
      style={{ width: size + 40, height: size + 40, alignItems: 'center', justifyContent: 'center' }}
      onStartShouldSetResponder={() => !disabled}
      onResponderGrant={handlePressIn}
      onResponderRelease={handlePressOut}
      onResponderTerminate={handlePressOut}
      accessible
      accessibilityRole="button"
    >
      {/* Outer halo */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.halo,
          {
            width: size + 36,
            height: size + 36,
            borderRadius: (size + 36) / 2,
            backgroundColor: colors.neonGlow,
            opacity: holding ? glow : idleGlowOpacity,
          },
        ]}
      />
      {/* Button body */}
      <Animated.View
        style={[
          styles.body,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: colors.neon,
            shadowColor: colors.neon,
            transform: [{ scale: holding ? scale : Animated.multiply(scale, pulseScale) }],
          },
        ]}
      >
        <View
          style={[
            styles.innerDisc,
            {
              width: size - 44,
              height: size - 44,
              borderRadius: (size - 44) / 2,
              backgroundColor: colors.ledBackground,
              borderColor: colors.neonDim,
            },
          ]}
        />
      </Animated.View>
      {/* Progress ring */}
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Svg width={size + 40} height={size + 40}>
          <Circle
            cx={(size + 40) / 2}
            cy={(size + 40) / 2}
            r={ringRadius}
            stroke={colors.neonDim}
            strokeOpacity={0.25}
            strokeWidth={8}
            fill="none"
          />
          <AnimatedCircle
            cx={(size + 40) / 2}
            cy={(size + 40) / 2}
            r={ringRadius}
            stroke={holding ? '#FFFFFF' : colors.neon}
            strokeWidth={8}
            strokeLinecap="round"
            fill="none"
            strokeDasharray={`${circumference} ${circumference}`}
            strokeDashoffset={dashOffset}
            transform={`rotate(-90 ${(size + 40) / 2} ${(size + 40) / 2})`}
          />
        </Svg>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  halo: {
    position: 'absolute',
  },
  body: {
    alignItems: 'center',
    justifyContent: 'center',
    shadowOpacity: 0.7,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 0 },
    elevation: 14,
  },
  innerDisc: {
    borderWidth: 2,
    opacity: 0.25,
  },
});
