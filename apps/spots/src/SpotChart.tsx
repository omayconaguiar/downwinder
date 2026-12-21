import { type Spot, WindBarb } from '@downwinder/kit';
import { HEIGHT, toX, toY, WIDTH } from './projection.ts';
import { Sheet } from './Sheet.tsx';
import { SPOTS } from './spots.ts';
import { useCurrentWind } from './useCurrentWind.ts';
import styles from './SpotChart.module.css';

export interface SpotChartProps {
  selectedId: string;
  onSelect: (spot: Spot) => void;
}

export default function SpotChart({ selectedId, onSelect }: SpotChartProps) {
  const { readings, failed } = useCurrentWind();

  return (
    <section className={styles.chart} aria-labelledby="chart-title">
      <header className={styles.titleBlock}>
        <h2 id="chart-title">Wind right now</h2>
        <p>
          {failed
            ? 'The wind could not be loaded. You can still pick a beach.'
            : 'Pick a beach to see its day.'}
        </p>
        <ul>
          <li>
            <WindBarb knots={5} from={90} /> 5 knots
          </li>
          <li>
            <WindBarb knots={10} from={90} /> 10 knots
          </li>
          <li>
            <WindBarb knots={15} from={90} /> 15 knots
          </li>
        </ul>
      </header>

      <div className={styles.map}>
        <Sheet />
        <fieldset className={styles.spots}>
          <legend className={styles.srOnly}>Beach</legend>
          {SPOTS.map((spot) => {
            const now = readings.get(spot.id);
            return (
              <label
                key={spot.id}
                className={styles.spot}
                data-spot={spot.id}
                style={{
                  left: `${(toX(spot.longitude) / WIDTH) * 100}%`,
                  top: `${(toY(spot.latitude) / HEIGHT) * 100}%`,
                }}
              >
                <input
                  type="radio"
                  name="spot"
                  checked={spot.id === selectedId}
                  onChange={() => onSelect(spot)}
                />
                <WindBarb knots={now?.knots} from={now?.from} />
                <span className={styles.name}>
                  {spot.name}
                  {now && <span className={styles.knots}> {Math.round(now.knots)} kn</span>}
                </span>
              </label>
            );
          })}
        </fieldset>
      </div>
    </section>
  );
}
