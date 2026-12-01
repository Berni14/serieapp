# Requisitos del enunciado — Proyecto final

> Restricciones sacadas del enunciado oficial ("Proyecto final: SeriesApp", DWEC + DIW, 1.er trimestre).
> Sirve de checklist: antes de dar algo por terminado, se comprueba aquí.
> Última actualización: 2026-11-30

## 0. Adaptaciones acordadas con el profesor

| Enunciado | En este proyecto | Motivo |
|---|---|---|
| API de TVMaze (`https://api.tvmaze.com/shows?page=0`, sin clave) | **API de TMDB** (con API key) | Hablado y aprobado con el profesor |
| — | **Login con 3 roles** (invitado, usuario, admin) | Cuenta como **reto personal** |

Equivalencia de los campos que pide el enunciado:

| TVMaze (enunciado) | TMDB | Qué contiene |
|---|---|---|
| `id` | `id` | Identificador |
| `name` | `title` | Nombre |
| `genres` | `genre_ids` (+ `/genre/movie/list` para los nombres) | Géneros |
| `rating.average` | `vote_average` | Puntuación de 0 a 10 |
| `image.medium` | `poster_path` (+ `CONFIG.TMDB_IMG_URL`) | Imagen |
| `summary` | `overview` | Resumen |
| `premiered`, `language` | `release_date`, `original_language` | Fecha de estreno e idioma |

---

## 1. Datos generales

- Trabajo **individual**, hecho en el aula (14 h).
- Módulos: **Desarrollo Web en Entorno Cliente** y **Diseño de Interfaces Web**.
- Hay que **elegir y justificar** cada herramienta que se usa.

## 2. Pantallas (lo que ve o hace el usuario)

### Catálogo (`index.html`)
- [x] Tarjetas con **imagen, nombre, géneros y puntuación**.
- [x] **Indicador de carga** mientras llegan los datos.
- [x] **Mensaje de error claro** si la carga falla.
- [x] **Búsqueda por nombre** que actualiza la lista **mientras escribo**.
- [x] **Filtro por género**.
- [x] **Ordenar** por **al menos dos criterios**.
- [x] Marcar o desmarcar como **favorita desde la tarjeta**.

### Detalle (ventana modal)
- [x] Al pulsar una tarjeta se abre una **ventana modal** con la información ampliada.
- [x] Desde el modal se puede marcar o desmarcar como favorita.

### Favoritos (`favoritos.html`)
> En la app es la página **Ver más tarde** (`paginas/favoritos.html`, solo rol usuario).
- [x] Veo mis favoritas y puedo **quitar** cualquiera.
- [x] Veo **cuántas** favoritas tengo y su **puntuación media**.
- [x] Si no tengo ninguna, un **mensaje que invita a añadir** alguna.

### En toda la aplicación
- [ ] **Barra de navegación común** en las pantallas.
- [x] Al **recargar o cambiar de pantalla**, los favoritos siguen ahí.
- [ ] Diseño adaptado a **móvil, tableta y escritorio**.

> El enunciado nombra `index.html` y `favoritos.html`: la app usa exactamente esas dos páginas (más `login.html` y `admin.html` del reto personal).

## 3. Requisitos técnicos obligatorios

> Dónde se cumplen: `js/cartelera.js`, `js/favoritos.js` y `js/comun.js` (comentarios `// Decisión:`).
> Eventos usados: `click`, `input`, `change`, `keydown` (teclado: `/`) y `submit` (login).
> Métodos de array: `filter`, `map`, `sort` (mutable, sobre una copia), `find`, `findIndex`, `some`, `includes`, `flatMap`, `reduce`, `forEach`, `join`, `slice`.

### Regla de la decisión
- [ ] En **cada bloque** de esta sección, al menos un comentario en el código con este formato:
  ```js
  // Decisión: X, porque ... (y no Y, porque ...)
  ```

### Datos y asincronía
- [x] Datos cargados con **`fetch` + `async/await`**.
- [x] Errores gestionados con **`try/catch`** y **mostrados al usuario** (si solo salen en la consola, no cuenta).
- [x] Comprobar que la respuesta es correcta (`response.ok`) **antes** de usar los datos.

### Métodos de array
- [x] **Al menos 6 métodos de array distintos**, cada uno donde de verdad hace falta.
- [x] Métodos **inmutables** y **al menos uno mutable** usado a propósito.
- [x] Los datos de la API **nunca se modifican** al buscar, filtrar u ordenar (p. ej., copiar antes de `sort`).
- [ ] En el README, una **tabla con cada método**: para qué se usó y si es mutable o inmutable.

### Funciones y sintaxis moderna
- [x] Funciones flecha y callbacks.
- [x] **Spread** para copiar o añadir elementos sin modificar el original.
- [x] **Desestructuración** en al menos un parámetro de un callback.
- [x] **Template literals** para generar texto o HTML.

### Eventos
- [x] **Al menos 4 tipos de evento distintos**, **uno de teclado**.
- [x] Al menos una **delegación de eventos** (`event.target`, `closest`).
- [x] Pulsar el botón de favorito de una tarjeta **no abre el modal** (`stopPropagation()`).

### DOM y estado
- [x] Los datos viven en el **estado** (arrays y variables), no en el HTML.
- [x] Cada vez que el estado cambia, **una función vuelve a pintar** la interfaz.
- [x] El HTML de las tarjetas se **genera a partir de los datos**.
- [x] Cada tarjeta guarda su identificador en un atributo **`data-*`** (que se lee con `dataset`).
- [x] Los cambios visuales (favorita, filtro activo) se hacen con **`classList`**. (Filtro activo: `classList.toggle` en `pintar()` de `cartelera.js`.)

### Persistencia
- [x] Favoritos guardados en **localStorage con JSON**.
- [x] Se **recuperan al abrir** la aplicación.
- [x] Si no hay nada guardado, la app **funciona igual**.

### Interfaz y estilos
- [ ] **Bootstrap 5** con diseño responsive.
- [ ] **Diseño propio y profesional**: identidad visual pensada para la app (paleta, tipografía, composición y detalles) **con aportes propios**. Una plantilla de Bootstrap sin personalizar o el diseño genérico que genera una IA **no cumplen**.
- [ ] Diseño **justificado en el README**.
- [ ] Estilos organizados: la **paleta de toda la app se cambia desde un solo sitio**.
- [ ] **Sin errores en la consola** (penalización de −0,5).

## 4. Reto personal

Una vez terminada la base, mejorar la app (más funcionalidades, más pantallas o las dos cosas).
Ideas del enunciado: modo oscuro que se recuerda, estadísticas por género de los favoritos, nota personal por serie, recordar el último filtro y la última ordenación, una pantalla nueva.

- **Elegido:** login con 3 roles (invitado / usuario / admin) + panel de admin decorativo.
- Se valora la dificultad, que funcione bien y saber explicarlo. **Lo que no se sepa explicar en la defensa no puntúa.**
- El reto es un extra: **no puede impedir** que se cumplan los puntos de las pantallas (p. ej., que el invitado no pueda usar favoritos tiene que estar justificado).

## 5. Uso de IA

- Se puede usar como apoyo. En el README hay que indicar **dónde se usó y para qué** (fuente: `docs/autoria.md` y `docs/changelog.md`).
- En la defensa **no se puede usar IA**. **Si no sabes explicar una parte de tu código, esa parte vale 0.**

## 6. Entrega

- [ ] Un único **ZIP** en la tarea de Moodle: **`apellido-nombre-seriesapp.zip`**.
- [ ] Contiene la carpeta completa: HTML, CSS, JavaScript, imágenes propias y **`README.md`**.
- [ ] Comprobar que la app **funciona al abrirla desde la carpeta descomprimida**.
  - API key: resuelto. El ZIP se entrega directamente (no se descarga de GitHub) e incluye `js/env.js` con la key (sin `.env` ni `npm run env`: se escribe a mano a partir de `js/env.example.js`).
  - Apertura: resuelto. El profesor la abrirá con **Live Server** (confirmado). Los módulos ES no funcionan con doble clic (`file://`): hay que indicarlo en el README, en "Cómo abrir y usar la aplicación".

### Contenido del README
- [ ] Cómo abrir y usar la aplicación.
- [ ] Una captura de cada pantalla.
- [ ] **Decisiones técnicas**: qué se eligió en cada bloque de requisitos, por qué y qué alternativa se descartó.
- [ ] Tabla de métodos de array (uso + mutable o inmutable).
- [ ] **Diseño**: estilo visual (paleta, tipografía, composición), qué aportaste tú y por qué encaja con la app y con quien la va a usar.
- [ ] Cómo se cambia la paleta de toda la aplicación.
- [ ] Qué se añadió en el reto personal.
- [ ] Uso de la IA.

## 7. Defensa oral (10 min, individual)

1. **Demostración** (2 min): la app funcionando.
2. **Preguntas** (4 min): explicar la parte del código que elija el profesor y justificar las decisiones.
3. **Cambio del cliente** (4 min): el profesor pide un cambio y se hace **en directo y sin IA**. **Superarlo es obligatorio para aprobar.**

## 8. Criterios de evaluación

| Criterio | Qué se valora | Peso |
|---|---|---|
| Pantallas y funcionalidades | Todos los puntos de las pantallas funcionan | 20 % |
| Interfaz | Aspecto profesional, identidad propia, Bootstrap, responsive, estilos organizados, paleta en un solo sitio | 15 % |
| Requisitos técnicos | Todos aparecen, bien aplicados y con su comentario de decisión | 15 % |
| README | Completo: decisiones técnicas, justificación del diseño y tabla de métodos | 10 % |
| Defensa: explicación | Explicar con tus palabras el código que elija el profesor | 15 % |
| Defensa: cambio del cliente | Resolver en directo y sin IA el cambio pedido | 15 % |
| Reto personal | Dificultad, que funcione bien y saber explicarlo | 10 % |

**Penalización:** errores en la consola (−0,5).
