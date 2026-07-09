import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../state/SettingsContext';
import { radii, spacing } from '../theme';
import { PressableScale } from './PressableScale';

interface Option<T extends string | number> {
  value: T;
  label: string;
}

interface Props<T extends string | number> {
  label?: string;
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
}

/** Row of mutually exclusive options with a neon highlight on the selection. */
export function SegmentedControl<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: Props<T>) {
  const theme = useTheme();
  const { colors } = theme;
  const selectedText = theme.name === 'dark' ? '#04140A' : '#FFFFFF';

  return (
    <View style={styles.container}>
      {label ? <Text style={[styles.label, { color: colors.text }]}>{label}</Text> : null}
      <View style={[styles.track, { backgroundColor: colors.surfaceRaised, borderColor: colors.border }]}>
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <PressableScale
              key={String(option.value)}
              onPress={() => onChange(option.value)}
              style={styles.segmentWrap}
              pressedScale={0.94}
              accessibilityLabel={option.label}
            >
              <View
                style={[
                  styles.segment,
                  selected && {
                    backgroundColor: colors.neon,
                    shadowColor: colors.neon,
                    shadowOpacity: 0.5,
                    shadowRadius: 8,
                    shadowOffset: { width: 0, height: 0 },
                    elevation: 4,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.segmentText,
                    { color: selected ? selectedText : colors.textDim },
                  ]}
                  numberOfLines={1}
                >
                  {option.label}
                </Text>
              </View>
            </PressableScale>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: spacing.sm,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: spacing.sm,
  },
  track: {
    flexDirection: 'row',
    borderRadius: radii.md,
    borderWidth: 1,
    padding: 4,
  },
  segmentWrap: {
    flex: 1,
  },
  segment: {
    borderRadius: radii.md - 4,
    paddingVertical: spacing.sm + 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentText: {
    fontSize: 14,
    fontWeight: '700',
  },
});
