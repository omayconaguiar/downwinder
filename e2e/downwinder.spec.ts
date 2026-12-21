import { expect, type Page, test } from '@playwright/test';

const HOURS = Array.from({ length: 48 }, (_, i) => i);

/** 20 knots from the east at every hour, so the page doesn't depend on today's weather. */
const steadyWind = {
  current: { wind_speed_10m: 20, wind_direction_10m: 90 },
  hourly: {
    time: HOURS.map((i) => `2026-01-0${1 + Math.floor(i / 24)}T${String(i % 24).padStart(2, '0')}:00`),
    wind_speed_10m: HOURS.map(() => 20),
    wind_gusts_10m: HOURS.map(() => 27),
    wind_direction_10m: HOURS.map(() => 90),
  },
};

test.beforeEach(async ({ page }) => {
  await page.route('https://api.open-meteo.com/**', (route) => {
    // The chart asks for all five beaches at once and gets a list. The forecast asks for one.
    const beaches = new URL(route.request().url()).searchParams.get('latitude')?.split(',') ?? [];
    return route.fulfill({
      json: beaches.length > 1 ? beaches.map(() => steadyWind) : steadyWind,
    });
  });
});

/** Turns the seams on and reads which address a remote was loaded from. */
async function originOf(page: Page, remote: string): Promise<string> {
  await page.getByRole('switch', { name: 'Show seams' }).check();
  const link = page.locator(`[data-remote="${remote}"]`).getByRole('link').first();
  return new URL((await link.getAttribute('href')) ?? '').origin;
}

test('picking a beach in one remote updates the other', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Cumbuco' })).toBeVisible();

  await page.getByRole('radio', { name: /Taíba/ }).check();

  await expect(page.getByRole('heading', { name: 'Taíba' })).toBeVisible();
  await expect(page.getByText('Enough wind from 6:00 to 18:00')).toBeVisible();
});

test('each part of the page comes from its own deployment', async ({ page, baseURL }) => {
  await page.goto('/');
  const origins = [
    new URL(baseURL ?? '').origin,
    await originOf(page, 'spots'),
    await originOf(page, 'forecast'),
  ];

  expect(new Set(origins).size).toBe(3);
});

for (const [dead, message, alive] of [
  ['forecast', 'The forecast could not be loaded', 'Wind right now'],
  ['spots', 'The chart could not be loaded', 'Cumbuco'],
] as const) {
  test(`the page survives when ${dead} is down`, async ({ page }) => {
    await page.goto('/');
    const origin = await originOf(page, dead);
    await page.route(`${origin}/**`, (route) => route.abort());

    await page.reload();

    await expect(page.getByRole('alert')).toContainText(message);
    await expect(page.getByRole('heading', { name: alive })).toBeVisible();
  });
}
