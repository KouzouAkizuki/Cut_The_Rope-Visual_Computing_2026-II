// E2E: persistencia en localStorage (progreso de niveles y mute).

import { test, expect } from '@playwright/test';

const PROGRESS_KEY = 'ctr_progress_v1';
const MUTED_KEY = 'ctr_muted_v1';

async function openGame (page) {
  await page.goto('/');
  await page.waitForFunction(() => !!window.__ctr, null, { timeout: 20_000 });
}

test('el progreso completado sobrevive a la recarga', async ({ page }) => {
  await openGame(page);

  await page.evaluate(() => window.__ctr.game.progress.markCompleted(0, 3, 3000));

  await page.reload();
  await page.waitForFunction(() => !!window.__ctr, null, { timeout: 20_000 });

  const result = await page.evaluate(() => {
    const game = window.__ctr.game;
    return {
      unlocked1: game.progress.isUnlocked(1),
      bestStars0: game.progress.bestStars[0],
    };
  });
  expect(result.unlocked1).toBe(true);
  expect(result.bestStars0).toBe(3);

  const stored = await page.evaluate((key) => localStorage.getItem(key), PROGRESS_KEY);
  expect(stored).not.toBeNull();
  const parsed = JSON.parse(stored);
  expect(parsed.bestStars[0]).toBe(3);
  expect(parsed.unlocked[1]).toBe(true);
});

test('el mute persiste en localStorage tras recargar', async ({ page }) => {
  await openGame(page);

  await expect
    .poll(() => page.evaluate(() => localStorage.getItem('ctr_muted_v1')))
    .toBe(null);

  await page.evaluate(() => window.__ctr.game.toggleMute());
  await expect
    .poll(() => page.evaluate((key) => localStorage.getItem(key), MUTED_KEY))
    .toBe('1');

  await page.reload();
  await page.waitForFunction(() => !!window.__ctr, null, { timeout: 20_000 });

  const muted = await page.evaluate(() => localStorage.getItem('ctr_muted_v1'));
  expect(muted).toBe('1');

  await page.evaluate(() => window.__ctr.game.toggleMute());
  await expect
    .poll(() => page.evaluate((key) => localStorage.getItem(key), MUTED_KEY))
    .toBe('0');
});