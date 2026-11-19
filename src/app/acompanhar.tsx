import { Stack, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Linking, StyleSheet, Text, View } from 'react-native';
import { errorMessage, getLineStops } from '../api/olhovivo';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { CreditFooter } from '../components/CreditFooter';
import { ErrorState, InfoBanner } from '../components/Feedback';
import { Screen } from '../components/Screen';
import { SegmentedControl } from '../components/SegmentedControl';
import { StopPickerModal } from '../components/StopPickerModal';
import { ToggleRow } from '../components/ToggleRow';
import { VehicleList } from '../components/VehicleList';
import { useArrivalAlert } from '../hooks/useArrivalAlert';
import { FORECAST_REFRESH_MS, useForecast } from '../hooks/useForecast';
import { useCurrentLocation } from '../hooks/useLocation';
import { useTripMode } from '../hooks/useTripMode';
import { distanceInMeters, formatDistance, stopCoordinate, walkingMinutes } from '../lib/geo';
import { notifyNow, requestNotificationPermission } from '../lib/notifications';
import { formatClock } from '../lib/time';
import { colors, font, spacing } from '../theme';
import type { Parada } from '../types/olhovivo';

const THRESHOLD_OPTIONS = [
  { label: '3 min', value: 3 },
  { label: '5 min', value: 5 },
  { label: '10 min', value: 10 },
];

export default function TrackBusScreen() {
  const params = useLocalSearchParams<{
    codigoLinha?: string;
    letreiro?: string;
    codigoParada?: string;
    nomePonto?: string;
    endereco?: string;
  }>();
  const codigoLinha = Number(params.codigoLinha);
  const codigoParada = Number(params.codigoParada);
  const letreiro = params.letreiro ?? 'Linha';
  const nomePonto = params.nomePonto ?? 'Ponto';
  const endereco = params.endereco ?? '';

  const { arrivals, forecast, loading, refreshing, error, updatedAt, refresh } = useForecast(
    codigoParada,
    codigoLinha,
  );
  const { coords: userCoords, status: locationStatus } = useCurrentLocation();

  const [alertEnabled, setAlertEnabled] = useState(false);
  const [threshold, setThreshold] = useState(5);
  const { reset: resetAlert } = useArrivalAlert({
    enabled: alertEnabled,
    thresholdMinutes: threshold,
    arrivals,
    lineLabel: letreiro,
    stopLabel: nomePonto,
  });

  const [stops, setStops] = useState<Parada[]>([]);
  const [stopsError, setStopsError] = useState<string | null>(null);
  const [destination, setDestination] = useState<Parada | null>(null);
  const [pickerVisible, setPickerVisible] = useState(false);
  const {
    enabled: tripEnabled,
    start: startTrip,
    stop: stopTrip,
    reset: resetTrip,
    arrived: tripArrived,
    distance: tripDistanceValue,
    error: tripError,
  } = useTripMode(destination);

  const loadStops = useCallback(async () => {
    try {
      setStops(await getLineStops(codigoLinha));
      setStopsError(null);
    } catch (err) {
      setStopsError(errorMessage(err));
    }
  }, [codigoLinha]);

  useEffect(() => {
    void loadStops();
  }, [loadStops]);

  const embarkStop = useMemo(
    () => stops.find((stop) => stop.cp === codigoParada) ?? null,
    [stops, codigoParada],
  );

  const destinationOptions = useMemo(
    () => stops.filter((stop) => stop.cp !== codigoParada),
    [stops, codigoParada],
  );

  const stopDistance =
    userCoords && embarkStop ? distanceInMeters(userCoords, stopCoordinate(embarkStop)) : null;

  const handleAlertToggle = useCallback(
    async (value: boolean) => {
      if (!value) {
        setAlertEnabled(false);
        return;
      }
      const granted = await requestNotificationPermission();
      if (!granted) {
        Alert.alert(
          'Notificações desativadas',
          'Para receber o aviso, autorize as notificações do PegaBus nas configurações do celular.',
          [
            { text: 'Agora não', style: 'cancel' },
            { text: 'Abrir configurações', onPress: () => void Linking.openSettings() },
          ],
        );
        return;
      }
      resetAlert();
      setAlertEnabled(true);
      void notifyNow(
        'Avisos ativados',
        `Vou avisar quando a linha ${letreiro} estiver a ${threshold} min ou menos do ponto ${nomePonto}.`,
      ).catch(() => undefined);
    },
    [letreiro, nomePonto, resetAlert, threshold],
  );

  const handleThresholdChange = (value: number) => {
    setThreshold(value);
    resetAlert();
  };

  const handleTestAlert = useCallback(async () => {
    const granted = await requestNotificationPermission();
    if (!granted) {
      Alert.alert(
        'Sem permissão para notificar',
        'Autorize as notificações do PegaBus para ver o aviso de teste.',
        [
          { text: 'Fechar', style: 'cancel' },
          { text: 'Abrir configurações', onPress: () => void Linking.openSettings() },
        ],
      );
      return;
    }
    await notifyNow('Teste do PegaBus', `Seu aviso da linha ${letreiro} vai aparecer assim.`);
  }, [letreiro]);

  const handleTripToggle = useCallback(
    async (value: boolean) => {
      if (!value) {
        stopTrip();
        return;
      }
      const result = await startTrip();
      if (!result.ok) {
        if (result.reason === 'no-permission') {
          Alert.alert('Localização indisponível', result.message, [
            { text: 'Agora não', style: 'cancel' },
            { text: 'Abrir configurações', onPress: () => void Linking.openSettings() },
          ]);
        } else {
          Alert.alert('Modo viagem', result.message);
        }
      }
    },
    [startTrip, stopTrip],
  );

  const handleSelectDestination = (stop: Parada) => {
    setDestination(stop);
    setPickerVisible(false);
    if (tripEnabled) resetTrip();
  };

  const invalidRoute = !Number.isFinite(codigoLinha) || !Number.isFinite(codigoParada);

  return (
    <Screen refreshing={refreshing} onRefresh={() => void refresh()}>
      <Stack.Screen options={{ title: `Linha ${letreiro}` }} />

      {invalidRoute ? (
        <ErrorState message="Não conseguimos identificar a linha e o ponto escolhidos. Volte e selecione de novo." />
      ) : null}

      {!invalidRoute ? (
        <>
          <Card>
            <Text style={styles.kicker}>PONTO SELECIONADO</Text>
            <Text style={styles.stopName}>{nomePonto}</Text>
            {endereco ? <Text style={styles.stopAddress}>{endereco}</Text> : null}
            {stopDistance !== null ? (
              <Text style={styles.stopMeta}>
                {formatDistance(stopDistance)} de você · cerca de {walkingMinutes(stopDistance)} min a
                pé até o ponto
              </Text>
            ) : locationStatus === 'loading' ? (
              <Text style={styles.stopMeta}>Obtendo sua localização...</Text>
            ) : (
              <Text style={styles.stopMeta}>
                Ative o GPS para ver a distância daqui até o ponto.
              </Text>
            )}
          </Card>

          <Card
            title="Próximos ônibus"
            subtitle={`Atualiza sozinho a cada ${Math.round(FORECAST_REFRESH_MS / 1000)} segundos.`}
            right={
              <Button
                title="Atualizar"
                variant="secondary"
                compact
                loading={refreshing}
                onPress={() => void refresh()}
              />
            }
          >
            {forecast?.hr ? (
              <Text style={styles.forecastMeta}>
                Consulta na SPTrans às {forecast.hr}
                {updatedAt ? ` · atualizado ${formatClock(updatedAt)}` : ''}
              </Text>
            ) : null}
            {error ? (
              <ErrorState
                message={`${error}${arrivals.length > 0 ? ' Mostrando os últimos dados recebidos.' : ''}`}
                onRetry={() => void refresh()}
              />
            ) : null}
            <VehicleList arrivals={arrivals} loading={loading} />
            <Text style={styles.disclaimer}>
              Previsões calculadas pela SPTrans com base no GPS dos ônibus.
            </Text>
          </Card>

          <Card
            title="Aviso de chegada"
            subtitle="Uma notificação e uma vibração quando o ônibus estiver perto do ponto."
          >
            <ToggleRow
              title="Me avise quando o ônibus chegar"
              description={
                alertEnabled
                  ? `Aviso quando faltar ${threshold} min ou menos.`
                  : 'Ative para receber o aviso no celular.'
              }
              value={alertEnabled}
              onValueChange={(value) => void handleAlertToggle(value)}
            />
            <SegmentedControl
              label="Avisar com antecedência de:"
              options={THRESHOLD_OPTIONS}
              value={threshold}
              onChange={handleThresholdChange}
              disabled={!alertEnabled}
            />
            <Button
              title="Enviar aviso de teste"
              variant="secondary"
              compact
              onPress={() => void handleTestAlert()}
            />
          </Card>

          <Card title="Modo viagem" subtitle="Avisamos quando você estiver chegando no ponto de descida.">
            {destination ? (
              <View style={styles.destinationRow}>
                <View style={styles.destinationText}>
                  <Text style={styles.destinationLabel}>Ponto de descida</Text>
                  <Text style={styles.destinationName}>{destination.np}</Text>
                </View>
                <Button
                  title="Trocar"
                  variant="ghost"
                  compact
                  onPress={() => setPickerVisible(true)}
                />
              </View>
            ) : (
              <Button
                title="Escolher ponto de descida"
                variant="secondary"
                onPress={() => setPickerVisible(true)}
                disabled={stops.length === 0}
              />
            )}

            {stopsError ? (
              <InfoBanner
                tone="warning"
                title="Não carregamos os pontos da linha"
                message={stopsError}
              >
                <Button title="Tentar de novo" variant="secondary" compact onPress={() => void loadStops()} />
              </InfoBanner>
            ) : null}

            <ToggleRow
              title="Acompanhar minha viagem"
              description={
                tripEnabled
                  ? 'GPS ativo. Você recebe um aviso a 400 m do ponto de descida.'
                  : 'Usa o GPS continuamente e avisa a 400 m do destino.'
              }
              value={tripEnabled}
              onValueChange={(value) => void handleTripToggle(value)}
              disabled={!destination}
            />

            {tripEnabled && !tripArrived && tripDistanceValue !== null ? (
              <Text style={styles.tripDistance}>
                Faltam {formatDistance(tripDistanceValue)} até {destination?.np} (~
                {walkingMinutes(tripDistanceValue)} min a pé).
              </Text>
            ) : null}

            {tripArrived ? (
              <InfoBanner
                tone="success"
                title="Você está chegando"
                message={`Faltam ${formatDistance(tripDistanceValue ?? 0)} até ${destination?.np ?? 'seu ponto'}. Desça no próximo ponto.`}
              >
                <Button title="Encerrar acompanhamento" variant="secondary" compact onPress={stopTrip} />
              </InfoBanner>
            ) : null}

            {tripError ? <InfoBanner tone="warning" title="GPS indisponível" message={tripError} /> : null}
          </Card>

          <CreditFooter />
        </>
      ) : null}

      <StopPickerModal
        visible={pickerVisible}
        stops={destinationOptions}
        userCoords={userCoords}
        onSelect={handleSelectDestination}
        onClose={() => setPickerVisible(false)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  kicker: {
    color: colors.primary,
    fontSize: font.tiny,
    fontWeight: '800',
    letterSpacing: 1,
  },
  stopName: {
    fontSize: font.heading,
    fontWeight: '800',
    color: colors.text,
  },
  stopAddress: {
    fontSize: font.small,
    color: colors.textMuted,
  },
  stopMeta: {
    fontSize: font.small,
    color: colors.textMuted,
    lineHeight: 20,
  },
  forecastMeta: {
    fontSize: font.tiny,
    color: colors.textMuted,
  },
  disclaimer: {
    fontSize: font.tiny,
    color: colors.textMuted,
    lineHeight: 17,
  },
  destinationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: spacing.md,
  },
  destinationText: {
    flex: 1,
    gap: 2,
  },
  destinationLabel: {
    fontSize: font.tiny,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 0.4,
  },
  destinationName: {
    fontSize: font.body,
    fontWeight: '700',
    color: colors.text,
  },
  tripDistance: {
    fontSize: font.small,
    color: colors.success,
    fontWeight: '600',
    lineHeight: 20,
  },
});
