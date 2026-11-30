/**
 * Herramientas que usan las plantillas: escapar HTML, dar formato a los datos e iconos.
 */

/** Escapa texto para insertarlo de forma segura dentro de HTML. */
export function escapeHTML(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/** '2024-05-10' → '10 de mayo de 2024'. Vacío si no hay fecha. */
export function formatDate(isoDate) {
  const [year, month, day] = String(isoDate ?? '').split('-').map(Number);
  if (!year) return '';
  // Se crea con números (hora local) y no con el texto, que JS interpreta en UTC y podría cambiar el día
  return new Date(year, (month || 1) - 1, day || 1).toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

let languageNames = null;

/** Código de idioma → nombre en español: 'en' → 'Inglés'. */
export function languageName(code) {
  if (!code) return '';
  try {
    languageNames ??= new Intl.DisplayNames(['es'], { type: 'language' });
    const name = languageNames.of(code);
    return name.charAt(0).toUpperCase() + name.slice(1);
  } catch {
    return code.toUpperCase();
  }
}

/** 7.46 → '7.5'. Sin votos (0) → '—'. */
export const formatRating = (rating) => (rating > 0 ? rating.toFixed(1) : '—');

/** 139 → '2 h 19 min'. Vacío si no se sabe. */
export function formatRuntime(minutes) {
  if (!minutes) return '';
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return hours ? `${hours} h${rest ? ` ${rest} min` : ''}` : `${rest} min`;
}

/** Iconos SVG en línea (decorativos: aria-hidden). Toman el color del texto (currentColor). */
const svg = (path, size = 18) =>
  `<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true" focusable="false">${path}</svg>`;

export const ICONS = Object.freeze({
  bookmark: svg('<path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1z"/>'),
  search: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>'),
  film: svg('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4"/>', 40),
});
