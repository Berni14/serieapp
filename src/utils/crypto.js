/**
 * Hash SHA-256 en hexadecimal con la Web Crypto API (navegador y Node).
 * Se usa para no guardar contraseñas en texto plano en localStorage.
 */
export async function sha256(text) {
  const data = new TextEncoder().encode(text);
  const buffer = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
