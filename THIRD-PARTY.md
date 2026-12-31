# Terceros (THIRD-PARTY)

Dependencias y assets de terceros incluidos en este repositorio. Las bibliotecas
de física y render están **vendorizadas** (minificadas) en `src/libraries/` y se
cargan como `<script>` globales desde `src/index.html`; el juego no usa `node_modules`
en runtime.

## Bibliotecas

| Biblioteca | Versión | Licencia | Ubicación |
|---|---|---|---|
| [p5.js](https://p5js.org/) | 1.5.0 (18 de octubre de 2022) | LGPL-2.1-or-later | `src/libraries/p5.min.js` |
| [Matter.js](https://brm.io/matter-js/) | 0.20.0 | MIT | `src/libraries/matter.min.js` |

> Las versiones anteriores fueron verificadas leyendo las cabeceras de los
> propios archivos vendorizados: `/*! p5.js v1.5.0 October 18, 2022 */` y
> `* matter-js 0.20.0 by @liabru`.

## Fuentes

| Fuente | Origen | Licencia | Ubicación |
|---|---|---|---|
| GoodDog | Proyecto de fans [Cut the Rope DX](https://github.com/yell0wsuit/cuttherope-dx) | No verificada (asset de fans) | `assets/fonts/gooddog_new-webfont.ttf` |

## Assets del juego

Los niveles, las imágenes y los sonidos del juego vienen del proyecto de fans
[Cut the Rope DX](https://github.com/yell0wsuit/cuttherope-dx). *Cut the Rope*,
sus personajes y sus assets son propiedad de **ZeptoLab**. Este es un proyecto
**académico sin fines comerciales** (créditos completos en `README.md`).