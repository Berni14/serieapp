# Contexto del proyecto — Cartelera

> Documento vivo: refleja el estado actual completo del proyecto. Se actualiza con cada cambio.
> Última actualización: 2026-11-30
> Repositorio: https://github.com/Berni14/serieapp (rama `main`)

## 1. Qué es

Proyecto final del 1.er trimestre (Desarrollo Web en Entorno Cliente + Diseño de Interfaces Web). Cartelera de películas que consume la API de TMDB.
El enunciado oficial pide TVMaze; usar TMDB está **aprobado por el profesor**. El login con roles es el **reto personal**.
Restricciones del enunciado y checklist: [`requisitos.md`](requisitos.md).
Planteado "como si fuera un framework": arquitectura MVC propia, router propio y separación estricta de responsabilidades.

## 2. Stack

- HTML5, CSS3, JavaScript vanilla (módulos ES).
- **Bootstrap** — único framework permitido.
- API: TMDB (v3). La API key va en **`.env`** (excluido en `.gitignore`). Como el navegador no puede leer un `.env`, `npm run env` (`scripts/generate-env.js`) genera `src/config/env.js` (también ignorado), y `src/config/config.js` lo importa.
  - Nota: en un front sin backend la key queda visible en el navegador. Es aceptable para un trabajo de clase, pero no conviene subirla a un repositorio público.
- Persistencia: `localStorage` (usuarios, sesión, lista "Ver más tarde").
- Navegación: SPA con **rutas hash** (`#/login`, `#/cartelera`…).

## 3. Roles

| Rol | Acceso |
|---|---|
| **Invitado** | Cartelera y catálogo. Solo lectura. Se entra desde el login con "Entrar como invitado". |
| **Usuario** | Lo mismo que el invitado + lista **"Ver más tarde"** (añadir / quitar / ver su lista). |
| **Admin** | Panel de administración **decorativo** (solo front, sin funcionalidad real: la API no es nuestra). |

Autenticación simulada: usuarios guardados en `localStorage` y sesión activa en `localStorage`. Los guards del router comprueban el rol antes de cargar cada ruta.

**Login (`#/login`):**
- Formulario de usuario y contraseña con validación de campos vacíos (Bootstrap `is-invalid`), botón para mostrar u ocultar la contraseña y spinner mientras comprueba los datos.
- Si las credenciales no son correctas, muestra "Usuario o contraseña incorrectos" (sin decir cuál de los dos falla) y vacía la contraseña.
- El usuario no distingue mayúsculas ni espacios. La contraseña sí distingue mayúsculas.
- Botón "Entrar como invitado".
- Desplegable "Cuentas de prueba": al hacer clic se rellena el formulario.

| Usuario | Contraseña | Rol |
|---|---|---|
| `usuario` | `usuario123` | Usuario |
| `admin` | `admin123` | Admin |

- Los usuarios se cargan en `localStorage` (`cartelera_users`) la primera vez, con la contraseña en hash SHA-256 (nunca en texto plano). Si los datos están corruptos, se vuelven a cargar los de prueba.
- Al iniciar sesión, todos los roles van a `/cartelera`.
- `crypto.subtle` solo existe en contextos seguros (`localhost`, `127.0.0.1` o HTTPS). Abriendo la app por la IP de la red local con http, el login mostrará un error.

## 4. Estructura de carpetas

Estructura centralizada: MVC con rutas, pero en pocos archivos. Cada parte tiene su carpeta aunque sea de un solo archivo. Las vistas son **plantillas** (funciones que devuelven HTML).

```
cartelera/
├── index.html              # Única página: #app-navbar + #app + #app-footer
├── package.json            # Script `npm run env` (sin dependencias)
├── plan.md                 # Plan original del trabajo
├── .env / .env.example     # API key de TMDB (secreto, en .gitignore) y su plantilla
├── .gitignore              # Ignora .env y src/config/env.js
├── scripts/
│   └── generate-env.js     # Lee .env y genera src/config/env.js (Node)
├── assets/
│   ├── css/estilos.css     # TODO el CSS: tokens, Bootstrap, componentes, login, mensajes, footer
│   └── img/
├── src/
│   ├── app.js              # Entrada: pinta el footer y arranca el router
│   ├── config/
│   │   ├── config.js       # CONFIG de TMDB, ROLES y usuarios de prueba
│   │   └── env.js          # GENERADO por `npm run env` (en .gitignore)
│   ├── rutas/
│   │   └── rutas.js        # RUTAS: tabla de rutas, permisos por rol y router hash
│   ├── modelo/
│   │   └── modelo.js       # MODELO: localStorage, API de TMDB, buscar/ordenar,
│   │                       #   "Ver más tarde", usuarios y sesión
│   ├── controlador/
│   │   └── controlador.js  # CONTROLADOR: cartelera/catálogo, login, páginas sencillas, navbar y footer
│   ├── utils/
│   │   └── utils.js        # escapeHTML, formato (fechas, idioma, nota, duración) e iconos SVG
│   └── plantillas/         # VISTAS
│       ├── nav.js              # Barra de navegación
│       ├── footer.js           # Pie de página (con el aviso de TMDB)
│       ├── login.js            # Pantalla de login (reto personal)
│       ├── tarjetaPelicula.js  # Tarjeta, botón "Ver más tarde", póster y tarjetas de carga
│       ├── peliculaDesplegada.js # Modal con el detalle de la película
│       ├── filtrosPelicula.js  # Buscador, orden y chips de género
│       └── cuerpoCartelera.js  # Estructura de cartelera/catálogo, estados y páginas de mensaje
└── docs/                   # Documentación (no va en la app)
```

Los tests no se entregan: se han quitado del proyecto.

Reglas de responsabilidad:
- **modelo/modelo.js** no toca el DOM.
- **plantillas/** solo devuelven HTML: no hacen `fetch` ni leen `localStorage`.
- **controlador/controlador.js** no contiene HTML largo; usa las plantillas.
- **rutas/rutas.js** solo decide qué página se pinta y si el rol tiene permiso.

Norma de documentación: en cada cambio se actualizan `changelog.md` (qué se hizo), `autoria.md` (quién lo pidió o decidió: Usuario / Claude) y este archivo.

## 5. Router y rutas

Flujo de cada navegación (`src/rutas/rutas.js`):
1. Lee el hash (`#/catalogo?x=1` → `/catalogo`) y busca la ruta en la tabla.
2. Si la ruta tiene `redirect`, redirige. Si no, comprueba el permiso del rol (`canAccess`).
3. Llama a `destroy()` de la página anterior y a `render(outlet, props)` de la nueva (las páginas están en `controlador/controlador.js`, en el objeto `paginas`).
4. Llama a `afterEach` (vuelve a pintar la navbar) y mueve el foco a `#app`.

**Contrato de una página:** `{ render(outlet, props), destroy() }` (`destroy` es opcional; sirve para quitar listeners).

| Ruta | Roles | Navbar | Notas |
|---|---|---|---|
| `/` | — | — | Redirige a `/cartelera` con sesión o a `/login` sin ella |
| `/login` | solo sin sesión | oculta | Con sesión redirige a `/cartelera` |
| `/cartelera` | todos | Cartelera | |
| `/catalogo` | todos | Catálogo | |
| `/ver-mas-tarde` | usuario | Ver más tarde | |
| `/admin` | admin | Administración | Decorativo |
| `/403` | pública | — | Rol sin permiso |
| `*` | pública | — | 404 |

Reglas de los guards: sin sesión → `/login`. Rol sin permiso → `/403`. Las redirecciones usan `location.replace` para no dejar bucles en el historial.

Decisión: el admin **no** tiene "Ver más tarde", porque el plan lo define como función del rol usuario. Cambiarlo es añadir `ROLES.ADMIN` a esa ruta en `rutas/rutas.js`.

La navbar se genera a partir de la tabla de rutas: muestra las rutas que tienen `nav` y permiten el rol actual. El botón dice "Cerrar sesión" (o "Iniciar sesión" si eres invitado) y borra la sesión.

## 6. Cliente de TMDB (`TmdbModel` en `src/modelo/modelo.js`)

| Función | Qué hace |
|---|---|
| `TmdbModel.getList(list, { pages, signal })` | Películas de `now_playing`, `popular`, `top_rated` o `upcoming`. Pide `pages` páginas de 20 a la vez, quita duplicados y devuelve una lista congelada |
| `TmdbModel.getGenres(signal)` | `Map(id → nombre)`. Solo se pide la primera vez |
| `toMovie(raw, genreNames)` | Convierte una película de TMDB al formato de la app y la congela |
| `imageUrl(path, size)` | URL completa de una imagen, o `null` |

Formato de película en la app: `{ id, title, genres[], rating, votes, poster, posterLarge, backdrop, overview, releaseDate, year, language, runtime }`.

Errores: lanza `TmdbError` (`message` listo para mostrar al usuario y `status` con el código HTTP, 0 si no hubo respuesta). Si se cancela la petición con `AbortController`, se propaga el `AbortError` (no es un fallo y no hay que enseñarlo).

Los datos de la API están **congelados** (`Object.freeze`): para ordenar hay que copiar antes (`[...movies].sort(...)`).

## 7. Cartelera y catálogo

Las dos páginas usan el mismo controlador, `createMovieBrowser({ list, pages, texts })` (`src/controlador/controlador.js`):

| Página | Lista de TMDB | Páginas | Películas |
|---|---|---|---|
| Cartelera | `now_playing` (región ES) | 2 | hasta 40 |
| Catálogo | `popular` | 5 | hasta 100 |

- **Estado**: `{ status: 'loading'|'error'|'ready', error, movies, search, genre, sort, saved }`. `paintGrid()` vuelve a pintar las tarjetas a partir del estado.
- **Carga**: tarjetas "esqueleto" mientras carga. Si falla, un mensaje con botón **Reintentar**. Al salir de la página se cancela la petición (`AbortController`).
- **Búsqueda** en vivo (evento `input`, sin tildes ni mayúsculas), **géneros** como chips con su total (el activo se marca con `classList`), **orden**: más populares, mejor valoradas, más recientes, título A-Z.
- **Detalle**: al pulsar una tarjeta se abre una **ventana modal** de Bootstrap. Al cerrarla, el foco vuelve a la tarjeta.
- **Ver más tarde**: botón de marcador en cada tarjeta y en el modal.
  - Usuario: guarda o quita (`WatchlistModel`, clave `cartelera_watchlist_<usuario>`).
  - Invitado: ve el botón y, al pulsarlo, sale un aviso para iniciar sesión.
  - Admin: no ve el botón.
- **Eventos**: delegación en la página (`click`, `input`, `change`). En la rejilla, `stopPropagation()` para que el botón de guardar no abra el modal. `keydown` en el documento: `/` enfoca el buscador y `Escape` lo vacía.

## 8. Ver más tarde

Los favoritos del enunciado. Ruta `#/ver-mas-tarde`, solo para el rol usuario. Página `verMasTarde` en `controlador/controlador.js`.

- **Estado**: `saved`, la lista leída de localStorage (`WatchlistModel.getAll`). Por eso sigue ahí al recargar o cambiar de página.
- **Resumen**: cuántas hay y la puntuación media (`WatchlistModel.stats`, con `reduce`). La media solo cuenta las películas con nota (las que no tienen votos salen con 0 y la bajarían).
- **Orden**: la última guardada, la primera (`WatchlistModel.sortedBySaved`, `sort` sobre una copia hecha con spread).
- **Quitar**: con el marcador de la tarjeta o desde el modal (que se cierra). El resumen y la rejilla se vuelven a pintar.
- **Lista vacía**: mensaje que invita a añadir películas, con enlaces a la cartelera y al catálogo.
- Al pulsar una tarjeta se abre el mismo modal de detalle que en la cartelera.
- Plantillas: `cuerpoVerMasTarde`, `resumenGuardadas` y `estadoSinGuardadas` en `plantillas/cuerpoCartelera.js`.

## 9. Cómo ejecutar

1. Poner la API key en `.env` (`TMDB_API_KEY=...`). Si no existe, copiar `.env.example` como `.env`.
2. `npm run env` → genera `src/config/env.js`. Repetirlo cada vez que cambie `.env`. Si falta la key o tiene el valor de ejemplo, el script da error y no genera nada.
3. Servir el proyecto con la extensión **Live Server** de VS Code (así la abrirá el profesor, confirmado). Los módulos ES **no funcionan abriendo `index.html` con doble clic** (`file://`).
- Aviso: en una app solo de front la key acaba visible en el navegador (pestaña Red). El `.env` evita subirla al repositorio, no ocultarla a quien use la web.

## 10. Diseño

Estudio completo en [`diseno.md`](diseno.md), con vista visual en [`paletas.html`](paletas.html).

- **Paleta: Noche de estreno** (mezcla propia): fondo `#040714` y superficie `#1A1D29` de Disney+, primario coral `#FF6F59`, acento amarillo `#FFD166`, texto `#EEF1FA`, secundario `#A3AAC2`. Todos los textos AAA.
- **Tipografía:** Bebas Neue (títulos, solo mayúsculas) + Inter (texto).
- **Nada de degradados**, solo colores sólidos.
- `assets/css/estilos.css` (único CSS) define los tokens (`--color-*`, sus versiones `-rgb`, hover y pulsado del primario, `--font-*`) en un único bloque, los mapea a las variables de Bootstrap 5.3 y estiliza los componentes comunes (botones, navbar, cards, formularios, modales, `.rating-badge`). Se carga después de Bootstrap.
- Debajo están, por secciones, los componentes de películas, el login, las páginas de mensaje y el footer. Todo usa solo los tokens, nunca colores sueltos.

## 11. Estado actual

- [x] Plan leído y decisiones base tomadas (localStorage, rutas hash, API key disponible)
- [x] Estructura de carpetas creada
- [x] Documentación inicial (contexto, changelog, estudio de diseño)
- [x] Elegir paleta y tipografía (Neón retro + Bebas Neue/Inter). Paleta cambiada después a Noche de estreno
- [x] `global.css` con variables
- [x] `index.html`, router hash, guards por rol, navbar dinámica, CSS por página
- [x] Sesión en localStorage (`SessionModel`) + acceso como invitado
- [x] Páginas provisionales para todas las rutas + 403/404
- [x] Tests del router y los guards (17, todos pasan)
- [x] API key en `.env` + generador `npm run env` (11 tests). Total: 28 tests, todos pasan
- [x] Key real en `.env` y `env.js` generado. Comprobada contra TMDB (HTTP 200)
- [x] Proyecto subido a GitHub (sin `.env` ni `env.js`)
- [x] Login con formulario (usuario / admin) + invitado + cuentas de prueba (13 tests). Total: 41 tests, todos pasan
- [x] Cliente de TMDB (`TmdbModel`, 17 tests). Total: 58 tests, todos pasan
- [x] Cartelera y catálogo (búsqueda, géneros, orden, modal de detalle, guardar en Ver más tarde). 20 tests nuevos. Total: 78 tests, todos pasan
- [x] Detalle de película (ventana modal)
- [x] Ruta `/pelicula/:id` eliminada (el detalle es un modal)
- [x] Estructura centralizada: `modelo.js`, `controlador.js`, `rutas.js` y 7 plantillas. Un solo CSS. Footer nuevo. Tests quitados (no se entregan)
- [x] Una carpeta por parte: `config/`, `rutas/`, `modelo/`, `controlador/`, `utils/` y `plantillas/`
- [x] Model de "Ver más tarde" (`WatchlistModel`)
- [x] Página "Ver más tarde" (cuántas hay, puntuación media, quitar, mensaje si está vacía)
- [ ] Panel admin decorativo
- [x] `docs/requisitos.md` con las restricciones del enunciado
- [ ] Comentarios `// Decisión:` en cada bloque de requisitos
- [ ] `README.md` de entrega
