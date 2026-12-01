/**
 * LOGIN (login.html)
 * Comprueba el usuario y la contraseña con la lista de config.js y guarda la sesión en localStorage.
 */
import { USUARIOS, ROLES } from './config.js';
import { obtenerSesion, guardarSesion, ruta } from './comun.js';

// Si ya hay sesión, no tiene sentido ver el login
if (obtenerSesion()) location.replace(ruta('index.html'));

const formulario = document.getElementById('form-login');
const error = document.getElementById('error-login');

formulario.addEventListener('submit', (evento) => {
  evento.preventDefault(); // que el formulario no recargue la página

  const usuario = formulario.usuario.value.trim();
  const password = formulario.password.value;

  if (!usuario || !password) {
    error.textContent = 'Escribe tu usuario y tu contraseña.';
    return;
  }

  const encontrado = USUARIOS.find((u) => u.usuario === usuario && u.password === password);
  if (!encontrado) {
    error.textContent = 'Usuario o contraseña incorrectos.';
    formulario.password.value = '';
    formulario.password.focus();
    return;
  }

  // En la sesión NO se guarda la contraseña: solo quién es y su rol
  guardarSesion({ usuario: encontrado.usuario, nombre: encontrado.nombre, rol: encontrado.rol });
  location.href = ruta('index.html');
});

document.getElementById('btn-invitado').addEventListener('click', () => {
  guardarSesion({ usuario: 'invitado', nombre: 'Invitado', rol: ROLES.INVITADO });
  location.href = ruta('index.html');
});
