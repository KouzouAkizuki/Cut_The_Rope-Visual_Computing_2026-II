# Changelog

Todos los cambios notables de este proyecto se documentan en este archivo.

El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/),
y este proyecto se rige por [Semantic Versioning](https://semver.org/lang/es/).

## [1.0.0] - 2026-12-31

Versión final del curso (Visual Computing 2026-II).

### Added

- Los 25 niveles de la primera caja (*Cardboard Box*) de *Cut the Rope*, con cuerdas, cuerdas automáticas, burbujas, púas, estrellas, tutoriales, música y efectos.
- Física de cuerdas y dulce propia basada en integración de Verlet ([`src/core/verlet.js`](src/core/verlet.js)), portada de Cut the Rope DX; Matter.js solo para detección de sensores.
- Progreso persistente en `localStorage` (estrellas, puntajes, niveles desbloqueados) y silencio persistido.
- Suite de pruebas completa: tests unitarios e integration con [Vitest](https://vitest.dev/) (91 tests) y E2E con [Playwright](https://playwright.dev/) (11 tests).
- CI reproducible en GitHub Actions: matriz de lint (2 SO × 2 versiones de Node), workflows de tests (`unit`, `integration`, `audit`, `e2e`) y deploy a GitHub Pages con verificación previa (`verify`).
- Scripts npm: `lint`, `lint:fix`, `test`, `test:unit`, `test:int`, `test:e2e`, `coverage`.
- Documentación técnica en [`docs/`](docs/README.md): arquitectura, física, niveles, sonido, assets y desarrollo.
- Higiene del repositorio: `.gitattributes`, `.nvmrc`, `THIRD-PARTY.md`, metadatos y licencia alineados a AGPL-3.0-only.
- `README.md` con insignias de CI/Tests/Pages, requisitos de desarrollo y sección de licencias.
- `CONTRIBUTING.md` con flujo de trabajo y convenciones (nombres en minúsculas, formato de niveles, conventional commits).

[1.0.0]: https://github.com/KouzouAkizuki/Cut_The_Rope-Visual_Computing_2026-II/releases/tag/v1.0.0