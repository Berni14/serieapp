/**
 * Controlador de la cartelera.
 */
import { CarteleraView } from '../views/CarteleraView.js';

export default {
  render(outlet) {
    outlet.innerHTML = CarteleraView();
  },
};
