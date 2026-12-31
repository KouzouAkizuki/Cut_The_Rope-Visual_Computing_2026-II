// E2E: controles durante el juego (iniciar nivel, pausa con P/Escape, reinicio con R).

import { test, expect } from '@playwright/test';

const STATE = { PLAYING: 'PLAYING', PAUSED: 'PAUSED', LOSE: 'LOSE' };

async function openGame (page) {
  await page.goto('/');
  await page.waitForFunction(() => !!window.__ctr, null, { timeout: 20_000 });
}

test('startLevel(0) pone el juego en PLAYING', async ({ page }) => {
  await openGame(page);
  await page.evaluate(() => window.__ctr.game.startLevel(0));
  await expect.poll(() => page.evaluate(() => window.__ctr.game.state)).toBe(STATE.PLAYING);
});

test('P pausa y reanuda el nivel', async ({ page }) => {
  await openGame(page);
  await page.evaluate(() => window.__ctr.game.startLevel(0));
  await expect.poll(() => page.evaluate(() => window.__ctr.game.state)).toBe(STATE.PLAYING);

  await page.keyboard.press('p');
  await expect.poll(() => page.evaluate(() => window.__ctr.game.state)).toBe(STATE.PAUSED);

  await page.keyboard.press('p');
  await expect.poll(() => page.evaluate(() => window.__ctr.game.state)).toBe(STATE.PLAYING);
});

test('R reinicia y el juego sigue en PLAYING', async ({ page }) => {
  await openGame(page);
  await page.evaluate(() => window.__ctr.game.startLevel(0));
  await expect.poll(() => page.evaluate(() => window.__ctr.game.state)).toBe(STATE.PLAYING);

  const timeBefore = await page.evaluate(() => window.__ctr.game.time);
  await expect
    .poll(() => page.evaluate(() => window.__ctr.game.time), { timeout: 5_000 })
    .toBeGreaterThan(timeBefore);

  await page.keyboard.press('r');
  await expect.poll(() => page.evaluate(() => window.__ctr.game.state)).toBe(STATE.PLAYING);
  await expect
    .poll(() => page.evaluate(() => window.__ctr.game.time), { timeout: 5_000 })
    .toBeLessThan(0.5);
});

test('Escape pausa y el menú de pausa existe (estado PAUSED)', async ({ page }) => {
  await openGame(page);
  await page.evaluate(() => window.__ctr.game.startLevel(0));
  await expect.poll(() => page.evaluate(() => window.__ctr.game.state)).toBe(STATE.PLAYING);

  await page.keyboard.press('Escape');
  await expect.poll(() => page.evaluate(() => window.__ctr.game.state)).toBe(STATE.PAUSED);

  const pauseMenuExists = await page.evaluate(() => {
    const menu = window.__ctr.game.pauseMenu;
    return Boolean(menu && menu.buttons && menu.buttons.resume && menu.buttons.menu);
  });
  expect(pauseMenuExists).toBe(true);
});