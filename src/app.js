/**
 * Punto de entrada de la aplicación.
 * Solo conecta las piezas: no contiene lógica propia.
 */
import { startRouter } from './rutas.js';
import { paginas, pintarNav, pintarFooter } from './controlador.js';

pintarFooter();
startRouter({
  pages: paginas,
  outlet: document.getElementById('app'),
  afterEach: pintarNav,
});
