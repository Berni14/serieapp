# Estudio de diseño — paletas y tipografías

Criterios:
- Los pósters de TMDB son muy coloridos → un fondo oscuro o neutro les deja el protagonismo.
- Contraste mínimo **WCAG AA**: 4.5:1 para texto normal, 3:1 para texto grande o componentes.
- **Nada de degradados**: solo colores sólidos.
- La paleta se define como variables CSS en `global.css` y se mapea a Bootstrap (`--bs-primary`, etc.).

---

## Paletas

### Opción 1 — "Sala oscura" (oscura, clásica de cine)

| Rol | Color | Uso |
|---|---|---|
| Fondo | `#0F0F14` | Fondo general |
| Superficie | `#1A1A23` | Tarjetas, navbar, modales |
| Primario | `#C1272D` | Botones, enlaces activos (carmesí de butaca) |
| Acento | `#E0B04B` | Valoraciones, destacados (dorado) |
| Texto | `#F2F2F2` | Texto principal |
| Texto secundario | `#9A9AA8` | Fechas, metadatos |

Contraste: texto/fondo **17.07**, secundario/fondo **6.88**, dorado/fondo **9.54**, blanco sobre botón primario **5.84**.
Sensación: elegante y sobria, la más "de cine".

### Opción 2 — "Neón retro" (oscura, moderna)

| Rol | Color | Uso |
|---|---|---|
| Fondo | `#0B0A1A` | Fondo general |
| Superficie | `#17152E` | Tarjetas, navbar |
| Primario | `#FF3D8B` | Botones, activos (magenta) |
| Acento | `#2DE2E6` | Valoraciones, hover (cian) |
| Texto | `#EDEBFF` | Texto principal |
| Texto secundario | `#A9A6C9` | Metadatos |

Contraste: texto/fondo **16.72**, secundario/fondo **8.38**, magenta/fondo **5.87**, cian/fondo **12.24**.
Sensación: llamativa, estilo synthwave/autocine de los 80. Arriesga más.

### Opción 3 — "Palomitas" (clara)

| Rol | Color | Uso |
|---|---|---|
| Fondo | `#FFF8EE` | Fondo general (crema) |
| Superficie | `#FFFFFF` | Tarjetas |
| Primario | `#B3202A` | Botones (rojo) |
| Acento | `#1F3A5F` | Navbar, títulos (azul marino) |
| Texto | `#1E1E1E` | Texto principal |
| Texto secundario | `#5C5C5C` | Metadatos |

Contraste: texto/fondo **15.81**, secundario/fondo **6.34**, rojo/fondo **6.31**, blanco sobre rojo **6.65**, azul/fondo **10.89**.
Sensación: cálida y cercana, pero los pósters destacan menos que sobre fondo oscuro.

**Recomendación:** Opción 1. Es la que mejor encaja con una cartelera, deja brillar los pósters y el dorado sirve de forma natural para las puntuaciones.

---

## Tipografías (Google Fonts)

| Opción | Títulos | Texto | Carácter |
|---|---|---|---|
| A | **Bebas Neue** | **Inter** | Condensada en mayúsculas, como un cartel de cine; Inter es muy legible en interfaces |
| B | **Oswald** | **Roboto** | Similar a A pero con minúsculas y varios pesos; más versátil |
| C | **Playfair Display** | **Lato** | Serif elegante, estilo cine clásico / festival |
| D | **Montserrat** | **Open Sans** | Neutra y moderna, la más "app" |

**Recomendación:** Opción A con la paleta 1 (o con la 2). Bebas Neue solo para títulos y nombres de sección, nunca en párrafos: solo tiene mayúsculas y un peso.

---

## Decisión

- Paleta elegida: **Opción 2 — Neón retro**
- Tipografía elegida: **Opción A — Bebas Neue (títulos) + Inter (texto)**
- Texto sobre botones primarios: oscuro `#0B0A1A` sobre magenta (5.87:1).
- Implementado en `assets/css/global.css`. Colores añadidos al aplicar la paleta: `--color-surface-2: #221F42` (inputs, hover) y `--color-border: #2E2A55` (bordes).
