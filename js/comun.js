/**
 * COMÚN: lo que usan varias páginas.
 *  1. Sesión (quién ha entrado)
 *  2. Favoritos ("Ver más tarde") en localStorage
 *  3. Navbar
 *  4. HTML de la tarjeta de película
 */
import { ROLES } from "./config.js";

/* ---------- 0. Rutas ---------- */

// index.html está en la raíz y el resto de páginas en paginas/.
// Desde paginas/ hay que subir una carpeta ('../') para llegar a la raíz.
const RAIZ = location.pathname.includes("/paginas/") ? "../" : "";

/** Ruta a una página, escrita desde la raíz: ruta('paginas/login.html'). Funciona desde cualquier página. */
export const ruta = (archivo) => RAIZ + archivo;

/* ---------- 1. Sesión ---------- */

/** Devuelve la sesión guardada ({ usuario, nombre, rol }) o null si no hay (o no es válida). */
export function obtenerSesion() {
  // try/catch: si alguien ha tocado el localStorage a mano y el JSON está roto, JSON.parse lanza un error
  try {
    const sesion = JSON.parse(localStorage.getItem("sesion"));
    // Un rol que no existe se trata como "sin sesión" (si no, la página redirigiría a sí misma sin parar)
    return Object.values(ROLES).includes(sesion?.rol) ? sesion : null;
  } catch {
    return null;
  }
}

export function guardarSesion(sesion) {
  localStorage.setItem("sesion", JSON.stringify(sesion));
}

export function cerrarSesion() {
  localStorage.removeItem("sesion");
  location.href = ruta("paginas/login.html");
}

/**
 * Se llama al principio de cada página protegida.
 * Sin sesión → al login. Con un rol sin permiso → a la cartelera.
 * Devuelve la sesión si puede quedarse, o null si se le ha redirigido.
 */
export function protegerPagina(rolesPermitidos) {
  const sesion = obtenerSesion();
  if (!sesion) {
    location.replace(ruta("paginas/login.html"));
    return null;
  }
  if (!rolesPermitidos.includes(sesion.rol)) {
    location.replace(ruta("index.html"));
    return null;
  }
  return sesion;
}

/* ---------- 2. Favoritos ("Ver más tarde") ---------- */

// Decisión: una clave de localStorage por usuario, porque cada cuenta tiene su lista
// (y no una sola clave para todos, porque al cambiar de usuario se verían las películas del otro).
const claveFavoritos = (sesion) => `favoritos_${sesion.usuario}`;

/** Lista de películas guardadas. Si no hay nada guardado (o está roto), lista vacía: la app funciona igual. */
export function leerFavoritos(sesion) {
  try {
    const lista = JSON.parse(localStorage.getItem(claveFavoritos(sesion)));
    // Se quitan las entradas que no son películas (p. ej. un null guardado por un fallo antiguo):
    // si no, peli.id lanza un error y la cartelera del rol usuario no carga.
    return Array.isArray(lista)
      ? lista.filter(
          (peli) =>
            peli && typeof peli.id === "number" && Array.isArray(peli.generos),
        )
      : [];
  } catch {
    return [];
  }
}

export function guardarFavoritos(sesion, lista) {
  localStorage.setItem(claveFavoritos(sesion), JSON.stringify(lista));
}

/* ---------- 3. Navbar ---------- */

const ENLACES = [
  {
    archivo: "index.html",
    texto: "Cartelera",
    roles: [ROLES.INVITADO, ROLES.USUARIO, ROLES.ADMIN],
  },
  {
    archivo: "paginas/favoritos.html",
    texto: "Ver más tarde",
    roles: [ROLES.USUARIO],
  },
  {
    archivo: "paginas/admin.html",
    texto: "Administración",
    roles: [ROLES.ADMIN],
  },
];

/**
 * Pinta la navbar en <header id="navbar">.
 * Cada rol solo ve los enlaces de las páginas a las que puede entrar.
 * @param {object} sesion
 * @param {string} paginaActual  p. ej. 'paginas/favoritos.html', para marcar el enlace activo
 */
export function pintarNavbar(sesion, paginaActual) {
  const enlaces = ENLACES.filter((enlace) => enlace.roles.includes(sesion.rol))
    .map(({ archivo, texto }) => {
      const activo = archivo === paginaActual;
      return `
        <li class="nav-item">
          <a class="nav-link ${activo ? "active" : ""}" href="${ruta(archivo)}" ${activo ? 'aria-current="page"' : ""}>${texto}</a>
        </li>`;
    })
    .join("");

  document.getElementById("navbar").innerHTML = `
    <nav class="navbar navbar-expand-md" aria-label="Navegación principal">
      <div class="container">
        <a class="navbar-brand" href="${ruta("index.html")}">Cartelera</a>
        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#menu"
                aria-controls="menu" aria-expanded="false" aria-label="Abrir menú">
          <span class="navbar-toggler-icon"></span>
        </button>
        <div class="collapse navbar-collapse" id="menu">
          <ul class="navbar-nav me-auto">${enlaces}</ul>
          <div class="d-flex align-items-center gap-3 py-2 py-md-0">
            <span class="small text-muted-app">
              ${escapeHTML(sesion.nombre)} <span class="role-badge role-${sesion.rol}">${sesion.rol}</span>
            </span>
            <button type="button" class="btn btn-sm btn-outline-light btn-tema" id="btn-tema"></button>
            <button type="button" class="btn btn-sm btn-outline-light" id="btn-salir">
              ${sesion.rol === ROLES.INVITADO ? "Iniciar sesión" : "Cerrar sesión"}
            </button>
          </div>
        </div>
      </div>
    </nav>`;

  document.getElementById("btn-salir").addEventListener("click", cerrarSesion);

  const btnTema = document.getElementById("btn-tema");
  pintarBotonTema(btnTema);
  btnTema.addEventListener("click", () => {
    aplicarTema(temaActual() === "dark" ? "light" : "dark");
    pintarBotonTema(btnTema);
  });
}

/* ---------- 3b. Modo claro / oscuro ---------- */

// El tema se guarda en localStorage ('tema') y se aplica en <html data-bs-theme="...">.
// Cada HTML lo lee ya en el <head> con un script en línea, para que no haya un
// "parpadeo" en oscuro antes de que carguen los módulos.
const temaActual = () =>
  document.documentElement.dataset.bsTheme === "light" ? "light" : "dark";

function aplicarTema(tema) {
  document.documentElement.dataset.bsTheme = tema;
  localStorage.setItem("tema", tema);
}

const ICONO_SOL = `
  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
    <circle cx="12" cy="12" r="4"/>
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>
  </svg>`;
const ICONO_LUNA = `
  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">
    <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>
  </svg>`;

/** El botón enseña el modo al que se cambia: sol en oscuro, luna en claro. */
function pintarBotonTema(boton) {
  const oscuro = temaActual() === "dark";
  const etiqueta = oscuro ? "Cambiar a modo claro" : "Cambiar a modo oscuro";
  boton.innerHTML = oscuro ? ICONO_SOL : ICONO_LUNA;
  boton.setAttribute("aria-label", etiqueta);
  boton.title = etiqueta;
}

/* ---------- 4. Tarjeta de película ---------- */

/** Escapa el texto para meterlo en HTML sin que se interprete como etiquetas (p. ej. un título con "<"). */
export function escapeHTML(texto) {
  return String(texto ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/** 7.46 → '7.5'. Sin votos (0) → '—'. */
export const formatoNota = (nota) => (nota > 0 ? nota.toFixed(1) : "—");

const ICONO_GUARDAR = `
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
    <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1z"/>
  </svg>`;

/**
 * Botón de "Ver más tarde". `guardada` cambia el texto, aria-pressed y la clase is-saved (color).
 * @param {number} id
 * @param {boolean} guardada
 * @param {boolean} conTexto  false → solo icono (tarjeta) · true → icono y texto (modal)
 */
export function botonGuardarHTML(id, guardada, conTexto = false) {
  const etiqueta = guardada
    ? "Quitar de Ver más tarde"
    : "Guardar en Ver más tarde";

  return `
    <button type="button" class="btn-save" data-id="${id}"
            aria-pressed="${guardada}" aria-label="${etiqueta}" title="${etiqueta}">
      ${ICONO_GUARDAR}
      ${conTexto ? `<span>${guardada ? "Guardada" : "Ver más tarde"}</span>` : ""}
    </button>`;
}

/** Póster, o un recuadro con el título si la película no tiene imagen. */
export function posterHTML({ titulo, poster }, clase = "") {
  return poster
    ? `<img src="${poster}" alt="Póster de ${escapeHTML(titulo)}" class="${clase}" loading="lazy" width="342" height="513">`
    : `<div class="poster-fallback ${clase}"><span>${escapeHTML(titulo)}</span></div>`;
}

/**
 * HTML de una tarjeta, generado a partir de los datos de la película.
 * @param {object} peli
 * @param {{ guardada?: boolean, puedeGuardar?: boolean }} opciones
 */
export function tarjetaHTML(
  peli,
  { guardada = false, puedeGuardar = false } = {},
) {
  const { id, titulo, nota, fecha, generos } = peli;
  const anio = fecha ? fecha.slice(0, 4) : "Sin fecha";
  const textoGeneros = generos.slice(0, 2).join(", ") || "Sin género";

  // Decisión: el id va en data-id, porque así al pulsar se sabe qué película es leyendo dataset.id
  // (y no buscando por el título, que se puede repetir).
  return `
    <div class="col">
      <article class="movie-card" data-id="${id}">
        <div class="movie-card-poster">
          ${posterHTML(peli)}
          <span class="rating-badge movie-card-rating">★ ${formatoNota(nota)}</span>
          ${puedeGuardar ? botonGuardarHTML(id, guardada) : ""}
        </div>
        <div class="movie-card-body">
          <h3 class="movie-card-title">
            <button type="button" class="movie-card-open">${escapeHTML(titulo)}</button>
          </h3>
          <p class="movie-card-meta">${anio} · ${escapeHTML(textoGeneros)}</p>
        </div>
      </article>
    </div>`;
}

/** Recuadro centrado para los mensajes de carga, error y lista vacía. */
export function mensajeHTML(titulo, texto, extra = "") {
  return `
    <div class="col-12">
      <div class="state-box">
        <h2 class="state-box-title">${titulo}</h2>
        <p class="text-muted-app">${escapeHTML(texto)}</p>
        ${extra}
      </div>
    </div>`;
}
