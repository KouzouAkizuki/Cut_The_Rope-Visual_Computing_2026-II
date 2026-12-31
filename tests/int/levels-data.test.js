// Integridad de los datos de niveles.
import { describe, it, expect } from 'vitest';
import { LEVELS } from '../../src/data/levels.js';
import { TEXTS } from '../../src/data/texts.js';

const MARGIN_X = 480;
const MARGIN_Y = 100;

function puntosDeNivel (level) {
  const puntos = [level.candy, level.omnom];
  for (const clave of ['anchors', 'autoAnchors', 'stars', 'bubbles', 'spikes']) {
    for (const item of level[clave] ?? []) puntos.push(item);
  }
  return puntos.filter((p) => p && typeof p.x === 'number' && typeof p.y === 'number');
}

describe('LEVELS (src/data/levels.js)', () => {
  it('tiene exactamente 25 niveles', () => {
    expect(LEVELS).toHaveLength(25);
  });

  it('cada nivel tiene name, map {w,h}, candy, omnom y al menos un punto de anclaje', () => {
    for (const [i, level] of LEVELS.entries()) {
      const donde = `nivel ${i}`;
      expect(typeof level.name, `${donde}: name`).toBe('string');
      expect(level.name.length, `${donde}: name no vacío`).toBeGreaterThan(0);
      expect(level.map, `${donde}: map`).toBeDefined();
      expect(level.map.w, `${donde}: map.w`).toBeGreaterThan(0);
      expect(level.map.h, `${donde}: map.h`).toBeGreaterThan(0);
      expect(level.candy, `${donde}: candy`).toBeDefined();
      expect(level.omnom, `${donde}: omnom`).toBeDefined();
      const anclajes = (level.anchors?.length ?? 0) + (level.autoAnchors?.length ?? 0);
      expect(anclajes, `${donde}: sin anclajes`).toBeGreaterThanOrEqual(1);
    }
  });

  it('las coordenadas de candy, omnom, anchors, stars, bubbles y spikes están dentro de los límites del mapa (con margen)', () => {
    for (const [i, level] of LEVELS.entries()) {
      for (const p of puntosDeNivel(level)) {
        expect(p.x, `nivel ${i}: x=${p.x} fuera de [−${MARGIN_X}, ${level.map.w + MARGIN_X}]`).toBeGreaterThanOrEqual(-MARGIN_X);
        expect(p.x, `nivel ${i}: x=${p.x} fuera de [−${MARGIN_X}, ${level.map.w + MARGIN_X}]`).toBeLessThanOrEqual(level.map.w + MARGIN_X);
        expect(p.y, `nivel ${i}: y=${p.y} fuera de [−${MARGIN_Y}, ${level.map.h + MARGIN_Y}]`).toBeGreaterThanOrEqual(-MARGIN_Y);
        expect(p.y, `nivel ${i}: y=${p.y} fuera de [−${MARGIN_Y}, ${level.map.h + MARGIN_Y}]`).toBeLessThanOrEqual(level.map.h + MARGIN_Y);
      }
    }
  });

  it('cada nivel tiene a lo sumo 3 estrellas', () => {
    for (const [i, level] of LEVELS.entries()) {
      expect(level.stars?.length ?? 0, `nivel ${i}: demasiadas estrellas`).toBeLessThanOrEqual(3);
    }
  });

  it('spikes[].size está en el rango 1..4', () => {
    for (const [i, level] of LEVELS.entries()) {
      for (const [j, spike] of (level.spikes ?? []).entries()) {
        expect(spike.size, `nivel ${i} spike ${j}: size=${spike.size}`).toBeGreaterThanOrEqual(1);
        expect(spike.size, `nivel ${i} spike ${j}: size=${spike.size}`).toBeLessThanOrEqual(4);
      }
    }
  });

  it('los path existentes tienen longitud par (pares dx,dy)', () => {
    for (const [i, level] of LEVELS.entries()) {
      const objetos = [...(level.stars ?? []), ...(level.spikes ?? []), ...(level.bubbles ?? []), ...(level.tutorials ?? [])];
      for (const obj of objetos) {
        if (obj.path !== undefined) {
          expect(Array.isArray(obj.path), `nivel ${i}: path no es array`).toBe(true);
          expect(obj.path.length % 2, `nivel ${i}: path de longitud impar`).toBe(0);
        }
      }
    }
  });

  it('toda clave tutorials[].text existe en TEXTS', () => {
    for (const [i, level] of LEVELS.entries()) {
      for (const tut of level.tutorials ?? []) {
        if (tut.text !== undefined) {
          expect(TEXTS, `nivel ${i}: tutorial sin texto "${tut.text}"`).toHaveProperty(tut.text);
        }
      }
    }
  });

  it('no hay claves huérfanas: toda clave de TEXTS es referenciada por algún nivel', () => {
    const referenciadas = new Set();
    for (const level of LEVELS) {
      for (const tut of level.tutorials ?? []) {
        if (tut.text !== undefined) referenciadas.add(tut.text);
      }
    }
    const huerfanas = Object.keys(TEXTS).filter((k) => !referenciadas.has(k));
    expect(huerfanas, `claves huérfanas en TEXTS: ${huerfanas.join(', ')}`).toHaveLength(0);
  });
});