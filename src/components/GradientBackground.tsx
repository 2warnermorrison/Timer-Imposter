import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { useTheme } from '../state/SettingsContext';

/**
 * Full-screen backdrop: layered dark gradient with two softly breathing
 * neon glows, shared by every screen so transitions feel continuous.
 */
export function GradientBackground({ children }: { children: React.ReactNode }) {
  const theme = useTheme();
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 4200,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 4200,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  const topOpacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] });
  const bottomOpacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 0.4] });

  return (
    <View style={[styles.root, { backgroundColor: theme.colors.background }]}>
      <LinearGradient colors={theme.gradients.background} style={StyleSheet.absoluteFill} />
      <Animated.View style={[styles.glowTop, { opacity: topOpacity }]} pointerEvents="none">
        <LinearGradient colors={theme.gradients.glowTop} style={StyleSheet.absoluteFill} />
      </Animated.View>
      <Animated.View style={[styles.glowBottom, { opacity: bottomOpacity }]} pointerEvents="none">
        <LinearGradient colors={theme.gradients.glowBottom} style={StyleSheet.absoluteFill} />
      </Animated.View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  glowTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '45%',
  },
  glowBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '40%',
  },
});
