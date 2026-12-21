import { type Spot, WindBarb } from '@downwinder/kit';
import { type CSSProperties, useState } from 'react';
import { useForecast } from './useForecast.ts';
import {
  compassPoint,
  findRideWindow,
  formatHour,
  isRideable,
  RIDEABLE_KNOTS,
  strongestHour,
  type WindHour,
} from './wind.ts';
import styles from './WindForecast.module.css';

const DAYS = ['Today', 'Tomorrow'];

export interface WindForecastProps {
  spot: Spot;
}

export default function WindForecast({ spot }: WindForecastProps) {
  const [day, setDay] = useState(0);
  const forecast = useForecast(spot);
  const hours = forecast.status === 'ready' ? (forecast.days[day] ?? []) : [];

  return (
    <section className={styles.forecast} aria-labelledby="forecast-title">
      <header className={styles.header}>
        <div>
          <h2 id="forecast-title" className={styles.title}>
            {spot.name}
          </h2>
          <p className={styles.verdict} aria-live="polite">
            {forecast.status === 'loading' && 'Loading the forecast'}
            {forecast.status === 'error' && 'No forecast'}
            {forecast.status === 'ready' && describe(hours)}
          </p>
        </div>
        <fieldset className={styles.days}>
          <legend className={styles.srOnly}>Day</legend>
          {DAYS.map((label, i) => (
            <label key={label}>
              <input
                type="radio"
                name="forecast-day"
                checked={i === day}
                onChange={() => setDay(i)}
              />
              <span>{label}</span>
            </label>
          ))}
        </fieldset>
      </header>

      <div className={styles.hours}>
        {forecast.status === 'error' ? (
          <div className={styles.problem}>
            <p>The wind service did not answer. Check your connection and try again.</p>
            <button type="button" onClick={forecast.retry}>
              Try again
            </button>
          </div>
        ) : (
          <HourTable hours={hours} />
        )}
      </div>
    </section>
  );
}

function describe(hours: WindHour[]): string {
  const ride = findRideWindow(hours);
  return ride
    ? `Enough wind from ${formatHour(ride.start)} to ${formatHour(ride.end)}`
    : `Under ${RIDEABLE_KNOTS} knots all day`;
}

function HourTable({ hours }: { hours: WindHour[] }) {
  const peak = strongestHour(hours);
  return (
    <table className={styles.table}>
      {peak && (
        <caption>
          Strongest at {formatHour(peak.hour)}: {Math.round(peak.knots)} knots, gusting to{' '}
          {Math.round(peak.gusts)}
        </caption>
      )}
      <thead>
        <tr>
          <th scope="col">Hour</th>
          <th scope="col">From</th>
          <th scope="col">Speed and gusts, in knots</th>
        </tr>
      </thead>
      <tbody>
        {hours.map((entry) => (
          <tr key={entry.hour} data-rideable={isRideable(entry)}>
            <th scope="row">{formatHour(entry.hour)}</th>
            <td className={styles.from}>
              <WindBarb knots={entry.knots} from={entry.from} size={30} />
              {compassPoint(entry.from)}
            </td>
            <td>
              <div
                className={styles.bar}
                style={{ '--knots': entry.knots, '--gusts': entry.gusts } as CSSProperties}
              >
                <strong>{Math.round(entry.knots)}</strong>
                <span className={styles.gusts}>{Math.round(entry.gusts)}</span>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
