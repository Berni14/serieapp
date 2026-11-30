/**
 * Tests del router y los guards.
 * Ejecutar desde la raíz del proyecto:  npm test
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { matchPath, pathFromHash } from '../src/routes/Router.js';
import { canAccess } from '../src/routes/guards.js';
import { routes, HOME, LOGIN, FORBIDDEN } from '../src/routes/routes.js';
import { ROLES } from '../src/config/roles.js';

const route = (path) => routes.find((r) => r.path === path);
const as = (role) => ({ username: 'test', name: 'Test', role });

/* ---------- matchPath ---------- */

test('matchPath: ruta fija coincide', () => {
  assert.deepEqual(matchPath('/cartelera', '/cartelera'), {});
});

test('matchPath: ruta distinta no coincide', () => {
  assert.equal(matchPath('/cartelera', '/catalogo'), null);
});

test('matchPath: extrae parámetros', () => {
  assert.deepEqual(matchPath('/pelicula/:id', '/pelicula/550'), { id: '550' });
});

test('matchPath: distinto número de segmentos no coincide', () => {
  assert.equal(matchPath('/pelicula/:id', '/pelicula'), null);
  assert.equal(matchPath('/pelicula/:id', '/pelicula/1/extra'), null);
});

test('matchPath: decodifica parámetros', () => {
  assert.deepEqual(matchPath('/pelicula/:id', '/pelicula/a%20b'), { id: 'a b' });
});

test('matchPath: codificación % inválida no rompe la app', () => {
  assert.equal(matchPath('/pelicula/:id', '/pelicula/%E0%A4%A'), null);
});

test('matchPath: tolera barra final', () => {
  assert.deepEqual(matchPath('/cartelera', '/cartelera/'), {});
});

/* ---------- pathFromHash ---------- */

test('pathFromHash: quita # y query string', () => {
  assert.equal(pathFromHash('#/catalogo?page=2'), '/catalogo');
});

test('pathFromHash: hash vacío o sin barra', () => {
  assert.equal(pathFromHash(''), '/');
  assert.equal(pathFromHash('#catalogo'), '/catalogo');
});

/* ---------- guards: sin sesión ---------- */

test('guards: sin sesión se puede entrar al login', () => {
  assert.deepEqual(canAccess(route(LOGIN), null), { allowed: true });
});

test('guards: sin sesión, rutas protegidas redirigen al login', () => {
  for (const path of ['/cartelera', '/catalogo', '/pelicula/:id', '/ver-mas-tarde', '/admin']) {
    assert.deepEqual(canAccess(route(path), null), { allowed: false, redirect: LOGIN }, path);
  }
});

test('guards: la página 403 es pública', () => {
  assert.deepEqual(canAccess(route(FORBIDDEN), null), { allowed: true });
});

/* ---------- guards: con sesión ---------- */

test('guards: con sesión, el login redirige a la home', () => {
  for (const role of Object.values(ROLES)) {
    assert.deepEqual(canAccess(route(LOGIN), as(role)), { allowed: false, redirect: HOME }, role);
  }
});

test('guards: todos los roles ven cartelera, catálogo y detalle', () => {
  for (const role of Object.values(ROLES)) {
    for (const path of ['/cartelera', '/catalogo', '/pelicula/:id']) {
      assert.deepEqual(canAccess(route(path), as(role)), { allowed: true }, `${role} ${path}`);
    }
  }
});

test('guards: "Ver más tarde" solo para usuario', () => {
  assert.deepEqual(canAccess(route('/ver-mas-tarde'), as(ROLES.USER)), { allowed: true });
  assert.deepEqual(canAccess(route('/ver-mas-tarde'), as(ROLES.GUEST)), { allowed: false, redirect: FORBIDDEN });
  assert.deepEqual(canAccess(route('/ver-mas-tarde'), as(ROLES.ADMIN)), { allowed: false, redirect: FORBIDDEN });
});

test('guards: panel admin solo para admin', () => {
  assert.deepEqual(canAccess(route('/admin'), as(ROLES.ADMIN)), { allowed: true });
  assert.deepEqual(canAccess(route('/admin'), as(ROLES.USER)), { allowed: false, redirect: FORBIDDEN });
  assert.deepEqual(canAccess(route('/admin'), as(ROLES.GUEST)), { allowed: false, redirect: FORBIDDEN });
});

/* ---------- redirección raíz ---------- */

test('ruta raíz: sin sesión va al login, con sesión a la home', () => {
  assert.equal(route('/').redirect(null), LOGIN);
  assert.equal(route('/').redirect(as(ROLES.GUEST)), HOME);
});
