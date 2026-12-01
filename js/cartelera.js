/**
 * CARTELERA (index.html)
 *  1. Estado
 *  2. Cargar las películas de TMDB
 *  3. Pintar (filtrar, ordenar y generar las tarjetas)
 *  4. Ver más tarde (guardar / quitar)
 *  5. Modal de detalle
 *  6. Eventos
 */
import { API_KEY, API_URL, IMG_URL, ROLES } from './config.js';
import {
  protegerPagina, pintarNavbar, leerFavoritos, guardarFavoritos,
  tarjetaHTML, botonGuardarHTML, posterHTML, mensajeHTML, escapeHTML, formatoNota,
} from './comun.js';

const sesion = protegerPagina([ROLES.INVITADO, ROLES.USUARIO, ROLES.ADMIN]);

// Elementos de la página
const buscador = document.getElementById('buscador');
const selectGenero = document.getElementById('genero');
const selectOrden = document.getElementById('orden');
const contador = document.getElementById('contador');
const rejilla = document.getElementById('rejilla');
const modalContenido = document.getElementById('modal-contenido');
const modal = new bootstrap.Modal(document.getElementById('modal'));

/* =========================================================
   1. Estado
   Decisión: los datos viven en estas variables y no en el HTML, porque así
   el HTML siempre se puede volver a generar a partir de ellas con pintar()
   (y no leer el DOM para saber qué películas hay o cuáles están guardadas).
   ========================================================= */

let peliculas = [];       // Las películas de TMDB (nunca se modifican)
let favoritos = [];       // Las guardadas en "Ver más tarde"
let busqueda = '';
let genero = '';
let orden = 'popular';
let peliculaAbierta = null; // id de la película que se ve en el modal

// Solo el rol usuario puede guardar películas. El invitado tiene permisos mínimos
// y el admin solo gestiona; por eso a ellos no se les enseña el botón.
const puedeGuardar = sesion?.rol === ROLES.USUARIO;

/* =========================================================
   2. Cargar las películas de TMDB
   ========================================================= */

/** Pide una ruta de la API y devuelve el JSON. Lanza un error si la respuesta no es correcta. */
async function pedirAPI(ruta, parametros = '') {
  const url = `${API_URL}${ruta}?api_key=${API_KEY}&language=es-ES${parametros}`;
  const respuesta = await fetch(url);

  // Decisión: comprobar response.ok, porque fetch NO lanza error con un 401 o un 500
  // (y no usar el JSON directamente, porque sería un objeto de error de TMDB y no las películas).
  if (!respuesta.ok) {
    if (respuesta.status === 401) throw new Error('La API key no es válida. Revisa js/env.js.');
    throw new Error(`TMDB ha respondido con un error (código ${respuesta.status}).`);
  }
  return respuesta.json();
}

/** Convierte una película de TMDB al formato de la app. */
function convertirPelicula({ id, title, genre_ids, vote_average, poster_path, overview, release_date, original_language }, nombresGeneros) {
  return {
    id,
    titulo: title,
    generos: genre_ids.map((idGenero) => nombresGeneros[idGenero]).filter(Boolean),
    nota: vote_average,
    poster: poster_path ? IMG_URL + poster_path : '',
    resumen: overview || 'Sin sinopsis disponible.',
    fecha: release_date || '',
    idioma: original_language,
  };
}

// Decisión: fetch + async/await, porque se lee de arriba abajo como código normal
// (y no .then() encadenados, que con varios pasos y la gestión de errores es más difícil de seguir).
async function cargarPeliculas() {
  rejilla.innerHTML = mensajeHTML('Cargando películas…', 'Un momento, estamos pidiendo la cartelera a TMDB.',
    '<div class="spinner-border text-primary" role="status"></div>');
  contador.textContent = '';

  try {
    // Decisión: Promise.all, porque las 3 peticiones no dependen unas de otras y así llegan a la vez
    // (y no una detrás de otra con tres await, que tardaría el triple).
    const [datosGeneros, pagina1, pagina2] = await Promise.all([
      pedirAPI('/genre/movie/list'),
      pedirAPI('/movie/now_playing', '&region=ES&page=1'),
      pedirAPI('/movie/now_playing', '&region=ES&page=2'),
    ]);

    // TMDB da los géneros como números (28, 12…). Se crea un objeto { 28: 'Acción', 12: 'Aventura', … }
    const nombresGeneros = {};
    datosGeneros.genres.forEach(({ id, name }) => {
      nombresGeneros[id] = name;
    });

    // Se juntan las dos páginas, se quitan las repetidas (TMDB a veces repite una película)
    // y se convierten al formato de la app.
    peliculas = [...pagina1.results, ...pagina2.results]
      .filter((peli, posicion, todas) => todas.findIndex(({ id }) => id === peli.id) === posicion)
      .map((peli) => convertirPelicula(peli, nombresGeneros));

    rellenarGeneros();
    buscador.disabled = false;
    selectGenero.disabled = false;
    selectOrden.disabled = false;
    pintar();
  } catch (error) {
    // Decisión: el error se enseña en la página, porque si solo sale en la consola el usuario no lo ve
    // (y no un alert(), que bloquea la página y no deja reintentar).
    // fetch lanza un TypeError cuando ni siquiera hay respuesta (sin internet, servidor caído…)
    rejilla.innerHTML = mensajeHTML('No se han podido cargar las películas',
      error instanceof TypeError ? 'No se ha podido conectar con TMDB. Revisa tu conexión a internet.' : error.message,
      '<button type="button" class="btn btn-primary" id="btn-reintentar">Reintentar</button>');
  }
}

/** Rellena el desplegable de géneros con los que aparecen en las películas cargadas. */
function rellenarGeneros() {
  // flatMap junta los géneros de todas las películas en una sola lista; Set quita los repetidos.
  const generos = [...new Set(peliculas.flatMap((peli) => peli.generos))].sort();
  selectGenero.innerHTML = '<option value="">Todos los géneros</option>'
    + generos.map((nombre) => `<option value="${nombre}">${nombre}</option>`).join('');
}

/* =========================================================
   3. Pintar
   Cada vez que cambia el estado (búsqueda, género, orden o favoritos) se llama a pintar().
   ========================================================= */

function pintar() {
  const texto = busqueda.trim().toLowerCase();

  // Decisión: filter, porque devuelve un array NUEVO con las que cumplen
  // (y no borrar con splice de `peliculas`, que perdería las películas de la API).
  const lista = peliculas.filter((peli) =>
    peli.titulo.toLowerCase().includes(texto) && (genero === '' || peli.generos.includes(genero)));

  // Decisión: sort es MUTABLE (cambia el array sobre el que se llama) y se usa a propósito sobre `lista`,
  // que es la copia que acaba de crear filter (y nunca sobre `peliculas`, que perdería el orden original).
  if (orden === 'nota') lista.sort((a, b) => b.nota - a.nota);
  if (orden === 'titulo') lista.sort((a, b) => a.titulo.localeCompare(b.titulo, 'es'));
  if (orden === 'fecha') lista.sort((a, b) => b.fecha.localeCompare(a.fecha));

  contador.textContent = lista.length === peliculas.length
    ? `${peliculas.length} películas`
    : `Mostrando ${lista.length} de ${peliculas.length} películas`;

  rejilla.innerHTML = lista.length
    ? lista.map((peli) => tarjetaHTML(peli, { guardada: estaGuardada(peli.id), puedeGuardar })).join('')
    : mensajeHTML('Ninguna película coincide', 'Prueba con otro título o con otro género.');

  // El botón de guardar está DENTRO de la tarjeta, y el clic en la tarjeta abre el modal.
  // Decisión: stopPropagation, porque corta el clic en el botón y no llega a la rejilla
  // (y no dejarlo subir, porque además de guardar se abriría el modal).
  rejilla.querySelectorAll('.btn-save').forEach((boton) => {
    boton.addEventListener('click', (evento) => {
      evento.stopPropagation();
      cambiarFavorito(Number(boton.dataset.id));
    });
  });
}

/* =========================================================
   4. Ver más tarde
   ========================================================= */

const estaGuardada = (id) => favoritos.some((peli) => peli.id === id);

/** Si la película estaba guardada la quita, y si no la añade. Después guarda y repinta. */
function cambiarFavorito(id) {
  if (estaGuardada(id)) {
    favoritos = favoritos.filter((peli) => peli.id !== id);
  } else {
    // Decisión: spread para crear una lista nueva con la película al final
    // (y no push, que cambiaría la lista original en vez de crear otra).
    favoritos = [...favoritos, peliculas.find((peli) => peli.id === id)];
  }
  guardarFavoritos(sesion, favoritos);
  pintar();
  if (peliculaAbierta === id) pintarModal(id); // para que el botón del modal también cambie
}

/* =========================================================
   5. Modal de detalle
   ========================================================= */

function pintarModal(id) {
  const peli = peliculas.find((p) => p.id === id);
  const fecha = peli.fecha
    ? new Date(peli.fecha).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })
    : 'Sin fecha';

  modalContenido.innerHTML = `
    <div class="modal-header">
      <h2 class="modal-title movie-detail-title">${escapeHTML(peli.titulo)}</h2>
      <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Cerrar"></button>
    </div>
    <div class="modal-body">
      <div class="row g-4">
        <div class="col-5 col-sm-4 mx-auto">${posterHTML(peli, 'movie-detail-poster')}</div>
        <div class="col-sm-8">
          <p><span class="rating-badge movie-detail-rating">★ ${formatoNota(peli.nota)}</span></p>
          <ul class="genre-tags">${peli.generos.map((g) => `<li>${g}</li>`).join('')}</ul>
          <p class="movie-detail-overview">${escapeHTML(peli.resumen)}</p>
          <dl class="movie-detail-facts">
            <dt>Estreno</dt><dd>${fecha}</dd>
            <dt>Idioma original</dt><dd>${peli.idioma.toUpperCase()}</dd>
          </dl>
          ${puedeGuardar ? botonGuardarHTML(peli.id, estaGuardada(peli.id), true) : ''}
        </div>
      </div>
    </div>`;
}

function abrirModal(id) {
  peliculaAbierta = id;
  pintarModal(id);
  modal.show();
}

/* =========================================================
   6. Eventos
   ========================================================= */

// Decisión: delegación de eventos. Un solo listener en la rejilla atiende los clics de todas las tarjetas,
// también las que se crean al repintar (y no un listener por tarjeta, que habría que volver a poner cada vez).
rejilla.addEventListener('click', (evento) => {
  if (evento.target.closest('#btn-reintentar')) {
    cargarPeliculas();
    return;
  }
  const tarjeta = evento.target.closest('.movie-card');
  if (tarjeta) abrirModal(Number(tarjeta.dataset.id));
});

// Botón de guardar dentro del modal (también con delegación: el contenido del modal se repinta)
modalContenido.addEventListener('click', (evento) => {
  const boton = evento.target.closest('.btn-save');
  if (boton) cambiarFavorito(Number(boton.dataset.id));
});

// Decisión: evento input, porque salta con cada letra (también al pegar o borrar)
// (y no change, que solo salta al salir del campo).
buscador.addEventListener('input', () => {
  busqueda = buscador.value;
  pintar();
});

selectGenero.addEventListener('change', () => {
  genero = selectGenero.value;
  pintar();
});

selectOrden.addEventListener('change', () => {
  orden = selectOrden.value;
  pintar();
});

// Atajo de teclado: "/" lleva al buscador (como en YouTube o GitHub)
document.addEventListener('keydown', (evento) => {
  if (evento.key === '/' && document.activeElement !== buscador && !buscador.disabled) {
    evento.preventDefault(); // que no se escriba la "/" en el buscador
    buscador.focus();
  }
});

/* ---------- Arranque ---------- */

if (sesion) {
  pintarNavbar(sesion, 'index.html');
  if (puedeGuardar) favoritos = leerFavoritos(sesion);
  cargarPeliculas();
}
