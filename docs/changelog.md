# Changelog — cambios realizados con IA

Formato: fecha · qué se hizo · archivos afectados.

---

## 2026-11-27

### Estructura inicial del proyecto
- Decisiones base: autenticación simulada con `localStorage`, SPA con rutas hash, API key de TMDB en `src/config/config.js`.
- Creada la estructura de carpetas MVC: `src/{config,routes,models,views,controllers,utils}`, `assets/css/pages`, `assets/img`, `tests`, `docs`.
- Creado `.gitignore` que excluye `src/config/config.js` (API key).
- Creados `docs/contexto.md`, `docs/changelog.md` y `docs/diseno.md` (estudio de paletas y tipografías).

### Página de estudio de paletas
- Creado `docs/paletas.html`: muestra las 3 paletas con sus colores, ratios de contraste WCAG y una vista previa de la app (navbar, botones, tarjetas de película). Incluye un selector para probar las 4 tipografías.
- Quitados los degradados de los pósters de ejemplo; ahora son colores sólidos. Norma de diseño: **nada de degradados** en el proyecto.

### Paleta y tipografía elegidas · global.css
- Elegida la paleta **Neón retro** y la tipografía **Bebas Neue + Inter**.
- Creado `assets/css/global.css`: tokens de color y fuente, mapeo a las variables de Bootstrap 5.3 y estilos de botones, navbar, cards, formularios, modales y `.rating-badge`.
- Añadidos dos tonos derivados: `--color-surface-2` (#221F42) y `--color-border` (#2E2A55).
- Actualizados `docs/diseno.md` (decisión) y `docs/contexto.md`.

### Router hash, guards y esqueleto de la SPA
- `index.html`: punto de entrada con Bootstrap 5.3.3, fuentes por `<link>`, `global.css`, `<link id="page-css">`, `#app-navbar` y `#app`.
- `src/app.js`: conecta el router con la navbar y lo arranca.
- `src/config/`: `roles.js`, `config.js` (con la key de ejemplo, en .gitignore) y `config.example.js`.
- `src/routes/`: `routes.js` (tabla de rutas), `guards.js` (`canAccess`), `Router.js` (router hash con parámetros, import dinámico de controladores, CSS por página, control de navegaciones simultáneas, hooks `afterEach`) e `index.js` (instancia única).
- `src/models/SessionModel.js`: sesión en localStorage, con validación y borrado de datos corruptos.
- `src/utils/`: `storage.js` (localStorage seguro) y `dom.js` (`escapeHTML`).
- Navbar dinámica según el rol (`NavbarView` + `NavbarController`).
- Controladores y vistas provisionales: login (solo botón de invitado), cartelera, catálogo, película, ver más tarde, admin y error (403/404).
- `assets/css/pages/`: un CSS por página. `global.css`: quitado el `@import` de fuentes y añadidos `.role-badge` y estilos de foco.
- `tests/router.test.js` + `package.json` (`npm test`): 17 tests de `matchPath`, `pathFromHash`, guards por rol y la redirección de `/`. Todos pasan.

### Registro de autoría
- Creado `docs/autoria.md`: tablas por fecha con cada cambio y su autor (Usuario / Claude), rellenado con todo lo hecho hasta ahora.
- Nueva norma: `autoria.md` se actualiza en cada cambio, igual que este changelog.
- Añadido a la estructura de `docs/contexto.md`.

### API key en .env
- Creados `.env` (con valor de ejemplo, a rellenar) y `.env.example`.
- `scripts/generate-env.js` + `npm run env`: lee `.env`, comprueba que la key existe y no es el valor de ejemplo, y genera `src/config/env.js` (solo con las variables obligatorias).
- `src/config/config.js` ahora importa la key desde `env.js` y ya se puede subir. Eliminado `src/config/config.example.js`.
- `.gitignore`: ahora ignora `.env` y `src/config/env.js` (antes `config.js`).
- `tests/env.test.js`: 11 tests del parser, la validación y el módulo generado. Total 28 tests, todos pasan.

### Login
- Generado `src/config/env.js` con la key real y comprobada contra TMDB (`/movie/now_playing` → HTTP 200, 20 películas).
- `src/utils/crypto.js`: `sha256` con la Web Crypto API.
- `src/config/demoUsers.js`: usuarios de prueba (`usuario`/`usuario123`, `admin`/`admin123`) con contraseña en hash.
- `src/models/UserModel.js`: usuarios en localStorage (`getAll` carga los de prueba si no hay datos o están corruptos; `authenticate` devuelve el usuario sin hash, o `null`).
- `LoginView` / `LoginController`: formulario con validación, mostrar u ocultar la contraseña, spinner, mensaje de error genérico, acceso como invitado y desplegable de cuentas de prueba que rellena el formulario.
- `assets/css/pages/login.css`: tarjeta con borde superior magenta, separador "o" y estilos de las cuentas de prueba.
- `tests/user.test.js`: 13 tests de UserModel, SessionModel y sha256 con localStorage simulado. Total 41 tests, todos pasan.

---

## 2026-11-30

### Subida a GitHub
- Inicializado el repositorio git (rama `main`) y subido a https://github.com/Berni14/serieapp
- Comprobado antes del commit que `.env` y `src/config/env.js` quedan fuera y que la API key no aparece en ningún archivo.
