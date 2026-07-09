import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../state/SettingsContext';
import { radii, spacing, typography } from '../theme';
import { PressableScale } from './PressableScale';

interface Props {
  title: string;
  onBack?: () => void;
}

/** Screen title bar with an optional circular back button. */
export function ScreenHeader({ title, onBack }: Props) {
  const { colors } = useTheme();
  return (
    <View style={styles.row}>
      {onBack ? (
        <PressableScale onPress={onBack} accessibilityLabel="Back">
          <View
            style={[
              styles.backButton,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderWidth: StyleSheet.hairlineWidth,
              },
            ]}
          >
            <Text style={[styles.backArrow, { color: colors.neon }]}>‹</Text>
          </View>
        </PressableScale>
      ) : (
        <View style={styles.backButton} />
      )}
      <Text style={[typography.heading, styles.title, { color: colors.text }]} numberOfLines={1}>
        {title}
      </Text>
      <View style={styles.backButton} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backArrow: {
    fontSize: 30,
    lineHeight: 34,
    marginTop: -2,
  },
  title: {
    flex: 1,
    textAlign: 'center',
  },
});
