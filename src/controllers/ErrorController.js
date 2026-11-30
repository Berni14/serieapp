/**
 * Controlador de las páginas de error. El código llega por props desde la tabla de rutas.
 */
import { ErrorView } from '../views/ErrorView.js';

export default {
  render(outlet, { props }) {
    outlet.innerHTML = ErrorView({ code: props.code });
  },
};
