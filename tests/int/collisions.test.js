// Handler de colisiones Matter con eventos y world espía.
import { describe, it, expect, vi, beforeAll } from 'vitest';

let createCollisionHandler;
let STATE;
let matterRemove; // espía de Matter.Composite.remove

beforeAll(async () => {

  vi.stubGlobal('window', { addEventListener () {} });
  matterRemove = vi.fn();
  vi.stubGlobal('Matter', { Composite: { remove: matterRemove } });
  ({ createCollisionHandler } = await import('../../src/core/collisions.js'));
  ({ STATE } = await import('../../src/data/config.js'));
});

function juego (extra = {}) {
  return {
    state: STATE.PLAYING,
    ropes: [{ release: vi.fn() }, { release: vi.fn() }],
    candy: { broken: false, body: { label: 'candy' }, shatter: vi.fn() },
    world: { label: 'world' },
    onBubbleTouched: vi.fn(),
    onCandyEaten: vi.fn(),
    popBubble: vi.fn(),
    scheduleSound: vi.fn(),
    ...extra,
  };
}

function evento (labelA, labelB) {
  return { pairs: [{ bodyA: { label: labelA }, bodyB: { label: labelB } }] };
}

describe('createCollisionHandler', () => {
  it('candy + spikes en PLAYING: pierde el nivel completo', () => {
    matterRemove.mockClear();
    const g = juego();
    const handler = createCollisionHandler(g);
    handler(evento('candy', 'spikes'));

    expect(g.popBubble).toHaveBeenCalledTimes(1);
    for (const rope of g.ropes) expect(rope.release).toHaveBeenCalledTimes(1);
    expect(g.candy.shatter).toHaveBeenCalledTimes(1);
    expect(g.scheduleSound).toHaveBeenCalledTimes(1);
    expect(g.state).toBe(STATE.LOSE);
    expect(matterRemove).toHaveBeenCalledWith(g.world, g.candy.body);
  });

  it('candy + spikes fuera de PLAYING: no pierde el nivel', () => {
    const g = juego({ state: STATE.PAUSED });
    const handler = createCollisionHandler(g);
    handler(evento('spikes', 'candy')); // orden invertido también debe funcionar

    expect(g.popBubble).not.toHaveBeenCalled();
    expect(g.candy.shatter).not.toHaveBeenCalled();
    expect(g.state).toBe(STATE.PAUSED);
  });

  it('candy + spike roto (candy.broken): se ignora', () => {
    const g = juego();
    g.candy.broken = true;
    const handler = createCollisionHandler(g);
    handler(evento('candy', 'spikes'));
    expect(g.candy.shatter).not.toHaveBeenCalled();
    expect(g.state).toBe(STATE.PLAYING);
  });

  it('candy + bubble: onBubbleTouched recibe el cuerpo de la burbuja', () => {
    const g = juego();
    const handler = createCollisionHandler(g);
    const ev = evento('candy', 'bubble');
    handler(ev);
    expect(g.onBubbleTouched).toHaveBeenCalledWith(ev.pairs[0].bodyB);

    const g2 = juego();
    const handler2 = createCollisionHandler(g2);
    const ev2 = evento('bubble', 'candy');
    handler2(ev2);
    expect(g2.onBubbleTouched).toHaveBeenCalledWith(ev2.pairs[0].bodyA);
  });

  it('candy + omnom: onCandyEaten una sola vez', () => {
    const g = juego();
    const handler = createCollisionHandler(g);
    handler({
      pairs: [
        { bodyA: { label: 'candy' }, bodyB: { label: 'omnom' } },
        { bodyA: { label: 'candy' }, bodyB: { label: 'omnom' } },
      ],
    });
    expect(g.onCandyEaten).toHaveBeenCalledTimes(1);
  });

  it('pares sin candy: se ignoran', () => {
    const g = juego();
    const handler = createCollisionHandler(g);
    handler(evento('star', 'bubble'));
    handler(evento('rope', 'anchor'));

    expect(g.onBubbleTouched).not.toHaveBeenCalled();
    expect(g.onCandyEaten).not.toHaveBeenCalled();
    expect(g.popBubble).not.toHaveBeenCalled();
    expect(g.candy.shatter).not.toHaveBeenCalled();
  });
});