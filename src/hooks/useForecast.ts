import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { errorMessage, getStopForecast } from '../api/olhovivo';
import { minutesUntil } from '../lib/time';
import type { Arrival, PrevisaoParada } from '../types/olhovivo';

export const FORECAST_REFRESH_MS = 25_000;

type LoadMode = 'initial' | 'manual' | 'silent';

export function useForecast(codigoParada: number, codigoLinha: number) {
  const [forecast, setForecast] = useState<PrevisaoParada | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const active = useRef(true);

  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
    };
  }, []);

  const load = useCallback(
    async (mode: LoadMode = 'silent') => {
      if (mode === 'manual') setRefreshing(true);
      if (mode === 'initial') setLoading(true);
      try {
        const data = await getStopForecast(codigoParada, codigoLinha);
        if (!active.current) return;
        setForecast(data);
        setUpdatedAt(new Date());
        setError(null);
      } catch (err) {
        if (!active.current) return;
        setError(errorMessage(err));
      } finally {
        if (active.current) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [codigoParada, codigoLinha],
  );

  useEffect(() => {
    void load('initial');
    const interval = setInterval(() => {
      void load('silent');
    }, FORECAST_REFRESH_MS);
    return () => clearInterval(interval);
  }, [load]);

  const arrivals = useMemo<Arrival[]>(() => {
    const lines = forecast?.p?.l ?? [];
    const byVehicle = new Map<string, Arrival>();
    for (const line of lines) {
      for (const vehicle of line.vs) {
        const minutes = minutesUntil(forecast?.hr ?? '', vehicle.t);
        if (minutes === null) continue;
        const arrival: Arrival = {
          vehicleId: vehicle.p,
          minutes,
          predictedTime: vehicle.t,
          accessible: vehicle.a,
        };
        const existing = byVehicle.get(vehicle.p);
        if (!existing || arrival.minutes < existing.minutes) {
          byVehicle.set(vehicle.p, arrival);
        }
      }
    }
    return [...byVehicle.values()].sort((a, b) => a.minutes - b.minutes);
  }, [forecast]);

  return {
    forecast,
    arrivals,
    loading,
    refreshing,
    error,
    updatedAt,
    refresh: () => load('manual'),
  };
}
