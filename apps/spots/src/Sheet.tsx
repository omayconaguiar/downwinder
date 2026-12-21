import { COAST } from './coast.ts';
import { AREA, DEGREE, HEIGHT, toX, toY, WIDTH } from './projection.ts';
import styles from './SpotChart.module.css';

const coastline = COAST.map(([lon, lat]) => `${toX(lon).toFixed(1)} ${toY(lat).toFixed(1)}`);
const COAST_PATH = `M${coastline.join('L')}`;
const LAND_PATH = `${COAST_PATH}V${HEIGHT + 200}H-200Z`;

const MERIDIANS = [-40.5, -40, -39.5, -39, -38.5];
const PARALLELS = [-2.5, -3, -3.5];

/** The frame of a nautical chart is a ruler: each block is ten minutes of a degree. */
const TEN_MINUTES = DEGREE / 6;
const FRAME = 9;

/** The printed part of the chart: water, land, grid and frame. Purely decorative. */
export function Sheet() {
  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className={styles.sheet} aria-hidden="true">
      <rect width="100%" height="100%" className={styles.openSea} />
      <path d={COAST_PATH} className={styles.depth} strokeWidth="330" />
      <path d={COAST_PATH} className={styles.depth} strokeWidth="190" />
      <path d={COAST_PATH} className={styles.depth} strokeWidth="80" />
      <path d={LAND_PATH} className={styles.land} />

      <g className={styles.grid}>
        {MERIDIANS.map((lon) => (
          <path key={lon} d={`M${toX(lon)} 0V${HEIGHT}`} />
        ))}
        {PARALLELS.map((lat) => (
          <path key={lat} d={`M0 ${toY(lat)}H${WIDTH}`} />
        ))}
      </g>
      <g className={styles.degrees}>
        {MERIDIANS.map((lon) => (
          <text key={lon} x={toX(lon) + 7} y={FRAME + 21}>
            {formatDegrees(lon, 'W')}
          </text>
        ))}
        {PARALLELS.map((lat) => (
          <text key={lat} x={WIDTH - FRAME - 7} y={toY(lat) - 7} textAnchor="end">
            {formatDegrees(lat, 'S')}
          </text>
        ))}
      </g>

      <text x="640" y="150" className={styles.ocean}>
        Atlantic Ocean
      </text>

      <g className={styles.frame} strokeWidth={FRAME}>
        <path d={`M0 ${FRAME / 2}H${WIDTH}M0 ${HEIGHT - FRAME / 2}H${WIDTH}`} {...ruler(AREA.west)} />
        <path d={`M${FRAME / 2} 0V${HEIGHT}M${WIDTH - FRAME / 2} 0V${HEIGHT}`} {...ruler(-AREA.north)} />
      </g>
      <rect
        x={FRAME}
        y={FRAME}
        width={WIDTH - 2 * FRAME}
        height={HEIGHT - 2 * FRAME}
        className={styles.border}
      />
      <rect width={WIDTH} height={HEIGHT} className={styles.border} />
    </svg>
  );
}

/** Alternating blocks that line up with whole degrees, for a side that starts at `degrees`. */
function ruler(degrees: number) {
  const pastWholeDegree = degrees - Math.floor(degrees);
  return {
    strokeDasharray: TEN_MINUTES,
    strokeDashoffset: pastWholeDegree * DEGREE,
  };
}

function formatDegrees(value: number, hemisphere: string): string {
  const degrees = Math.floor(Math.abs(value));
  const minutes = Math.round((Math.abs(value) - degrees) * 60);
  return `${degrees}°${minutes ? `${minutes}′` : ''}${hemisphere}`;
}
