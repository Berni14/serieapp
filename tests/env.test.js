/**
 * Tests del generador de configuración a partir de .env
 * Ejecutar desde la raíz del proyecto:  npm test
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { parseEnv, validateEnv, buildModule } from '../scripts/generate-env.js';

test('parseEnv: lee pares clave=valor', () => {
  assert.deepEqual(parseEnv('TMDB_API_KEY=abc123'), { TMDB_API_KEY: 'abc123' });
});

test('parseEnv: ignora comentarios y líneas vacías', () => {
  assert.deepEqual(parseEnv('# comentario\n\nA=1\n   \n# otro'), { A: '1' });
});

test('parseEnv: soporta saltos de línea de Windows', () => {
  assert.deepEqual(parseEnv('A=1\r\nB=2\r\n'), { A: '1', B: '2' });
});

test('parseEnv: quita comillas y espacios', () => {
  assert.deepEqual(parseEnv('A = "con espacios"\nB=\'simple\''), { A: 'con espacios', B: 'simple' });
});

test('parseEnv: quita comentarios al final si no hay comillas', () => {
  assert.deepEqual(parseEnv('A=valor # nota\nB="valor # dentro"'), { A: 'valor', B: 'valor # dentro' });
});

test('parseEnv: el valor puede contener "="', () => {
  assert.deepEqual(parseEnv('A=x=y'), { A: 'x=y' });
});

test('parseEnv: admite prefijo export', () => {
  assert.deepEqual(parseEnv('export A=1'), { A: '1' });
});

test('validateEnv: sin key da error', () => {
  assert.equal(validateEnv({}).length, 1);
  assert.equal(validateEnv({ TMDB_API_KEY: '' }).length, 1);
});

test('validateEnv: el valor de ejemplo da error', () => {
  assert.equal(validateEnv({ TMDB_API_KEY: 'TU_API_KEY_AQUI' }).length, 1);
});

test('validateEnv: key válida no da errores', () => {
  assert.deepEqual(validateEnv({ TMDB_API_KEY: 'abc123' }), []);
});

test('buildModule: solo exporta las variables obligatorias, escapadas', () => {
  const out = buildModule({ TMDB_API_KEY: 'a"b', OTRA: 'secreta' });
  assert.match(out, /TMDB_API_KEY: "a\\"b"/);
  assert.doesNotMatch(out, /OTRA/);
});
