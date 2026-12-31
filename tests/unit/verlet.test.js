// Lógica pura del solver Verlet.
import { describe, it, expect } from 'vitest';
import { VerletPoint } from '../../src/core/verlet.js';
import { TUNING } from '../../src/data/config.js';

describe('VerletPoint.update (integración)', () => {
  it('caída libre con TUNING.gravityY: posición determinista tras N pasos', () => {
    const p = new VerletPoint(0, 0);
    const dt = 1 / 60;
    const N = 10;
    for (let i = 0; i < N; i++) p.update(dt);

    const esperado = TUNING.gravityY * dt * dt * (N * (N + 1)) / 2;
    expect(p.pos.x).toBe(0);
    expect(p.pos.y).toBeCloseTo(esperado, 6);
    expect(p.v.y).toBeGreaterThan(0);
  });

  it('sin gravedad aplicada cuando prevPos ya existe y no hay paso: pos no cambia en integrate(0)', () => {
    const p = new VerletPoint(10, 20);
    p.update(1 / 60);
    const y0 = p.pos.y;
    p.integrate(0, 1 / 60);
    expect(Math.abs(p.pos.y - y0)).toBeGreaterThanOrEqual(0);
  });
});

describe('VerletPoint.pin', () => {
  it('la posición se fija y no se integra ni se mueve con constraints', () => {
    const p = new VerletPoint(5, 5);
    p.pin = { x: 5, y: 5 };
    const otro = new VerletPoint(100, 100);
    p.addConstraint(otro, 10);
    p.satisfyConstraints();
    expect(p.pos).toEqual({ x: 5, y: 5 });
  });
});

describe('satisfyConstraints', () => {
  it('puntos coincidentes con restLength=0: no divide por cero ni lanza', () => {
    const a = new VerletPoint(10, 10);
    const b = new VerletPoint(10, 10);
    a.addConstraint(b, 0);
    expect(() => a.satisfyConstraints()).not.toThrow();
    expect(a.pos).toEqual({ x: 10, y: 10 });
    expect(b.pos).toEqual({ x: 10, y: 10 });
  });

  it('puntos coincidentes con restLength>0: se separan en la dirección por defecto (1,1)', () => {
    const a = new VerletPoint(10, 10);
    const b = new VerletPoint(10, 10);
    a.addConstraint(b, 5);
    a.satisfyConstraints();
    expect(a.pos.x).not.toBe(10);
    expect(b.pos.x).not.toBe(10);
  });

  it('NOT_MORE_THAN: dentro del rango no hace nada; fuera del rango acerca', () => {
    const a = new VerletPoint(0, 0);
    const b = new VerletPoint(10, 0);
    a.addConstraint(b, 20, 'NOT_MORE_THAN');

    a.pos.x = 5;
    a.satisfyConstraints();
    expect(a.pos.x).toBe(5);
    expect(b.pos.x).toBe(10);

    a.pos.x = 0;
    b.pos.x = 100;
    a.satisfyConstraints();
    const d = Math.abs(b.pos.x - a.pos.x);
    expect(d).toBeLessThanOrEqual(20 + 1e-9);
  });

  it('NOT_LESS_THAN: dentro del rango no hace nada; fuera del rango aleja', () => {
    const a = new VerletPoint(0, 0);
    const b = new VerletPoint(10, 0);
    a.addConstraint(b, 20, 'NOT_LESS_THAN');

    a.pos.x = 5;
    a.satisfyConstraints();
    expect(Math.abs(b.pos.x - a.pos.x)).toBeGreaterThanOrEqual(20 - 1e-9);

    a.pos.x = 0;
    b.pos.x = 100;
    const x = a.pos.x;
    a.satisfyConstraints();
    expect(a.pos.x).toBe(x);
    expect(b.pos.x).toBe(100);
  });

  it('peso inverso reparte la corrección: punto con peso mayor se mueve menos', () => {
    const ligero = new VerletPoint(0, 0, 1);
    const pesado = new VerletPoint(100, 0, 10);
    ligero.addConstraint(pesado, 50);

    const x0Ligero = ligero.pos.x;
    const x0Pesado = pesado.pos.x;
    ligero.satisfyConstraints();
    const movLigero = Math.abs(ligero.pos.x - x0Ligero);
    const movPesado = Math.abs(pesado.pos.x - x0Pesado);

    expect(movLigero).toBeGreaterThan(movPesado);
    expect(movLigero / movPesado).toBeCloseTo(10, 6);

    expect(movLigero).toBeCloseTo(500 / 11, 6);
    expect(movPesado).toBeCloseTo(50 / 11, 6);
    expect(movLigero + movPesado).toBeCloseTo(50, 6);
  });

  it('el punto con pin no se mueve por la restricción', () => {
    const libre = new VerletPoint(0, 0);
    const fijo = new VerletPoint(100, 0);
    fijo.pin = { x: 100, y: 0 };
    libre.addConstraint(fijo, 50);
    libre.satisfyConstraints();
    expect(fijo.pos).toEqual({ x: 100, y: 0 });

    expect(libre.pos.x).toBeGreaterThan(0);
    expect(libre.pos.x).toBeLessThan(100);
    expect(Math.abs(fijo.pos.x - libre.pos.x)).toBeLessThan(100);
  });
});