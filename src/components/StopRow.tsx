import { Pressable, StyleSheet, Text, View } from 'react-native';
import { formatDistance, walkingMinutes } from '../lib/geo';
import { colors, font, radius, spacing } from '../theme';
import type { Parada } from '../types/olhovivo';

type Props = {
  stop: Parada;
  distance: number | null;
  highlight?: boolean;
  onPress: () => void;
};

export function StopRow({ stop, distance, highlight = false, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        distance === null ? stop.np : `${stop.np}, a ${formatDistance(distance)} de você`
      }
      accessibilityHint="Abre a previsão de chegada neste ponto"
      onPress={onPress}
      style={({ pressed }) => [styles.row, highlight ? styles.highlight : null, pressed ? styles.pressed : null]}
    >
      <View style={styles.body}>
        {highlight ? <Text style={styles.tag}>MAIS PRÓXIMO</Text> : null}
        <Text style={styles.name}>{stop.np}</Text>
        <Text style={styles.address} numberOfLines={1}>
          {stop.ed}
        </Text>
      </View>
      <View style={styles.side}>
        {distance !== null ? (
          <>
            <Text style={styles.distance}>{formatDistance(distance)}</Text>
            <Text style={styles.walk}>~{walkingMinutes(distance)} min a pé</Text>
          </>
        ) : null}
        <Text style={styles.chevron} accessibilityElementsHidden importantForAccessibility="no">
          ›
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.md,
  },
  highlight: {
    borderWidth: 2,
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  pressed: {
    opacity: 0.75,
  },
  body: {
    flex: 1,
    gap: 2,
  },
  tag: {
    fontSize: font.tiny,
    fontWeight: '800',
    letterSpacing: 0.6,
    color: colors.primary,
  },
  name: {
    fontSize: font.body,
    fontWeight: '700',
    color: colors.text,
  },
  address: {
    fontSize: font.small,
    color: colors.textMuted,
  },
  side: {
    alignItems: 'flex-end',
    gap: 2,
  },
  distance: {
    fontSize: font.body,
    fontWeight: '800',
    color: colors.primary,
  },
  walk: {
    fontSize: font.tiny,
    color: colors.textMuted,
  },
  chevron: {
    fontSize: 22,
    color: colors.textMuted,
  },
});
