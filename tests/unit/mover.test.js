// Lógica pura de movimiento a lo largo de un path.
import { describe, it, expect } from 'vitest';
import { Mover, createMover } from '../../src/entities/mover.js';
import { SPIKES_T } from '../../src/data/config.js';

const VEL = SPIKES_T.moverSpeedScale;

describe('createMover', () => {
  it('path ausente o vacío: devuelve null', () => {
    expect(createMover(0, 0, undefined, 10)).toBeNull();
    expect(createMover(0, 0, null, 10)).toBeNull();
    expect(createMover(0, 0, [], 10)).toBeNull();
  });

  it('path con menos de 2 puntos: devuelve null', () => {
    expect(createMover(0, 0, [10], 10)).toBeNull();
  });

  it('path válido: devuelve un Mover con los puntos del path', () => {
    const m = createMover(10, 20, [100, 0], 10);
    expect(m).toBeInstanceOf(Mover);
    expect(m.points).toHaveLength(2);
    expect(m.points[0]).toEqual({ x: 10, y: 20 });
    expect(m.points[1]).toEqual({ x: 110, y: 20 });
    expect(m.speed).toBe(10 * VEL);
  });
});

describe('Mover.update', () => {
  it('speed <= 0: no se mueve', () => {
    const m = new Mover(0, 0, [100, 0], 0);
    expect(m.speed).toBe(0);
    m.update(1);
    expect(m.pos).toEqual({ x: 0, y: 0 });
  });

  it('speed negativo: no se mueve', () => {
    const m = new Mover(0, 0, [100, 0], -10);
    m.update(1);
    expect(m.pos).toEqual({ x: 0, y: 0 });
  });

  it('puntos duplicados (dist <= 0): avanza de target sin bucle infinito', () => {
    const m = new Mover(0, 0, [100, 0, -100, 0], 10);
    expect(() => m.update(1000)).not.toThrow();
    expect(m.target).toBeGreaterThanOrEqual(0);
    expect(m.target).toBeLessThan(m.points.length);
  });

  it('recorrido exacto de un path de 2 puntos en varios frames', () => {
    const dist = 100;
    const velocidad = 100 * VEL;
    const m = new Mover(0, 0, [dist, 0], 100);
    const tiempoTotal = dist / velocidad;

    m.update(tiempoTotal * 0.25);
    expect(m.pos.x).toBeCloseTo(dist * 0.25, 6);

    m.update(tiempoTotal * 0.75);
    expect(m.pos.x).toBeCloseTo(dist, 6);

    expect(() => m.update(tiempoTotal)).not.toThrow();
    expect(m.overrun).toBe(0);
  });

  it('avanza en diagonal (dx,dy) manteniendo la dirección', () => {
    const velocidad = 50 * VEL;
    const m = new Mover(0, 0, [30, 40], 50);
    const dt = 0.01;
    m.update(dt);
    const avance = velocidad * dt;
    expect(avance).toBeLessThan(50);
    expect(m.pos.x).toBeCloseTo(avance * 30 / 50, 6);
    expect(m.pos.y).toBeCloseTo(avance * 40 / 50, 6);
  });

  it('dt grande drena varios tramos en un solo update sin desbordar', () => {
    const m = new Mover(0, 0, [50, 0], 50);
    m.update(1);
    expect(m.pos.x).toBeGreaterThan(0);
    expect(m.pos.x).toBeLessThanOrEqual(50);
  });
});