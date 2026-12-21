/** About the least wind a kitesurfer can ride in, in knots. */
export const RIDEABLE_KNOTS = 12;

/** Hours shown for each day. The sun sets around 18:00 in Ceará all year. */
const FIRST_HOUR = 6;
const LAST_HOUR = 17;

export interface WindHour {
  /** Hour of the day at the beach, 0 to 23. */
  hour: number;
  knots: number;
  gusts: number;
  /** Where the wind comes from, in degrees clockwise from north. */
  from: number;
}

/** The part of the Open-Meteo response this app uses. */
export interface HourlyWind {
  hourly: {
    time: string[];
    wind_speed_10m: number[];
    wind_gusts_10m: number[];
    wind_direction_10m: number[];
  };
}

/** Groups the hourly response into days, keeping daylight hours only. */
export function toDays({ hourly }: HourlyWind): WindHour[][] {
  const days = new Map<string, WindHour[]>();
  hourly.time.forEach((time, i) => {
    // Local time at the beach, for example "2026-12-21T14:00".
    const [date = '', clock = ''] = time.split('T');
    const hour = Number.parseInt(clock, 10);
    if (hour < FIRST_HOUR || hour > LAST_HOUR) return;
    const day = days.get(date) ?? [];
    day.push({
      hour,
      knots: hourly.wind_speed_10m[i] ?? 0,
      gusts: hourly.wind_gusts_10m[i] ?? 0,
      from: hourly.wind_direction_10m[i] ?? 0,
    });
    days.set(date, day);
  });
  return [...days.values()];
}

export function isRideable({ knots }: WindHour): boolean {
  return Math.round(knots) >= RIDEABLE_KNOTS;
}

export interface RideWindow {
  start: number;
  /** The hour the window closes: a last rideable hour of 16 means it ends at 17. */
  end: number;
}

/** The longest unbroken run of rideable hours, or null when the wind never gets there. */
export function findRideWindow(hours: WindHour[]): RideWindow | null {
  const windows: RideWindow[] = [];
  for (const entry of hours) {
    if (!isRideable(entry)) continue;
    const open = windows.at(-1);
    if (open?.end === entry.hour) open.end = entry.hour + 1;
    else windows.push({ start: entry.hour, end: entry.hour + 1 });
  }
  const byLength = windows.toSorted((a, b) => b.end - b.start - (a.end - a.start));
  return byLength[0] ?? null;
}

/** The hour with the highest average speed. */
export function strongestHour(hours: WindHour[]): WindHour | undefined {
  return hours.toSorted((a, b) => b.knots - a.knots)[0];
}

const COMPASS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

/** Turns degrees into one of eight compass points, for example 95 into "E". */
export function compassPoint(degrees: number): string {
  return COMPASS[Math.round(degrees / 45) % 8] ?? 'N';
}

export function formatHour(hour: number): string {
  return `${hour}:00`;
}
