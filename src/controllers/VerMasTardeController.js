/**
 * Controlador de "Ver más tarde" (solo rol usuario).
 */
import { VerMasTardeView } from '../views/VerMasTardeView.js';

export default {
  render(outlet) {
    outlet.innerHTML = VerMasTardeView();
  },
};
