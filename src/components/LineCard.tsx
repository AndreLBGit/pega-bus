import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, font, radius, spacing } from '../theme';
import type { Linha } from '../types/olhovivo';

type Props = {
  line: Linha;
  onPress: () => void;
};

export function LineCard({ line, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Linha ${line.lt}, de ${line.tp} para ${line.ts}`}
      accessibilityHint="Abre os pontos da linha e o acompanhamento em tempo real"
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed ? styles.pressed : null]}
    >
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{line.lt}</Text>
      </View>
      <View style={styles.body}>
        <Text style={styles.route} numberOfLines={2}>
          {line.tp} → {line.ts}
        </Text>
        <Text style={styles.meta}>{line.lc ? 'Linha circular' : `Sentido ${line.sl}`}</Text>
      </View>
      <Text style={styles.chevron} accessibilityElementsHidden importantForAccessibility="no">
        ›
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.md,
  },
  pressed: {
    backgroundColor: colors.primarySoft,
  },
  badge: {
    backgroundColor: colors.primary,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    minWidth: 72,
    alignItems: 'center',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: font.body,
    fontWeight: '800',
  },
  body: {
    flex: 1,
    gap: 2,
  },
  route: {
    fontSize: font.body,
    fontWeight: '600',
    color: colors.text,
  },
  meta: {
    fontSize: font.small,
    color: colors.textMuted,
  },
  chevron: {
    fontSize: 28,
    color: colors.textMuted,
    paddingHorizontal: spacing.xs,
  },
});
