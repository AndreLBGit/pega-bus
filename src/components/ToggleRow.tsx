import { StyleSheet, Switch, Text, View } from 'react-native';
import { colors, font, spacing } from '../theme';

type Props = {
  title: string;
  description?: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
};

export function ToggleRow({ title, description, value, onValueChange, disabled = false }: Props) {
  return (
    <View style={[styles.row, disabled ? styles.disabled : null]}>
      <View style={styles.texts}>
        <Text style={styles.title}>{title}</Text>
        {description ? <Text style={styles.description}>{description}</Text> : null}
      </View>
      <Switch
        accessibilityLabel={title}
        accessibilityHint={description}
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        trackColor={{ false: colors.disabled, true: colors.primary }}
        thumbColor="#FFFFFF"
        ios_backgroundColor={colors.disabled}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  disabled: {
    opacity: 0.5,
  },
  texts: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: font.body,
    fontWeight: '700',
    color: colors.text,
  },
  description: {
    fontSize: font.small,
    color: colors.textMuted,
    lineHeight: 20,
  },
});
