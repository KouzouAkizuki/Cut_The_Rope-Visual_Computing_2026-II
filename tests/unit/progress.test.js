// Lógica pura de progreso persistente.
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ProgressStore } from '../../src/core/progress.js';
import { PROGRESS_KEY } from '../../src/data/config.js';

const NIVELES = [
  { name: 'A', stars: [{}, {}] },
  { name: 'B', stars: [{}, {}, {}] },
  { name: 'C', stars: [{}] },
];

function fakeLocalStorage () {
  const store = new Map();
  return {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => { store.set(k, String(v)); },
    removeItem: (k) => { store.delete(k); },
    _store: store,
  };
}

describe('ProgressStore', () => {
  let ls;

  beforeEach(() => {
    ls = fakeLocalStorage();
    vi.stubGlobal('localStorage', ls);
  });

  it('estado inicial: solo el nivel 0 desbloqueado y arrays a cero', () => {
    const p = new ProgressStore(NIVELES);
    expect(p.bestStars).toEqual([0, 0, 0]);
    expect(p.bestScores).toEqual([0, 0, 0]);
    expect(p.completed).toEqual([false, false, false]);
    expect(p.unlocked).toEqual([true, false, false]);
    expect(p.isUnlocked(0)).toBe(true);
    expect(p.isUnlocked(1)).toBe(false);
  });

  it('JSON corrupto ("{{{") no lanza y deja el estado por defecto', () => {
    ls.setItem(PROGRESS_KEY, '{{{');
    expect(() => new ProgressStore(NIVELES)).not.toThrow();
    const p = new ProgressStore(NIVELES);
    expect(p.bestStars).toEqual([0, 0, 0]);
    expect(p.unlocked).toEqual([true, false, false]);
  });

  it('bestStars no-array se descarta sin lanzar', () => {
    ls.setItem(PROGRESS_KEY, JSON.stringify({ bestStars: 'no-array', completed: [true, false, false] }));
    expect(() => new ProgressStore(NIVELES)).not.toThrow();
    const p = new ProgressStore(NIVELES);
    expect(p.bestStars).toEqual([0, 0, 0]);
  });

  it('valores NaN, negativos y fuera de rango se recortan sin lanzar', () => {
    ls.setItem(PROGRESS_KEY, JSON.stringify({
      bestStars: [NaN, -5, 99],
      bestScores: [NaN, 50, -10],
      completed: [true, true, true],
    }));
    const p = new ProgressStore(NIVELES);
    expect(p.bestStars).toEqual([0, 0, 1]);
    expect(p.bestScores).toEqual([0, 50, 0]);
  });

  it('markCompleted: primera vez improved=false, al mejorar improved=true', () => {
    const p = new ProgressStore(NIVELES);
    expect(p.markCompleted(0, 1, 100)).toBe(false);
    expect(p.markCompleted(0, 2, 100)).toBe(false);
    expect(p.markCompleted(0, 2, 200)).toBe(true);
    expect(p.bestScores[0]).toBe(200);
    expect(p.bestStars[0]).toBe(2);
  });

  it('markCompleted desbloquea el siguiente nivel y persiste en localStorage', () => {
    const p = new ProgressStore(NIVELES);
    p.markCompleted(0, 2, 500);
    expect(p.isUnlocked(1)).toBe(true);
    const guardado = JSON.parse(ls.getItem(PROGRESS_KEY));
    expect(guardado.bestStars[0]).toBe(2);
    expect(guardado.completed[0]).toBe(true);
    expect(guardado.unlocked[1]).toBe(true);
    const p2 = new ProgressStore(NIVELES);
    expect(p2.bestStars[0]).toBe(2);
    expect(p2.isUnlocked(1)).toBe(true);
  });

  it('bestStars se recorta al total de estrellas del nivel al recargar', () => {
    ls.setItem(PROGRESS_KEY, JSON.stringify({
      bestStars: [0, 9, 0],
      bestScores: [0, 0, 0],
      completed: [false, false, false],
    }));
    const p = new ProgressStore(NIVELES);
    expect(p.bestStars[1]).toBe(3);
  });

  it('isUnlocked(i) por completed[i-1] incluso sin flag unlocked', () => {
    ls.setItem(PROGRESS_KEY, JSON.stringify({
      bestStars: [1, 0, 0],
      bestScores: [10, 0, 0],
      completed: [true, false, false],
      unlocked: [true, false, false],
    }));
    const p = new ProgressStore(NIVELES);
    expect(p.isUnlocked(1)).toBe(true);
    expect(p.isUnlocked(2)).toBe(false);
  });

  it('totalStars y maxStars', () => {
    const p = new ProgressStore(NIVELES);
    expect(p.maxStars()).toBe(6);
    p.markCompleted(0, 2, 10);
    p.markCompleted(1, 3, 20);
    expect(p.totalStars()).toBe(5);
  });
});