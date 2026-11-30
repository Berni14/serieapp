/**
 * Controlador del panel de administración (solo rol admin).
 */
import { AdminView } from '../views/AdminView.js';

export default {
  render(outlet) {
    outlet.innerHTML = AdminView();
  },
};
