import assert from 'node:assert/strict';
import { test } from 'node:test';
import { compassPoint, findRideWindow, strongestHour, toDays, type WindHour } from './wind.ts';

const hours = (speeds: number[]): WindHour[] =>
  speeds.map((knots, i) => ({ hour: 6 + i, knots, gusts: knots, from: 90 }));

test('finds the longest run of rideable hours', () => {
  assert.deepEqual(findRideWindow(hours([13, 8, 12, 14, 15, 9])), { start: 8, end: 11 });
});

test('returns null when the wind never reaches 12 knots', () => {
  assert.equal(findRideWindow(hours([5, 11.4, 9])), null);
});

test('judges the rounded speed, the same number the table shows', () => {
  assert.deepEqual(findRideWindow(hours([11.6])), { start: 6, end: 7 });
});

test('finds the strongest hour', () => {
  assert.equal(strongestHour(hours([10, 14.2, 14.4, 9]))?.hour, 8);
});

test('groups hours by day and drops the night', () => {
  const time = ['2026-12-21T05:00', '2026-12-21T06:00', '2026-12-21T19:00', '2026-12-22T12:00'];
  const values = [1, 2, 3, 4];
  const days = toDays({
    hourly: {
      time,
      wind_speed_10m: values,
      wind_gusts_10m: values,
      wind_direction_10m: values,
    },
  });
  assert.deepEqual(
    days.map((day) => day.map((entry) => entry.hour)),
    [[6], [12]],
  );
});

test('names eight compass points', () => {
  assert.equal(compassPoint(95), 'E');
  assert.equal(compassPoint(350), 'N');
  assert.equal(compassPoint(130), 'SE');
});
