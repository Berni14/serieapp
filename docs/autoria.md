# Autoría — quién hace o decide cada cosa

- **Usuario**: lo que el usuario pide, corrige o decide.
- **Claude**: lo que Claude hace o decide por su cuenta sin que se lo hayan pedido.

Cuando Claude propone opciones y el usuario elige, el autor es **Usuario** (en el cambio se indica "propuesto por Claude").

Se actualiza en cada cambio, igual que `changelog.md`.

---

## 2026-11-27

### Plan y decisiones base

| Cambio                                                                                                                                                                     | Autor   | Archivos  |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | --------- |
| Plan del proyecto: TMDB, HTML5/CSS3/JS vanilla + Bootstrap, 3 roles (invitado, usuario, admin), MVC, carpetas de docs y tests, estudio de diseño previo, un CSS por página | Usuario | `plan.md` |
| Autenticación simulada con localStorage (propuesto por Claude)                                                                                                             | Usuario | —         |
| Rutas hash, SPA (propuesto por Claude)                                                                                                                                     | Usuario | —         |
| Usar la API key de TMDB propia                                                                                                                                             | Usuario | —         |

### Estructura y documentación

| Cambio                                                | Autor   | Archivos                                        |
| ----------------------------------------------------- | ------- | ----------------------------------------------- |
| Estructura MVC con carpeta de rutas                   | Usuario | `src/{config,routes,models,views,controllers}/` |
| Carpeta `src/utils/` para helpers genéricos           | Claude  | `src/utils/`                                    |
| Carpetas `assets/css/pages/` y `assets/img/`          | Claude  | `assets/`                                       |
| Carpeta de tests                                      | Usuario | `tests/`                                        |
| Carpeta de docs con registro de cambios hechos con IA | Usuario | `docs/changelog.md`                             |
| Archivo con el contexto completo del proyecto         | Usuario | `docs/contexto.md`                              |
| `.gitignore` que excluye la API key                   | Usuario | `.gitignore`                                    |
| Registro de autoría                                   | Usuario | `docs/autoria.md`                               |

### Diseño

| Cambio                                                                                                                   | Autor   | Archivos                                     |
| ------------------------------------------------------------------------------------------------------------------------ | ------- | -------------------------------------------- |
| Hacer un estudio de paletas y tipografías antes de programar                                                             | Usuario | `docs/diseno.md`                             |
| Las 3 paletas propuestas (Sala oscura, Neón retro, Palomitas) y las 4 parejas tipográficas                               | Claude  | `docs/diseno.md`                             |
| Cálculo de contrastes WCAG de todas las paletas                                                                          | Claude  | `docs/diseno.md`, `docs/paletas.html`        |
| Recomendación de paleta 1 + tipografía A                                                                                 | Claude  | `docs/diseno.md`                             |
| Página para ver todas las paletas                                                                                        | Usuario | `docs/paletas.html`                          |
| Vista previa de la app en cada paleta (navbar, botones, tarjetas) y selector de tipografía en la página                  | Claude  | `docs/paletas.html`                          |
| Quitar los degradados                                                                                                    | Usuario | `docs/paletas.html`                          |
| Elevar "nada de degradados" a norma del proyecto (en `diseno.md` y memoria) y sustituirlos por colores sólidos concretos | Claude  | `docs/diseno.md`, `docs/paletas.html`        |
| Texto oscuro sobre el magenta en los botones primarios                                                                   | Claude  | `docs/paletas.html`, `assets/css/global.css` |
| Elegir la paleta Neón retro                                                                                              | Usuario | `docs/diseno.md`                             |
| Elegir la tipografía A, Bebas Neue + Inter (propuesta y recomendada por Claude)                                          | Usuario | `docs/diseno.md`                             |

### CSS global

| Cambio                                                                                                                                       | Autor   | Archivos                                          |
| -------------------------------------------------------------------------------------------------------------------------------------------- | ------- | ------------------------------------------------- |
| CSS global con la paleta + un CSS por página                                                                                                 | Usuario | `assets/css/global.css`, `assets/css/pages/*.css` |
| Mapeo de la paleta a las variables de Bootstrap 5.3 y estilos de componentes (botones, navbar, cards, formularios, modales, `.rating-badge`) | Claude  | `assets/css/global.css`                           |
| Colores derivados `--color-surface-2` (#221F42) y `--color-border` (#2E2A55)                                                                 | Claude  | `assets/css/global.css`                           |
| Fuentes cargadas con `<link>` en lugar de `@import`                                                                                          | Claude  | `index.html`, `assets/css/global.css`             |
| `.role-badge` y estilos de foco visible                                                                                                      | Claude  | `assets/css/global.css`                           |

### Router, roles y esqueleto de la SPA

| Cambio                                                                                                                                                                                         | Autor   | Archivos                                                                                                                                     |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Crear `index.html`, router hash y guards por rol (propuesto por Claude como siguiente paso, aprobado)                                                                                          | Usuario | `index.html`, `src/routes/*`                                                                                                                 |
| Diseño del router: tabla de rutas declarativa, import dinámico de controladores, carga del CSS de cada página, descartar navegaciones antiguas, hooks `afterEach`, contrato `render`/`destroy` | Claude  | `src/routes/Router.js`, `src/routes/routes.js`, `src/routes/index.js`                                                                        |
| Página 403 y redirección de roles sin permiso a `/403`                                                                                                                                         | Claude  | `src/routes/routes.js`, `src/routes/guards.js`, `src/views/ErrorView.js`, `src/controllers/ErrorController.js`, `assets/css/pages/error.css` |
| Página 404                                                                                                                                                                                     | Claude  | `src/routes/routes.js`, `src/views/ErrorView.js`                                                                                             |
| Ruta `/` que redirige según haya sesión, y login inaccesible con sesión                                                                                                                        | Claude  | `src/routes/routes.js`, `src/routes/guards.js`                                                                                               |
| Permisos de cada ruta: el admin **no** tiene "Ver más tarde"                                                                                                                                   | Claude  | `src/routes/routes.js`                                                                                                                       |
| Ruta de detalle `/pelicula/:id`                                                                                                                                                                | Claude  | `src/routes/routes.js`, `src/controllers/PeliculaController.js`, `src/views/PeliculaView.js`                                                 |
| Navbar dinámica según el rol, con etiqueta de rol y botón de cerrar sesión                                                                                                                     | Claude  | `src/views/components/NavbarView.js`, `src/controllers/NavbarController.js`                                                                  |
| Acceso como invitado desde el login                                                                                                                                                            | Usuario | `src/views/LoginView.js`, `src/controllers/LoginController.js`                                                                               |
| Login provisional con solo el botón de invitado                                                                                                                                                | Claude  | `src/views/LoginView.js`                                                                                                                     |
| Páginas provisionales para todas las rutas                                                                                                                                                     | Claude  | `src/views/*View.js`, `src/controllers/*Controller.js`, `src/views/components/PlaceholderView.js`                                            |
| Roles centralizados (`ROLES`, `ROLE_LABELS`, `ALL_ROLES`)                                                                                                                                      | Claude  | `src/config/roles.js`                                                                                                                        |
| `SessionModel` con validación y borrado de sesiones corruptas                                                                                                                                  | Claude  | `src/models/SessionModel.js`                                                                                                                 |
| Envoltorio seguro de localStorage y `escapeHTML`                                                                                                                                               | Claude  | `src/utils/storage.js`, `src/utils/dom.js`                                                                                                   |
| `config.js` + plantilla `config.example.js`                                                                                                                                                    | Claude  | `src/config/config.js`, `src/config/config.example.js`                                                                                       |
| Entrada `app.js`                                                                                                                                                                               | Claude  | `src/app.js`                                                                                                                                 |
| 17 tests del router y los guards + `package.json` con `npm test`                                                                                                                               | Claude  | `tests/router.test.js`, `package.json`                                                                                                       |

### API key en .env

| Cambio | Autor | Archivos |
|---|---|---|
| Meter la API key en un `.env` | Usuario | `.env` |
| Leer el `.env` con un script que genera la configuración (propuesto por Claude entre 3 opciones) | Usuario | `scripts/generate-env.js`, `package.json` |
| Plantilla `.env.example` | Claude | `.env.example` |
| Validación: error si falta la key o tiene el valor de ejemplo; solo las variables obligatorias pasan a `env.js` | Claude | `scripts/generate-env.js` |
| `config.js` importa la key desde `env.js` y deja de estar ignorado; eliminado `config.example.js` | Claude | `src/config/config.js`, `.gitignore` |
| `.gitignore` ignora `.env` y `src/config/env.js` | Claude | `.gitignore` |
| 11 tests del parser y el generador de `.env` | Claude | `tests/env.test.js` |

### Login

| Cambio | Autor | Archivos |
|---|---|---|
| Poner la API key real en `.env` | Usuario | `.env` |
| Generar `env.js` y comprobar la key contra TMDB | Claude | `src/config/env.js` |
| Login con formulario para usuario y admin + acceso como invitado (plan, aprobado como siguiente paso) | Usuario | `src/views/LoginView.js`, `src/controllers/LoginController.js` |
| Usuarios de prueba `usuario`/`usuario123` y `admin`/`admin123` | Claude | `src/config/demoUsers.js` |
| Contraseñas guardadas como hash SHA-256 | Claude | `src/utils/crypto.js`, `src/config/demoUsers.js` |
| `UserModel`: carga de usuarios de prueba, recuperación de datos corruptos, usuario sin distinguir mayúsculas | Claude | `src/models/UserModel.js` |
| Validación de campos, mostrar/ocultar contraseña, spinner, mensaje de error genérico | Claude | `src/views/LoginView.js`, `src/controllers/LoginController.js` |
| Desplegable "Cuentas de prueba" que rellena el formulario | Claude | `src/views/LoginView.js`, `src/controllers/LoginController.js` |
| Todos los roles van a `/cartelera` al iniciar sesión | Claude | `src/routes/routes.js` |
| Estilos del login (borde magenta, separador, cuentas de prueba) | Claude | `assets/css/pages/login.css` |
| 13 tests de UserModel, SessionModel y sha256 | Claude | `tests/user.test.js` |

---

## 2026-11-30

### Subida a GitHub

| Cambio | Autor | Archivos |
|---|---|---|
| Subir el proyecto al repositorio `Berni14/serieapp` | Usuario | — |
| Rama `main`, un único commit inicial, comprobación de que la API key no se sube | Claude | `.gitignore` |
