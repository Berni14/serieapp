/**
 * Vista provisional para páginas todavía no implementadas.
 * Se irá sustituyendo por la vista real de cada página.
 */
import { escapeHTML } from '../../utils/dom.js';

export function PlaceholderView({ title, text }) {
  return `
    <section class="placeholder-page">
      <h1>${escapeHTML(title)}</h1>
      <p class="text-muted-app">${escapeHTML(text)}</p>
    </section>`;
}
