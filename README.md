# Toppa Labs — Official Landing Page (`web/`)

Landing page oficial bilingüe (**EN por defecto + ES**) construida con los tokens exactos del sistema de marca **Toppa Labs / Chowanza** (`#0B120E`, `#121E17`, `#1F5E3B`, `#A6FF3D`, `#F3F1E8`, `Bricolage Grotesque`, `Plus Jakarta Sans`, `JetBrains Mono`) y los 4 sprites pixel art de la mascota.

## Archivos
- `index.html` — Landing page semántica (Hero + Blueprint interactivo, 4 Servicios, Proceso en 5 fases, Productos & Blueprints con *Home OS*, FAQ con `<details>` nativo, CTA final y Modal `<dialog>` de Discovery Call).
- `styles.css` — Design system 80% dark tech minimalista / 20% pixel art con CSS Subgrid y soporte completo para `prefers-reduced-motion`.
- `i18n.js` — Diccionario bilingüe completo EN/ES.
- `app.js` — Cambio de idioma instantáneo persistido en `localStorage`, selector interactivo de expresiones de la mascota, validación y generador de Discovery Brief (correo + portapapeles).
- `404.html` — Página de error 404 con el sprite `toppa-glitch.png`.
- `assets/mascot/` — Sprites PNG transparentes + `favicon-32x32.png` + `avatar-512x512.png`.

## Cómo personalizar antes de publicar
1. En `app.js` e `index.html`, cambia `contact@toppalabs.com` por tu correo corporativo real cuando compres el dominio.
2. Actualiza los enlaces de LinkedIn y GitHub en el footer de `index.html`.
3. *(Opcional)* Si creas una agenda en **Cal.com** o **Calendly**, puedes conectar el botón de booking o agregar un enlace directo en el estado de confirmación del modal.

## Despliegue en 1 minuto (Gratis)
Al ser 100% estática y sin dependencias de build, puedes desplegar la carpeta `web/` directamente en:
- **Vercel:** arrastrar/importar `web/` como proyecto estático.
- **Cloudflare Pages** o **Netlify Drop:** subir la carpeta `web/` tal cual.
- **GitHub Pages:** publicar desde `/web`.
