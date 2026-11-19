import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, font, radius, spacing } from '../theme';

type Option = {
  label: string;
  value: number;
};

type Props = {
  options: Option[];
  value: number;
  onChange: (value: number) => void;
  label: string;
  disabled?: boolean;
};

export function SegmentedControl({ options, value, onChange, label, disabled = false }: Props) {
  return (
    <View style={[styles.container, disabled ? styles.disabled : null]} accessibilityRole="radiogroup">
      <Text style={styles.label}>{label}</Text>
      <View style={styles.segments}>
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <Pressable
              key={option.value}
              accessibilityRole="radio"
              accessibilityState={{ selected, disabled }}
              accessibilityLabel={option.label}
              disabled={disabled}
              onPress={() => onChange(option.value)}
              style={({ pressed }) => [
                styles.segment,
                selected ? styles.segmentSelected : null,
                pressed ? styles.pressed : null,
              ]}
            >
              <Text style={[styles.segmentText, selected ? styles.segmentTextSelected : null]}>
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  disabled: {
    opacity: 0.5,
  },
  label: {
    fontSize: font.small,
    color: colors.textMuted,
    fontWeight: '600',
  },
  segments: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  segment: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
    alignItems: 'center',
  },
  segmentSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  pressed: {
    opacity: 0.75,
  },
  segmentText: {
    fontSize: font.small,
    fontWeight: '700',
    color: colors.text,
  },
  segmentTextSelected: {
    color: '#FFFFFF',
  },
});
