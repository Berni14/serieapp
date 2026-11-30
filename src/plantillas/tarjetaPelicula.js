/**
 * Plantilla: tarjeta de película.
 * También el botón "Ver más tarde", el póster y las tarjetas grises de carga,
 * que se reutilizan en peliculaDesplegada.js y cuerpoCartelera.js.
 */
import { escapeHTML, formatRating, ICONS } from '../utils/utils.js';

/** Textos del botón según si la película está guardada. El controlador los usa para actualizarlo. */
export function textoGuardar(saved) {
  return saved
    ? { label: 'Quitar de Ver más tarde', text: 'Guardada' }
    : { label: 'Guardar en Ver más tarde', text: 'Ver más tarde' };
}

/**
 * Botón para guardar o quitar de "Ver más tarde".
 * @param {{ id: number, saved: boolean, withText?: boolean }} datos
 *   withText: false → solo icono (tarjeta) · true → icono y texto (modal)
 */
export function botonGuardar({ id, saved, withText = false }) {
  const { label, text } = textoGuardar(saved);
  return `
    <button type="button" class="btn-save ${saved ? 'is-saved' : ''}"
            data-action="toggle-save" data-id="${escapeHTML(id)}"
            aria-pressed="${saved}" aria-label="${label}" title="${label}">
      ${ICONS.bookmark}
      ${withText ? `<span class="btn-save-text">${text}</span>` : ''}
    </button>`;
}

/** Póster, o un recuadro con el título si la película no tiene imagen. */
export function poster({ title, poster: src }, className = '') {
  return src
    ? `<img src="${escapeHTML(src)}" alt="Póster de ${escapeHTML(title)}" class="${className}"
            loading="lazy" width="342" height="513">`
    : `<div class="poster-fallback ${className}" role="img" aria-label="${escapeHTML(title)} (sin póster)">
         <span>${escapeHTML(title)}</span>
       </div>`;
}

/**
 * Tarjeta de una película.
 * @param {object} movie  Película en el formato de la app (ver toMovie en modelo.js)
 * @param {{ saved?: boolean, canSave?: boolean }} opciones
 */
export function tarjetaPelicula(movie, { saved = false, canSave = false } = {}) {
  const { id, title, rating, year, genres } = movie;
  const meta = [year ?? 'Sin fecha', genres.slice(0, 2).join(', ') || 'Sin género'];

  // Decisión: el id va en data-id, porque así el controlador sabe qué película se ha pulsado
  // leyendo card.dataset.id (y no buscando por el título, que se puede repetir).
  return `
    <div class="col">
      <article class="movie-card" data-id="${escapeHTML(id)}">
        <div class="movie-card-poster">
          ${poster(movie)}
          <span class="rating-badge movie-card-rating" aria-label="Puntuación ${formatRating(rating)}">★ ${formatRating(rating)}</span>
          ${canSave ? botonGuardar({ id, saved }) : ''}
        </div>
        <div class="movie-card-body">
          <h3 class="movie-card-title">
            <button type="button" class="movie-card-open">${escapeHTML(title)}</button>
          </h3>
          <p class="movie-card-meta">${meta.map(escapeHTML).join(' · ')}</p>
        </div>
      </article>
    </div>`;
}

/** Tarjetas grises que ocupan el sitio mientras cargan los datos. */
export function tarjetasCargando(count = 10) {
  const card = `
    <div class="col" aria-hidden="true">
      <div class="movie-card movie-card-skeleton">
        <div class="skeleton skeleton-poster"></div>
        <div class="skeleton skeleton-line"></div>
        <div class="skeleton skeleton-line short"></div>
      </div>
    </div>`;
  return card.repeat(count);
}
