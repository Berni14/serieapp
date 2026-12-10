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
const btnVerMas = document.getElementById('btn-ver-mas');
const seccionNovedades = document.getElementById('novedades');
const rejillaNovedades = document.getElementById('rejilla-novedades');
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

// "Ver más": cuántas tarjetas se enseñan. Empieza en 20 y cada clic suma 20.
const POR_TANDA = 20;
let visibles = POR_TANDA;

// Solo el rol usuario puede guardar películas. El invitado tiene permisos mínimos
// y el admin solo gestiona; por eso a ellos no se les enseña el botón.
const puedeGuardar = sesion?.rol === ROLES.USUARIO;

/* =========================================================
   2. Cargar las películas de TMDB
   ========================================================= */

/** Pide una ruta de la API y devuelve el JSON. Lanza un error si la respuesta no es correcta. */
async function pedirAPI(ruta, parametros = '') {
  const url = `${API_URL}${ruta}?api_key=${API_KEY}&language=es-ES${parametros}`;
  // fetch lanza un TypeError cuando ni siquiera hay respuesta (sin internet, servidor caído…).
  // Decisión: traducirlo AQUÍ, porque así solo los fallos de red dicen "revisa tu conexión"
  // (y no en el catch de cargarPeliculas, donde cualquier error de programación también es un TypeError).
  let respuesta;
  try {
    respuesta = await fetch(url);
  } catch {
    throw new Error('No se ha podido conectar con TMDB. Revisa tu conexión a internet.');
  }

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
    // Decisión: Promise.all, porque las 4 peticiones no dependen unas de otras y así llegan a la vez
    // (y no una detrás de otra con cuatro await, que tardaría el cuádruple).
    const [datosGeneros, pagina1, pagina2, pagina3] = await Promise.all([
      pedirAPI('/genre/movie/list'),
      pedirAPI('/movie/now_playing', '&region=ES&page=1'),
      pedirAPI('/movie/now_playing', '&region=ES&page=2'),
      pedirAPI('/movie/now_playing', '&region=ES&page=3'),
    ]);

    // TMDB da los géneros como números (28, 12…). Se crea un objeto { 28: 'Acción', 12: 'Aventura', … }
    const nombresGeneros = {};
    datosGeneros.genres.forEach(({ id, name }) => {
      nombresGeneros[id] = name;
    });

    // Se juntan las tres páginas, se quitan las repetidas (TMDB a veces repite una película)
    // y se convierten al formato de la app. Si la página 3 no existe, TMDB da results: [] y no pasa nada.
    peliculas = [...pagina1.results, ...pagina2.results, ...pagina3.results]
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
    console.error(error); // para poder ver el detalle en la consola
    rejilla.innerHTML = mensajeHTML('No se han podido cargar las películas', escapeHTML(error.message),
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

/** Las 5 películas estrenadas más recientemente. */
function ultimasNovedades() {
  // Fecha de hoy en formato 'AAAA-MM-DD', igual que las fechas de TMDB, para poder compararlas como texto.
  const hoy = new Date().toISOString().slice(0, 10);

  // Decisión: quitar las que tienen fecha futura, porque "novedades" son las que YA se han estrenado
  // (y TMDB a veces mete en la cartelera alguna que se estrena dentro de unos días).
  // filter crea una copia, así que el sort no desordena `peliculas`.
  return peliculas
    .filter((peli) => peli.fecha && peli.fecha <= hoy)
    .sort((a, b) => b.fecha.localeCompare(a.fecha))
    .slice(0, 5);
}

function pintarNovedades() {
  rejillaNovedades.innerHTML = ultimasNovedades()
    .map((peli) => tarjetaHTML(peli, { guardada: estaGuardada(peli.id), puedeGuardar }))
    .join('');
  seccionNovedades.hidden = rejillaNovedades.innerHTML === '';
}

function pintar() {
  pintarNovedades(); // también aquí, para que el botón de guardar de Novedades se actualice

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

  // Cuántas se ven de verdad: `visibles`, salvo que la lista tenga menos.
  // El total es el de la lista filtrada (si buscas "batman", son las de batman y no las 57).
  const mostradas = Math.min(visibles, lista.length);
  contador.textContent = mostradas === lista.length
    ? `${lista.length} películas`
    : `Mostrando ${mostradas} de ${lista.length} películas`;

  // Filtro activo: el buscador y el desplegable de género se marcan cuando están filtrando.
  // Decisión: classList.toggle con un segundo argumento, porque pone la clase si es true y la quita si es false
  // (y no reescribir className, que borraría las clases de Bootstrap como form-select).
  selectGenero.classList.toggle('is-active', genero !== '');
  buscador.classList.toggle('is-active', texto !== '');

  // Decisión: slice para pintar solo las primeras `visibles`, porque devuelve una copia del trozo
  // (y no splice, que borraría las demás de la lista). Filtrar y ordenar se hace antes, sobre todas.
  rejilla.innerHTML = lista.length
    ? lista.slice(0, visibles).map((peli) => tarjetaHTML(peli, { guardada: estaGuardada(peli.id), puedeGuardar })).join('')
    : mensajeHTML('Ninguna película coincide', 'Prueba con otro título o con otro género.');

  // El botón "Ver más" solo aparece si quedan películas sin enseñar
  btnVerMas.hidden = visibles >= lista.length;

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
    const peli = peliculas.find((p) => p.id === id);
    if (!peli) return; // no debería pasar, pero así nunca se guarda un null
    favoritos = [...favoritos, peli];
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

// Novedades: igual que la rejilla, con delegación. Primero se mira si el clic es en el botón de guardar
// (y entonces solo se guarda); si no, se abre el modal de la tarjeta.
rejillaNovedades.addEventListener('click', (evento) => {
  const boton = evento.target.closest('.btn-save');
  if (boton) {
    cambiarFavorito(Number(boton.dataset.id));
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
// Al cambiar la búsqueda, el género o el orden se vuelve a empezar por las 20 primeras,
// porque es otra lista distinta.
buscador.addEventListener('input', () => {
  busqueda = buscador.value;
  visibles = POR_TANDA;
  pintar();
});

selectGenero.addEventListener('change', () => {
  genero = selectGenero.value;
  visibles = POR_TANDA;
  pintar();
});

selectOrden.addEventListener('change', () => {
  orden = selectOrden.value;
  visibles = POR_TANDA;
  pintar();
});

btnVerMas.addEventListener('click', () => {
  visibles += POR_TANDA;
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
