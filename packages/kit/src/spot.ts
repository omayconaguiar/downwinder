/** A beach on the route. This is the only data the host passes between the two remotes. */
export interface Spot {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
}

/** Where the route starts, and the beach every app shows first. */
export const CUMBUCO: Spot = {
  id: 'cumbuco',
  name: 'Cumbuco',
  latitude: -3.626,
  longitude: -38.726,
};
