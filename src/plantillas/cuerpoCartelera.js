/**
 * Plantilla: cuerpo de las páginas.
 * - cuerpoCartelera(): estructura de cartelera y catálogo (cabecera, filtros, rejilla y modal).
 * - Estados de la rejilla: error, sin resultados, aviso para invitados.
 * - cuerpoVerMasTarde(): página "Ver más tarde" (resumen, rejilla, lista vacía).
 * - paginaMensaje(): páginas sencillas de texto (403, 404, admin).
 */
import { escapeHTML, formatRating, ICONS } from '../utils/utils.js';
import { filtrosPelicula } from './filtrosPelicula.js';
import { modalPelicula } from './peliculaDesplegada.js';

/**
 * Estructura de la página. Se pinta una sola vez; luego el controlador rellena cada zona (data-ref).
 * @param {{ eyebrow: string, title: string, subtitle: string, sortOptions: {value,label}[] }} datos
 */
export function cuerpoCartelera({ eyebrow, title, subtitle, sortOptions }) {
  return `
    <section class="movie-browser">
      ${cabecera({ eyebrow, title, subtitle })}
      ${filtrosPelicula({ sortOptions })}
      <div data-ref="notice"></div>
      <p class="results-count" data-ref="count" aria-live="polite"></p>

      <div class="row row-cols-2 row-cols-sm-3 row-cols-md-4 row-cols-xl-5 g-3 g-lg-4"
           data-ref="grid" aria-busy="true"></div>

      ${modalPelicula()}
    </section>`;
}

function cabecera({ eyebrow, title, subtitle }) {
  return `
    <header class="page-header">
      <p class="page-eyebrow">${escapeHTML(eyebrow)}</p>
      <h1 class="page-title">${escapeHTML(title)}</h1>
      <p class="page-subtitle">${escapeHTML(subtitle)}</p>
    </header>`;
}

/** "Mostrando 12 de 100 películas" */
export function textoResultados(shown, total) {
  return shown === total ? `${total} películas` : `Mostrando ${shown} de ${total} películas`;
}

export function estadoError(message) {
  return `
    <div class="col-12">
      <div class="state-box" role="alert">
        ${ICONS.film}
        <h2 class="state-box-title">No se han podido cargar las películas</h2>
        <p class="text-muted-app">${escapeHTML(message)}</p>
        <button type="button" class="btn btn-primary" data-action="retry">Reintentar</button>
      </div>
    </div>`;
}

export function estadoVacio() {
  return `
    <div class="col-12">
      <div class="state-box">
        ${ICONS.film}
        <h2 class="state-box-title">Ninguna película coincide</h2>
        <p class="text-muted-app">Prueba con otro título o quita el filtro de género.</p>
        <button type="button" class="btn btn-outline-light" data-action="clear-filters">Quitar filtros</button>
      </div>
    </div>`;
}

/** Aviso cuando un invitado intenta guardar una película. */
export function avisoInvitado() {
  return `
    <div class="alert alert-app alert-dismissible fade show" role="status">
      Para guardar películas en <strong>Ver más tarde</strong> tienes que iniciar sesión.
      <button type="button" class="btn btn-sm btn-primary ms-2" data-action="login">Iniciar sesión</button>
      <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Cerrar aviso"></button>
    </div>`;
}

/* ---------- Ver más tarde ---------- */

/** Estructura de la página "Ver más tarde". El controlador rellena el resumen y la rejilla. */
export function cuerpoVerMasTarde() {
  return `
    <section class="watchlist">
      ${cabecera({
        eyebrow: 'Tu lista',
        title: 'Ver más tarde',
        subtitle: 'Las películas que has guardado. Pulsa el marcador de una tarjeta para quitarla.',
      })}
      <div data-ref="summary" aria-live="polite"></div>

      <div class="row row-cols-2 row-cols-sm-3 row-cols-md-4 row-cols-xl-5 g-3 g-lg-4" data-ref="grid"></div>

      ${modalPelicula()}
    </section>`;
}

/**
 * Cuántas películas hay guardadas y su puntuación media.
 * @param {{ count: number, average: number }} datos
 */
export function resumenGuardadas({ count, average }) {
  if (!count) return '';
  return `
    <dl class="watchlist-stats">
      <div class="watchlist-stat">
        <dt>${count === 1 ? 'Película guardada' : 'Películas guardadas'}</dt>
        <dd>${count}</dd>
      </div>
      <div class="watchlist-stat">
        <dt>Puntuación media</dt>
        <dd><span class="watchlist-star" aria-hidden="true">★</span> ${formatRating(average)}</dd>
      </div>
    </dl>`;
}

/** Mensaje cuando no hay ninguna película guardada, con enlaces para ir a buscar alguna. */
export function estadoSinGuardadas() {
  return `
    <div class="col-12">
      <div class="state-box">
        ${ICONS.film}
        <h2 class="state-box-title">Todavía no has guardado ninguna película</h2>
        <p class="text-muted-app">Pulsa el marcador de una tarjeta para guardarla aquí y verla más tarde.</p>
        <div class="d-flex flex-wrap justify-content-center gap-2">
          <a class="btn btn-primary" href="#/cartelera">Ver la cartelera</a>
          <a class="btn btn-outline-light" href="#/catalogo">Explorar el catálogo</a>
        </div>
      </div>
    </div>`;
}

/**
 * Página sencilla con un mensaje.
 * @param {{ code?: number, title: string, text: string, link?: boolean }} datos
 *   code: número grande encima (403, 404) · link: botón "Volver al inicio"
 */
export function paginaMensaje({ code, title, text, link = false }) {
  return `
    <section class="message-page ${code ? 'text-center' : ''}">
      ${code ? `<p class="error-code">${code}</p>` : ''}
      <h1>${escapeHTML(title)}</h1>
      <p class="text-muted-app mb-4">${escapeHTML(text)}</p>
      ${link ? '<a class="btn btn-primary" href="#/">Volver al inicio</a>' : ''}
    </section>`;
}
