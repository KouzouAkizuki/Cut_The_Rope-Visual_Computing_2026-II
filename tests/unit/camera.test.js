// Lógica pura de cámara
import { describe, it, expect } from 'vitest';
import { Camera } from '../../src/core/camera.js';
import { VIEW, CAMERA_T } from '../../src/data/config.js';

const MAPA_ALTO = { w: VIEW.w, h: VIEW.h * 2 };

describe('Camera', () => {
  it('mapa más bajo que VIEW.h: maxY=0, panning=false', () => {
    const cam = new Camera();
    cam.start({ w: VIEW.w, h: VIEW.h - 100 }, { x: 0, y: 10 });
    expect(cam.maxY).toBe(0);
    expect(cam.panning).toBe(false);
    expect(cam.y).toBe(0);
  });

  it('dulce arriba del mapa: y inicial en maxY (cámara empieza abajo)', () => {
    const cam = new Camera();
    cam.start(MAPA_ALTO, { x: 0, y: 100 });
    expect(cam.maxY).toBe(VIEW.h);
    expect(cam.panning).toBe(true);
    expect(cam.y).toBe(cam.maxY);
  });

  it('dulce abajo del mapa: y inicial en 0 (cámara empieza arriba)', () => {
    const cam = new Camera();
    cam.start(MAPA_ALTO, { x: 0, y: MAPA_ALTO.h - 100 });
    expect(cam.y).toBe(0);
    expect(cam.panning).toBe(true);
  });

  it('blocksInput coherente con CAMERA_T.inputEnableDistance', () => {
    const cam = new Camera();
    cam.start(MAPA_ALTO, { x: 0, y: 100 });
    expect(cam.panDistance).toBeGreaterThanOrEqual(CAMERA_T.inputEnableDistance);
    expect(cam.blocksInput).toBe(true);
  });

  it('hurry() solo acelera durante el paneo', () => {
    const cam = new Camera();
    cam.hurry();
    expect(cam.hurried).toBe(false);

    cam.start(MAPA_ALTO, { x: 0, y: 100 });
    cam.hurry();
    expect(cam.hurried).toBe(true);
    const antes = cam.speed;
    cam.update(0.1, { x: 0, y: 100 });
    expect(cam.speed).toBeGreaterThan(antes);
  });

  it('toWorld desplaza en y', () => {
    const cam = new Camera();
    cam.y = 300;
    expect(cam.toWorld({ x: 10, y: 20 })).toEqual({ x: 10, y: 320 });
  });
});