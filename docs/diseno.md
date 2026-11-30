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

## Paletas de referencia: plataformas de streaming

Colores aproximados a partir de la imagen pública de cada marca (no son guías oficiales). Donde el original usa degradados, se ha elegido un color sólido. Los marcados como *derivado* no son de la marca: se han ajustado para cumplir el contraste.

Contraste: ≥ 7 AAA · ≥ 4.5 AA · ≥ 3 solo texto grande o componentes · < 3 no cumple.

| Rol | Netflix | Disney+ | HBO Max (morado 2020-23) | Prime Video |
|---|---|---|---|---|
| Fondo | `#141414` | `#040714` | `#0A0512` | `#0F171E` |
| Superficie | `#232323` | `#1A1D29` | `#1C1130` | `#1B2530` |
| Primario | `#E50914` | `#0063E5` | `#991EEB` | `#00A8E1` |
| Acento | `#46D369` | `#02E7F5` | `#C9A4FF` *(derivado)* | `#FF9900` |
| Texto | `#FFFFFF` | `#F9F9F9` | `#FFFFFF` | `#FFFFFF` |
| Texto secundario | `#B3B3B3` | `#CACACA` | `#B7AEC9` | `#8197A4` |

| Contraste | Netflix | Disney+ | HBO Max | Prime Video |
|---|---|---|---|---|
| Texto / fondo | 18.42 | 19.08 | 20.13 | 18.08 |
| Secundario / fondo | 8.79 | 12.25 | 9.50 | 5.94 |
| Acento / fondo | 9.46 | 13.15 | 9.81 | 8.44 |
| Primario / fondo | 3.84 ⚠️ | 3.75 ⚠️ | 3.58 ⚠️ | 6.62 |
| Blanco / primario | 4.79 | 5.36 | 5.62 | 2.73 ❌ |

Conclusiones:
- En Netflix, Disney+ y HBO Max el primario **no vale para texto normal sobre el fondo** (< 4.5). Solo vale para botones, iconos, bordes o títulos grandes.
- En Prime Video el **blanco sobre el azul no cumple**: los botones primarios llevan texto oscuro (`#0F171E`, 6.62).
- Todas son oscuras: confirma que en streaming el fondo oscuro deja el protagonismo a los pósters.
- ⚠️ El enunciado exige una **identidad visual propia**. Copiar una de estas tal cual hace que la app parezca un clon. Sirven como referencia para tomar ideas (contraste de fondos, un solo color fuerte, acento para las puntuaciones), no como paleta final.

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

- Paleta elegida: **Noche de estreno**, mezcla propia (sustituye a Neón retro, que fue la primera elección).
  - **Base de Disney+:** fondo azul noche `#040714` y superficie `#1A1D29`. Un azul tan oscuro se lee como "noche" y deja que los pósters destaquen, como en las plataformas de streaming.
  - **Acentos propios, cálidos:** coral `#FF6F59` para botones y elementos activos, y amarillo `#FFD166` para las puntuaciones y el foco. Lo cálido sobre lo frío es un contraste de complementarios (como las luces de la marquesina de un cine en la noche) y no es el color de ninguna de las plataformas (rojo de Netflix, azul de Disney+, morado de HBO Max, azul/naranja de Prime Video).
  - Derivados: `--color-surface-2: #262A3B` (inputs, hover), `--color-border: #33384D`, `--color-primary-hover: #FF8A78` y `--color-primary-active: #E85A45`.

| Rol | Color | Contraste |
|---|---|---|
| Fondo | `#040714` | — |
| Superficie | `#1A1D29` | — |
| Primario | `#FF6F59` | 7.34 sobre el fondo (AAA) |
| Texto sobre primario | `#040714` | 7.34 (AAA) |
| Acento | `#FFD166` | 13.93 sobre el fondo · 11.64 sobre la superficie |
| Texto | `#EEF1FA` | 17.79 sobre el fondo · 14.86 sobre la superficie |
| Texto secundario | `#A3AAC2` | 8.69 sobre el fondo · 7.26 sobre la superficie |

Todos los pares de texto cumplen **AAA** (≥ 7). A diferencia de Netflix, Disney+ y HBO Max, aquí el primario también sirve para texto normal.

- Tipografía elegida: **Opción A — Bebas Neue (títulos) + Inter (texto)**.
- Implementado en `assets/css/global.css`. **Toda la paleta está en el bloque de tokens** (`:root`, sección 1), incluidas las versiones RGB que necesita Bootstrap y los tonos de hover y pulsado. Para cambiar la paleta de toda la app solo se editan esas líneas.
