import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../state/SettingsContext';
import { radii, spacing } from '../theme';
import { PressableScale } from './PressableScale';

interface Props {
  label: string;
  value: number;
  displayValue?: string;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
}

/** Labeled numeric control with − / + buttons. */
export function Stepper({ label, value, displayValue, min, max, step = 1, onChange }: Props) {
  const { colors } = useTheme();

  const adjust = (direction: -1 | 1) => {
    const next = Math.min(max, Math.max(min, +(value + direction * step).toFixed(2)));
    if (next !== value) onChange(next);
  };

  const button = (symbol: string, direction: -1 | 1, disabled: boolean) => (
    <PressableScale
      onPress={() => adjust(direction)}
      disabled={disabled}
      accessibilityLabel={`${label} ${symbol}`}
    >
      <View
        style={[
          styles.stepButton,
          { backgroundColor: colors.surfaceRaised, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.stepSymbol, { color: colors.neon }]}>{symbol}</Text>
      </View>
    </PressableScale>
  );

  return (
    <View style={styles.row}>
      <Text style={[styles.label, { color: colors.text }]} numberOfLines={1}>
        {label}
      </Text>
      <View style={styles.controls}>
        {button('−', -1, value <= min)}
        <Text style={[styles.value, { color: colors.neon }]}>{displayValue ?? String(value)}</Text>
        {button('+', 1, value >= max)}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    flexShrink: 1,
    marginRight: spacing.sm,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepButton: {
    width: 40,
    height: 40,
    borderRadius: radii.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepSymbol: {
    fontSize: 22,
    fontWeight: '700',
    lineHeight: 24,
  },
  value: {
    minWidth: 62,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
});
