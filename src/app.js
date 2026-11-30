/**
 * Punto de entrada de la aplicación.
 * Solo conecta las piezas: no contiene lógica propia.
 */
import { router } from './routes/index.js';
import { updateNavbar } from './controllers/NavbarController.js';

router.afterEach(updateNavbar);
router.start();
