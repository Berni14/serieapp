/**
 * ADMINISTRACIÓN (admin.html). Solo para el rol admin.
 * El panel es decorativo: la API de TMDB no es nuestra y no se puede modificar.
 */
import { ROLES } from './config.js';
import { protegerPagina, pintarNavbar } from './comun.js';

const sesion = protegerPagina([ROLES.ADMIN]);

if (sesion) pintarNavbar(sesion, 'paginas/admin.html');
