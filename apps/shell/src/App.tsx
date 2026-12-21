import { CUMBUCO } from '@downwinder/kit';
import { lazy, useState } from 'react';
import { version } from '../package.json' with { type: 'json' };
import { RemoteSlot } from './RemoteSlot.tsx';
import { Seam } from './Seam.tsx';
import styles from './App.module.css';

// These two are not in the host's bundle. The browser fetches them from their own deployments.
const SpotChart = lazy(() => import('spots/SpotChart'));
const WindForecast = lazy(() => import('forecast/WindForecast'));

export function App() {
  // The host starts with a beach of its own, so the forecast works even without the chart.
  const [spot, setSpot] = useState(CUMBUCO);
  const [showSeams, setShowSeams] = useState(false);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1>Downwinder</h1>
          <p>Kitesurfing wind along the Ceará coast in Brazil, from Cumbuco to Jericoacoara.</p>
        </div>
        <label className={styles.switch}>
          <input
            type="checkbox"
            role="switch"
            checked={showSeams}
            onChange={(event) => setShowSeams(event.target.checked)}
          />
          Show seams
        </label>
        {showSeams && (
          <div className={styles.explainer}>
            <Seam name="shell" version={version} origin={window.location.origin} />
            <p>Each outlined part below was built and deployed on its own, then loaded into this page.</p>
          </div>
        )}
      </header>

      <main className={styles.main}>
        <RemoteSlot name="spots" title="The chart" showSeam={showSeams}>
          <SpotChart selectedId={spot.id} onSelect={setSpot} />
        </RemoteSlot>
        <RemoteSlot name="forecast" title="The forecast" showSeam={showSeams}>
          <WindForecast spot={spot} />
        </RemoteSlot>
      </main>

      <footer className={styles.footer}>
        Weather data by <a href="https://open-meteo.com/">Open-Meteo.com</a>, from a forecast model
        rather than instruments on the beach. Coastline by{' '}
        <a href="https://www.naturalearthdata.com/">Natural Earth</a>.
      </footer>
    </div>
  );
}
