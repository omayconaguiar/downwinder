export interface BarbParts {
  /** Triangles, 50 knots each. */
  flags: number;
  /** Long lines, 10 knots each. */
  long: number;
  /** Short lines, 5 knots each. Never more than one. */
  short: number;
}

/** Splits a wind speed into the feathers of a wind barb, rounded to the nearest 5 knots. */
export function barbParts(knots: number): BarbParts {
  const rounded = Math.round(knots / 5) * 5;
  return {
    flags: Math.floor(rounded / 50),
    long: Math.floor((rounded % 50) / 10),
    short: (rounded % 10) / 5,
  };
}
