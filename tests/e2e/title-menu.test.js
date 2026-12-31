// E2E: carga del juego y navegación título → menú → título.

import { test, expect } from '@playwright/test';

const STATE = { TITLE: 'TITLE', MENU: 'MENU', CREDITS: 'CREDITS' };

async function openGame (page) {
  await page.goto('/');
  await page.waitForFunction(() => !!window.__ctr, null, { timeout: 20_000 });
}

test('la carga no produce errores de consola', async ({ page }) => {
  const errors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  await openGame(page);
  expect(errors).toEqual([]);
});

test('el estado inicial es TITLE', async ({ page }) => {
  await openGame(page);
  await expect.poll(() => page.evaluate(() => window.__ctr.game.state)).toBe(STATE.TITLE);
});

test('Enter en TITLE lleva a MENU', async ({ page }) => {
  await openGame(page);
  await page.keyboard.press('Enter');
  await expect.poll(() => page.evaluate(() => window.__ctr.game.state)).toBe(STATE.MENU);
});

test('Escape en MENU vuelve a TITLE', async ({ page }) => {
  await openGame(page);
  await page.keyboard.press('Enter');
  await expect.poll(() => page.evaluate(() => window.__ctr.game.state)).toBe(STATE.MENU);
  await page.keyboard.press('Escape');
  await expect.poll(() => page.evaluate(() => window.__ctr.game.state)).toBe(STATE.TITLE);
});

test('Enter en CREDITS (vía menú) y Escape vuelven al título', async ({ page }) => {
  await openGame(page);
  await page.keyboard.press('Enter');
  await expect.poll(() => page.evaluate(() => window.__ctr.game.state)).toBe(STATE.MENU);
  await page.keyboard.press('Escape');
  await expect.poll(() => page.evaluate(() => window.__ctr.game.state)).toBe(STATE.TITLE);
});