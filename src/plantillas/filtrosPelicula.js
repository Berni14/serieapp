/**
 * Plantilla: filtros de películas.
 * Buscador, selector de orden y botones (chips) de género.
 */
import { escapeHTML, ICONS } from '../utils/utils.js';

/** Buscador y orden. Empiezan desactivados hasta que llegan las películas. */
export function filtrosPelicula({ sortOptions }) {
  return `
    <div class="browser-toolbar">
      <div class="search-field">
        ${ICONS.search}
        <input type="search" class="form-control" data-ref="search" placeholder="Buscar por título…"
               aria-label="Buscar por título" autocomplete="off" disabled>
        <kbd title="Pulsa / para buscar">/</kbd>
      </div>
      <select class="form-select" data-ref="sort" aria-label="Ordenar por" disabled>
        ${sortOptions.map(({ value, label }) => `<option value="${value}">${escapeHTML(label)}</option>`).join('')}
      </select>
    </div>

    <div class="genre-chips" data-ref="genres" role="group" aria-label="Filtrar por género"></div>`;
}

/**
 * Botones de género con su número de películas. El activo se marca después con classList.
 * @param {{ name: string, count: number }[]} genres
 */
export function chipsGenero(genres) {
  const chip = (value, label, count) => `
    <button type="button" class="chip" data-action="genre" data-genre="${escapeHTML(value)}" aria-pressed="false">
      ${escapeHTML(label)}${count ? ` <span class="chip-count">${count}</span>` : ''}
    </button>`;
  return chip('', 'Todos') + genres.map(({ name, count }) => chip(name, name, count)).join('');
}
