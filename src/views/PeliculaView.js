/**
 * Vista del detalle de una película (provisional).
 */
import { PlaceholderView } from './components/PlaceholderView.js';

export function PeliculaView({ id }) {
  return PlaceholderView({
    title: 'Detalle de película',
    text: `Aquí irá la ficha de la película con id ${id}.`,
  });
}
