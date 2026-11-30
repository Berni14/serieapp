/**
 * Genera src/config/env.js a partir de .env
 *
 * El navegador no puede leer un .env, así que este script (Node) lo convierte
 * en un módulo JS que la app sí puede importar.
 *
 * Uso:  npm run env
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, resolve } from 'node:path';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ENV_FILE = resolve(ROOT, '.env');
const OUT_FILE = resolve(ROOT, 'src/config/env.js');

/** Variables obligatorias. Solo estas pasan a env.js. */
export const REQUIRED = ['TMDB_API_KEY'];
const PLACEHOLDER = 'TU_API_KEY_AQUI';

/** Convierte el texto de un .env en un objeto { CLAVE: 'valor' }. */
export function parseEnv(text) {
  const vars = {};
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;

    const eq = line.indexOf('=');
    if (eq === -1) continue;

    const key = line.slice(0, eq).trim().replace(/^export\s+/, '');
    let value = line.slice(eq + 1).trim();

    const quoted = /^(['"]).*\1$/.test(value);
    if (quoted) {
      value = value.slice(1, -1);
    } else {
      value = value.replace(/\s+#.*$/, ''); // comentario al final de la línea
    }

    if (key) vars[key] = value;
  }
  return vars;
}

/** Devuelve la lista de errores (vacía si todo está bien). */
export function validateEnv(vars) {
  return REQUIRED.flatMap((key) => {
    if (!vars[key]) return [`Falta ${key} en .env`];
    if (vars[key] === PLACEHOLDER) return [`${key} todavía tiene el valor de ejemplo`];
    return [];
  });
}

/** Contenido del módulo generado. */
export function buildModule(vars) {
  const entries = REQUIRED.map((key) => `  ${key}: ${JSON.stringify(vars[key])},`).join('\n');
  return `// ARCHIVO GENERADO por \`npm run env\` a partir de .env — no editar a mano.
// Está en .gitignore: no se sube al repositorio.
export const ENV = Object.freeze({
${entries}
});
`;
}

function main() {
  let text;
  try {
    text = readFileSync(ENV_FILE, 'utf8');
  } catch {
    console.error('✖ No existe .env. Copia .env.example como .env y rellena tu API key.');
    process.exit(1);
  }

  const vars = parseEnv(text);
  const errors = validateEnv(vars);
  if (errors.length) {
    errors.forEach((e) => console.error('✖ ' + e));
    process.exit(1);
  }

  writeFileSync(OUT_FILE, buildModule(vars), 'utf8');
  console.log('✔ Generado src/config/env.js');
}

// Solo se ejecuta al lanzarlo directamente (no al importarlo desde los tests)
if (import.meta.url === pathToFileURL(process.argv[1]).href) main();
