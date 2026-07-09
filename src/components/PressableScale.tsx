import React, { useRef } from 'react';
import { Animated, Pressable, StyleProp, ViewStyle } from 'react-native';
import { haptics } from '../services/haptics';
import { soundManager } from '../services/SoundManager';

interface Props {
  onPress?: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
  /** How far the control shrinks while pressed. */
  pressedScale?: number;
  silent?: boolean;
  accessibilityLabel?: string;
}

/**
 * The app's standard tappable: springs down slightly on touch, plays the
 * menu click and a selection haptic. Every button builds on this.
 */
export function PressableScale({
  onPress,
  disabled,
  style,
  children,
  pressedScale = 0.96,
  silent,
  accessibilityLabel,
}: Props) {
  const scale = useRef(new Animated.Value(1)).current;

  const animateTo = (value: number) => {
    Animated.spring(scale, {
      toValue: value,
      useNativeDriver: true,
      speed: 40,
      bounciness: 6,
    }).start();
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      disabled={disabled}
      style={style}
      onPressIn={() => animateTo(pressedScale)}
      onPressOut={() => animateTo(1)}
      onPress={() => {
        if (!silent) {
          soundManager.play('menu');
          haptics.selection();
        }
        onPress?.();
      }}
    >
      <Animated.View style={[{ transform: [{ scale }] }, disabled && { opacity: 0.4 }]}>
        {children}
      </Animated.View>
    </Pressable>
  );
}
