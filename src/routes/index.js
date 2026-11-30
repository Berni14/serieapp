/**
 * Instancia única del router. Los controladores la importan para navegar:
 *   import { router } from '../routes/index.js';
 *   router.navigate('/cartelera');
 */
import { Router } from './Router.js';
import { routes, notFoundRoute } from './routes.js';
import { SessionModel } from '../models/SessionModel.js';

export const router = new Router({
  routes,
  notFound: notFoundRoute,
  outlet: document.getElementById('app'),
  getSession: () => SessionModel.get(),
});
