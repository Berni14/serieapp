/**
 * Controlador del login.
 * - Valida el formulario, autentica con UserModel y abre la sesión con SessionModel.
 * - Acceso como invitado.
 * - Rellenar con cuentas de prueba y mostrar/ocultar la contraseña.
 */
import { router } from '../routes/index.js';
import { HOME } from '../routes/routes.js';
import { SessionModel } from '../models/SessionModel.js';
import { UserModel } from '../models/UserModel.js';
import { DEMO_CREDENTIALS } from '../config/demoUsers.js';
import { LoginView, LoginErrorView } from '../views/LoginView.js';

let root = null;
let busy = false;

const $ = (ref) => root.querySelector(`[data-ref="${ref}"]`);

function showError(message) {
  $('alert').innerHTML = message ? LoginErrorView(message) : '';
}

function setBusy(value) {
  busy = value;
  $('submit').disabled = value;
  $('spinner').classList.toggle('d-none', !value);
  $('submit-text').textContent = value ? 'Entrando…' : 'Iniciar sesión';
}

/** Marca los campos vacíos. Devuelve true si el formulario es válido. */
function validate(form) {
  let valid = true;
  for (const input of form.querySelectorAll('input[required]')) {
    const empty = !input.value.trim();
    input.classList.toggle('is-invalid', empty);
    input.setAttribute('aria-invalid', String(empty));
    if (empty) valid = false;
  }
  if (!valid) form.querySelector('.is-invalid')?.focus();
  return valid;
}

async function onSubmit(event) {
  event.preventDefault();
  if (busy) return;

  const form = event.currentTarget;
  showError('');
  if (!validate(form)) return;

  setBusy(true);
  try {
    const user = await UserModel.authenticate(form.username.value, form.password.value);
    if (!user) {
      setBusy(false);
      showError('Usuario o contraseña incorrectos.');
      form.password.value = '';
      form.password.focus();
      return;
    }
    SessionModel.start(user);
    router.navigate(HOME);
  } catch (error) {
    console.error('[Login]', error);
    setBusy(false);
    showError('No se ha podido iniciar sesión. Inténtalo de nuevo.');
  }
}

function onInput(event) {
  // Quita el aviso de campo vacío al escribir
  if (event.target.matches('.is-invalid') && event.target.value.trim()) {
    event.target.classList.remove('is-invalid');
    event.target.setAttribute('aria-invalid', 'false');
  }
}

function onClick(event) {
  const button = event.target.closest('[data-action]');
  if (!button) return;

  switch (button.dataset.action) {
    case 'guest':
      SessionModel.startAsGuest();
      router.navigate(HOME);
      break;

    case 'toggle-password': {
      const input = root.querySelector('#login-password');
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      button.textContent = show ? 'Ocultar' : 'Mostrar';
      button.setAttribute('aria-pressed', String(show));
      break;
    }

    case 'fill': {
      const form = $('form');
      form.username.value = button.dataset.username;
      form.password.value = button.dataset.password;
      form.querySelectorAll('.is-invalid').forEach((i) => i.classList.remove('is-invalid'));
      showError('');
      $('submit').focus();
      break;
    }
  }
}

export default {
  render(outlet) {
    root = outlet;
    busy = false;
    outlet.innerHTML = LoginView({ demoCredentials: DEMO_CREDENTIALS });

    $('form').addEventListener('submit', onSubmit);
    $('form').addEventListener('input', onInput);
    outlet.addEventListener('click', onClick);

    outlet.querySelector('#login-username').focus();
  },

  destroy() {
    root?.removeEventListener('click', onClick);
    root = null;
  },
};
