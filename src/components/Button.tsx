import { ActivityIndicator, Pressable, StyleSheet, Text, ViewStyle } from 'react-native';
import { colors, font, radius, spacing } from '../theme';

type Variant = 'primary' | 'secondary' | 'ghost';

type Props = {
  title: string;
  onPress: () => void;
  variant?: Variant;
  loading?: boolean;
  disabled?: boolean;
  compact?: boolean;
  style?: ViewStyle;
};

export function Button({
  title,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  compact = false,
  style,
}: Props) {
  const isDisabled = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        compact ? styles.compact : styles.regular,
        { backgroundColor: variantPalette[variant].background },
        pressed && !isDisabled ? styles.pressed : null,
        isDisabled ? styles.disabled : null,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={variantPalette[variant].label} />
      ) : (
        <Text style={[styles.label, { color: variantPalette[variant].label }]}>{title}</Text>
      )}
    </Pressable>
  );
}

const variantPalette: Record<Variant, { background: string; label: string }> = {
  primary: { background: colors.primary, label: '#FFFFFF' },
  secondary: { background: colors.primarySoft, label: colors.primary },
  ghost: { background: 'transparent', label: colors.primary },
};

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    flexDirection: 'row',
  },
  regular: {
    paddingVertical: 15,
    paddingHorizontal: spacing.lg,
  },
  compact: {
    paddingVertical: 9,
    paddingHorizontal: spacing.md,
  },
  pressed: {
    opacity: 0.75,
  },
  disabled: {
    opacity: 0.5,
  },
  label: {
    fontSize: font.body,
    fontWeight: '700',
  },
});
