import * as Location from 'expo-location';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Coordinate } from '../lib/geo';

export type LocationStatus = 'loading' | 'granted' | 'denied' | 'error';

export type LocationState = {
  coords: Coordinate | null;
  status: LocationStatus;
  canAskAgain: boolean;
  error: string | null;
};

const INITIAL_STATE: LocationState = {
  coords: null,
  status: 'loading',
  canAskAgain: true,
  error: null,
};

async function readCurrentPosition(): Promise<Coordinate> {
  const servicesEnabled = await Location.hasServicesEnabledAsync();
  if (!servicesEnabled) {
    throw new Error('O GPS do celular está desligado. Ative a localização para continuar.');
  }
  const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
  return { latitude: position.coords.latitude, longitude: position.coords.longitude };
}

export function useCurrentLocation() {
  const [state, setState] = useState<LocationState>(INITIAL_STATE);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const refresh = useCallback(async () => {
    setState((previous) => ({ ...previous, status: previous.coords ? 'granted' : 'loading', error: null }));
    try {
      let permission = await Location.getForegroundPermissionsAsync();
      if (permission.status !== 'granted' && permission.canAskAgain) {
        permission = await Location.requestForegroundPermissionsAsync();
      }
      if (permission.status !== 'granted') {
        if (mounted.current) {
          setState({ coords: null, status: 'denied', canAskAgain: permission.canAskAgain, error: null });
        }
        return;
      }
      const coords = await readCurrentPosition();
      if (mounted.current) {
        setState({ coords, status: 'granted', canAskAgain: true, error: null });
      }
    } catch (error) {
      if (mounted.current) {
        setState({
          coords: null,
          status: 'error',
          canAskAgain: true,
          error: error instanceof Error ? error.message : 'Não foi possível obter sua localização.',
        });
      }
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { ...state, refresh };
}

export function useLocationWatch(enabled: boolean) {
  const [coords, setCoords] = useState<Coordinate | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled) return;
    let subscription: Location.LocationSubscription | null = null;
    let cancelled = false;

    const start = async () => {
      let permission = await Location.getForegroundPermissionsAsync();
      if (permission.status !== 'granted' && permission.canAskAgain) {
        permission = await Location.requestForegroundPermissionsAsync();
      }
      if (permission.status !== 'granted') {
        if (!cancelled) setError('Permissão de localização negada.');
        return;
      }
      subscription = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.Balanced, distanceInterval: 20, timeInterval: 5_000 },
        (position) => {
          setCoords({ latitude: position.coords.latitude, longitude: position.coords.longitude });
          setError(null);
        },
      );
    };

    start().catch(() => {
      if (!cancelled) setError('Não foi possível acompanhar sua localização.');
    });

    return () => {
      cancelled = true;
      subscription?.remove();
    };
  }, [enabled]);

  return { coords, error };
}
