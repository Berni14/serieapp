/**
 * Tabla de rutas de la aplicación.
 *
 * Propiedades de cada ruta:
 *  - path        Ruta hash. Admite parámetros: '/pelicula/:id'
 *  - title       Título de la pestaña
 *  - load        Import dinámico del controlador (se carga solo al visitar la ruta)
 *  - css         Nombre del CSS en assets/css/pages/ (sin .css)
 *  - roles       Roles con acceso. Sin `roles` = ruta pública
 *  - publicOnly  Solo sin sesión (p. ej. login). Con sesión redirige a la home
 *  - hideNavbar  Oculta la barra de navegación
 *  - nav         Texto del enlace en la navbar (si no hay, no sale en el menú)
 *  - props       Datos fijos que se pasan al controlador
 *  - redirect    Función (session) => path. La ruta solo redirige
 */
import { ROLES, ALL_ROLES } from '../config/roles.js';

export const HOME = '/cartelera';
export const LOGIN = '/login';
export const FORBIDDEN = '/403';

export const routes = [
  {
    path: '/',
    redirect: (session) => (session ? HOME : LOGIN),
  },
  {
    path: LOGIN,
    title: 'Iniciar sesión',
    publicOnly: true,
    hideNavbar: true,
    css: 'login',
    load: () => import('../controllers/LoginController.js'),
  },
  {
    path: '/cartelera',
    title: 'Cartelera',
    roles: ALL_ROLES,
    nav: 'Cartelera',
    css: 'cartelera',
    load: () => import('../controllers/CarteleraController.js'),
  },
  {
    path: '/catalogo',
    title: 'Catálogo',
    roles: ALL_ROLES,
    nav: 'Catálogo',
    css: 'catalogo',
    load: () => import('../controllers/CatalogoController.js'),
  },
  {
    path: '/pelicula/:id',
    title: 'Película',
    roles: ALL_ROLES,
    css: 'pelicula',
    load: () => import('../controllers/PeliculaController.js'),
  },
  {
    path: '/ver-mas-tarde',
    title: 'Ver más tarde',
    roles: [ROLES.USER],
    nav: 'Ver más tarde',
    css: 'ver-mas-tarde',
    load: () => import('../controllers/VerMasTardeController.js'),
  },
  {
    path: '/admin',
    title: 'Administración',
    roles: [ROLES.ADMIN],
    nav: 'Administración',
    css: 'admin',
    load: () => import('../controllers/AdminController.js'),
  },
  {
    path: FORBIDDEN,
    title: 'Acceso denegado',
    css: 'error',
    props: { code: 403 },
    load: () => import('../controllers/ErrorController.js'),
  },
];

export const notFoundRoute = {
  path: '*',
  title: 'Página no encontrada',
  css: 'error',
  props: { code: 404 },
  load: () => import('../controllers/ErrorController.js'),
};
