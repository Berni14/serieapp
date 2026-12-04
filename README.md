# Cartelera

Proyecto final del 1.er trimestre de **Desarrollo Web en Entorno Cliente** y **Diseño de Interfaces Web**.

Cartelera de las películas que se proyectan esta semana en los cines de España. Los datos vienen de la API de **TMDB**.
Está hecha con HTML5, CSS3, JavaScript sin frameworks (módulos ES) y Bootstrap 5.3.

> **Cambio respecto al enunciado, aprobado por el profesor:** se usa la API de TMDB (películas) en lugar de TVMaze (series).
> Los campos equivalen así: `name` → `title`, `genres` → `genre_ids`, `rating.average` → `vote_average`, `image.medium` → `poster_path` y `summary` → `overview`.

---

## Índice

1. [Cómo abrir y usar la aplicación](#1-cómo-abrir-y-usar-la-aplicación)
2. [Capturas](#2-capturas)
3. [Decisiones técnicas](#3-decisiones-técnicas)
4. [Métodos de array](#4-métodos-de-array)
5. [Diseño](#5-diseño)
6. [Cómo cambiar la paleta de toda la aplicación](#6-cómo-cambiar-la-paleta-de-toda-la-aplicación)
7. [Reto personal](#7-reto-personal)
8. [Uso de la IA](#8-uso-de-la-ia)

---

## 1. Cómo abrir y usar la aplicación

### Abrirla

1. Comprueba que existe `js/env.js` con la API key de TMDB. En el ZIP de entrega ya viene incluido.
   Si no está, copia `js/env.example.js`, cámbiale el nombre a `env.js` y pon tu clave en lugar de `'TU_API_KEY_AQUI'`.
2. Abre la carpeta en VS Code. Después haz clic derecho en `index.html` → **Open with Live Server**.

> **Con doble clic no funciona.** La dirección empezaría por `file://` y el navegador bloquea los módulos de JavaScript (`<script type="module">`).
> La página se quedaría sin películas y sin barra de navegación. Hay que abrirla con Live Server o con cualquier otro servidor local.

### Usarla

Al entrar sin sesión, la app te lleva al **login**. Puedes entrar con una de estas cuentas:

| Usuario                        | Contraseña   | Rol      | Qué puede hacer                                         |
| ------------------------------ | ------------ | -------- | ------------------------------------------------------- |
| `usuario`                      | `usuario123` | Usuario  | Ver la cartelera y guardar películas en "Ver más tarde" |
| `admin`                        | `admin123`   | Admin    | Ver la cartelera y el panel de administración           |
| Botón **Entrar como invitado** | —            | Invitado | Solo ver la cartelera                                   |

En la **cartelera** (`index.html`) se puede hacer esto:

- **Buscar** por título. La lista cambia con cada letra. La tecla `/` lleva directamente al buscador.
- **Filtrar** por género y **ordenar** por popularidad, nota, fecha de estreno o título.
- **Pulsar una tarjeta** para ver el detalle en una ventana modal: sinopsis, fecha, idioma y géneros.
- **Guardar una película** con el marcador de la tarjeta o el botón del modal. Solo el rol usuario puede hacerlo.
- **Ver más:** al principio se ven 20 películas y cada clic en "Ver más" añade 20.
- **Novedades:** arriba salen las 5 últimas películas estrenadas.
- **Modo claro / oscuro:** el botón del sol o la luna de la barra de navegación cambia el modo. La elección se recuerda.

En **Ver más tarde** (`paginas/favoritos.html`, solo rol usuario) se ven las películas guardadas, cuántas hay y su nota media. Desde aquí se pueden quitar.
Las películas guardadas siguen ahí al recargar la página, al cambiar de pantalla o al cerrar sesión.

### Estructura

```
serieapp/
├── index.html               Cartelera (página principal)
├── paginas/
│   ├── login.html           Login + entrar como invitado
│   ├── favoritos.html       Ver más tarde (solo usuario)
│   └── admin.html           Panel de administración (solo admin)
├── js/
│   ├── env.js               API key de TMDB (no se sube a GitHub)
│   ├── env.example.js       Plantilla de env.js
│   ├── config.js            URL de la API, roles y usuarios de prueba
│   ├── comun.js             Lo que comparten las páginas: sesión, favoritos, navbar, tarjeta, modo claro/oscuro
│   ├── cartelera.js         Script de index.html
│   ├── favoritos.js         Script de favoritos.html
│   ├── login.js             Script de login.html
│   └── admin.js             Script de admin.html
├── assets/css/estilos.css   Todo el CSS (la paleta está arriba del todo)
└── docs/                    Documentación del proceso (estudio de diseño, requisitos, registro de cambios)
```

Cada página HTML tiene su propio script, y lo que se repite va en `comun.js`.

---

## 2. Capturas

| Pantalla                | Captura                                                               |
| ----------------------- | --------------------------------------------------------------------- |
| Login                   | ![Login](docs/capturas/login.png)                                     |
| Cartelera               | ![Cartelera](docs/capturas/cartelera.png)                             |
| Detalle (ventana modal) | ![Detalle de una película](docs/capturas/detalle.png)                 |
| Ver más tarde           | ![Ver más tarde](docs/capturas/ver-mas-tarde.png)                     |
| Ver más tarde vacía     | ![Ver más tarde sin películas](docs/capturas/ver-mas-tarde-vacia.png) |
| Panel de administración | ![Panel de administración](docs/capturas/admin.png)                   |
| Cartelera en modo claro | ![Cartelera en modo claro](docs/capturas/modo-claro.png)              |
| Cartelera en el móvil   | ![Cartelera en el móvil](docs/capturas/movil.png)                     |

---

## 3. Decisiones técnicas

En el código, cada decisión lleva un comentario con este formato: `// Decisión: X, porque ... (y no Y, porque ...)`.
Están sobre todo en `js/cartelera.js`, `js/comun.js` y `js/favoritos.js`.

### Datos y asincronía

| Elegí                                                                                                                  | Por qué                                                                                                             | Descarté                                                                             |
| ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `fetch` + `async/await` (`pedirAPI`, `cargarPeliculas`)                                                                | Se lee de arriba abajo, como código normal                                                                          | `.then()` encadenados: con varios pasos y la gestión de errores cuesta más seguirlos |
| `Promise.all` para pedir a la vez los géneros y las 3 páginas de la cartelera                                          | Las 4 peticiones no dependen unas de otras, así que llegan a la vez                                                 | Cuatro `await` seguidos: cada una esperaría a la anterior y tardaría el cuádruple    |
| Comprobar `respuesta.ok` antes de usar los datos                                                                       | `fetch` no lanza error con un 401 o un 500. Sin la comprobación se usaría el error de TMDB como si fueran películas | Fiarse de que `fetch` falla solo                                                     |
| Error mostrado en la página, con botón **Reintentar** (401 → "API key no válida", sin conexión → "revisa tu conexión") | Si el error solo sale en la consola, el usuario no lo ve                                                            | `alert()`: bloquea la página y no deja reintentar                                    |

### Métodos de array

| Elegí                                                          | Por qué                                            | Descarté                                                         |
| -------------------------------------------------------------- | -------------------------------------------------- | ---------------------------------------------------------------- |
| `filter` para buscar y filtrar                                 | Devuelve un array nuevo y `peliculas` no se toca   | `splice` sobre `peliculas`: se perderían las películas de la API |
| `sort` (mutable) a propósito, sobre la copia que crea `filter` | Ordena sin crear otra copia, y la copia es nuestra | `sort` sobre `peliculas`: se perdería el orden original          |
| `slice` para "Ver más"                                         | Devuelve un trozo y la lista sigue entera          | `splice`: borraría las demás de la lista                         |
| `reduce` para la nota media                                    | Suma todas las notas en un solo valor              | Un bucle `for` con una variable acumuladora fuera                |

La tabla completa está en el [punto 4](#4-métodos-de-array).

### Funciones y sintaxis moderna

| Elegí                                                                                                                            | Por qué                                        | Descarté                                          |
| -------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- | ------------------------------------------------- |
| Spread para añadir favoritos: `[...favoritos, peli]`                                                                             | Crea una lista nueva sin modificar la anterior | `push`, que cambia la lista original              |
| Spread para juntar las 3 páginas de TMDB y en `[...new Set(...)]`                                                                | Une listas y quita repetidos en una línea      | Bucles con `concat` y comprobaciones a mano       |
| Desestructuración en parámetros: `({ id, name }) => ...`, `({ archivo, texto }) => ...`, `convertirPelicula({ id, title, ... })` | Se ve de un vistazo qué campos se usan         | `peli.id`, `peli.title`... repetido en cada línea |
| Template literals para todo el HTML generado y la URL de la API                                                                  | El HTML se lee tal cual, con los datos dentro  | Concatenar con `+`                                |

### Eventos

| Elegí                                                                                                           | Por qué                                                                           | Descarté                                                                       |
| --------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| 5 tipos de evento: `click`, `input`, `change`, `keydown` (tecla `/`) y `submit` (login)                         | Cada uno es el que corresponde a lo que hace el usuario                           | —                                                                              |
| `input` en el buscador                                                                                          | Salta con cada letra, también al pegar o borrar                                   | `change`: solo salta al salir del campo                                        |
| Delegación de eventos en la rejilla, en Novedades, en el modal y en Ver más tarde (`event.target.closest(...)`) | Un solo listener sirve para todas las tarjetas, también las que se pintan después | Un listener por tarjeta, que habría que volver a poner cada vez que se repinta |
| `stopPropagation()` en el marcador de la tarjeta                                                                | El marcador está dentro de la tarjeta: sin él, guardar también abriría el modal   | Dejar que el clic suba                                                         |

### DOM y estado

| Elegí                                                                                                                           | Por qué                                                                                        | Descarté                                                                    |
| ------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| El estado vive en variables (`peliculas`, `favoritos`, `busqueda`, `genero`, `orden`, `visibles`) y `pintar()` regenera el HTML | El HTML siempre sale de los datos. El ciclo es siempre: evento → cambia el estado → `pintar()` | Leer el DOM para saber qué películas hay o cuáles están guardadas           |
| `data-id` en cada tarjeta y botón, leído con `dataset.id`                                                                       | Se sabe qué película es sin buscar por el título, que se puede repetir                         | Buscar por el texto del título                                              |
| `classList.toggle('is-active', condición)` para marcar el buscador y el género cuando filtran                                   | Pone o quita la clase según la condición, en una línea                                         | Reescribir `className`: borraría las clases de Bootstrap (`form-select`...) |
| `escapeHTML()` antes de meter textos de la API en `innerHTML`                                                                   | Evita que un título con `<` se interprete como HTML (XSS)                                      | Meter el texto tal cual                                                     |

### Persistencia

| Elegí                                                          | Por qué                                                            | Descarté                                                              |
| -------------------------------------------------------------- | ------------------------------------------------------------------ | --------------------------------------------------------------------- |
| `localStorage` con `JSON.stringify` / `JSON.parse`             | Es lo que pide el enunciado y no hace falta servidor               | `sessionStorage`: se borra al cerrar la pestaña                       |
| Una clave por usuario: `favoritos_<usuario>`                   | Cada cuenta tiene su propia lista                                  | Una sola clave: al cambiar de cuenta se verían las películas del otro |
| `try/catch` + `Array.isArray` al leer, con `[]` si no hay nada | Si no hay nada guardado o el JSON está roto, la app funciona igual | Dar por hecho que los datos guardados siempre son válidos             |

### Interfaz y estilos

| Elegí                                                                               | Por qué                                                                                        | Descarté                                                                                                            |
| ----------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Bootstrap 5.3 con la rejilla `row-cols-2 row-cols-sm-3 row-cols-md-4 row-cols-xl-5` | 2 tarjetas por fila en el móvil, 3 en tableta y 4 o 5 en escritorio, sin media queries propias | Media queries escritas a mano para la rejilla                                                                       |
| Un solo `estilos.css`, cargado después de Bootstrap                                 | Sobrescribe Bootstrap y todo el CSS está en un sitio                                           | Un CSS por página: muchas reglas se repetían entre páginas                                                          |
| Varias páginas HTML con un script cada una                                          | Cada cosa está donde se espera y se explica y cambia fácil en directo                          | Una SPA con router hash y MVC. La probé al principio y la quité porque era más complicada de lo que la app necesita |

---

## 4. Métodos de array

| Método      | Dónde                                                                                      | Para qué lo uso                                                                         | ¿Mutable?                                      |
| ----------- | ------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------- | ---------------------------------------------- |
| `filter`    | `pintar()`, quitar repetidas, quitar un favorito, enlaces de la navbar, nota media         | Quedarme con los elementos que cumplen una condición                                    | Inmutable                                      |
| `map`       | Convertir las películas de TMDB, generar las tarjetas, los géneros del modal y los enlaces | Transformar cada elemento en otro (por ejemplo, una película en su HTML)                | Inmutable                                      |
| `sort`      | `pintar()` (sobre la copia de `filter`), Novedades, `rellenarGeneros()`                    | Ordenar por nota, título o fecha                                                        | **Mutable**, usado a propósito sobre una copia |
| `find`      | `cambiarFavorito()`, `pintarModal()`, login                                                | Obtener el elemento que cumple la condición (la película pulsada, el usuario del login) | Inmutable                                      |
| `findIndex` | Quitar películas repetidas al juntar las 3 páginas                                         | Saber la posición de la primera coincidencia                                            | Inmutable                                      |
| `some`      | `estaGuardada()`                                                                           | Saber si una película ya está guardada (sí o no)                                        | Inmutable                                      |
| `includes`  | Búsqueda por título, filtro de género, comprobar que el rol existe                         | Saber si un valor está dentro                                                           | Inmutable                                      |
| `flatMap`   | `rellenarGeneros()`                                                                        | Juntar los géneros de todas las películas en una sola lista                             | Inmutable                                      |
| `reduce`    | Nota media en `favoritos.js`                                                               | Sumar todas las notas en un solo número                                                 | Inmutable                                      |
| `forEach`   | Diccionario de géneros, listeners de los marcadores                                        | Recorrer sin crear nada nuevo                                                           | Inmutable (no devuelve nada)                   |
| `slice`     | "Ver más" (las primeras 20, 40...), Novedades (las 5 primeras), dos géneros por tarjeta    | Sacar un trozo sin tocar la lista                                                       | Inmutable                                      |
| `join`      | Unir el HTML generado con `map`, los géneros de la tarjeta                                 | Convertir un array en texto                                                             | Inmutable                                      |

**Los datos de la API nunca se modifican.** `peliculas` solo se asigna una vez, en `cargarPeliculas()`. Buscar, filtrar, ordenar y paginar trabajan siempre sobre copias.

---

## 5. Diseño

### Estilo visual

**Paleta "Noche de estreno"**: fondo azul noche con acentos cálidos.

| Token             | Modo oscuro          | Modo claro | Uso                                |
| ----------------- | -------------------- | ---------- | ---------------------------------- |
| `--color-bg`      | `#040714`            | `#F5F3EE`  | Fondo general                      |
| `--color-surface` | `#1A1D29`            | `#FFFFFF`  | Tarjetas, navbar, modal, footer    |
| `--color-primary` | `#FF6F59` (coral)    | `#C2412D`  | Botones y elementos activos        |
| `--color-accent`  | `#FFD166` (amarillo) | `#8A5A00`  | Notas ★, enlaces, foco del teclado |
| `--color-text`    | `#EEF1FA`            | `#14172A`  | Texto principal                    |
| `--color-muted`   | `#A3AAC2`            | `#555B70`  | Fechas, géneros, texto secundario  |

En modo oscuro todos los textos cumplen **WCAG AAA** (contraste de 7:1 o más). En modo claro, el coral y el amarillo se oscurecen para seguir cumpliendo al menos **AA**.
Norma del proyecto: **nada de degradados**, solo colores sólidos.

**Tipografía:**

- **Bebas Neue** para títulos: condensada y en mayúsculas, como las letras de un cartel o de la marquesina de un cine.
- **Inter** para el texto: muy legible en pantalla y a tamaños pequeños.
- Los títulos de las tarjetas van en Inter y no en Bebas Neue, porque los títulos largos se leen mejor así.

**Composición:**

- Rejilla de pósters en proporción 2:3 (`aspect-ratio`), todos de la misma altura aunque las imágenes sean distintas.
- La nota va encima del póster y el marcador de guardar en la esquina.
- Arriba están la cabecera de página (antetítulo amarillo, título grande y subtítulo) y la sección de Novedades. Debajo, la barra de filtros y la rejilla.
- Los títulos de las tarjetas se cortan a 2 líneas y los géneros a una.
- Los títulos de página crecen con la pantalla (`clamp()`).

### Qué aporté yo

- **Hice un estudio previo** antes de programar. Comparé tres paletas propias y las de Netflix, Disney+, HBO Max y Prime Video, con el contraste calculado ([`docs/diseno.md`](docs/diseno.md) y [`docs/paletas.html`](docs/paletas.html)). También comparé cuatro parejas de tipografías.
- Mezclé paletas. Tomé la base oscura de Disney+ y le puse acentos cálidos propios. El coral y el amarillo sobre azul son colores complementarios, como las luces de un cine de noche. Además, no son el color de ninguna plataforma: Netflix es rojo, Disney+ azul, HBO morado y Prime azul y naranja. Así la app tiene identidad propia y no parece un clon.
- Puse la norma de no usar degradados, para que el diseño sea más limpio y no parezca una plantilla genérica.
- Cuidé la interacción y la accesibilidad:
  - Al pasar el ratón o llegar con Tab, la tarjeta sube un poco y se le pone el borde coral.
  - Si el sistema tiene "reducir movimiento", la tarjeta no se mueve.
  - El foco del teclado se ve en amarillo.
  - El título de la tarjeta es un botón, así que se puede abrir con el teclado.
  - El buscador y el género se marcan cuando están filtrando.
  - Hay atajo de teclado `/` para ir al buscador.
- Añadí un modo claro, con su propia versión de la paleta.
- Todo el js esta escrito por mi a mano, hubo una primera version la cual extendia demasiado y lo borre todo y lo empece de nuevo.

### Qué aportó la IA

- Estructura HTML anteriormente definida por mi.
- Comentarios estilo param y comentarios en general para ahorrar tiempo porque me di cuenta tarde de que tenia que documentar el codigo y lo hice con prisa.
- Ayuda a la paleta de colores, haciendo que me saque la paleta de colores de diferentes plataformas y a partir de ahi mezcle yo
- Escritura de .md

### Por qué encaja con la app y con quien la usa

- Los pósters de cine son muy coloridos. Un fondo oscuro les deja todo el protagonismo, como en las plataformas de streaming que usa la gente para elegir qué ver.
- Quien entra en una cartelera quiere decidir rápido qué película ver. Por eso:
  - la nota y el póster son lo primero que se ve;
  - la búsqueda funciona mientras se escribe;
  - el detalle se abre en un modal sin salir de la lista.
- La tipografía de cartel y los colores de marquesina recuerdan a la experiencia de ir al cine, que es de lo que va la app.
- Es responsive: mucha gente mira la cartelera en el móvil antes de ir al cine.

---

## 6. Cómo cambiar la paleta de toda la aplicación

Todos los colores salen de un único bloque de variables, al principio de [`assets/css/estilos.css`](assets/css/estilos.css) (sección **1. Tokens de diseño**):

```css
:root {
  --color-bg: #040714;
  --color-bg-rgb: 4, 7, 20;
  --color-surface: #1a1d29;
  --color-primary: #ff6f59;
  --color-primary-rgb: 255, 111, 89;
  --color-accent: #ffd166;
  /* ... */
}
```

- **Para cambiar la paleta de toda la app solo se tocan esas líneas.** El resto del CSS no tiene colores escritos: usa `var(--color-...)`.
- La sección **2. Mapeo a Bootstrap** hace que las variables de Bootstrap (`--bs-primary`, `--bs-body-bg`, `--bs-link-color`...) apunten a esos tokens. Así los botones, formularios y modales de Bootstrap cambian también.
- Las variables `-rgb` son el mismo color escrito como `R, G, B`. Bootstrap las necesita para las transparencias. Si cambias un color que tiene versión `-rgb`, cambia las dos.
- El **modo claro** tiene su propio bloque justo debajo: `[data-bs-theme="light"] { ... }`. Si quieres cambiar también el modo claro, se edita ese bloque.

---

## 7. Reto personal

### Login con 3 roles

| Rol      | Cómo entra                   | Páginas                    | Ver más tarde |
| -------- | ---------------------------- | -------------------------- | ------------- |
| Invitado | Botón "Entrar como invitado" | Cartelera                  | No            |
| Usuario  | `usuario` / `usuario123`     | Cartelera y Ver más tarde  | Sí            |
| Admin    | `admin` / `admin123`         | Cartelera y Administración | No            |

- **La sesión** (`{ usuario, nombre, rol }`) se guarda en `localStorage`. La contraseña no se guarda.
- **Cada página protegida** llama a `protegerPagina([roles])` al principio:
  - sin sesión, manda al login;
  - con un rol sin permiso, manda a la cartelera.
  - Usa `location.replace` para que el botón "atrás" no vuelva a una página prohibida.
- **La barra de navegación** la genera `pintarNavbar()` según el rol. Cada uno ve solo sus enlaces, con su nombre y una etiqueta de color con el rol.
- **Cada usuario tiene su propia lista** de "Ver más tarde".
- **Una sesión manipulada a mano** (JSON roto o un rol que no existe) se trata como "sin sesión".
- **Por qué el invitado no puede guardar:** el reto define que tiene permisos mínimos. No impide cumplir el enunciado, porque los favoritos funcionan completos con el rol usuario.
- **Es un login simulado:** las cuentas están en `js/config.js`. En una app real la comprobación se haría en un servidor.

### Panel de administración

`paginas/admin.html`, solo para el rol admin. Es **decorativo**: la API de TMDB no es mía y no se puede modificar, así que enseña un resumen (usuarios, roles y fuente de datos).

### Modo claro / oscuro que se recuerda

- El botón del sol o la luna de la navbar cambia `data-bs-theme` en `<html>` y lo guarda en `localStorage` (clave `tema`).
- Cada página lee el tema guardado con un pequeño script en el `<head>`, antes de pintarse. Así no hay un "parpadeo" en oscuro al cargar.
- Bootstrap y nuestros tokens cambian a la vez, porque el modo claro solo redefine los mismos tokens de la paleta.

### Otras mejoras

- **Novedades:** las 5 últimas películas ya estrenadas (se descartan las de fecha futura).
- **Ver más:** de 20 en 20, con el contador "Mostrando 20 de 57 películas".
- **4 criterios de orden** (el enunciado pide 2).
- **Atajo de teclado** `/` para ir al buscador.

---
