/**
 * VER MÁS TARDE (favoritos.html). Solo para el rol usuario.
 * Las películas se leen de localStorage, así que siguen ahí al recargar o cambiar de página.
 */
import { ROLES } from './config.js';
import { protegerPagina, pintarNavbar, leerFavoritos, guardarFavoritos, tarjetaHTML, mensajeHTML, formatoNota, ruta } from './comun.js';

const sesion = protegerPagina([ROLES.USUARIO]);

const resumen = document.getElementById('resumen');
const rejilla = document.getElementById('rejilla');

// Estado: las películas guardadas
let favoritos = [];

/** Pinta el resumen (cuántas y nota media) y las tarjetas a partir del estado. */
function pintar() {
  if (favoritos.length === 0) {
    resumen.innerHTML = '';
    rejilla.innerHTML = mensajeHTML('Todavía no has guardado ninguna película',
      'Pulsa el marcador de una tarjeta en la cartelera para guardarla aquí.',
      `<a class="btn btn-primary" href="${ruta('index.html')}">Ir a la cartelera</a>`);
    return;
  }

  // La media solo cuenta las que tienen nota (las que aún no tienen votos salen con 0 y la bajarían).
  const conNota = favoritos.filter((peli) => peli.nota > 0);
  // Decisión: reduce, porque suma todas las notas en un solo valor
  // (y no un bucle for con una variable acumuladora fuera).
  const suma = conNota.reduce((total, peli) => total + peli.nota, 0);
  const media = conNota.length ? suma / conNota.length : 0;

  resumen.innerHTML = `
    <dl class="watchlist-stats">
      <div class="watchlist-stat">
        <dt>${favoritos.length === 1 ? 'Película guardada' : 'Películas guardadas'}</dt>
        <dd>${favoritos.length}</dd>
      </div>
      <div class="watchlist-stat">
        <dt>Puntuación media</dt>
        <dd><span class="watchlist-star">★</span> ${formatoNota(media)}</dd>
      </div>
    </dl>`;

  rejilla.innerHTML = favoritos
    .map((peli) => tarjetaHTML(peli, { guardada: true, puedeGuardar: true }))
    .join('');
}

// Delegación: un listener en la rejilla para todos los botones de quitar
rejilla.addEventListener('click', (evento) => {
  const boton = evento.target.closest('.btn-save');
  if (!boton) return;
  const id = Number(boton.dataset.id);
  favoritos = favoritos.filter((peli) => peli.id !== id);
  guardarFavoritos(sesion, favoritos);
  pintar();
});

if (sesion) {
  pintarNavbar(sesion, 'paginas/favoritos.html');
  favoritos = leerFavoritos(sesion);
  pintar();
}
