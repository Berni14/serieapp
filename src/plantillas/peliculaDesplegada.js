/**
 * Plantilla: película desplegada (ventana modal con el detalle).
 * modalPelicula() es el "marco" vacío, que se pinta una vez;
 * peliculaDesplegada() es el contenido de cada película.
 */
import { escapeHTML, formatDate, formatRating, formatRuntime, languageName } from '../utils/utils.js';
import { poster, botonGuardar } from './tarjetaPelicula.js';

export function modalPelicula() {
  return `
    <div class="modal fade" id="movie-modal" data-ref="modal" tabindex="-1"
         aria-labelledby="movie-modal-title" aria-hidden="true">
      <div class="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
        <div class="modal-content" data-ref="modal-content"></div>
      </div>
    </div>`;
}

/**
 * @param {object} movie
 * @param {{ saved?: boolean, canSave?: boolean }} opciones
 */
export function peliculaDesplegada(movie, { saved = false, canSave = false } = {}) {
  const { id, title, rating, votes, year, genres, overview, releaseDate, language, runtime } = movie;

  // Solo los datos que existen: si falta uno, no sale una fila vacía
  const facts = [
    ['Estreno', formatDate(releaseDate)],
    ['Duración', formatRuntime(runtime)],
    ['Idioma original', languageName(language)],
  ].filter(([, value]) => value);

  return `
    <div class="modal-header">
      <h2 class="modal-title movie-detail-title" id="movie-modal-title">${escapeHTML(title)}</h2>
      <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Cerrar"></button>
    </div>
    <div class="modal-body">
      <div class="row g-4">
        <div class="col-5 col-sm-4 mx-auto">
          ${poster({ title, poster: movie.posterLarge }, 'movie-detail-poster')}
        </div>
        <div class="col-sm-8">
          <p class="movie-detail-score">
            <span class="rating-badge movie-detail-rating">★ ${formatRating(rating)}</span>
            <span class="text-muted-app">${votes.toLocaleString('es-ES')} votos${year ? ` · ${year}` : ''}</span>
          </p>
          ${genres.length ? `<ul class="genre-tags" aria-label="Géneros">${genres.map((g) => `<li>${escapeHTML(g)}</li>`).join('')}</ul>` : ''}
          <p class="movie-detail-overview">${escapeHTML(overview)}</p>
          ${facts.length ? `<dl class="movie-detail-facts">${facts.map(([k, v]) => `<dt>${k}</dt><dd>${escapeHTML(v)}</dd>`).join('')}</dl>` : ''}
          ${canSave ? botonGuardar({ id, saved, withText: true }) : ''}
        </div>
      </div>
    </div>`;
}
