/** The area the chart covers, in degrees. */
export const AREA = { west: -40.85, east: -38.25, north: -2.3, south: -3.95 };

/** Drawing units per degree. Ceará is close enough to the equator to use one scale for both axes. */
export const DEGREE = 400;

export const WIDTH = (AREA.east - AREA.west) * DEGREE;
export const HEIGHT = (AREA.north - AREA.south) * DEGREE;

export const toX = (longitude: number) => (longitude - AREA.west) * DEGREE;
export const toY = (latitude: number) => (AREA.north - latitude) * DEGREE;
