/**
 * Tests de UserModel y SessionModel (con un localStorage simulado).
 * Ejecutar desde la raíz del proyecto:  npm test
 */
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

// localStorage en memoria para Node
const memory = new Map();
globalThis.localStorage = {
  getItem: (k) => (memory.has(k) ? memory.get(k) : null),
  setItem: (k, v) => memory.set(k, String(v)),
  removeItem: (k) => memory.delete(k),
  clear: () => memory.clear(),
};

const { UserModel } = await import('../src/models/UserModel.js');
const { SessionModel } = await import('../src/models/SessionModel.js');
const { sha256 } = await import('../src/utils/crypto.js');
const { DEMO_CREDENTIALS } = await import('../src/config/demoUsers.js');
const { ROLES } = await import('../src/config/roles.js');

beforeEach(() => memory.clear());

/* ---------- crypto ---------- */

test('sha256: hash conocido', async () => {
  assert.equal(await sha256('abc'), 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
});

test('las credenciales de prueba coinciden con los hashes guardados', async () => {
  for (const { username, password, role } of DEMO_CREDENTIALS) {
    const user = await UserModel.authenticate(username, password);
    assert.deepEqual(user && user.role, role, username);
  }
});

/* ---------- UserModel ---------- */

test('getAll: carga los usuarios de demostración la primera vez', () => {
  assert.equal(UserModel.getAll().length, 2);
  assert.ok(memory.has('cartelera_users'));
});

test('getAll: datos corruptos se reemplazan por los de demostración', () => {
  memory.set('cartelera_users', '{no es json');
  assert.equal(UserModel.getAll().length, 2);
  memory.set('cartelera_users', JSON.stringify([{ username: 'x' }]));
  assert.equal(UserModel.getAll().length, 2);
});

test('authenticate: credenciales correctas devuelven el usuario sin hash', async () => {
  const user = await UserModel.authenticate('usuario', 'usuario123');
  assert.deepEqual(user, { username: 'usuario', name: 'Usuario Demo', role: ROLES.USER });
  assert.equal('passwordHash' in user, false);
});

test('authenticate: ignora mayúsculas y espacios en el usuario', async () => {
  const user = await UserModel.authenticate('  ADMIN ', 'admin123');
  assert.equal(user?.role, ROLES.ADMIN);
});

test('authenticate: la contraseña distingue mayúsculas', async () => {
  assert.equal(await UserModel.authenticate('admin', 'ADMIN123'), null);
});

test('authenticate: contraseña incorrecta, usuario inexistente o vacíos devuelven null', async () => {
  assert.equal(await UserModel.authenticate('usuario', 'mal'), null);
  assert.equal(await UserModel.authenticate('nadie', 'usuario123'), null);
  assert.equal(await UserModel.authenticate('', 'usuario123'), null);
  assert.equal(await UserModel.authenticate('usuario', ''), null);
  assert.equal(await UserModel.authenticate(undefined, undefined), null);
});

test('no se guarda ninguna contraseña en texto plano', () => {
  UserModel.getAll();
  const raw = memory.get('cartelera_users');
  for (const { password } of DEMO_CREDENTIALS) assert.equal(raw.includes(password), false);
});

/* ---------- SessionModel ---------- */

test('SessionModel: start / get / clear', () => {
  assert.equal(SessionModel.get(), null);
  SessionModel.start({ username: 'usuario', name: 'Usuario Demo', role: ROLES.USER });
  assert.equal(SessionModel.get().role, ROLES.USER);
  SessionModel.clear();
  assert.equal(SessionModel.get(), null);
});

test('SessionModel: invitado', () => {
  SessionModel.startAsGuest();
  assert.equal(SessionModel.get().role, ROLES.GUEST);
});

test('SessionModel: rol inventado en localStorage se descarta', () => {
  memory.set('cartelera_session', JSON.stringify({ username: 'x', name: 'x', role: 'superadmin' }));
  assert.equal(SessionModel.get(), null);
  assert.equal(memory.has('cartelera_session'), false);
});

test('SessionModel: start con datos no válidos lanza error', () => {
  assert.throws(() => SessionModel.start({ username: 'x', name: 'x', role: 'root' }));
});
