import React from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { haptics } from '../services/haptics';
import { soundManager } from '../services/SoundManager';
import { useTheme } from '../state/SettingsContext';
import { spacing } from '../theme';

interface Props {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
}

/** Labeled switch row used in Create Game and Settings. */
export function ToggleRow({ label, value, onChange }: Props) {
  const { colors } = useTheme();
  return (
    <View style={styles.row}>
      <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
      <Switch
        value={value}
        onValueChange={(next) => {
          soundManager.play('menu');
          haptics.selection();
          onChange(next);
        }}
        trackColor={{ false: colors.border, true: colors.neonDim }}
        thumbColor={value ? colors.neon : colors.textFaint}
        ios_backgroundColor={colors.border}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm + 2,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
  },
});
