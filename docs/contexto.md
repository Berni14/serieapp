# Contexto del proyecto — Cartelera

> Documento vivo: refleja el estado actual completo del proyecto. Se actualiza con cada cambio.
> Última actualización: 2026-11-30
> Repositorio: https://github.com/Berni14/serieapp (rama `main`)

## 1. Qué es

Trabajo de clase (Diseño de interfaces web). Cartelera de películas que consume la API de TMDB.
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

```
cartelera/
├── index.html              # Punto de entrada único de la SPA (#app-navbar + #app)
├── package.json            # Scripts `npm run env` y `npm test` (sin dependencias)
├── plan.md                 # Plan original del trabajo
├── .env                    # API key de TMDB (secreto, en .gitignore)
├── .env.example            # Plantilla de .env
├── .gitignore              # Ignora .env y src/config/env.js
├── scripts/
│   └── generate-env.js     # Lee .env y genera src/config/env.js (Node)
├── assets/
│   ├── css/
│   │   ├── global.css      # Variables (paleta, tipografía) y estilos comunes
│   │   └── pages/          # Un CSS por página: login, cartelera, catalogo,
│   │                       #   pelicula, ver-mas-tarde, admin, error
│   └── img/
├── src/
│   ├── app.js              # Entrada: conecta router + navbar y arranca
│   ├── config/
│   │   ├── config.js       # CONFIG: key (desde env.js), URLs de TMDB, idioma, región
│   │   ├── env.js          # GENERADO por `npm run env` (en .gitignore)
│   │   ├── roles.js        # ROLES, ROLE_LABELS, ALL_ROLES
│   │   └── demoUsers.js    # Usuarios de prueba (hash SHA-256) y credenciales visibles
│   ├── routes/
│   │   ├── routes.js       # Tabla de rutas (path, roles, css, nav, load…)
│   │   ├── guards.js       # canAccess(route, session) — función pura
│   │   ├── Router.js       # Clase Router + matchPath + pathFromHash
│   │   └── index.js        # Instancia única `router`
│   ├── models/
│   │   ├── SessionModel.js # Sesión en localStorage (get, start, startAsGuest, clear)
│   │   └── UserModel.js    # Usuarios en localStorage (getAll, authenticate)
│   ├── views/              # Funciones que devuelven HTML (sin fetch ni storage)
│   │   ├── components/     # NavbarView, PlaceholderView
│   │   └── *View.js        # Una vista por página
│   ├── controllers/        # Un controlador por página + NavbarController
│   └── utils/
│       ├── storage.js      # Envoltorio seguro de localStorage (JSON + try/catch)
│       ├── dom.js          # escapeHTML
│       └── crypto.js       # sha256 (Web Crypto API)
├── tests/
│   ├── router.test.js      # matchPath, pathFromHash, guards por rol
│   ├── env.test.js         # Parser y validación de .env
│   └── user.test.js        # UserModel, SessionModel y sha256 (localStorage simulado)
├── docs/
│   ├── contexto.md         # Este archivo
│   ├── changelog.md        # Registro de cada cambio hecho con IA
│   ├── autoria.md          # Quién hace/decide cada cambio (Usuario / Claude)
│   ├── diseno.md           # Estudio de paletas y tipografías
│   └── paletas.html        # Página visual para comparar paletas y tipografías
└── tests/                  # Pruebas de posibles errores de la app
```

Reglas de responsabilidad:
- **Models** no tocan el DOM.
- **Views** no hacen `fetch` ni leen `localStorage`.
- **Controllers** no contienen HTML largo; delegan en las vistas.
- **Routes** solo deciden qué controlador cargar y si el rol tiene permiso.

Norma de documentación: en cada cambio se actualizan `changelog.md` (qué se hizo), `autoria.md` (quién lo pidió o decidió: Usuario / Claude) y este archivo.

## 5. Router y rutas

Flujo de cada navegación (`src/routes/Router.js`):
1. Lee el hash (`#/pelicula/550?x=1` → `/pelicula/550`) y busca la ruta (con parámetros `:id`).
2. Si la ruta tiene `redirect`, redirige. Si no, aplica `canAccess` (guards).
3. Carga en paralelo el controlador (import dinámico) y el CSS de la página (`<link id="page-css">`).
4. Llama a `destroy()` del controlador anterior y a `render(outlet, { params, props })` del nuevo.
5. Ejecuta los hooks `afterEach` (actualiza la navbar) y mueve el foco a `#app`.

Si se navega dos veces seguidas, se descarta la carga antigua. Si un controlador falla, se muestra un aviso en lugar de romper la app.

**Contrato de un controlador:** `export default { render(outlet, { params, props }), destroy() }` (`destroy` es opcional; sirve para quitar listeners).

| Ruta | Roles | Navbar | Notas |
|---|---|---|---|
| `/` | — | — | Redirige a `/cartelera` con sesión o a `/login` sin ella |
| `/login` | solo sin sesión | oculta | Con sesión redirige a `/cartelera` |
| `/cartelera` | todos | Cartelera | |
| `/catalogo` | todos | Catálogo | |
| `/pelicula/:id` | todos | — | Detalle |
| `/ver-mas-tarde` | usuario | Ver más tarde | |
| `/admin` | admin | Administración | Decorativo |
| `/403` | pública | — | Rol sin permiso |
| `*` | pública | — | 404 |

Reglas de los guards: sin sesión → `/login`. Rol sin permiso → `/403`. Las redirecciones usan `location.replace` para no dejar bucles en el historial.

Decisión: el admin **no** tiene "Ver más tarde", porque el plan lo define como función del rol usuario. Cambiarlo es añadir `ROLES.ADMIN` a esa ruta en `routes.js`.

La navbar se genera a partir de la tabla de rutas: muestra las rutas que tienen `nav` y permiten el rol actual. El botón dice "Cerrar sesión" (o "Iniciar sesión" si eres invitado) y borra la sesión.

## 6. Cómo ejecutar

1. Poner la API key en `.env` (`TMDB_API_KEY=...`). Si no existe, copiar `.env.example` como `.env`.
2. `npm run env` → genera `src/config/env.js`. Repetirlo cada vez que cambie `.env`. Si falta la key o tiene el valor de ejemplo, el script da error y no genera nada.
3. Servir el proyecto, por ejemplo con la extensión **Live Server** de VS Code. Los módulos ES **no funcionan abriendo `index.html` con doble clic** (`file://`).
- Tests: `npm test` (usa el runner de Node, sin dependencias).
- Aviso: en una app solo de front la key acaba visible en el navegador (pestaña Red). El `.env` evita subirla al repositorio, no ocultarla a quien use la web.

## 7. Diseño

Estudio completo en [`diseno.md`](diseno.md), con vista visual en [`paletas.html`](paletas.html).

- **Paleta: Neón retro** — fondo `#0B0A1A`, superficie `#17152E`, primario magenta `#FF3D8B`, acento cian `#2DE2E6`, texto `#EDEBFF`, secundario `#A9A6C9`.
- **Tipografía:** Bebas Neue (títulos, solo mayúsculas) + Inter (texto).
- **Nada de degradados**, solo colores sólidos.
- `assets/css/global.css` define los tokens (`--color-*`, `--font-*`), los mapea a las variables de Bootstrap 5.3 y estiliza los componentes comunes (botones, navbar, cards, formularios, modales, `.rating-badge`). Se carga después de Bootstrap.
- Cada página tendrá su CSS en `assets/css/pages/` y usará solo los tokens, nunca colores sueltos.

## 8. Estado actual

- [x] Plan leído y decisiones base tomadas (localStorage, rutas hash, API key disponible)
- [x] Estructura de carpetas creada
- [x] Documentación inicial (contexto, changelog, estudio de diseño)
- [x] Elegir paleta y tipografía (Neón retro + Bebas Neue/Inter)
- [x] `global.css` con variables
- [x] `index.html`, router hash, guards por rol, navbar dinámica, CSS por página
- [x] Sesión en localStorage (`SessionModel`) + acceso como invitado
- [x] Páginas provisionales para todas las rutas + 403/404
- [x] Tests del router y los guards (17, todos pasan)
- [x] API key en `.env` + generador `npm run env` (11 tests). Total: 28 tests, todos pasan
- [x] Key real en `.env` y `env.js` generado. Comprobada contra TMDB (HTTP 200)
- [x] Proyecto subido a GitHub (sin `.env` ni `env.js`)
- [x] Login con formulario (usuario / admin) + invitado + cuentas de prueba (13 tests). Total: 41 tests, todos pasan
- [ ] Cliente de TMDB (modelo)
- [ ] Cartelera y catálogo
- [ ] Detalle de película
- [ ] "Ver más tarde"
- [ ] Panel admin decorativo
- [ ] Más tests (modelos, sesión)
