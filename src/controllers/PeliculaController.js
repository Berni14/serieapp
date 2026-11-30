/**
 * Controlador del detalle de película. Recibe el id por la URL: #/pelicula/:id
 */
import { PeliculaView } from '../views/PeliculaView.js';

export default {
  render(outlet, { params }) {
    outlet.innerHTML = PeliculaView({ id: params.id });
  },
};
