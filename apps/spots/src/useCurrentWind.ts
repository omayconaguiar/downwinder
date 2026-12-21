import { useEffect, useState } from 'react';
import { SPOTS } from './spots.ts';

export interface Reading {
  knots: number;
  /** Where the wind comes from, in degrees clockwise from north. */
  from: number;
}

interface CurrentWind {
  /** Readings by beach id. Empty until they arrive. */
  readings: ReadonlyMap<string, Reading>;
  failed: boolean;
}

/** The part of the Open-Meteo response this app uses: one entry per beach, in request order. */
type CurrentResponse = { current: { wind_speed_10m: number; wind_direction_10m: number } }[];

const CURRENT_WIND_URL = `https://api.open-meteo.com/v1/forecast?${new URLSearchParams({
  latitude: SPOTS.map((spot) => spot.latitude).join(','),
  longitude: SPOTS.map((spot) => spot.longitude).join(','),
  current: 'wind_speed_10m,wind_direction_10m',
  wind_speed_unit: 'kn',
})}`;

/** Loads the wind at every beach right now. */
export function useCurrentWind(): CurrentWind {
  const [wind, setWind] = useState<CurrentWind>({ readings: new Map(), failed: false });

  useEffect(() => {
    const controller = new AbortController();
    fetch(CURRENT_WIND_URL, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`Open-Meteo answered ${response.status}`);
        return response.json() as Promise<CurrentResponse>;
      })
      .then((beaches) => {
        const readings = new Map<string, Reading>();
        SPOTS.forEach((spot, i) => {
          const now = beaches[i]?.current;
          if (now) readings.set(spot.id, { knots: now.wind_speed_10m, from: now.wind_direction_10m });
        });
        setWind({ readings, failed: false });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        console.error('Could not load the current wind', error);
        setWind({ readings: new Map(), failed: true });
      });
    return () => controller.abort();
  }, []);

  return wind;
}
