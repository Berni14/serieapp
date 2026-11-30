/**
 * Controlador del catálogo.
 */
import { CatalogoView } from '../views/CatalogoView.js';

export default {
  render(outlet) {
    outlet.innerHTML = CatalogoView();
  },
};
