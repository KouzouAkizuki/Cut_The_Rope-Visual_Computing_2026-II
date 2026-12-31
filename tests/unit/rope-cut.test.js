// Corte de cuerdas.
import { describe, it, expect } from 'vitest';
import { Rope, segmentIntersection } from '../../src/entities/rope.js';
import { VerletPoint } from '../../src/core/verlet.js';

describe('segmentIntersection', () => {
  it('intersección interior de dos segmentos perpendiculares', () => {
    const r = segmentIntersection(
      { x: 0, y: 0 }, { x: 10, y: 10 },
      { x: 0, y: 10 }, { x: 10, y: 0 }
    );
    expect(r).not.toBeNull();
    expect(r.x).toBeCloseTo(5, 6);
    expect(r.y).toBeCloseTo(5, 6);
  });

  it('segmentos paralelos (denom ≈ 0): devuelve null', () => {
    const r = segmentIntersection(
      { x: 0, y: 0 }, { x: 10, y: 0 },
      { x: 0, y: 1 }, { x: 10, y: 1 }
    );
    expect(r).toBeNull();
  });

  it('colineales (denom exactamente 0): devuelve null', () => {
    const r = segmentIntersection(
      { x: 0, y: 0 }, { x: 10, y: 0 },
      { x: 5, y: 0 }, { x: 15, y: 0 }
    );
    expect(r).toBeNull();
  });

  it('intersección fuera del rango t ∈ [0,1]: devuelve null', () => {
    const r = segmentIntersection(
      { x: 0, y: 0 }, { x: 10, y: 0 },
      { x: 20, y: -10 }, { x: 20, y: 10 }
    );
    expect(r).toBeNull();
  });

  it('intersección fuera del rango u ∈ [0,1]: devuelve null', () => {
    const r = segmentIntersection(
      { x: 0, y: 0 }, { x: 10, y: 0 },
      { x: -10, y: 20 }, { x: 10, y: 20 }
    );
    expect(r).toBeNull();
  });

  it('segmentos que se tocan solo en el extremo: devuelve el punto de contacto', () => {
    const r = segmentIntersection(
      { x: 0, y: 0 }, { x: 5, y: 5 },
      { x: 5, y: 5 }, { x: 10, y: 0 }
    );
    expect(r).not.toBeNull();
    expect(r.x).toBeCloseTo(5, 6);
    expect(r.y).toBeCloseTo(5, 6);
  });
});

describe('Rope.tryCut', () => {
  function cuerda () {
    const anchor = { x: 0, y: 0, chain: false };
    const candy = { point: new VerletPoint(0, 200), body: { label: 'candy' } };
    const rope = new Rope(anchor, candy, 200);
    rope.create();
    return { rope, anchor, candy };
  }

  it('corte válido: devuelve true y marca la cuerda como cortada', () => {
    const { rope } = cuerda();
    const cortado = rope.tryCut({ x: -50, y: 50 }, { x: 50, y: 50 });
    expect(cortado).toBe(true);
    expect(rope.isCut).toBe(true);
  });

  it('cuerda ya cortada: segundo corte devuelve false', () => {
    const { rope } = cuerda();
    expect(rope.tryCut({ x: -50, y: 50 }, { x: 50, y: 50 })).toBe(true);
    expect(rope.tryCut({ x: -50, y: 150 }, { x: 50, y: 150 })).toBe(false);
  });

  it('anchor.chain: el corte se ignora y devuelve false', () => {
    const anchor = { x: 0, y: 0, chain: true };
    const candy = { point: new VerletPoint(0, 200), body: { label: 'candy' } };
    const rope = new Rope(anchor, candy, 200);
    rope.create();
    expect(rope.tryCut({ x: -50, y: 50 }, { x: 50, y: 50 })).toBe(false);
    expect(rope.isCut).toBe(false);
  });

  it('corte que no cruza ningún segmento: devuelve false', () => {
    const { rope } = cuerda();
    expect(rope.tryCut({ x: -100, y: -100 }, { x: -200, y: -200 })).toBe(false);
    expect(rope.isCut).toBe(false);
  });

  it('tras cortar, el corte programado termina en release (isCut sigue true)', () => {
    const { rope } = cuerda();
    rope.tryCut({ x: -50, y: 50 }, { x: 50, y: 50 });
    for (let i = 0; i < 200; i++) rope.update(1 / 60);
    expect(rope.isCut).toBe(true);
    expect(rope.cutTime).toBe(0);
    expect(rope.parts).toHaveLength(0);
  });
});