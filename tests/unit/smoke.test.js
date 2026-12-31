// Smoke test mínimo.
import { describe, it, expect } from 'vitest';
import { STATE } from '../../src/data/config.js';

describe('STATE (src/data/config.js)', () => {
  const CLAVES = ['TITLE', 'CREDITS', 'MENU', 'PLAYING', 'PAUSED', 'WIN', 'LOSE'];

  it('define las 7 claves de estado', () => {
    for (const clave of CLAVES) {
      expect(STATE).toHaveProperty(clave);
    }
    expect(Object.keys(STATE).length).toBe(7);
  });

  it('cada clave apunta a un string no vacío', () => {
    for (const clave of CLAVES) {
      expect(typeof STATE[clave]).toBe('string');
      expect(STATE[clave].length).toBeGreaterThan(0);
    }
  });
});