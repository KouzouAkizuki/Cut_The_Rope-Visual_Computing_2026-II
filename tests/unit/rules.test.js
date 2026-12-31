// Lógica pura de puntuación.
import { describe, it, expect } from 'vitest';
import { calculateScore } from '../../src/core/rules.js';
import { TUNING } from '../../src/data/config.js';

describe('calculateScore', () => {
  it('tiempo 0: bonus de tiempo máximo (defaultLevelTime * timeBonusPerSecond)', () => {
    const r = calculateScore({ starsCollected: 0, time: 0 });
    expect(r.timeBonus).toBe(TUNING.defaultLevelTime * TUNING.timeBonusPerSecond);
  });

  it('tiempo >= defaultLevelTime: bonus de tiempo 0', () => {
    expect(calculateScore({ starsCollected: 0, time: TUNING.defaultLevelTime }).timeBonus).toBe(0);
    expect(calculateScore({ starsCollected: 0, time: TUNING.defaultLevelTime + 10 }).timeBonus).toBe(0);
  });

  it('0 estrellas: starBonus 0', () => {
    expect(calculateScore({ starsCollected: 0, time: 0 }).starBonus).toBe(0);
  });

  it('3 estrellas: starBonus = 3 * starPoints', () => {
    expect(calculateScore({ starsCollected: 3, time: 0 }).starBonus).toBe(3 * TUNING.starPoints);
  });

  it('el total se redondea con Math.ceil y es entero', () => {
    const r = calculateScore({ starsCollected: 0, time: 12.345 });
    expect(r.timeBonus).toBeCloseTo(1765.5, 5);
    expect(r.total).toBe(Math.ceil(1765.5));
    expect(Number.isInteger(r.total)).toBe(true);
  });

  it('total = starBonus + timeBonus (con ceil)', () => {
    const r = calculateScore({ starsCollected: 2, time: 10 });
    expect(r.starBonus).toBe(2000);
    expect(r.timeBonus).toBe(2000);
    expect(r.total).toBe(r.starBonus + r.timeBonus);
    expect(r.total).toBe(4000);
  });
});