import { CUMBUCO, type Spot } from '@downwinder/kit';

/** Kitesurf beaches from west to east, so the arrow keys move the way the chart reads. */
export const SPOTS: readonly Spot[] = [
  { id: 'jericoacoara', name: 'Jericoacoara', latitude: -2.8, longitude: -40.516 },
  { id: 'icaraizinho', name: 'Icaraizinho', latitude: -3.024, longitude: -39.643 },
  { id: 'flecheiras', name: 'Flecheiras', latitude: -3.233, longitude: -39.267 },
  { id: 'taiba', name: 'Taíba', latitude: -3.506, longitude: -38.916 },
  CUMBUCO,
];
