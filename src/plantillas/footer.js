/**
 * Plantilla: pie de página. Se pinta una sola vez al abrir la app.
 */
export function footer() {
  return `
    <div class="container app-footer-inner">
      <p class="mb-1"><span class="app-footer-brand">Cartelera</span> · Proyecto final DWEC + DIW</p>
      <p class="mb-0 small">
        Datos e imágenes de <a href="https://www.themoviedb.org/" target="_blank" rel="noopener">TMDB</a>.
        Este producto usa la API de TMDB, pero no está avalado ni certificado por TMDB.
      </p>
    </div>`;
}
