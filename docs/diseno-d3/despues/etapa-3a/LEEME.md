# Capturas de la etapa 3a (7 de diciembre de 2026)

Encabezado, menú y pie con la Dirección 3. Tomadas del servidor local (`npm run dev`) con Chrome sin interfaz, en las mismas medidas que `../../antes/`:

- Escritorio: 1440 px de ancho. Celular: 390 px de ancho, con emulación táctil. Tableta: 900 px (solo el encabezado).
- `encabezado-*.png` y `pie-*.png`: solo esa parte. `agenda-*.png` y `nosotros-*.png`: página completa.
- `menu-abierto-celular.png`: menú desplegado en celular, en `/nosotros` (por eso «Nosotros» aparece marcado).
- La burbuja de WhatsApp se ocultó para que no tape el pie; sigue en el sitio.
- El contenido de las páginas no cambia en esta etapa: solo el encabezado y el pie.

Comprobación de enlaces: todos los `href` del encabezado y del pie anteriores siguen presentes en `/`, `/agenda`, `/nosotros`, `/proyectos/2026` y `/noticias`. El único destino nuevo es `/proyectos/2026#reactivemos-el-teatro-2026` (Teatro), cuya ancla existe. Las 35 rutas de `docs/rutas-actuales.md` siguen generándose.
