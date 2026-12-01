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

### Requisitos del enunciado
- Creado `docs/requisitos.md`: checklist con todas las restricciones del enunciado oficial (pantallas, requisitos técnicos, reto personal, uso de IA, entrega, README, defensa y criterios de evaluación).
- Recoge las adaptaciones acordadas: TMDB en lugar de TVMaze (aprobado por el profesor) y el login con roles como reto personal. Incluye la equivalencia de campos entre TVMaze y TMDB.
- La entrega es un ZIP con `env.js` incluido, así que la API key no da problemas. Queda pendiente que la app funcione al abrirla desde el ZIP descomprimido: los módulos ES no cargan con `file://`.

### Apertura con Live Server
- Confirmado con el profesor: abrirá la app con Live Server. Los módulos ES se mantienen. Actualizado `docs/requisitos.md`.

### Cliente de TMDB
- Regenerado `src/config/env.js` con `npm run env` (faltaba en la carpeta).
- `src/models/TmdbModel.js`:
  - `request` (privada): `fetch` + `async/await`, comprueba `response.ok`, añade la key y el idioma con `URL.searchParams` y lanza `TmdbError` con mensajes para el usuario (401, 404, 429, 5xx, sin conexión). Deja pasar `AbortError` para poder cancelar peticiones.
  - `toMovie`: convierte cada película al formato de la app (`id`, `title`, `genres`, `rating`, `poster`, `overview`, `releaseDate`, `year`, `language`, `runtime`…) y la congela con `Object.freeze`.
  - `TmdbModel.getGenres()` (con caché), `getList(list, { pages })` (varias páginas a la vez con `Promise.all`, sin duplicados, lista congelada) y `getMovie(id)`.
  - Comentarios `// Decisión:` en cada elección.
- `tests/tmdb.test.js`: 17 tests con `fetch` simulado. Total: 58 tests, todos pasan.
- Comprobado contra la API real: now_playing (20), popular ×3 (60), detalle de la película 550 y error 404.

### Paletas de referencia de streaming
- `docs/diseno.md`: nueva sección con las paletas aproximadas de Netflix, Disney+, HBO Max y Prime Video (solo colores sólidos), sus contrastes WCAG y las conclusiones.
- `docs/paletas.html`: añadidas como opciones 4-7, con su vista previa. Las insignias de contraste ahora distinguen AAA, AA, "solo texto grande" y "no cumple".

### Paleta nueva: Noche de estreno
- Paleta mezcla: fondo `#040714` y superficie `#1A1D29` de Disney+, coral `#FF6F59` (primario) y amarillo `#FFD166` (acento) propios. Texto `#EEF1FA`, secundario `#A3AAC2`. Todos los textos AAA.
- `assets/css/global.css`: tokens nuevos. Añadidos `--color-bg-rgb`, `--color-primary-rgb`, `--color-accent-rgb`, `--color-text-rgb`, `--color-primary-hover` y `--color-primary-active`. El mapeo a Bootstrap, los botones y el foco ya no tienen colores escritos a mano: **toda la paleta se cambia desde el bloque de tokens**.
- `docs/paletas.html`: añadida como opción 8 ("Elegida"), que sale la primera.
- `docs/diseno.md` (decisión y justificación) y `docs/contexto.md` actualizados.

### Cartelera y catálogo
- `src/controllers/MovieBrowserController.js`: controlador reutilizable `createMovieBrowser({ list, pages, view })`. Estado propio, repintado a partir del estado, carga con esqueleto, error con "Reintentar", cancelación con `AbortController`, búsqueda en vivo, chips de género, orden, modal de detalle, guardar en "Ver más tarde", aviso para invitados y atajos de teclado (`/` y `Escape`).
- `CarteleraController` (`now_playing`, 2 páginas) y `CatalogoController` (`popular`, 5 páginas) solo lo configuran.
- `src/models/movieList.js`: `queryMovies` (búsqueda sin tildes, género y 4 criterios de orden, sin tocar la lista original), `genreCounts` y `SORT_OPTIONS`.
- `src/models/WatchlistModel.js`: lista "Ver más tarde" por usuario en localStorage (`getAll`, `has`, `add`, `remove`, `toggle`).
- `src/utils/format.js`: fechas, idiomas, notas y duración en español.
- Vistas: `icons.js`, `MovieCardView.js` (tarjeta, botón guardar, esqueleto), `MovieDetailView.js` (modal), `MovieBrowserView.js` (página, chips, estados de error, sin resultados y aviso para invitados). `CarteleraView` y `CatalogoView` solo ponen los textos.
- `assets/css/components/movies.css` (enlazado en `index.html`): estilos compartidos de tarjetas, chips, buscador, carga, estados y modal.
- Comentarios `// Decisión:` en cada requisito (filter, sort mutable, reduce, spread, data-id, classList, delegación, stopPropagation, evento input, estado, errores visibles).
- `tests/movies.test.js`: 20 tests. Total: 78 tests, todos pasan.
- `docs/requisitos.md`: marcados los 30 requisitos cumplidos.
- No se ha probado en el navegador (la extensión de Chrome no estaba conectada). Comprobado: sintaxis, imports y HTML generado con datos reales de TMDB.

### Estructura centralizada
- De unos 50 archivos a 15 JS + 1 CSS. Sigue siendo MVC con rutas:
  - `src/modelo.js`: une `TmdbModel`, `movieList`, `WatchlistModel`, `UserModel`, `SessionModel`, `storage` y `sha256`.
  - `src/controlador.js`: une los controladores de cartelera/catálogo, login, ver más tarde, admin, error y navbar. Exporta `paginas`, `pintarNav` y `pintarFooter`.
  - `src/rutas.js`: une la tabla de rutas, los guards y el router. Sin imports dinámicos ni CSS por página.
  - `src/config.js`: une `config`, `roles` y `demoUsers`. `env.js` pasa a `src/env.js` (actualizados `scripts/generate-env.js` y `.gitignore`).
  - `src/utils.js`: une `escapeHTML`, los formatos y los iconos.
- Las vistas son ahora 7 plantillas en `src/plantillas/`: `nav`, `footer` (nuevo, con el aviso de atribución de TMDB), `login`, `tarjetaPelicula`, `peliculaDesplegada`, `filtrosPelicula` y `cuerpoCartelera` (que también genera las páginas de mensaje: 403, 404, admin y ver más tarde).
- `assets/css/estilos.css`: un único CSS (global + componentes + login + mensajes + footer). `index.html` enlaza solo este y tiene un `<footer id="app-footer">`.
- Eliminadas la ruta `/pelicula/:id` (el detalle ya es un modal) y `TmdbModel.getMovie`, que no se usaba.
- Tests eliminados (no se entregan) y quitado el script `npm test`. Copia de seguridad de la estructura anterior fuera del proyecto.
- Comprobado: sintaxis de todos los archivos, que cada página de la tabla de rutas existe, plantillas con datos reales de TMDB (40 películas, 15 géneros) y login. No se ha probado en el navegador (la extensión de Chrome no estaba conectada).

### Una carpeta por parte
- Cada archivo tiene su carpeta aunque sea el único: `src/config/` (`config.js` y `env.js`), `src/rutas/rutas.js`, `src/modelo/modelo.js`, `src/controlador/controlador.js` y `src/utils/utils.js`. `app.js` se queda en `src/` como entrada.
- Actualizados los `import`, `scripts/generate-env.js` y `.gitignore` (vuelve a `src/config/env.js`).
- Comprobado: sintaxis, `npm run env`, que `env.js` sigue ignorado por git, páginas de la tabla de rutas, plantillas con datos reales de TMDB y login.

### Página "Ver más tarde"
- `src/controlador/controlador.js`: página `verMasTarde` con estado propio (`saved`). Pinta el resumen y las tarjetas a partir del estado, quita películas desde la tarjeta o desde el modal (que se cierra), abre el detalle en el modal y devuelve el foco al cerrarlo.
- `disposeModal()`: la limpieza del modal al salir de una página, ahora compartida por la cartelera/catálogo y "Ver más tarde".
- `src/modelo/modelo.js`: `WatchlistModel.stats()` (cuántas hay y su media con `reduce`, sin contar las que no tienen nota) y `WatchlistModel.sortedBySaved()` (la última guardada primero; `sort` sobre una copia con spread).
- `src/plantillas/cuerpoCartelera.js`: `cuerpoVerMasTarde`, `resumenGuardadas` y `estadoSinGuardadas` (mensaje con enlaces a la cartelera y al catálogo).
- `assets/css/estilos.css`: sección "Ver más tarde" (tarjetas de resumen).
- `docs/requisitos.md`: marcados los 3 requisitos de la pantalla de favoritos y el de que se mantengan al recargar.
- Comprobado en Node: resumen, media, orden, quitar y lista vacía. No se ha probado en el navegador (la extensión de Chrome no estaba conectada).

## 2026-12-01

### Refactorización: frontend sencillo, sin MVC
- Eliminada toda la carpeta `src/` (router, modelo, controlador, plantillas y utils).
- Páginas HTML separadas: `index.html` (cartelera), `favoritos.html` (ver más tarde), `login.html` y `admin.html`. Navegación con enlaces normales, sin rutas hash.
- `js/`: `config.js` (API, roles y usuarios), `comun.js` (sesión, favoritos en localStorage, navbar y HTML de la tarjeta) y un script por página: `cartelera.js`, `favoritos.js`, `login.js` y `admin.js`.
- Simplificaciones: una sola lista (`now_playing`, sin catálogo), género con un desplegable en vez de chips, spinner en vez de tarjetas esqueleto, login sin hash SHA-256 (la contraseña se compara tal cual), sin `AbortController` ni `render`/`destroy`. "Ver más tarde" ya no abre el modal.
- Invitado y admin ya no ven el botón de guardar (antes el invitado veía un aviso).
- Se mantienen todos los requisitos del enunciado y los comentarios `// Decisión:`.
- `scripts/generate-env.js` y `.gitignore`: `env.js` pasa a `js/env.js`. Mantenido el flujo `.env` → `npm run env`.
- `assets/css/estilos.css`: quitados chips, esqueleto, aviso de invitado, `demo-fill` y `error-code`. Clases de rol renombradas a `role-invitado` y `role-usuario`.
- Comprobado: sintaxis de todos los scripts, que todas las clases usadas existen en el CSS o en Bootstrap y `npm run env`. No se ha probado en el navegador.

### `index.html` como página principal
- `login.html`, `favoritos.html` y `admin.html` pasan a `paginas/`. En la raíz solo queda `index.html`.
- Sus enlaces al CSS y a los scripts ahora empiezan por `../`.
- `js/comun.js`: nueva función `ruta(archivo)` que añade `../` si la página está en `paginas/`. La usan la navbar, `protegerPagina`, `cerrarSesion`, `login.js` y `favoritos.js`.

### API key sin `.env` ni Node
- Eliminados `scripts/generate-env.js`, `package.json`, `.env` y `.env.example`. El proyecto ya no necesita Node.
- `js/env.js` se escribe a mano (export `ENV` con `TMDB_API_KEY`) y sigue en `.gitignore`.
- Nueva plantilla `js/env.example.js` (sí se sube al repositorio).

### Spinner de carga en el HTML
- `index.html`: el recuadro "Cargando películas…" con el spinner viene ya escrito dentro de `#rejilla`. Antes lo ponía solo `cartelera.js`, y mientras se descargaban Bootstrap y los módulos la rejilla se veía vacía. `cartelera.js` lo sigue pintando al pulsar Reintentar.
- Comprobado en Edge headless con Live Server simulado: la cartelera carga 40 películas.

### Documento de explicación completa
- Nuevo `docs/explicacion.md`: explicación de todo el proyecto (archivos, funciones, flujo, `localStorage`, API, CSS, dónde se cumple cada requisito, casos límite, problemas típicos y preparación de la defensa).
- `docs/requisitos.md`: desmarcado "cambios visuales con `classList`", porque `classList` no se usa en ningún archivo. Queda como pendiente.

### Filtro activo con `classList`
- `js/cartelera.js`: en `pintar()`, `classList.toggle('is-active', ...)` marca el buscador y el desplegable de género cuando están filtrando. Con su comentario `// Decisión:`.
- `assets/css/estilos.css`: clase `.is-active` en la barra de filtros (borde amarillo).
- `docs/requisitos.md`: vuelto a marcar el requisito de `classList`, ya cumplido. Actualizados `explicacion.md` y `contexto.md`.

### Página 3, "Ver más" y Novedades
- `js/cartelera.js`: se pide también la página 3 de `now_playing` (hasta 60 películas).
- `js/cartelera.js` + `index.html`: la rejilla enseña 20 películas y el botón "Ver más" suma 20 cada vez (`slice`); se oculta cuando no quedan. Al cambiar búsqueda, género u orden se vuelve a 20.
- `js/cartelera.js`: el contador cuenta sobre la lista filtrada: "Mostrando 20 de 57 películas", o "57 películas" si se ven todas.
- `index.html` + `js/cartelera.js` + `assets/css/estilos.css`: nueva sección "Novedades" con los 5 últimos estrenos (fecha ≤ hoy), sin filtros, con modal y guardar por delegación.
- Docs: `explicacion.md` y `contexto.md` al día.
