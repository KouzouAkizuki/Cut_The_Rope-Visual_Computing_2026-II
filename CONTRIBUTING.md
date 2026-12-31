# Contribuir

Gracias por tu interés en mejorar este proyecto académico. Esta guía resume cómo configurar el entorno, el flujo de trabajo y las convenciones del repositorio.

## Configuración del entorno

Requisitos: Node.js ≥ 20 (ver [`.nvmrc`](.nvmrc)).

```bash
nvm use        # o `nvm install 20` si no tienes esa versión
npm ci         # instala dependencias de desarrollo (usa package-lock.json)
```

Para jugar en local basta con servir `src/` (ver [README](README.md#correr-en-local)); no hace falta instalar nada para jugar.

## Flujo de trabajo

1. Crea una rama a partir de `main` con un nombre descriptivo (p. ej. `feat/nivel-26`, `fix/corte-cuerda`).
2. Haz los cambios y verifica localmente:

```bash
npm run lint      # eslint sobre src/ y tests/ (debe pasar sin errores)
npm test          # suite unit + integration (Vitest)
npm run test:e2e  # E2E con Playwright (la primera vez: npx playwright install chromium)
```

3. Abre un pull request contra `main` completando la plantilla de PR. Los checks de CI (lint, unit, integration, verify) deben estar en verde.

## Convenciones

- **Nombres de archivo en minúsculas.** Windows ignora mayúsculas pero Linux (GitHub Pages) no: `miArchivo.js` funciona en tu máquina y rompe el deploy. Usa siempre `mi-archivo.js` o `mi_archivo.js` en minúsculas, y verifica que las referencias coincidan caso a caso (el test [`tests/int/assets-paths.test.js`](tests/int/assets-paths.test.js) valida las rutas de assets).
- **Formato de niveles:** cada nivel sigue el esquema documentado en [`docs/03-niveles.md`](docs/03-niveles.md). Antes de agregar un nivel nuevo, léela.
- **Estilo de código:** JavaScript ES2022 con módulos ES nativos, sin build. Indentación de 2 espacios en `src/core/` y `src/ui/`; respeta el estilo del archivo que toques. Comentarios y documentación en español.
- **Conventional Commits en español:** `feat: …`, `fix: …`, `test: …`, `docs: …`, `refactor: …`, `chore: …`. Ejemplo: `feat: agregar nivel 26 con cuerdas automáticas`.

## Licencia

Al contribuir aceptas que tus aportes se publiquen bajo [AGPL-3.0-only](LICENSE).