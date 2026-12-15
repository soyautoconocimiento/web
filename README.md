# SoyAutoconocimiento

Sitio de una sola página para acompañamientos de Terapia Floral Evolutiva, Tarot, Constelación Familiar, Astrología y (próximamente) Colores del Alma. HTML/CSS/JS sin build step ni dependencias.

## Estructura

- `index.html` — marcado de todas las secciones y modales.
- `sitio.css` — todo el estilo del sitio, en un solo archivo. Lo usan `index.html` y `privacidad.html`.
- `preview.js` — el sitio en movimiento: inicio, servicios, navegación.
- `data.js` — contenido editable de Servicios, Cursos y Testimonios (sin tocar HTML/CSS).
- `assets/` — imágenes e íconos.
- `colores.js` — Colores del Alma, la tienda en una pantalla, montada en `.cda` dentro de `#tucontu`. Lee `tienda/bienvenida.json`, `tienda/lineas.json` y `tienda/colores-algodon.json`.
- `tienda/bienvenida.json` — la bienvenida con que abre Colores del Alma: una imagen quieta, no un botón.
- `tienda/lineas.json` — las 3 líneas de TuconTu: Perséfone, Afrodita, Hestia; su `historia` y su `manual`.
- `assets/tucontu/manual/` — el manual: el PDF que se descarga y sus 8 páginas como imagen (1600 px de ancho), que es lo que se lee en la página. Si el PDF cambia, se rehacen las imágenes. El PDF publicado no lleva datos personales en sus metadatos; el original queda en `originales/`, fuera de git.
- `blog.js` y `blog/entradas.json` — el blog, en modo lectura. Sin entradas, el botón Blog no se muestra.

## La imagen al compartir (iMessage, WhatsApp…)

`assets/og/soyautoconocimiento-2026-12.jpg`, 1200×630, la que nombra `og:image` en `index.html`. Se hace desde `assets/og/og.html`, una página con las fuentes y fotos del sitio: se abre a 1200×630 y se fotografía. Si cambia, va con nombre nuevo: las apps guardan la imagen vieja por su dirección. La etiqueta apunta al dominio de producción, así que la imagen nueva se ve al compartir cuando llega a `main`.

## Previsualizar en local

No requiere instalación. Cualquier servidor estático sirve:

```
npx serve .
```

## Métricas

El sitio manda eventos custom a Google Analytics 4 (`view_section`, `tab_switch`, `view_item`, `view_about`, `click_whatsapp`, `click_calendar`). Colores del Alma (`colores.js`) todavía no manda eventos propios. GA4 está apagado hasta que la persona lo enciende en «Privacidad»: sus cifras son un piso; el contador QR (`../counter/README.md`) cuenta a todos. Antes de cada lanzamiento, verificar en el panel de GA4 que `click_whatsapp` y `click_calendar` estén marcados como eventos clave, y que los parámetros (`tab`, `section`, `servicio`, `item_name`) estén registrados como dimensiones personalizadas.
