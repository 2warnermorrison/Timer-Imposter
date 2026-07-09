import React from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { useTheme } from '../state/SettingsContext';
import { radii, spacing, typography } from '../theme';
import { PressableScale } from './PressableScale';

type Variant = 'primary' | 'ghost' | 'danger';

interface Props {
  title: string;
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  compact?: boolean;
}

/** Standard menu/action button with a neon glow in its primary form. */
export function NeonButton({
  title,
  onPress,
  variant = 'primary',
  disabled,
  style,
  compact,
}: Props) {
  const theme = useTheme();
  const { colors } = theme;

  const containerStyle: ViewStyle[] = [styles.base, compact ? styles.compact : styles.regular];
  let textColor = colors.text;

  if (variant === 'primary') {
    containerStyle.push({
      backgroundColor: colors.neon,
      shadowColor: colors.neon,
      shadowOpacity: 0.55,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 0 },
      elevation: 8,
    });
    textColor = theme.name === 'dark' ? '#04140A' : '#FFFFFF';
  } else if (variant === 'ghost') {
    containerStyle.push({
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    });
  } else {
    containerStyle.push({
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: colors.danger,
    });
    textColor = colors.danger;
  }

  return (
    <PressableScale onPress={onPress} disabled={disabled} style={style} accessibilityLabel={title}>
      <View style={containerStyle}>
        <Text style={[typography.button, { color: textColor }]} numberOfLines={1}>
          {title}
        </Text>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  regular: {
    paddingVertical: spacing.md + 2,
    paddingHorizontal: spacing.lg,
  },
  compact: {
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.md,
  },
});
