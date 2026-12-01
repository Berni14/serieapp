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

### Requisitos del enunciado

| Cambio | Autor | Archivos |
|---|---|---|
| Usar TMDB en lugar de TVMaze (hablado con el profesor) | Usuario | — |
| El login con roles pasa a ser el reto personal | Usuario | — |
| Crear un .md con las restricciones del enunciado | Usuario | `docs/requisitos.md` |
| Formato de checklist, equivalencia de campos TVMaze → TMDB y aviso sobre abrir la app desde el ZIP | Claude | `docs/requisitos.md` |

### Apertura con Live Server

| Cambio | Autor | Archivos |
|---|---|---|
| La app se abrirá con Live Server (confirmado con el profesor) | Usuario | `docs/requisitos.md` |

### Cliente de TMDB

| Cambio | Autor | Archivos |
|---|---|---|
| Hacer el cliente de TMDB como siguiente paso | Usuario | `src/models/TmdbModel.js` |
| Regenerar `env.js`, que faltaba | Claude | `src/config/env.js` |
| Diseño del cliente: `request` con `TmdbError` y mensajes para el usuario, `toMovie`, caché de géneros, `getList` con varias páginas en paralelo y sin duplicados, `getMovie` | Claude | `src/models/TmdbModel.js` |
| Congelar los datos de la API con `Object.freeze` (requisito "los datos de la API nunca se modifican") | Claude | `src/models/TmdbModel.js` |
| Comentarios `// Decisión:` en el cliente | Claude | `src/models/TmdbModel.js` |
| 17 tests del cliente con `fetch` simulado | Claude | `tests/tmdb.test.js` |

### Paletas de referencia de streaming

| Cambio | Autor | Archivos |
|---|---|---|
| Cambiar la paleta. Sacar las paletas de Disney+, Netflix, HBO y Prime Video | Usuario | `docs/diseno.md`, `docs/paletas.html` |
| Valores de cada paleta (en sólidos), acento derivado para HBO Max, texto oscuro en los botones de Prime Video y cálculo de contrastes | Claude | `docs/diseno.md`, `docs/paletas.html` |
| Niveles de contraste "solo texto grande" y "no cumple" en la página de paletas | Claude | `docs/paletas.html` |

### Paleta nueva: Noche de estreno

| Cambio | Autor | Archivos |
|---|---|---|
| Mezclar el fondo de Disney+ con un acento propio | Usuario | `assets/css/global.css` |
| Elegir coral `#FF6F59` + amarillo `#FFD166` como acentos, los tonos derivados y el nombre "Noche de estreno" | Claude | `assets/css/global.css`, `docs/diseno.md` |
| Pasar los RGB y los tonos de hover y pulsado al bloque de tokens (paleta en un único sitio) | Claude | `assets/css/global.css` |
| Añadir la paleta a la página de estudio | Claude | `docs/paletas.html` |

### Cartelera y catálogo

| Cambio | Autor | Archivos |
|---|---|---|
| Hacer la cartelera y el catálogo | Usuario | — |
| Un controlador reutilizable para las dos páginas (cartelera = `now_playing` ×2, catálogo = `popular` ×5) | Claude | `src/controllers/MovieBrowserController.js`, `CarteleraController.js`, `CatalogoController.js` |
| Búsqueda sin tildes, chips de género con su total y 4 criterios de orden | Claude | `src/models/movieList.js` |
| Model "Ver más tarde" con una lista por usuario | Claude | `src/models/WatchlistModel.js` |
| Detalle en ventana modal (requisito del enunciado), con el foco devuelto a la tarjeta al cerrar | Claude | `src/views/components/MovieDetailView.js` |
| Invitado: ve el botón de guardar y recibe un aviso para iniciar sesión. Admin: no lo ve | Claude | `src/controllers/MovieBrowserController.js` |
| Atajos de teclado `/` y `Escape` (requisito de evento de teclado) | Claude | `src/controllers/MovieBrowserController.js` |
| `stopPropagation` en la rejilla para que guardar no abra el modal | Claude | `src/controllers/MovieBrowserController.js` |
| Diseño de tarjetas, chips, esqueleto de carga, estados y modal | Claude | `assets/css/components/movies.css` |
| CSS de componentes compartido en `assets/css/components/` | Claude | `assets/css/components/movies.css`, `index.html` |
| Formato de fechas, idioma, nota y duración | Claude | `src/utils/format.js` |
| 20 tests | Claude | `tests/movies.test.js` |
| Centralizar el proyecto: MVC con rutas en pocos archivos; las vistas son las plantillas `tarjetaPelicula`, `peliculaDesplegada`, `nav`, `footer`, `filtrosPelicula` y `cuerpoCartelera` | Usuario | — |
| Plantilla `login.js` aparte, un solo `modelo.js` y un solo `controlador.js` (elegido entre opciones) | Usuario | `src/plantillas/login.js`, `src/modelo.js`, `src/controlador.js` |
| No entregar los tests | Usuario | `tests/` eliminado |
| Reparto del código en los archivos nuevos, `config.js` y `utils.js`, un solo `estilos.css` | Claude | `src/`, `assets/css/estilos.css`, `index.html` |
| Admin, 403, 404 y ver más tarde como páginas de mensaje dentro de `cuerpoCartelera` | Claude | `src/plantillas/cuerpoCartelera.js` |
| Contenido del footer (aviso de atribución que pide TMDB) | Claude | `src/plantillas/footer.js` |
| Quitar la ruta `/pelicula/:id` | Claude | `src/rutas.js` |
| Cada parte en su carpeta aunque tenga un solo archivo | Usuario | `src/config/`, `src/rutas/`, `src/modelo/`, `src/controlador/`, `src/utils/` |
| `env.js` junto a `config.js` y `app.js` en la raíz de `src/` | Claude | `src/config/env.js`, `src/app.js` |
| Seguir con la página "Ver más tarde" | Usuario | — |
| Resumen con cuántas hay y su media (sin contar las películas sin nota), la última guardada primero | Claude | `src/modelo/modelo.js` |
| Quitar desde la tarjeta o desde el modal (que se cierra) y mensaje de lista vacía con enlaces | Claude | `src/controlador/controlador.js`, `src/plantillas/cuerpoCartelera.js` |
| Diseño de las tarjetas de resumen | Claude | `assets/css/estilos.css` |

## 2026-12-01

### Refactorización a frontend sencillo

| Cambio | Autor | Archivos |
| --- | --- | --- |
| Quitar el MVC: un frontend mucho más sencillo | Usuario | `src/` eliminado |
| Varias páginas HTML, cada una con su script (propuesto por Claude) | Usuario | `index.html`, `favoritos.html`, `login.html`, `admin.html`, `js/` |
| Mantener el login de 3 roles, más simple: sin hash (propuesto por Claude) | Usuario | `js/login.js`, `js/config.js` |
| Una sola lista de películas, sin catálogo (propuesto por Claude) | Usuario | `js/cartelera.js` |
| Mantener `.env` + `npm run env` | Usuario | `scripts/generate-env.js`, `.gitignore` |
| `comun.js` para el código compartido entre páginas | Claude | `js/comun.js` |
| Género con desplegable, spinner de carga, invitado y admin sin botón de guardar, sin modal en Ver más tarde | Claude | `js/cartelera.js`, `js/favoritos.js` |
| Limpieza del CSS que ya no se usa | Claude | `assets/css/estilos.css` |
| `index.html` como página principal y el resto en una subcarpeta | Usuario | `paginas/` |
| Nombre de la carpeta `paginas/` y función `ruta()` para los enlaces | Claude | `paginas/*.html`, `js/comun.js`, `js/login.js`, `js/favoritos.js`, `js/admin.js` |
| Quitar el generador del `.env` y escribir `js/env.js` a mano | Usuario | `scripts/`, `package.json`, `.env`, `.env.example` eliminados |
| Plantilla `js/env.example.js` | Claude (propuesto y aceptado) | `js/env.example.js` |

### Spinner y documentación

| Cambio | Autor | Archivos |
| --- | --- | --- |
| Que el spinner se vea mientras cargan las películas | Usuario | `index.html` |
| Poner el spinner directamente en el HTML (y no solo desde el JS) | Claude | `index.html` |
| Documento que lo explique todo al máximo detalle | Usuario | `docs/explicacion.md` |
| Estructura y contenido del documento (incluida la sección de preparación de la defensa) | Claude | `docs/explicacion.md` |
| Detectar que `classList` no se usa y desmarcarlo en los requisitos | Claude | `docs/requisitos.md` |
| Cumplir el requisito de `classList` | Usuario | `js/cartelera.js` |
| Hacerlo con el filtro activo (y no con el marcador de favorito), propuesto por Claude | Usuario | `js/cartelera.js`, `assets/css/estilos.css` |

### Página 3, Ver más y Novedades

| Cambio | Autor | Archivos |
| --- | --- | --- |
| Pedir también la página 3 | Usuario | `js/cartelera.js` |
| Implementación de la página 3 | Claude | `js/cartelera.js` |
| Enseñar de 20 en 20 con un botón "Ver más" | Usuario | `js/cartelera.js`, `index.html` |
| Hacerlo con `slice` sobre la lista ya filtrada y volver a 20 al cambiar un filtro | Claude | `js/cartelera.js` |
| Contador "Mostrando 20 de 57" | Usuario (propuesto por Claude) | `js/cartelera.js` |
| Sección "Novedades" con las 5 últimas estrenadas | Usuario | `index.html`, `js/cartelera.js`, `assets/css/estilos.css` |
| Descartar las de fecha futura y ponerla encima de los filtros | Claude | `js/cartelera.js`, `index.html` |
