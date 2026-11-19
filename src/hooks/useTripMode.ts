import * as Location from 'expo-location';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';
import { distanceInMeters, formatDistance, stopCoordinate } from '../lib/geo';
import { notifyNow, requestNotificationPermission } from '../lib/notifications';
import type { Parada } from '../types/olhovivo';
import { useLocationWatch } from './useLocation';

const ARRIVAL_RADIUS_M = 400;

export type TripStartResult =
  | { ok: true }
  | { ok: false; reason: 'no-destination' | 'no-permission'; message: string };

export function useTripMode(destination: Parada | null) {
  const [enabled, setEnabled] = useState(false);
  const [arrived, setArrived] = useState(false);
  const notifiedDestination = useRef<number | null>(null);
  const { coords, error } = useLocationWatch(enabled);

  const distance =
    coords && destination ? distanceInMeters(coords, stopCoordinate(destination)) : null;

  const reset = useCallback(() => {
    setArrived(false);
    notifiedDestination.current = null;
  }, []);

  const stop = useCallback(() => {
    setEnabled(false);
    reset();
  }, [reset]);

  const start = useCallback(async (): Promise<TripStartResult> => {
    if (!destination) {
      return {
        ok: false,
        reason: 'no-destination',
        message: 'Escolha o ponto de descida antes de iniciar o modo viagem.',
      };
    }

    let permission = await Location.getForegroundPermissionsAsync();
    if (permission.status !== 'granted' && permission.canAskAgain) {
      permission = await Location.requestForegroundPermissionsAsync();
    }
    if (permission.status !== 'granted') {
      return {
        ok: false,
        reason: 'no-permission',
        message: 'O modo viagem precisa da sua localização. Autorize o GPS nas configurações do celular.',
      };
    }

    void requestNotificationPermission().catch(() => undefined);
    reset();
    setEnabled(true);
    return { ok: true };
  }, [destination, reset]);

  useEffect(() => {
    if (!enabled || !destination || distance === null) return;
    if (distance > ARRIVAL_RADIUS_M || notifiedDestination.current === destination.cp) return;

    notifiedDestination.current = destination.cp;
    setArrived(true);
    void notifyNow(
      'Hora de descer',
      `Faltam ${formatDistance(distance)} até ${destination.np}. Desça no próximo ponto.`,
    ).catch(() => undefined);
    Alert.alert(
      'Você está chegando',
      `Faltam ${formatDistance(distance)} até ${destination.np}. Prepare-se para descer.`,
    );
  }, [enabled, destination, distance]);

  return { enabled, start, stop, reset, arrived, coords, distance, error };
}
