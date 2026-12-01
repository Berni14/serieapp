# Explicación completa del proyecto — Cartelera

> Guía para entender **todo** el proyecto: qué hace cada archivo, cada función y cada decisión, y por qué.
> Pensada para preparar la defensa: después de leerla tendrías que poder explicar cualquier parte del código sin ayuda.
> Estado del código: 2026-12-01 (commit `ae4badd` y posteriores).

---

## Índice

1. [Qué es la aplicación](#1-qué-es-la-aplicación)
2. [Cómo ponerla en marcha](#2-cómo-ponerla-en-marcha)
3. [Mapa de archivos](#3-mapa-de-archivos)
4. [Recorrido completo de un usuario](#4-recorrido-completo-de-un-usuario)
5. [Cómo se carga una página (HTML, scripts y módulos)](#5-cómo-se-carga-una-página)
6. [`js/env.js` y `js/config.js`: configuración](#6-jsenvjs-y-jsconfigjs-configuración)
7. [`js/comun.js`: lo compartido](#7-jscomunjs-lo-compartido)
8. [`js/cartelera.js`: la página principal](#8-jscartelerajs-la-página-principal)
9. [`js/favoritos.js`: Ver más tarde](#9-jsfavoritosjs-ver-más-tarde)
10. [`js/login.js`: el login](#10-jsloginjs-el-login)
11. [`js/admin.js`: el panel de administración](#11-jsadminjs-el-panel-de-administración)
12. [Qué se guarda en `localStorage`](#12-qué-se-guarda-en-localstorage)
13. [La API de TMDB](#13-la-api-de-tmdb)
14. [CSS y diseño](#14-css-y-diseño)
15. [Requisitos del enunciado: dónde se cumple cada uno](#15-requisitos-del-enunciado-dónde-se-cumple-cada-uno)
16. [Casos límite y errores](#16-casos-límite-y-errores)
17. [Problemas típicos al probarla](#17-problemas-típicos-al-probarla)
18. [Preparar la defensa](#18-preparar-la-defensa)
19. [Pendiente](#19-pendiente)

---

## 1. Qué es la aplicación

Una **cartelera de cine**: enseña las películas que se proyectan esta semana en España, sacadas de la API de **TMDB** (The Movie Database).

Lo que se puede hacer:

- Ver las películas en tarjetas (póster, título, año, géneros y nota).
- **Buscar** por título mientras se escribe, **filtrar** por género y **ordenar** de cuatro maneras.
- Pulsar una tarjeta para ver el **detalle** en una ventana modal.
- Guardar películas en **"Ver más tarde"** (los favoritos) y verlas en su propia página, con cuántas hay y su nota media.
- **Entrar** con un usuario, como administrador o como invitado. Cada uno ve cosas distintas (es el reto personal).

Contexto del trabajo:

- Proyecto final del 1.er trimestre de **DWEC** (Desarrollo Web en Entorno Cliente) y **DIW** (Diseño de Interfaces Web).
- El enunciado pedía la API de TVMaze (series). Usar TMDB (películas) está **aprobado por el profesor**.
- Tecnologías: **HTML5, CSS3, JavaScript sin frameworks** y **Bootstrap 5.3** (el único framework permitido).
- **No hay servidor propio**: todo pasa en el navegador. Los datos de las películas vienen de TMDB y lo demás (sesión y favoritos) se guarda en `localStorage`.

---

## 2. Cómo ponerla en marcha

1. **API key.** Si no existe `js/env.js`, copia `js/env.example.js`, renómbralo a `env.js` y cambia `'TU_API_KEY_AQUI'` por tu clave de TMDB.
2. **Abrir con Live Server.** En VS Code, clic derecho en `index.html` → *Open with Live Server*. Se abre en `http://127.0.0.1:5500/index.html`.
   - **Con doble clic no funciona.** La dirección empezaría por `file://` y el navegador bloquea los módulos de JavaScript (`<script type="module">`) abiertos así. La página se queda sin películas, sin barra de navegación y sin mensajes.
3. Como no hay sesión, te manda a **`paginas/login.html`**. Cuentas de prueba:

| Usuario | Contraseña | Rol | Qué puede hacer |
|---|---|---|---|
| `usuario` | `usuario123` | Usuario | Cartelera + guardar en Ver más tarde |
| `admin` | `admin123` | Admin | Cartelera + panel de administración |
| *(botón "Entrar como invitado")* | — | Invitado | Solo ver la cartelera |

---

## 3. Mapa de archivos

```
serieapp/
├── index.html               Cartelera (página principal; la única en la raíz)
├── paginas/
│   ├── login.html           Formulario de login + botón de invitado
│   ├── favoritos.html       Ver más tarde (solo rol usuario)
│   └── admin.html           Panel decorativo (solo rol admin)
├── js/
│   ├── env.js               API key de TMDB (NO se sube a GitHub: está en .gitignore)
│   ├── env.example.js       Plantilla de env.js (sí se sube)
│   ├── config.js            Datos fijos: URL de la API, roles y usuarios de prueba
│   ├── comun.js             Funciones que usan varias páginas
│   ├── cartelera.js         Script de index.html
│   ├── favoritos.js         Script de favoritos.html
│   ├── login.js             Script de login.html
│   └── admin.js             Script de admin.html
├── assets/css/estilos.css   Todo el CSS (la paleta está arriba del todo)
├── docs/                    Documentación (no forma parte de la app)
└── .gitignore               Solo ignora js/env.js
```

**Regla de la estructura:** cada página HTML tiene **su propio script** con el mismo nombre (más o menos), y lo que repiten varias páginas va en `comun.js`. Así, si el profesor pregunta "¿dónde está lo de los favoritos?", la respuesta es inmediata.

**Quién importa a quién** (las flechas son `import`):

```
cartelera.js ─┐
favoritos.js ─┼──► comun.js ──► config.js ──► env.js
login.js ─────┤                    ▲
admin.js ─────┘────────────────────┘   (todos importan ROLES de config.js)
```

---

## 4. Recorrido completo de un usuario

Esto es lo que pasa, paso a paso, cuando alguien usa la aplicación por primera vez:

1. **Abre `index.html`.** `cartelera.js` llama a `protegerPagina(...)`. No hay sesión en `localStorage` → `location.replace('paginas/login.html')`.
2. **En el login** escribe `usuario` / `usuario123` y pulsa *Iniciar sesión*. `login.js` busca en la lista `USUARIOS` uno que coincida, guarda `{ usuario, nombre, rol }` en `localStorage` (clave `sesion`) y le lleva a `index.html`.
3. **Vuelve a la cartelera.** Ahora `protegerPagina` encuentra la sesión y la devuelve. Se pinta la barra de navegación con sus enlaces ("Cartelera" y "Ver más tarde").
4. **Se ve el spinner** "Cargando películas…" mientras se descargan los datos (está escrito en el HTML, así que se ve desde el primer instante).
5. **Llegan las películas.** Se convierten al formato de la app, se rellenan los géneros del desplegable, se activan los filtros y `pintar()` dibuja las tarjetas.
6. **Busca "sp"**: con cada letra salta el evento `input`, se actualiza la variable `busqueda` y se repinta solo con las que contienen "sp" en el título.
7. **Pulsa el marcador** de una tarjeta: se añade a `favoritos`, se guarda en `localStorage` (clave `favoritos_usuario`) y se repinta (el marcador sale relleno en amarillo). **No se abre el modal** gracias a `stopPropagation()`.
8. **Pulsa la tarjeta**: se abre el modal con el póster grande, la sinopsis, la fecha, el idioma y el botón "Ver más tarde"/"Guardada".
9. **Va a "Ver más tarde"**: `favoritos.js` lee la lista de `localStorage` y pinta cuántas hay, la nota media y las tarjetas. Pulsando el marcador, la quita.
10. **Pulsa "Cerrar sesión"**: se borra la clave `sesion` y vuelve al login. Sus favoritos **no se borran**: siguen en `favoritos_usuario` para la próxima vez.

---

## 5. Cómo se carga una página

Todas las páginas (menos el login) tienen la misma forma:

```html
<html lang="es" data-bs-theme="dark">
<head>
  <!-- meta charset y viewport (necesario para que sea responsive en el móvil) -->
  <!-- Fuentes de Google: Bebas Neue + Inter -->
  <!-- bootstrap.min.css (del CDN) -->
  <!-- estilos.css (DESPUÉS de Bootstrap, para poder sobrescribirlo) -->
</head>
<body>
  <header id="navbar"></header>     ← vacío: lo rellena pintarNavbar() desde JS
  <main class="container py-4">...</main>
  <footer class="app-footer">...</footer>   ← escrito a mano en el HTML

  <script src=".../bootstrap.bundle.min.js"></script>   ← Bootstrap JS (modal, menú del móvil)
  <script type="module" src="js/cartelera.js"></script> ← el script de la página
</body>
```

Detalles que conviene saber explicar:

- **`data-bs-theme="dark"`** pone Bootstrap en modo oscuro. Además, `estilos.css` sobrescribe las variables de Bootstrap con nuestra paleta.
- **`lang="es"`** sirve para los lectores de pantalla y para el corrector del navegador.
- **Los scripts van al final del `<body>`** para que el HTML ya esté pintado cuando se ejecuten.
- **`type="module"`** permite usar `import` / `export` para repartir el código en archivos. Consecuencias:
  - Los módulos **se ejecutan siempre después de leer todo el HTML** (como si tuvieran `defer`), así que `document.getElementById(...)` siempre encuentra los elementos.
  - Tienen **su propio ámbito**: las variables de `cartelera.js` no son globales y no chocan con las de otros archivos.
  - Van en **modo estricto** automáticamente.
  - **No funcionan con `file://`**: por eso hace falta Live Server.
- **Bootstrap JS se carga antes del módulo**. Es un script normal que crea la variable global `bootstrap`. Como los módulos se ejecutan después, en `cartelera.js` ya se puede hacer `new bootstrap.Modal(...)`.
- **Rutas relativas.** Las páginas de `paginas/` cargan el CSS y los scripts con `../` delante (`../assets/css/estilos.css`, `../js/login.js`), porque están una carpeta más abajo.

### El spinner de carga de `index.html`

Dentro de `<div id="rejilla">` ya viene escrito el recuadro "Cargando películas…" con el spinner de Bootstrap (`spinner-border`).

- **Por qué está en el HTML y no solo en el JS:** antes de que `cartelera.js` se ejecute, el navegador tiene que descargar Bootstrap del CDN y los cuatro módulos (`cartelera.js`, `comun.js`, `config.js`, `env.js`). Si el spinner lo pusiera el JS, durante ese rato la rejilla se vería vacía. Escrito en el HTML, se ve desde el primer pintado.
- Cuando llegan las películas, `pintar()` hace `rejilla.innerHTML = ...` y lo sustituye.
- `cargarPeliculas()` también lo pinta desde el JS, porque al pulsar **Reintentar** hay que volver a enseñarlo.
- `role="status"` hace que los lectores de pantalla anuncien que algo está cargando.

---

## 6. `js/env.js` y `js/config.js`: configuración

### `env.js`

```js
export const ENV = {
  TMDB_API_KEY: '...tu clave...',
};
```

- Solo guarda la API key. Está en **`.gitignore`**, así que **no se sube a GitHub** (nadie puede copiarla del repositorio).
- `env.example.js` es la plantilla que sí se sube, para que quien clone el proyecto sepa qué archivo crear.
- **Ojo:** al ser una web sin servidor, la key **sí se ve en el navegador** (F12 → Red). Es inevitable sin un backend y aceptable en un trabajo de clase. `.gitignore` evita que esté publicada en GitHub, no que alguien la vea usando la app.
- En el **ZIP de entrega sí va `env.js`** con la key, para que el profesor pueda abrirla.

### `config.js`

| Export | Valor | Para qué |
|---|---|---|
| `API_KEY` | `ENV.TMDB_API_KEY` | La clave, sacada de `env.js` |
| `API_URL` | `https://api.themoviedb.org/3` | Base de todas las peticiones |
| `IMG_URL` | `https://image.tmdb.org/t/p/w342` | Base de los pósters (`w342` = 342 px de ancho) |
| `ROLES` | `{ INVITADO: 'invitado', USUARIO: 'usuario', ADMIN: 'admin' }` | Los tres roles |
| `USUARIOS` | Lista con `usuario` y `admin` | Login simulado |

**Por qué `ROLES` es un objeto y no se escriben los textos a mano:** si escribes `ROLES.USUARO` (mal), JavaScript da `undefined` y lo notas enseguida al probar; si escribes `'usaurio'` en un texto, no salta nada y el fallo es más difícil de encontrar. Además, cambiar el nombre de un rol se hace en un solo sitio.

**El invitado no está en `USUARIOS`** porque no tiene contraseña: entra con su propio botón.

---

## 7. `js/comun.js`: lo compartido

Está dividido en 5 partes.

### 0. Rutas: `RAIZ` y `ruta(archivo)`

```js
const RAIZ = location.pathname.includes('/paginas/') ? '../' : '';
export const ruta = (archivo) => RAIZ + archivo;
```

- **Problema:** `index.html` está en la raíz y las demás páginas en `paginas/`. Un enlace a `paginas/login.html` funciona desde `index.html`, pero desde `paginas/favoritos.html` llevaría a `paginas/paginas/login.html`.
- **Solución:** `location.pathname` es la ruta de la página actual (p. ej. `/paginas/favoritos.html`). Si contiene `/paginas/`, hay que subir una carpeta (`../`).
- Así **todas las rutas se escriben siempre desde la raíz**: `ruta('paginas/login.html')`, `ruta('index.html')`, y funcionan desde cualquier página.
- Usa un **operador ternario** (`condición ? si : no`) y una **función flecha**.

### 1. Sesión

**`obtenerSesion()`** — devuelve la sesión o `null`.

```js
try {
  const sesion = JSON.parse(localStorage.getItem('sesion'));
  return Object.values(ROLES).includes(sesion?.rol) ? sesion : null;
} catch {
  return null;
}
```

- `localStorage` solo guarda **texto**, por eso la sesión se guarda con `JSON.stringify` y se lee con `JSON.parse`.
- Si no hay nada, `getItem` devuelve `null` y `JSON.parse(null)` también da `null`.
- **`try/catch`:** si alguien edita el `localStorage` a mano y deja un JSON roto, `JSON.parse` lanzaría un error y la página se rompería. Con el `catch`, se trata como "sin sesión".
- **`sesion?.rol`** (encadenamiento opcional): si `sesion` es `null`, da `undefined` en vez de lanzar un error.
- **`Object.values(ROLES).includes(...)`**: comprueba que el rol es uno de los tres que existen. Si alguien pone `rol: "superjefe"`, se trata como "sin sesión". Sin esta comprobación, una página podría redirigirse a sí misma sin parar.

**`guardarSesion(sesion)`** — `localStorage.setItem('sesion', JSON.stringify(sesion))`.

**`cerrarSesion()`** — borra la clave `sesion` y lleva al login. **No borra los favoritos.**

**`protegerPagina(rolesPermitidos)`** — se llama al principio de cada página protegida.

| Situación | Qué hace | Devuelve |
|---|---|---|
| No hay sesión | Redirige a `paginas/login.html` | `null` |
| Hay sesión pero el rol no está en la lista | Redirige a `index.html` | `null` |
| Hay sesión y el rol está permitido | Nada | la sesión |

- Usa **`location.replace`** y no `location.href = ...`: `replace` **no deja la página en el historial**, así que el botón "atrás" no te devuelve a una página donde no puedes estar (y que te volvería a echar).
- **Por qué devuelve `null` y luego se comprueba `if (sesion)`:** `location.replace` pide al navegador que cambie de página, pero **el script sigue ejecutándose** hasta que la página nueva carga. Por eso cada script hace `if (sesion) { ... }` antes de pintar o pedir datos: así no se hacen peticiones a TMDB que nadie va a ver.

Quién puede entrar en cada página:

| Página | Llamada | Invitado | Usuario | Admin |
|---|---|---|---|---|
| `index.html` | `protegerPagina([INVITADO, USUARIO, ADMIN])` | ✅ | ✅ | ✅ |
| `favoritos.html` | `protegerPagina([USUARIO])` | → cartelera | ✅ | → cartelera |
| `admin.html` | `protegerPagina([ADMIN])` | → cartelera | → cartelera | ✅ |
| `login.html` | (no protegida; si ya hay sesión → cartelera) | | | |

> **Seguridad:** es un login **simulado**. Las contraseñas están en el código y cualquiera puede escribir una sesión de admin en `localStorage` desde F12. En una app real la comprobación se haría en un servidor. Aquí sirve para practicar roles, que es lo que pide el reto personal.

### 2. Favoritos ("Ver más tarde")

```js
const claveFavoritos = (sesion) => `favoritos_${sesion.usuario}`;
```

- **Una clave por usuario** (`favoritos_usuario`, `favoritos_admin`...). Si fuera una sola clave para todos, al cambiar de cuenta se verían las películas del otro.
- **`leerFavoritos(sesion)`**: hace `JSON.parse` dentro de un `try/catch` y comprueba con **`Array.isArray`** que lo leído es una lista. Si no hay nada, está roto o no es una lista, devuelve `[]`. Así **la app funciona igual sin datos guardados** (requisito del enunciado).
- **`guardarFavoritos(sesion, lista)`**: `JSON.stringify` + `setItem`.

### 3. Navbar: `pintarNavbar(sesion, paginaActual)`

1. Parte de la lista `ENLACES`, donde cada enlace dice qué roles lo ven.
2. **`filter`**: se queda con los enlaces del rol de la sesión.
3. **`map`**: convierte cada enlace en su `<li>` (con **desestructuración** `({ archivo, texto })` en el parámetro). Si es la página actual, le pone la clase `active` y `aria-current="page"` (para lectores de pantalla).
4. **`join('')`**: une todos los `<li>` en un solo texto.
5. Lo mete con **template literal** dentro de `<header id="navbar">`. Incluye:
   - La marca "Cartelera" (enlace a la portada).
   - El botón hamburguesa de Bootstrap (`navbar-toggler`) para el móvil: con `navbar-expand-md`, por debajo de 768 px el menú se pliega.
   - El nombre del usuario (pasado por `escapeHTML`) y una etiqueta con su rol (`role-badge role-usuario`...), cada una de un color.
   - Un botón que pone **"Iniciar sesión"** si es invitado y **"Cerrar sesión"** si no. Los dos hacen lo mismo (`cerrarSesion`): borrar la sesión e ir al login. Para el invitado, eso es justo "ir a iniciar sesión".
6. Añade el `click` del botón **después** de meter el HTML (antes el botón no existe).

### 4. Tarjeta de película y otras piezas de HTML

**`escapeHTML(texto)`** — cambia `& < > "` por `&amp; &lt; &gt; &quot;`.
- **Por qué:** el HTML se genera con texto que viene de la API. Si un título tuviera `<img src=x onerror=alert(1)>` y se metiera tal cual con `innerHTML`, el navegador lo ejecutaría (**XSS**). Escapado, se ve como texto.
- `String(texto ?? '')`: si llega `null` o `undefined`, usa `''` (operador `??`).

**`formatoNota(nota)`** — `7.46 → '7.5'` con `toFixed(1)`. Si la nota es 0 (película sin votos todavía), devuelve `'—'` en vez de un 0.0 engañoso.

**`botonGuardarHTML(id, guardada, conTexto)`** — el botón del marcador.
- `guardada = true` → clase `is-saved` (relleno amarillo), `aria-pressed="true"` y etiqueta "Quitar de Ver más tarde".
- `conTexto = false` (tarjeta): solo el icono. `conTexto = true` (modal): icono + "Ver más tarde" / "Guardada".
- Lleva `data-id` para saber de qué película es al pulsarlo.
- `aria-label` y `title`: como en la tarjeta solo hay un icono, así los lectores de pantalla (y el ratón al pasar por encima) saben qué hace.

**`posterHTML(peli, clase)`** — el `<img>` del póster o, si la película no tiene imagen, un recuadro con el título.
- `loading="lazy"`: el navegador no descarga los pósters que están fuera de la pantalla hasta que te acercas.
- `width` y `height`: el navegador reserva el hueco antes de que cargue la imagen y la página no "salta".
- `alt="Póster de ..."`: texto alternativo (accesibilidad).

**`tarjetaHTML(peli, { guardada, puedeGuardar })`** — el HTML de una tarjeta.
- **Desestructuración** de `peli` y de las opciones (con valores por defecto `= false`).
- `fecha.slice(0, 4)` saca el año de `'2026-11-28'`.
- `generos.slice(0, 2).join(', ')`: solo los dos primeros géneros, para que quepan. Si no hay ninguno, `|| 'Sin género'`.
- El `<article>` lleva **`data-id="${id}"`**: al pulsar la tarjeta se lee con `tarjeta.dataset.id`.
- El título es un **`<button>`** (con aspecto de texto): así se puede llegar con **Tab** y abrir el detalle con **Enter**. Un `<article>` con un clic no sería accesible con teclado.
- El marcador solo aparece si `puedeGuardar` es `true` (rol usuario).
- Envuelve todo en `<div class="col">`, que es la columna de la rejilla de Bootstrap.

**`mensajeHTML(titulo, texto, extra)`** — el recuadro centrado que se usa para "Cargando…", los errores, "Ninguna película coincide" y la lista vacía. `extra` es HTML opcional que va debajo (el spinner, el botón Reintentar o el enlace a la cartelera).

---

## 8. `js/cartelera.js`: la página principal

### Arranque y elementos

```js
const sesion = protegerPagina([ROLES.INVITADO, ROLES.USUARIO, ROLES.ADMIN]);
```

Después guarda en constantes los elementos que va a usar (`buscador`, `selectGenero`, `selectOrden`, `contador`, `rejilla`, `modalContenido`) y crea el modal de Bootstrap una sola vez: `new bootstrap.Modal(document.getElementById('modal'))`.

Al final del archivo está el arranque de verdad:

```js
if (sesion) {
  pintarNavbar(sesion, 'index.html');
  if (puedeGuardar) favoritos = leerFavoritos(sesion);
  cargarPeliculas();
}
```

### 1. Estado

```js
let peliculas = [];        // las de TMDB (nunca se modifican)
let favoritos = [];        // las guardadas
let busqueda = '';         // lo escrito en el buscador
let genero = '';           // el género elegido ('' = todos)
let orden = 'popular';     // el orden elegido
let peliculaAbierta = null; // id de la película del modal
const puedeGuardar = sesion?.rol === ROLES.USUARIO;
```

**Idea clave (la que más va a preguntar el profesor):** los datos viven en estas variables, **no en el HTML**. El HTML siempre se genera a partir de ellas con `pintar()`. El ciclo es siempre el mismo:

```
evento (clic, tecla, cambio)  →  se cambia el estado  →  pintar()  →  HTML nuevo
```

Nunca se lee el DOM para saber qué películas hay o cuáles están guardadas.

`puedeGuardar` es `true` solo para el rol usuario. El invitado tiene permisos mínimos y el admin solo gestiona, así que a ellos no se les enseña el marcador.

### 2. Cargar las películas

**`pedirAPI(ruta, parametros)`** — una petición a TMDB.

```js
const url = `${API_URL}${ruta}?api_key=${API_KEY}&language=es-ES${parametros}`;
const respuesta = await fetch(url);
if (!respuesta.ok) {
  if (respuesta.status === 401) throw new Error('La API key no es válida. Revisa js/env.js.');
  throw new Error(`TMDB ha respondido con un error (código ${respuesta.status}).`);
}
return respuesta.json();
```

- **`respuesta.ok`** es `true` si el código está entre 200 y 299. **`fetch` no lanza error con un 401 o un 500**: solo lo lanza si no hay respuesta (sin internet, servidor caído). Por eso hay que mirar `ok` a mano **antes de usar los datos**; si no, se trabajaría con el objeto de error de TMDB como si fueran películas.
- **401** = la API key está mal → mensaje específico que dice qué hacer.
- `throw new Error(...)` hace que salte el `catch` de `cargarPeliculas`.
- `language=es-ES`: títulos, sinopsis y géneros en español.

**`convertirPelicula(peliTMDB, nombresGeneros)`** — pasa una película de TMDB al formato de la app:

| De TMDB | En la app | Cambio |
|---|---|---|
| `id` | `id` | igual |
| `title` | `titulo` | |
| `genre_ids` `[28, 12]` | `generos` `['Acción', 'Aventura']` | `map` con el diccionario de géneros + `filter(Boolean)` para quitar los que no tengan nombre |
| `vote_average` | `nota` | |
| `poster_path` `/abc.jpg` | `poster` | se le pone delante `IMG_URL`; si no hay, `''` |
| `overview` | `resumen` | si está vacío, "Sin sinopsis disponible." |
| `release_date` | `fecha` | si no hay, `''` |
| `original_language` | `idioma` | |

Usa **desestructuración en el parámetro**: `function convertirPelicula({ id, title, genre_ids, ... }, nombresGeneros)`.

**`cargarPeliculas()`** — la función `async` principal.

1. Pinta el spinner y vacía el contador.
2. Dentro de un **`try`**, pide **cuatro cosas a la vez** con **`Promise.all`**:
   - `/genre/movie/list` → la lista de géneros (`{ id: 28, name: 'Acción' }`...).
   - `/movie/now_playing` páginas 1, 2 y 3, con `region=ES` → hasta 20 + 20 + 20 películas en cines de España. Si la página 3 no existe, TMDB devuelve `results: []` y no hay error.
   - **Por qué `Promise.all`:** las cuatro peticiones no dependen unas de otras. Con cuatro `await` seguidos, cada una esperaría a la anterior (el cuádruple de tiempo). `Promise.all` las lanza juntas y espera a que lleguen todas. Si **una** falla, falla todo y salta el `catch`.
   - Se usa **desestructuración de array** para recoger los cuatro resultados: `const [datosGeneros, pagina1, pagina2, pagina3] = await Promise.all([...])`.
3. Crea el diccionario `nombresGeneros` (`{ 28: 'Acción', 12: 'Aventura', ... }`) con un **`forEach`**.
4. Junta las tres páginas con **spread** (`[...pagina1.results, ...pagina2.results, ...pagina3.results]`), **quita repetidas** y convierte:

   ```js
   .filter((peli, posicion, todas) => todas.findIndex(({ id }) => id === peli.id) === posicion)
   .map((peli) => convertirPelicula(peli, nombresGeneros));
   ```

   - TMDB a veces repite una película entre la página 1 y la 2 (porque la lista cambia entre una petición y otra). Una película repetida saldría dos veces y daría problemas al guardar.
   - **Cómo funciona el filtro:** `findIndex` busca la **primera** posición donde aparece ese `id`. Si coincide con la posición actual, es la primera vez que sale y se queda. Si no, es una copia y se quita.
5. Rellena el desplegable de géneros, **activa** el buscador y los dos desplegables (estaban `disabled` en el HTML para que no se usen sin datos) y llama a `pintar()`.
6. En el **`catch`**: pinta un **mensaje de error en la página** con un botón **Reintentar**.
   - Si el error es un **`TypeError`**, es que `fetch` ni siquiera tuvo respuesta → "No se ha podido conectar con TMDB. Revisa tu conexión a internet."
   - Si no, se enseña `error.message` (el texto del `throw` de `pedirAPI`).
   - **Por qué en la página y no en la consola:** el usuario no mira la consola. Y no un `alert()`, porque bloquea la página y no deja reintentar.

**Por qué `async/await` y no `.then()`:** se lee de arriba abajo como código normal y los errores se gestionan con un solo `try/catch`. Con `.then()` encadenados, con varios pasos, cuesta más seguirlo.

**`rellenarGeneros()`** — crea las opciones del desplegable de género.

```js
const generos = [...new Set(peliculas.flatMap((peli) => peli.generos))].sort();
```

- **`flatMap`**: junta los géneros de todas las películas en **una sola lista** (`map` daría una lista de listas).
- **`new Set(...)`**: un `Set` no admite repetidos, así que los quita.
- **`[...set]`**: lo vuelve a convertir en array (spread).
- **`.sort()`**: orden alfabético. Se ordena el array nuevo, no `peliculas`.
- Solo salen los géneros que tienen **alguna** película en cartelera, así nunca se elige uno que dé cero resultados.

### 3. Pintar: `pintar()`

Se llama **cada vez que cambia el estado**.

1. **Filtrar** (con `filter`, que devuelve un array **nuevo**):
   ```js
   const lista = peliculas.filter((peli) =>
     peli.titulo.toLowerCase().includes(texto) && (genero === '' || peli.generos.includes(genero)));
   ```
   - Título en minúsculas + `includes`: búsqueda sin distinguir mayúsculas, por cualquier parte del título.
   - `busqueda.trim()`: los espacios del principio y el final no cuentan.
   - Si `genero` es `''`, pasan todas.
2. **Ordenar** con `sort`, que es **mutable** (cambia el array sobre el que se llama). Se usa **a propósito sobre `lista`**, que es la copia recién creada por `filter`. **Nunca sobre `peliculas`**: así los datos de la API no se tocan y "Más populares" siempre puede volver al orden original.

   | Opción | Código | Cómo funciona |
   |---|---|---|
   | Más populares | (no se ordena) | Es el orden en que las da TMDB |
   | Mejor valoradas | `b.nota - a.nota` | Si da positivo, `b` va antes → de mayor a menor |
   | Más recientes | `b.fecha.localeCompare(a.fecha)` | Las fechas son `'AAAA-MM-DD'`, así que ordenarlas como texto da el orden de fechas |
   | Título (A-Z) | `a.titulo.localeCompare(b.titulo, 'es')` | `localeCompare` con `'es'` ordena bien la ñ y las tildes |

3. **Contador**: cuenta sobre la lista **filtrada**. Si se ven todas, "34 películas"; si no, "Mostrando 20 de 34 películas" (ver "Ver más" abajo). Tiene `aria-live="polite"`: los lectores de pantalla lo anuncian al cambiar.
4. **Filtro activo con `classList`**:
   ```js
   selectGenero.classList.toggle('is-active', genero !== '');
   buscador.classList.toggle('is-active', texto !== '');
   ```
   - `classList.toggle(clase, condición)` **pone** la clase si la condición es `true` y la **quita** si es `false`. Así el buscador y el desplegable se marcan con borde amarillo mientras están filtrando, y se desmarcan solos al vaciarlos.
   - Se usa `classList` y no `className = '...'`, porque `className` sustituye **todas** las clases y se perderían las de Bootstrap (`form-select`, `form-control`).
   - La clase sale del **estado** (`genero`, `busqueda`) y se actualiza en `pintar()`, como todo lo demás.
   - **Por qué no en el marcador de favorito:** al guardar se llama a `pintar()`, que regenera todas las tarjetas con `innerHTML`; un `classList.toggle('is-saved')` en el botón se perdería al instante.
5. **Tarjetas**: `lista.slice(0, visibles).map(peli => tarjetaHTML(...)).join('')` dentro de `rejilla.innerHTML`. Si la lista está vacía, el mensaje "Ninguna película coincide".
6. **Botones de guardar**: a cada `.btn-save` le añade un `click` que hace **`evento.stopPropagation()`** y luego `cambiarFavorito(id)`.

**Por qué el `stopPropagation()`:** el botón está **dentro** de la tarjeta, y la rejilla tiene un listener que abre el modal al pulsar una tarjeta. Los eventos **suben** (burbujean) del elemento pulsado a sus padres: botón → tarjeta → rejilla. Sin cortarlo, al pulsar el marcador se guardaría la película **y además** se abriría el modal. `stopPropagation()` para el evento en el botón y no llega a la rejilla.

> **Nota:** estos listeners se ponen de nuevo en cada `pintar()` porque `innerHTML` crea botones nuevos (los viejos desaparecen con sus listeners, así que no se acumulan).

#### Ver más (de 20 en 20)

- Estado: `POR_TANDA = 20` y `visibles`, que empieza en 20.
- En `pintar()`, **después** de filtrar y ordenar la lista entera, `lista.slice(0, visibles)` pinta solo las primeras. `slice` devuelve una copia del trozo (y no `splice`, que borraría las demás). Por eso, con "Mejor valoradas", las 20 primeras son las 20 mejores **de todas**.
- El botón `#btn-ver-mas` (en `index.html`, debajo de la rejilla) se oculta con `btnVerMas.hidden = visibles >= lista.length` cuando ya no quedan más.
- Clic en "Ver más" → `visibles += POR_TANDA` y `pintar()`. No hace peticiones nuevas: todas las películas ya se pidieron al cargar.
- Al cambiar el buscador, el género o el orden, `visibles` vuelve a 20: es otra lista y se empieza desde arriba.

#### Novedades

- Sección `#novedades` encima de los filtros, con los **5 últimos estrenos**. Empieza con `hidden` y se enseña al llegar las películas.
- `ultimasNovedades()`: quita las que no tienen fecha o tienen fecha **futura** (comparando con la fecha de hoy en `'AAAA-MM-DD'`, como texto), las ordena de más nueva a más antigua y se queda con 5 (`slice(0, 5)`). El `filter` crea una copia, así que el `sort` no toca `peliculas`.
- `pintarNovedades()` se llama al principio de `pintar()`, para que el marcador de guardar también se actualice ahí. No le afectan el buscador ni los filtros.
- Los clics van por **delegación** en `#rejilla-novedades`: si el clic es en `.btn-save`, solo se guarda (con `return` antes de abrir el modal); si no, se abre el modal de la tarjeta.

### 4. Ver más tarde

```js
const estaGuardada = (id) => favoritos.some((peli) => peli.id === id);
```

**`some`** devuelve `true` en cuanto encuentra una que cumple. Es más claro que `find` cuando solo importa el sí o el no.

**`cambiarFavorito(id)`**:
- Si estaba guardada, la quita: `favoritos = favoritos.filter(peli => peli.id !== id)` (lista nueva sin ella).
- Si no, la añade: `favoritos = [...favoritos, peliculas.find(peli => peli.id === id)]`.
  - **Spread** para crear una lista **nueva** con la película al final, en vez de `push`, que modificaría la lista original.
  - `find` devuelve **el objeto** de la película (no solo `true`/`false`).
- Guarda en `localStorage`, repinta y, si el modal está abierto con esa película, lo repinta también (para que su botón cambie a "Guardada").

**Se guarda la película entera** (título, póster, nota...), no solo el `id`. Así `favoritos.html` puede pintarlas **sin volver a pedir nada a TMDB**. Lo malo: si TMDB cambia la nota más tarde, en "Ver más tarde" se ve la de cuando se guardó.

### 5. Modal de detalle

**`pintarModal(id)`**:
- Busca la película con `find`.
- Formatea la fecha con `toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })` → "28 de noviembre de 2026".
- Rellena `#modal-contenido` con: título, botón de cerrar (`data-bs-dismiss="modal"`, lo gestiona Bootstrap), póster, nota, géneros en etiquetas (`map` → `<li>`), sinopsis, fecha, idioma en mayúsculas y, si es usuario, el botón de guardar con texto.

**`abrirModal(id)`**: apunta `peliculaAbierta`, pinta y `modal.show()`.

El modal de Bootstrap ya se encarga de: oscurecer el fondo, cerrarse con **Esc** o pulsando fuera, y mantener el foco dentro mientras está abierto.

### 6. Eventos

| Evento | Dónde | Qué hace |
|---|---|---|
| `click` | `rejilla` (delegación) | Si es `#btn-reintentar` → `cargarPeliculas()`. Si es una tarjeta → abre el modal |
| `click` | cada `.btn-save` de las tarjetas | `stopPropagation()` + guardar/quitar |
| `click` | `modalContenido` (delegación) | El botón de guardar del modal |
| `input` | `buscador` | Actualiza `busqueda` y repinta |
| `change` | `selectGenero` | Actualiza `genero` y repinta |
| `change` | `selectOrden` | Actualiza `orden` y repinta |
| `keydown` | `document` | Tecla `/` → enfoca el buscador |

**Delegación de eventos** (en la rejilla):

```js
rejilla.addEventListener('click', (evento) => {
  if (evento.target.closest('#btn-reintentar')) { cargarPeliculas(); return; }
  const tarjeta = evento.target.closest('.movie-card');
  if (tarjeta) abrirModal(Number(tarjeta.dataset.id));
});
```

- **Un solo listener** en el contenedor atiende los clics de **todas** las tarjetas, también las que se crean al repintar. Si se pusiera un listener por tarjeta, habría que volver a ponerlos en cada `pintar()`.
- `evento.target` es el elemento exacto que se pulsó (puede ser la imagen, el título...).
- **`closest('.movie-card')`** sube por los padres hasta encontrar la tarjeta (o devuelve `null` si se pulsó en un hueco).
- **`dataset.id`** lee el atributo `data-id`. Viene como **texto**, por eso `Number(...)`: los `id` de las películas son números y `'123' === 123` es `false`.
- El botón **Reintentar** no existe al cargar la página (aparece con el error), por eso también va por delegación.

**`input` y no `change` en el buscador:** `input` salta con cada letra (también al pegar o borrar). `change` solo saltaría al salir del campo, y el enunciado pide que se actualice **mientras escribo**.

**Atajo `/`** (evento de teclado):

```js
if (evento.key === '/' && document.activeElement !== buscador && !buscador.disabled) {
  evento.preventDefault();
  buscador.focus();
}
```

- No hace nada si ya estás en el buscador (para poder escribir una `/`) o si aún está desactivado.
- `preventDefault()` evita que la `/` se escriba dentro del buscador al enfocarlo.
- En el HTML hay un `<kbd>/</kbd>` dentro del buscador que lo indica, y el CSS lo esconde mientras escribes.

---

## 9. `js/favoritos.js`: Ver más tarde

- `protegerPagina([ROLES.USUARIO])`: solo el rol usuario.
- Estado: `favoritos`, leído de `localStorage` al arrancar. Como está guardado, **sigue ahí al recargar o al cambiar de página**.
- **No pide nada a TMDB**: las películas guardadas ya tienen todos sus datos.

**`pintar()`**:

1. **Lista vacía** → vacía el resumen y enseña "Todavía no has guardado ninguna película" con un botón **"Ir a la cartelera"** (el enunciado pide un mensaje que invite a añadir alguna).
2. **Nota media**:
   ```js
   const conNota = favoritos.filter((peli) => peli.nota > 0);
   const suma = conNota.reduce((total, peli) => total + peli.nota, 0);
   const media = conNota.length ? suma / conNota.length : 0;
   ```
   - Las películas que aún no tienen votos vienen con nota 0 y **bajarían la media** injustamente, por eso se quitan antes.
   - **`reduce`** recorre la lista acumulando la suma en `total` (empieza en `0`, el segundo argumento). Es más directo que un `for` con una variable fuera.
   - `conNota.length ? ... : 0` evita dividir entre 0 (que daría `NaN`).
3. **Resumen**: dos recuadros con "Películas guardadas" (o "Película guardada" si es una) y "Puntuación media".
4. **Tarjetas**: las mismas de la cartelera (`tarjetaHTML` de `comun.js`), con `guardada: true`.

**Quitar**: un listener en la rejilla (**delegación**) busca `closest('.btn-save')`, filtra esa película fuera de `favoritos`, guarda y repinta. Aquí las tarjetas **no abren el modal**, así que no hace falta `stopPropagation()`.

---

## 10. `js/login.js`: el login

1. **Si ya hay sesión**, no tiene sentido ver el login → `location.replace` a la cartelera.
2. **Evento `submit`** del formulario:
   - **`evento.preventDefault()`**: por defecto, enviar un formulario **recarga la página**. Se evita para hacerlo con JavaScript.
   - `formulario.usuario.value`: se puede acceder a un campo del formulario por su atributo `name`.
   - `.trim()` en el usuario (no en la contraseña: un espacio podría ser parte de ella).
   - **Campos vacíos** → "Escribe tu usuario y tu contraseña."
   - **`find`** en `USUARIOS` uno con el mismo usuario **y** contraseña.
   - **No encontrado** → "Usuario o contraseña incorrectos." (no se dice cuál de los dos falla: así no se da pistas de qué usuarios existen). Se borra la contraseña y se pone el foco en ella.
   - **Encontrado** → `guardarSesion` **sin la contraseña** (solo `usuario`, `nombre` y `rol`) y a la cartelera.
3. **Botón "Entrar como invitado"** → guarda `{ usuario: 'invitado', nombre: 'Invitado', rol: 'invitado' }` y a la cartelera.

En el HTML:
- El formulario tiene **`novalidate`**: la validación la hace el JS (con mensajes propios) y no el navegador.
- `autocomplete="username"` y `"current-password"` ayudan a los gestores de contraseñas.
- El `<p id="error-login">` tiene `aria-live="polite"`: los lectores de pantalla leen el error cuando aparece.
- **"Cuentas de prueba"** usa `<details>`/`<summary>`: un desplegable nativo de HTML, sin JavaScript.
- El login **no carga Bootstrap JS** porque no usa modal ni menú.

---

## 11. `js/admin.js`: el panel de administración

Solo comprueba el rol (`protegerPagina([ROLES.ADMIN])`) y pinta la navbar. El panel es **decorativo**: tres recuadros (Usuarios: 2, Roles: 3, Fuente de datos: TMDB) escritos en el HTML.

**Por qué es decorativo:** la API de TMDB no es nuestra y no deja modificar películas, y no hay servidor propio donde guardar cambios. Lo que demuestra el reto es que **cada rol ve páginas y botones distintos** y que no puede entrar donde no le toca.

---

## 12. Qué se guarda en `localStorage`

| Clave | Ejemplo de valor | Quién la escribe | Quién la lee |
|---|---|---|---|
| `sesion` | `{"usuario":"usuario","nombre":"Usuario Demo","rol":"usuario"}` | `login.js` | Todas las páginas (`obtenerSesion`) |
| `favoritos_<usuario>` | `[{"id":123,"titulo":"...","generos":["Drama"],"nota":7.2,...}]` | `cartelera.js`, `favoritos.js` | `cartelera.js`, `favoritos.js` |

Para verlo: F12 → **Aplicación** (o *Application*) → Almacenamiento local → `http://127.0.0.1:5500`.

Datos importantes:
- `localStorage` es **por origen** (protocolo + dominio + puerto). Lo guardado en `127.0.0.1:5500` no se ve en `localhost:5500`.
- **No caduca**: sigue ahí al cerrar el navegador.
- Solo guarda **texto**: por eso `JSON.stringify` al guardar y `JSON.parse` al leer.

---

## 13. La API de TMDB

| Petición | Para qué |
|---|---|
| `GET /genre/movie/list?api_key=...&language=es-ES` | Lista de géneros con su id y nombre en español |
| `GET /movie/now_playing?api_key=...&language=es-ES&region=ES&page=1` | Primeras 20 películas en cines de España |
| `... &page=2` | Las 20 siguientes |
| `... &page=3` | Las 20 siguientes (si las hay) |

- Cada página de `now_playing` trae **20 películas** en `results`. Con tres páginas salen hasta 60 (menos si hay repetidas o si la cartelera es más corta).
- Los géneros vienen como **números** (`genre_ids: [28, 12]`), por eso hace falta pedir la lista de géneros para traducirlos.
- Las imágenes se piden aparte: `https://image.tmdb.org/t/p/w342` + `poster_path`.
- El aviso del footer ("Este producto usa la API de TMDB, pero no está avalado ni certificado por TMDB") lo **exigen las condiciones de uso** de TMDB.

---

## 14. CSS y diseño

Todo está en `assets/css/estilos.css`, que se carga **después** de Bootstrap para poder sobrescribirlo.

### Paleta "Noche de estreno"

| Token | Color | Uso | Contraste |
|---|---|---|---|
| `--color-bg` | `#040714` | Fondo (azul noche) | — |
| `--color-surface` | `#1A1D29` | Tarjetas, navbar, modal, footer | — |
| `--color-surface-2` | `#262A3B` | Inputs, fondo del póster | — |
| `--color-border` | `#33384D` | Bordes | — |
| `--color-primary` | `#FF6F59` | Coral: botones, activos, bordes de acento | 7.34 sobre el fondo |
| `--color-on-primary` | `#040714` | Texto sobre el coral | 7.34 |
| `--color-accent` | `#FFD166` | Amarillo: notas, enlaces, foco, marcador guardado | 13.93 |
| `--color-text` | `#EEF1FA` | Texto principal | 17.79 |
| `--color-muted` | `#A3AAC2` | Texto secundario | 8.69 |

- **Por qué oscura:** los pósters son muy coloridos. Un fondo oscuro les deja todo el protagonismo, como en las plataformas de streaming.
- **Por qué coral y amarillo:** colores cálidos sobre un azul frío (complementarios), como las luces de la marquesina de un cine de noche. Y no es el color de ninguna plataforma (rojo Netflix, azul Disney+, morado HBO, azul/naranja Prime).
- Todos los textos cumplen **WCAG AAA** (contraste ≥ 7).
- **Nada de degradados**, solo colores sólidos (norma del proyecto).
- Estudio completo de paletas: [`diseno.md`](diseno.md) y [`paletas.html`](paletas.html).

### Tipografía

- **Bebas Neue** para títulos: condensada y en mayúsculas, como un cartel de cine. Solo tiene un peso (por eso `font-weight: 400`).
- **Inter** para el texto: muy legible en pantalla.
- Los títulos de las tarjetas van en **Inter**, no en Bebas Neue: con títulos largos se leen mejor.

### Cómo está organizado el CSS

1. **Tokens** (`:root`): **todos** los colores, las fuentes, los radios y la transición. **Para cambiar la paleta de toda la app solo se tocan esas líneas.** Algunos colores están también en formato `R, G, B` (`--color-bg-rgb`) porque Bootstrap los necesita así para las transparencias (`rgba(var(--color-bg-rgb), .8)`).
2. **Mapeo a Bootstrap**: las variables de Bootstrap (`--bs-body-bg`, `--bs-primary`, `--bs-link-color`...) apuntan a nuestros tokens. Así los componentes de Bootstrap (botones, formularios, modal) salen con nuestra paleta sin reescribirlos.
3. **Base**: fondo, texto, fuentes de los títulos y clases de ayuda (`.text-muted-app`, `.text-accent`, `.bg-surface`).
4. **Componentes de Bootstrap**: `.btn-primary`, `.btn-outline-light`, navbar, formularios... sobrescribiendo sus variables `--bs-btn-*`.
5. **Componentes propios**: `.rating-badge` (★ 7.8), `.role-badge`, foco visible.
6. **Películas**: cabecera de página (con borde coral a la izquierda), barra de filtros, tarjeta, marcador, recuadros de estado, modal.
7. **Login**, **Ver más tarde** y **footer**.

### Responsive

- **Rejilla de Bootstrap**: `row-cols-2 row-cols-sm-3 row-cols-md-4 row-cols-xl-5` → 2 tarjetas por fila en el móvil, 3 a partir de 576 px, 4 a partir de 768 px y 5 a partir de 1200 px. `g-3 g-lg-4` es el espacio entre tarjetas.
- **Barra de filtros** con `flex-wrap`: el buscador ocupa lo que sobra (`flex: 1 1 16rem`) y los desplegables bajan de línea cuando no caben.
- **Navbar** con `navbar-expand-md`: menú hamburguesa por debajo de 768 px.
- **Títulos con `clamp()`**: `font-size: clamp(2.5rem, 6vw, 3.75rem)` crece con el ancho de la pantalla, pero sin bajar de 2.5rem ni pasar de 3.75rem.
- **Pósters con `aspect-ratio: 2 / 3`** y `object-fit: cover`: todas las tarjetas tienen la misma altura aunque las imágenes sean distintas.
- El modal pone el póster arriba en el móvil (`col-5 mx-auto`) y a la izquierda en pantallas grandes (`col-sm-4`).

### Detalles de interacción y accesibilidad

- **Tarjeta al pasar el ratón** (o al recibir el foco con Tab, `:focus-within`): sube 4 px, el borde se vuelve coral y aparece una sombra.
- **`prefers-reduced-motion`**: si el sistema tiene activado "reducir movimiento", la tarjeta no se mueve.
- **Foco visible** (`:focus-visible`) en amarillo para quien navega con teclado.
- **Marcador**: contorno cuando no está guardada, relleno amarillo (`.is-saved`) cuando sí.
- **Filtro activo**: el buscador y el desplegable de género llevan borde amarillo (`.is-active`) mientras están filtrando.
- Los títulos de las tarjetas se cortan a **2 líneas** (`-webkit-line-clamp: 2`) y los géneros a una línea con `…` (`text-overflow: ellipsis`).

---

## 15. Requisitos del enunciado: dónde se cumple cada uno

### Pantallas

| Requisito | Dónde |
|---|---|
| Tarjetas con imagen, nombre, géneros y puntuación | `tarjetaHTML` en `comun.js` |
| Indicador de carga | Spinner en `index.html` + `cargarPeliculas()` |
| Mensaje de error claro | `catch` de `cargarPeliculas()` |
| Búsqueda mientras escribo | Evento `input` del buscador |
| Filtro por género | Desplegable `#genero` + `filter` en `pintar()` |
| Ordenar por al menos 2 criterios | Desplegable `#orden`: 4 criterios |
| Favorito desde la tarjeta | `.btn-save` en la tarjeta |
| Modal con información ampliada | `pintarModal()` / `abrirModal()` |
| Favorito desde el modal | Botón del modal (delegación en `modalContenido`) |
| Ver favoritas y quitar | `favoritos.js` |
| Cuántas y nota media | `pintar()` de `favoritos.js` (`reduce`) |
| Mensaje si no hay ninguna | `mensajeHTML(...)` con botón a la cartelera |
| Se mantienen al recargar | `localStorage` |

### Métodos de array

| Método | Dónde | Para qué | ¿Mutable? |
|---|---|---|---|
| `filter` | `pintar()`, quitar duplicados, quitar favorito, enlaces de la navbar, media | Quedarse con los que cumplen | Inmutable |
| `map` | Convertir películas, tarjetas, géneros del modal, enlaces | Transformar cada elemento | Inmutable |
| `sort` | `pintar()` sobre `lista`, `rellenarGeneros()` | Ordenar | **Mutable** (a propósito, sobre una copia) |
| `find` | `cambiarFavorito`, `pintarModal`, login | Obtener **el elemento** que cumple | Inmutable |
| `findIndex` | Quitar películas repetidas | Posición de la primera coincidencia | Inmutable |
| `some` | `estaGuardada` | ¿Hay alguna que cumpla? (sí/no) | Inmutable |
| `includes` | Búsqueda, filtro de género, roles válidos | ¿Está este valor? | Inmutable |
| `flatMap` | `rellenarGeneros()` | Juntar listas de géneros en una | Inmutable |
| `reduce` | Nota media en `favoritos.js` | Reducir la lista a un número | Inmutable |
| `forEach` | Diccionario de géneros, listeners de `.btn-save` | Recorrer sin crear nada | Inmutable |
| `join` | Unir HTML generado, géneros de la tarjeta | Array → texto | Inmutable |
| `slice` | `generos.slice(0, 2)` | Copiar un trozo | Inmutable |

**Los datos de la API nunca se modifican**: `peliculas` solo se asigna en `cargarPeliculas()`; el resto de operaciones crean listas nuevas.

### Sintaxis moderna

| Requisito | Ejemplo |
|---|---|
| Funciones flecha y callbacks | `(peli) => peli.id === id`, todos los listeners |
| Spread | `[...favoritos, peli]`, `[...pagina1.results, ...pagina2.results]`, `[...new Set(...)]` |
| Desestructuración en el parámetro de un callback | `({ id }) => id === peli.id`, `({ archivo, texto }) => ...`, `({ id, name }) => ...` |
| Template literals | Todo el HTML generado, la URL de la API, el contador |

### Eventos

- **Tipos distintos:** `click`, `input`, `change`, `keydown` (teclado) y `submit` → 5 (piden 4).
- **Delegación:** rejilla de la cartelera, contenido del modal y rejilla de favoritos (`event.target` + `closest`).
- **`stopPropagation()`:** marcador de la tarjeta en la cartelera.

### DOM y estado

| Requisito | Dónde |
|---|---|
| Datos en el estado, no en el HTML | Variables del punto 1 de `cartelera.js` |
| Una función repinta | `pintar()` en `cartelera.js` y `favoritos.js` |
| HTML generado desde los datos | `tarjetaHTML`, `pintarModal`, `pintarNavbar` |
| `data-*` + `dataset` | `data-id` en tarjetas y botones, leído con `dataset.id` |
| Cambios visuales con `classList` | Filtro activo: `classList.toggle('is-active', ...)` en `pintar()` de `cartelera.js` |

### Datos, errores y persistencia

| Requisito | Dónde |
|---|---|
| `fetch` + `async/await` | `pedirAPI`, `cargarPeliculas` |
| `try/catch` y error mostrado al usuario | `cargarPeliculas` |
| Comprobar `response.ok` | `pedirAPI` |
| `localStorage` con JSON | `comun.js`, partes 1 y 2 |
| Recuperar al abrir | `leerFavoritos` en el arranque |
| Funciona sin datos guardados | `leerFavoritos` devuelve `[]` |

### Comentarios `// Decisión:`

El enunciado pide en cada bloque un comentario `// Decisión: X, porque ... (y no Y, porque ...)`. Están en:

| Archivo | Sobre qué |
|---|---|
| `cartelera.js` | Estado en variables · `response.ok` · `async/await` · `Promise.all` · error en la página · `filter` · `sort` mutable · `classList` · `stopPropagation` · spread · delegación · evento `input` |
| `comun.js` | Una clave de `localStorage` por usuario · `data-id` |
| `favoritos.js` | `reduce` |

---

## 16. Casos límite y errores

| Situación | Qué pasa |
|---|---|
| Sin internet o TMDB caído | `fetch` lanza `TypeError` → "No se ha podido conectar con TMDB" + Reintentar |
| API key mal escrita | 401 → "La API key no es válida. Revisa js/env.js." + Reintentar |
| Otro error de TMDB (500, 429...) | "TMDB ha respondido con un error (código X)." + Reintentar |
| Falta `js/env.js` | El `import` falla y **no se ejecuta ningún script** (página sin navbar ni películas). Error en la consola |
| Película sin póster | Recuadro con el título (`.poster-fallback`) |
| Película sin votos | Nota "—" en vez de 0.0, y no cuenta para la media |
| Película sin fecha | "Sin fecha" en la tarjeta y en el modal; queda la última en "Más recientes" |
| Película sin sinopsis | "Sin sinopsis disponible." |
| Película repetida entre página 1 y 2 | Se quita con `filter` + `findIndex` |
| Búsqueda sin resultados | "Ninguna película coincide" |
| `localStorage` editado y roto | `try/catch` → sin sesión o sin favoritos, la app sigue funcionando |
| Rol inventado en `localStorage` | Se trata como sin sesión → login |
| Invitado escribe la URL de favoritos | `protegerPagina` → cartelera |
| Título con `<` o comillas | `escapeHTML` lo muestra como texto |

---

## 17. Problemas típicos al probarla

| Síntoma | Causa | Solución |
|---|---|---|
| Página sin navbar, sin películas y sin mensajes | Abierta con doble clic (`file://`): los módulos están bloqueados | Abrir con Live Server |
| Igual, pero con Live Server | El navegador usa una **versión antigua** de los archivos (caché) | **Ctrl + F5**. Mientras programas: F12 → Red → marcar *Deshabilitar caché* |
| "La API key no es válida" | `js/env.js` con la clave mal o con `TU_API_KEY_AQUI` | Revisar `js/env.js` |
| El spinner casi no se ve | TMDB responde muy rápido | F12 → Red → *3G lenta* para verlo |
| Los favoritos "han desaparecido" | Has abierto la app en otra dirección (`localhost` en vez de `127.0.0.1`) o con otro usuario | Usar siempre la misma dirección; cada usuario tiene su lista |
| Te devuelve todo el rato al login | No hay sesión válida | Iniciar sesión o entrar como invitado |

---

## 18. Preparar la defensa

### Preguntas probables y la respuesta corta

- **¿Dónde están los datos?** En variables de estado (`peliculas`, `favoritos`, `busqueda`, `genero`, `orden`). El HTML se genera siempre a partir de ellas con `pintar()`.
- **¿Por qué no se rompe el orden original al ordenar?** `sort` se aplica sobre `lista`, la copia que crea `filter`, nunca sobre `peliculas`.
- **¿Qué pasa si falla la API?** `pedirAPI` comprueba `response.ok` y lanza un error; el `catch` de `cargarPeliculas` lo enseña en la página con un botón Reintentar.
- **¿Por qué `Promise.all`?** Las tres peticiones son independientes: así van a la vez y no una detrás de otra.
- **¿Por qué al pulsar el marcador no se abre el modal?** `stopPropagation()` corta el burbujeo del clic antes de que llegue al listener de la rejilla.
- **¿Qué es la delegación?** Un listener en el padre (`rejilla`) que con `event.target.closest(...)` sabe qué hijo se pulsó. Sirve para elementos que se crean después.
- **¿Por qué `Number(dataset.id)`?** `dataset` siempre devuelve texto y los `id` de las películas son números.
- **¿Cómo se guardan los favoritos?** En `localStorage`, en `favoritos_<usuario>`, como JSON (`stringify` / `parse`).
- **¿Cómo funciona el login?** Compara con la lista `USUARIOS` de `config.js` y guarda la sesión (sin contraseña) en `localStorage`. Cada página llama a `protegerPagina` con sus roles permitidos.
- **¿Es seguro?** No: es simulado. Cualquiera puede editar `localStorage`. En una app real se comprobaría en un servidor.
- **¿Cómo cambio la paleta?** En el bloque `:root` del principio de `estilos.css`.
- **¿Por qué `escapeHTML`?** Para que un texto con `<` no se interprete como HTML (evita XSS).

### Cambios en directo que te pueden pedir (y dónde tocar)

| Cambio | Qué tocar |
|---|---|
| Añadir un criterio de orden (p. ej. peor valoradas) | Una `<option value="peor">` en `#orden` de `index.html` + `if (orden === 'peor') lista.sort((a, b) => a.nota - b.nota);` en `pintar()` |
| Cargar 3 páginas en vez de 2 | Otra `pedirAPI('/movie/now_playing', '&region=ES&page=3')` en el `Promise.all`, recogerla en la desestructuración y añadirla al spread |
| Enseñar los 3 primeros géneros en la tarjeta | `generos.slice(0, 2)` → `slice(0, 3)` en `tarjetaHTML` |
| Cambiar el color principal | `--color-primary` (y sus `-rgb`, `-hover`, `-active`) en `:root` de `estilos.css` |
| Filtrar por nota mínima | Nueva variable de estado `notaMinima`, un `<select>` o `<input type="range">` con su listener que la actualice y llame a `pintar()`, y `&& peli.nota >= notaMinima` en el `filter` |
| Dejar que el invitado guarde favoritos | `puedeGuardar` en `cartelera.js` y `protegerPagina` + el enlace de `ENLACES` en `comun.js` (añadir `ROLES.INVITADO`) |
| Añadir un usuario de prueba | Un objeto más en `USUARIOS` de `config.js` |
| Mostrar cuántas películas hay guardadas en la navbar | En `pintarNavbar`, leer `leerFavoritos(sesion).length` y añadirlo al texto del enlace |
| Que el buscador también busque en la sinopsis | En el `filter` de `pintar()`: `\|\| peli.resumen.toLowerCase().includes(texto)` |
| Recordar el último orden elegido | En el `change` de `#orden`, `localStorage.setItem('orden', orden)`; al arrancar, leerlo y ponerlo en `orden` y en `selectOrden.value` |

**Método para cualquier cambio:** 1) ¿hace falta un dato nuevo? → variable de estado. 2) ¿cómo lo cambia el usuario? → elemento en el HTML + listener que actualiza el estado y llama a `pintar()`. 3) ¿cómo afecta a lo que se ve? → tocar `pintar()` o `tarjetaHTML`.

---

## 19. Pendiente

- [x] **`classList`**: hecho con el filtro activo (ver `pintar()` en el punto 8).
- [ ] **`README.md`** de entrega (cómo abrirla, capturas, decisiones técnicas, tabla de métodos, diseño, cómo cambiar la paleta, reto personal y uso de IA). Gran parte se puede sacar de este documento.
- [ ] Probar todas las páginas con Live Server y comprobar que **no hay errores en la consola** (penalizan −0,5).
- [ ] Comprobar el diseño en móvil, tableta y escritorio (F12 → modo dispositivo).
