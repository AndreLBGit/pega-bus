import { useMemo, useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { distanceInMeters, formatDistance, stopCoordinate, type Coordinate } from '../lib/geo';
import { colors, font, radius, spacing } from '../theme';
import type { Parada } from '../types/olhovivo';
import { EmptyState } from './Feedback';

type Props = {
  visible: boolean;
  stops: Parada[];
  userCoords: Coordinate | null;
  onSelect: (stop: Parada) => void;
  onClose: () => void;
};

export function StopPickerModal({ visible, stops, userCoords, onSelect, onClose }: Props) {
  const [filter, setFilter] = useState('');

  const items = useMemo(() => {
    const term = filter.trim().toLowerCase();
    const filtered = term
      ? stops.filter((stop) => stop.np.toLowerCase().includes(term) || stop.ed.toLowerCase().includes(term))
      : stops;
    return filtered
      .map((stop) => ({
        stop,
        distance: userCoords ? distanceInMeters(userCoords, stopCoordinate(stop)) : null,
      }))
      .sort((a, b) => {
        if (a.distance !== null && b.distance !== null) return a.distance - b.distance;
        return a.stop.np.localeCompare(b.stop.np, 'pt-BR');
      });
  }, [stops, filter, userCoords]);

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <SafeAreaView style={styles.sheet} edges={['bottom']}>
          <View style={styles.header}>
            <View style={styles.headerText}>
              <Text style={styles.title} accessibilityRole="header">
                Ponto de descida
              </Text>
              <Text style={styles.subtitle}>Escolha onde você vai descer desta linha.</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Fechar"
              hitSlop={12}
              onPress={onClose}
              style={styles.closeButton}
            >
              <Text style={styles.closeText}>Fechar</Text>
            </Pressable>
          </View>

          <TextInput
            value={filter}
            onChangeText={setFilter}
            placeholder="Filtrar por nome ou endereço"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
            autoCorrect={false}
            accessibilityLabel="Filtrar pontos de descida"
          />

          <FlatList
            data={items}
            keyExtractor={(item) => String(item.stop.cp)}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={
              <EmptyState title="Nenhum ponto encontrado" description="Tente outro nome de rua ou bairro." />
            }
            renderItem={({ item }) => (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  item.distance === null
                    ? item.stop.np
                    : `${item.stop.np}, a ${formatDistance(item.distance)} de você`
                }
                onPress={() => {
                  setFilter('');
                  onSelect(item.stop);
                }}
                style={({ pressed }) => [styles.row, pressed ? styles.rowPressed : null]}
              >
                <View style={styles.rowText}>
                  <Text style={styles.stopName}>{item.stop.np}</Text>
                  <Text style={styles.stopAddress} numberOfLines={1}>
                    {item.stop.ed}
                  </Text>
                </View>
                {item.distance !== null ? (
                  <Text style={styles.stopDistance}>{formatDistance(item.distance)}</Text>
                ) : null}
              </Pressable>
            )}
          />
        </SafeAreaView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    maxHeight: '85%',
    paddingTop: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: font.heading,
    fontWeight: '700',
    color: colors.text,
  },
  subtitle: {
    fontSize: font.small,
    color: colors.textMuted,
  },
  closeButton: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
  },
  closeText: {
    fontSize: font.small,
    fontWeight: '700',
    color: colors.primary,
  },
  input: {
    marginTop: spacing.md,
    marginHorizontal: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    fontSize: font.body,
    color: colors.text,
    backgroundColor: colors.background,
  },
  listContent: {
    padding: spacing.lg,
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  rowPressed: {
    backgroundColor: colors.primarySoft,
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  stopName: {
    fontSize: font.body,
    fontWeight: '600',
    color: colors.text,
  },
  stopAddress: {
    fontSize: font.small,
    color: colors.textMuted,
  },
  stopDistance: {
    fontSize: font.small,
    fontWeight: '700',
    color: colors.primary,
  },
});
