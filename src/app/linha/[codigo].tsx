import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Linking,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { errorMessage, getLineStops } from '../../api/olhovivo';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { CreditFooter } from '../../components/CreditFooter';
import { ErrorState, InfoBanner, LoadingState } from '../../components/Feedback';
import { StopRow } from '../../components/StopRow';
import { useCurrentLocation } from '../../hooks/useLocation';
import { distanceInMeters, formatDistance, stopCoordinate, walkingMinutes } from '../../lib/geo';
import { colors, font, radius, spacing } from '../../theme';
import type { Parada } from '../../types/olhovivo';

export default function LineStopsScreen() {
  const params = useLocalSearchParams<{
    codigo?: string;
    letreiro?: string;
    origem?: string;
    destino?: string;
  }>();
  const codigoLinha = Number(params.codigo);
  const letreiro = params.letreiro ?? 'Linha';
  const origem = params.origem ?? '';
  const destino = params.destino ?? '';

  const {
    coords,
    status: locationStatus,
    canAskAgain,
    error: locationError,
    refresh: refreshLocation,
  } = useCurrentLocation();

  const [stops, setStops] = useState<Parada[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadStops = useCallback(
    async (mode: 'initial' | 'refresh' = 'initial') => {
      if (mode === 'refresh') setRefreshing(true);
      else setLoading(true);
      try {
        setStops(await getLineStops(codigoLinha));
        setError(null);
      } catch (err) {
        setError(errorMessage(err));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [codigoLinha],
  );

  useEffect(() => {
    void loadStops();
  }, [loadStops]);

  const rows = useMemo(
    () =>
      stops
        .map((stop) => ({
          stop,
          distance: coords ? distanceInMeters(coords, stopCoordinate(stop)) : null,
        }))
        .sort((a, b) => {
          if (a.distance !== null && b.distance !== null) return a.distance - b.distance;
          return a.stop.np.localeCompare(b.stop.np, 'pt-BR');
        }),
    [stops, coords],
  );

  const nearest = rows.find((row) => row.distance !== null) ?? null;

  const openStop = (stop: Parada) => {
    router.push({
      pathname: '/acompanhar',
      params: {
        codigoLinha: String(codigoLinha),
        letreiro,
        codigoParada: String(stop.cp),
        nomePonto: stop.np,
        endereco: stop.ed,
      },
    });
  };

  const handleRefresh = useCallback(async () => {
    await Promise.all([loadStops('refresh'), refreshLocation()]);
  }, [loadStops, refreshLocation]);

  const header = (
    <View style={styles.header}>
      <View style={styles.lineHeader}>
        <Text style={styles.lineBadge}>{letreiro}</Text>
        {origem && destino ? (
          <Text style={styles.route}>
            {origem} → {destino}
          </Text>
        ) : null}
      </View>

      {loading ? <LoadingState label="Carregando os pontos da linha..." /> : null}

      {error ? <ErrorState message={error} onRetry={() => void loadStops()} /> : null}

      {!loading && !error ? (
        <>
          {locationStatus === 'granted' || locationStatus === 'loading' ? (
            <Card
              title="Ponto mais próximo"
              subtitle="Calculado com o GPS do celular."
              right={
                <Button
                  title="Atualizar"
                  variant="ghost"
                  compact
                  onPress={() => {
                    void refreshLocation();
                    void loadStops('refresh');
                  }}
                />
              }
            >
              {nearest ? (
                <>
                  <Text style={styles.nearestName}>{nearest.stop.np}</Text>
                  <Text style={styles.nearestMeta}>
                    {formatDistance(nearest.distance ?? 0)} de você · cerca de{' '}
                    {walkingMinutes(nearest.distance ?? 0)} min a pé
                  </Text>
                  <Button
                    title="Acompanhar este ponto"
                    onPress={() => openStop(nearest.stop)}
                  />
                </>
              ) : (
                <Text style={styles.muted}>Obtendo sua localização...</Text>
              )}
            </Card>
          ) : null}

          {locationStatus === 'denied' || locationStatus === 'error' ? (
            <InfoBanner
              tone="warning"
              title="Sem acesso à sua localização"
              message={
                locationError ??
                'Autorize o GPS para vermos qual ponto está mais perto de você. Sem isso, a lista aparece em ordem alfabética.'
              }
            >
              <Button
                title={canAskAgain ? 'Permitir localização' : 'Abrir configurações'}
                variant="secondary"
                compact
                onPress={() => {
                  if (canAskAgain) void refreshLocation();
                  else void Linking.openSettings();
                }}
              />
            </InfoBanner>
          ) : null}

          <Text style={styles.sectionTitle}>Pontos da linha ({stops.length})</Text>
        </>
      ) : null}
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
      <Stack.Screen options={{ title: `Linha ${letreiro}` }} />
      <FlatList
        data={rows}
        keyExtractor={(item) => String(item.stop.cp)}
        contentContainerStyle={styles.content}
        ListHeaderComponent={header}
        ListFooterComponent={
          <View style={styles.footer}>
            <CreditFooter />
          </View>
        }
        ItemSeparatorComponent={Separator}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void handleRefresh()}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
        renderItem={({ item }) => (
          <StopRow
            stop={item.stop}
            distance={item.distance}
            highlight={nearest !== null && item.stop.cp === nearest.stop.cp}
            onPress={() => openStop(item.stop)}
          />
        )}
      />
    </SafeAreaView>
  );
}

function Separator() {
  return <View style={styles.separator} />;
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  header: {
    gap: spacing.lg,
    marginBottom: spacing.sm,
  },
  lineHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flexWrap: 'wrap',
  },
  lineBadge: {
    backgroundColor: colors.primary,
    color: '#FFFFFF',
    fontSize: font.heading,
    fontWeight: '800',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
    overflow: 'hidden',
  },
  route: {
    flex: 1,
    fontSize: font.small,
    color: colors.textMuted,
  },
  nearestName: {
    fontSize: font.heading,
    fontWeight: '800',
    color: colors.text,
  },
  nearestMeta: {
    fontSize: font.small,
    color: colors.textMuted,
  },
  muted: {
    fontSize: font.small,
    color: colors.textMuted,
  },
  sectionTitle: {
    fontSize: font.body,
    fontWeight: '700',
    color: colors.text,
  },
  separator: {
    height: spacing.sm,
  },
  footer: {
    marginTop: spacing.lg,
  },
});
