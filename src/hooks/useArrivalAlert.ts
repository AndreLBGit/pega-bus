import { useCallback, useEffect, useRef } from 'react';
import { Alert } from 'react-native';
import { notifyNow } from '../lib/notifications';
import { formatMinutes } from '../lib/time';
import type { Arrival } from '../types/olhovivo';

type Options = {
  enabled: boolean;
  thresholdMinutes: number;
  arrivals: Arrival[];
  lineLabel: string;
  stopLabel: string;
};

export function useArrivalAlert({ enabled, thresholdMinutes, arrivals, lineLabel, stopLabel }: Options) {
  const notifiedVehicles = useRef(new Set<string>());

  useEffect(() => {
    if (!enabled) return;
    const next = arrivals.find((arrival) => arrival.minutes <= thresholdMinutes);
    if (!next || notifiedVehicles.current.has(next.vehicleId)) return;

    notifiedVehicles.current.add(next.vehicleId);
    const detail = next.minutes <= 0 ? 'agora' : `em ${formatMinutes(next.minutes)}`;
    const message = `Linha ${lineLabel} no ponto ${stopLabel} ${detail}.`;

    void notifyNow(`Ônibus chegando ${detail}`, message).catch(() => undefined);
    Alert.alert('Seu ônibus está chegando', message);
  }, [enabled, thresholdMinutes, arrivals, lineLabel, stopLabel]);

  const reset = useCallback(() => {
    notifiedVehicles.current.clear();
  }, []);

  return { reset };
}
