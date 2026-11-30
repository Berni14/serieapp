/**
 * Vista de error (403 / 404).
 */
const MESSAGES = {
  403: { title: 'Acceso denegado', text: 'Tu rol no tiene permiso para ver esta página.' },
  404: { title: 'Página no encontrada', text: 'La página que buscas no existe.' },
};

export function ErrorView({ code }) {
  const { title, text } = MESSAGES[code] ?? MESSAGES[404];
  return `
    <section class="error-page text-center">
      <p class="error-code">${code}</p>
      <h1>${title}</h1>
      <p class="text-muted-app mb-4">${text}</p>
      <a class="btn btn-primary" href="#/">Volver al inicio</a>
    </section>`;
}
