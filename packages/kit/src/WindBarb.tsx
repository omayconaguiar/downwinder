import { barbParts } from './barb.ts';

const STAFF = 17;
const STEP = 3.6;
const REACH = 8;

interface WindBarbProps {
  /** Leave it out when there is no reading: only the dot is drawn. Zero means calm, a ring. */
  knots?: number;
  /** Where the wind comes from, in degrees clockwise from north. */
  from?: number;
  /** Width and height in pixels. */
  size?: number;
}

/**
 * The symbol weather charts use for wind. The staff points to where the wind comes from.
 * A short line is 5 knots, a long line 10, a triangle 50.
 *
 * The feathers point to the low-pressure side, which is the left of the staff here because
 * Ceará is in the southern hemisphere. In the northern hemisphere they go on the right.
 */
export function WindBarb({ knots, from = 0, size = 36 }: WindBarbProps) {
  const { flags, long, short } = barbParts(knots ?? 0);
  const feathers: string[] = [];
  let y = -STAFF;

  for (let i = 0; i < flags; i++) {
    feathers.push(`M0 ${y}L${-REACH} ${y}L0 ${y + STEP}Z`);
    y += STEP * 1.5;
  }
  for (let i = 0; i < long; i++) {
    feathers.push(`M0 ${y}L${-REACH} ${y - 3}`);
    y += STEP;
  }
  if (short) {
    // On its own, the short line sits one step in, so it can't be mistaken for a long one.
    if (flags + long === 0) y += STEP;
    feathers.push(`M0 ${y}L${-REACH / 2} ${y - 1.5}`);
  }

  return (
    <svg viewBox="-20 -20 40 40" width={size} height={size} overflow="visible" aria-hidden="true">
      <g
        transform={`rotate(${from})`}
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {feathers.length > 0 && <path d={`M0 0V${-STAFF}${feathers.join('')}`} />}
        {feathers.length === 0 && knots !== undefined && <circle r="5.5" fill="none" />}
      </g>
      <circle r="2.6" fill="currentColor" />
    </svg>
  );
}
