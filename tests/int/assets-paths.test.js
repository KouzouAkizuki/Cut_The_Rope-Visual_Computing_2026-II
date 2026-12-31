// Verificación de rutas de assets contra el sistema de archivos real.
import { describe, it, expect } from 'vitest';
import { readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SPRITE_SHEETS, SPRITE_IMAGES } from '../../src/ui/sprites.js';
import { AUDIO_T } from '../../src/data/config.js';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const IMAGES_DIR = join(RAIZ, 'src', 'assets', 'images');
const SOUNDS_DIR = join(RAIZ, 'src', 'assets', 'sounds');

function listado (dir) {
  return new Set(readdirSync(dir));
}

function existeEn (dir, nombre) {
  return listado(dir).has(nombre);
}

describe('rutas de SPRITE_SHEETS (png + json, case-sensitive)', () => {
  it('cada hoja tiene su .png y su .json en src/assets/images/', () => {
    for (const ruta of SPRITE_SHEETS) {
      const partes = ruta.split('/');
      const carpeta = partes.length > 1 ? join(IMAGES_DIR, ...partes.slice(0, -1)) : IMAGES_DIR;
      const base = partes[partes.length - 1];
      expect(existeEn(carpeta, `${base}.png`), `falta ${ruta}.png`).toBe(true);
      expect(existeEn(carpeta, `${base}.json`), `falta ${ruta}.json`).toBe(true);
    }
  });
});

describe('rutas de SPRITE_IMAGES (png, case-sensitive)', () => {
  it('cada imagen tiene su .png en src/assets/images/', () => {
    for (const ruta of SPRITE_IMAGES) {
      const partes = ruta.split('/');
      const carpeta = partes.length > 1 ? join(IMAGES_DIR, ...partes.slice(0, -1)) : IMAGES_DIR;
      const base = partes[partes.length - 1];
      expect(existeEn(carpeta, `${base}.png`), `falta ${ruta}.png`).toBe(true);
    }
  });
});

describe('rutas de AUDIO_T (sfx y música)', () => {
  it('AUDIO_T.sfx resuelve a archivos existentes en src/assets/sounds/', () => {
    for (const [nombre, archivo] of Object.entries(AUDIO_T.sfx)) {
      expect(existeEn(SOUNDS_DIR, archivo), `sfx "${nombre}": falta ${archivo}`).toBe(true);
    }
  });

  it('AUDIO_T.music resuelve a archivos existentes en src/assets/sounds/', () => {
    for (const [nombre, archivo] of Object.entries(AUDIO_T.music)) {
      expect(existeEn(SOUNDS_DIR, archivo), `música "${nombre}": falta ${archivo}`).toBe(true);
    }
  });

  it('AUDIO_T.basePath apunta a la carpeta de sonido real', () => {
    expect(existsSync(join(RAIZ, 'src', AUDIO_T.basePath))).toBe(true);
  });
});