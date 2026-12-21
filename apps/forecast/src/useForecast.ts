import type { Spot } from '@downwinder/kit';
import { useEffect, useState } from 'react';
import { type HourlyWind, toDays, type WindHour } from './wind.ts';

type Forecast =
  | { status: 'loading' }
  | { status: 'error'; retry: () => void }
  | { status: 'ready'; days: WindHour[][] };

function forecastUrl({ latitude, longitude }: Spot): string {
  const query = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    hourly: 'wind_speed_10m,wind_gusts_10m,wind_direction_10m',
    wind_speed_unit: 'kn',
    timezone: 'America/Fortaleza',
    forecast_days: '2',
  });
  return `https://api.open-meteo.com/v1/forecast?${query}`;
}

/** Loads today's and tomorrow's hourly wind for a beach. */
export function useForecast(spot: Spot): Forecast {
  const [attempt, setAttempt] = useState(0);
  const url = forecastUrl(spot);
  // The part after # is never sent. It makes a retry a new request, so the effect runs again.
  const request = `${url}#${attempt}`;
  const [answer, setAnswer] = useState<{ request: string; days: WindHour[][] | null }>();

  useEffect(() => {
    const controller = new AbortController();
    fetch(request, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`Open-Meteo answered ${response.status}`);
        return response.json() as Promise<HourlyWind>;
      })
      .then((data) => setAnswer({ request, days: toDays(data) }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        console.error('Could not load the forecast', error);
        setAnswer({ request, days: null });
      });
    return () => controller.abort();
  }, [request]);

  // An answer to an older request is stale: the reader picked another beach or retried.
  if (answer?.request !== request) return { status: 'loading' };
  if (!answer.days) return { status: 'error', retry: () => setAttempt((n) => n + 1) };
  return { status: 'ready', days: answer.days };
}
