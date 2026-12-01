# Contexto del proyecto — Cartelera

> Documento vivo: refleja el estado actual completo del proyecto. Se actualiza con cada cambio.
> Última actualización: 2026-12-01
> Repositorio: https://github.com/Berni14/serieapp (rama `main`)

## 1. Qué es

Proyecto final del 1.er trimestre (Desarrollo Web en Entorno Cliente + Diseño de Interfaces Web). Cartelera de películas que consume la API de TMDB.
El enunciado oficial pide TVMaze; usar TMDB está **aprobado por el profesor**. El login con roles es el **reto personal**.
Restricciones del enunciado y checklist: [`requisitos.md`](requisitos.md).
Explicación detallada de todo el código (para la defensa): [`explicacion.md`](explicacion.md).

**Enfoque (desde el 2026-12-01):** frontend sencillo, sin arquitectura MVC ni router. Varias páginas HTML, cada una con su script, y un `comun.js` con lo que comparten. El objetivo es que todo el código se pueda explicar y cambiar en directo en la defensa.

## 2. Stack

- HTML5, CSS3, JavaScript vanilla (módulos ES, para poder usar `import`).
- **Bootstrap 5.3** — único framework permitido.
- API: TMDB (v3). La API key va en **`js/env.js`** (en `.gitignore`), escrito a mano. `js/config.js` lo importa. La plantilla que sí se sube es `js/env.example.js`.
  - En un front sin backend la key queda visible en el navegador. Es aceptable para un trabajo de clase.
- Persistencia: `localStorage` (sesión y lista "Ver más tarde").

## 3. Roles

| Rol | Páginas | Ver más tarde |
|---|---|---|
| **Invitado** | Cartelera | No (no ve el botón) |
| **Usuario** | Cartelera, Ver más tarde | Sí |
| **Admin** | Cartelera, Administración (decorativa) | No (no ve el botón) |

- Login simulado: `js/config.js` tiene la lista `USUARIOS` y `login.js` compara usuario y contraseña tal cual. En la sesión no se guarda la contraseña.
- Cada página protegida llama a `protegerPagina([roles])` al principio: sin sesión → `paginas/login.html`, con un rol sin permiso → `index.html`.
- Una sesión con un rol que no existe se trata como "sin sesión" (evita que una página se redirija a sí misma sin parar).

| Usuario | Contraseña | Rol |
|---|---|---|
| `usuario` | `usuario123` | Usuario |
| `admin` | `admin123` | Admin |

## 4. Estructura

```
serieapp/
├── index.html          # Cartelera: la página principal, la única en la raíz
├── paginas/
│   ├── favoritos.html  # Ver más tarde (solo usuario)
│   ├── login.html      # Login + entrar como invitado
│   └── admin.html      # Panel decorativo (solo admin)
├── js/
│   ├── config.js       # API (URL, key, imágenes), ROLES y USUARIOS de prueba
│   ├── env.js          # API key de TMDB (en .gitignore)
│   ├── env.example.js  # Plantilla de env.js (sí se sube)
│   ├── comun.js        # Compartido: sesión, favoritos en localStorage, navbar, HTML de la tarjeta
│   ├── cartelera.js    # Script de index.html
│   ├── favoritos.js    # Script de favoritos.html
│   ├── login.js        # Script de login.html
│   └── admin.js        # Script de admin.html
├── assets/css/estilos.css   # Todo el CSS (tokens de la paleta arriba del todo)
└── docs/                    # Documentación (no va en la app)
```

Rutas: desde `paginas/` hay que subir una carpeta para llegar a la raíz. `ruta(archivo)` en `comun.js` añade `../` cuando hace falta, así los enlaces y redirecciones se escriben siempre desde la raíz (`ruta("paginas/login.html")`).

La navbar la genera `pintarNavbar()` (en `comun.js`) para que cada rol vea solo sus enlaces. El footer y el modal están escritos directamente en el HTML.

Norma de documentación: en cada cambio se actualizan `changelog.md` (qué se hizo), `autoria.md` (quién lo pidió o decidió: Usuario / Claude) y este archivo.

## 5. Cartelera (`index.html` + `js/cartelera.js`)

- **Datos**: `now_playing` (región ES), páginas 1, 2 y 3, y la lista de géneros, todo a la vez con `Promise.all`. Se quitan las películas repetidas y se convierten al formato de la app: `{ id, titulo, generos[], nota, poster, resumen, fecha, idioma }`.
- **Estado**: `peliculas`, `favoritos`, `busqueda`, `genero`, `orden`, `peliculaAbierta`, `visibles`. Cada cambio llama a `pintar()`.
- **Carga y errores**: spinner mientras carga (escrito en `index.html` para que se vea desde el primer pintado; el JS lo vuelve a poner al reintentar). Si falla, un mensaje en la página (401 → "API key no válida", sin conexión → "revisa tu conexión") con el botón **Reintentar**.
- **Filtros**: búsqueda por título mientras se escribe (`input`), desplegable de género y desplegable de orden (`change`): más populares, mejor valoradas, más recientes y título A-Z. El buscador y el género en uso se marcan con borde amarillo (`.is-active`, puesto con `classList.toggle`).
- **Modal**: al pulsar una tarjeta (delegación en la rejilla) se abre el modal de Bootstrap con el detalle.
- **Ver más tarde** (solo usuario): marcador en cada tarjeta y en el modal. En la tarjeta, `stopPropagation()` evita que también se abra el modal.
- **Ver más**: se pintan 20 tarjetas y cada clic en "Ver más" suma 20 (`slice`). El contador dice "Mostrando 20 de 57 películas". Al cambiar un filtro se vuelve a 20.
- **Novedades**: sección arriba con los 5 últimos estrenos (fecha ≤ hoy), sin filtros.
- **Teclado** (`keydown`): `/` lleva al buscador.

## 6. Ver más tarde (`paginas/favoritos.html` + `js/favoritos.js`)

- Lee la lista de `localStorage` (clave `favoritos_<usuario>`), así que sigue ahí al recargar.
- Resumen: cuántas hay y la nota media (`reduce`). La media no cuenta las películas sin nota.
- Quitar: con el marcador de la tarjeta (delegación en la rejilla).
- Lista vacía: mensaje con un enlace a la cartelera.

## 7. Cómo ejecutar

1. Si no existe `js/env.js`, copiar `js/env.example.js` como `js/env.js` y poner la API key.
2. Abrir con **Live Server** de VS Code (así la abrirá el profesor, confirmado). Los módulos ES **no funcionan con doble clic** (`file://`).

## 8. Diseño

Estudio completo en [`diseno.md`](diseno.md), con vista visual en [`paletas.html`](paletas.html).

- **Paleta: Noche de estreno**: fondo `#040714`, superficie `#1A1D29`, primario coral `#FF6F59`, acento amarillo `#FFD166`, texto `#EEF1FA`, secundario `#A3AAC2`. Todos los textos AAA.
- **Tipografía:** Bebas Neue (títulos) + Inter (texto).
- **Nada de degradados**, solo colores sólidos.
- `assets/css/estilos.css` define los tokens (`--color-*`, `--font-*`) en un único bloque, los mapea a las variables de Bootstrap 5.3 y estiliza los componentes. Para cambiar la paleta de toda la app solo se toca ese bloque.

## 9. Estado actual

- [x] Cartelera: carga, error, búsqueda, género, orden, modal y guardar
- [x] Ver más tarde: lista, quitar, cuántas hay, media y mensaje si está vacía
- [x] Login con usuario / admin / invitado y páginas protegidas por rol
- [x] Panel admin decorativo
- [x] Comentarios `// Decisión:` en los bloques de requisitos técnicos
- [ ] Probar todas las páginas en el navegador con Live Server
- [x] `classList` para marcar el filtro activo (buscador y género)
- [ ] `README.md` de entrega
