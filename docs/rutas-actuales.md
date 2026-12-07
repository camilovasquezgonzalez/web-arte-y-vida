# Rutas actuales de arteyvida.cl

Respaldo de la etapa 1 del rediseño Dirección 3 (rama `rediseno-d3`, 7 de diciembre de 2026).
Lista obtenida con `npm run build` y de `src/pages/`. **Ninguna de estas rutas puede cambiar ni desaparecer.** Si algún día hay que mover una, se agrega una redirección 301.

Total: 35 rutas de página (incluye 2 redirecciones) + 1 endpoint + archivos de `public/`.

## Páginas fijas (generadas al compilar)

| Ruta | Archivo | Título |
| --- | --- | --- |
| `/amigos` | `src/pages/amigos.astro` | Amig@s de Arte y Vida |
| `/arte-y-vida-tv` | `src/pages/arte-y-vida-tv.astro` | Arte y Vida TV (videos de YouTube) |
| `/arteyvoz` | `src/pages/arteyvoz.astro` | Arte y Voz |
| `/contacto` | `src/pages/contacto.astro` | Contacto |
| `/memoria-anual-2025` | `src/pages/memoria-anual-2025.astro` | Memoria Anual 2025 |
| `/nosotros` | `src/pages/nosotros.astro` | Nosotros |
| `/noticias` | `src/pages/noticias.astro` | Noticias |
| `/nuestra-historia` | `src/pages/nuestra-historia.astro` | Nuestra historia |
| `/privacidad` | `src/pages/privacidad.astro` | Privacidad |
| `/proyectos` | `src/pages/proyectos/index.astro` | Proyectos |
| `/socios` | `src/pages/socios.astro` | Nuestros socios |
| `/talleres` | `src/pages/talleres.astro` | FormArte |
| `/terminos` | `src/pages/terminos.astro` | Términos |
| `/transparencia` | `src/pages/transparencia.astro` | Transparencia |

## Páginas generadas en el servidor (`prerender = false`)

| Ruta | Archivo | Fuente de datos |
| --- | --- | --- |
| `/` | `src/pages/index.astro` | Tcultura + actividades locales, video de portada, Instagram, colecciones de contenido |
| `/agenda` | `src/pages/agenda.astro` | Tcultura + actividades locales (`src/lib/agenda.server.ts`) |
| `/catastro-elencos` | `src/pages/catastro-elencos.astro` | Formulario propio (Vercel → Apps Script → Google Sheets) |

## Redirecciones existentes

| Ruta | Destino | Tipo |
| --- | --- | --- |
| `/our-story` | `/nuestra-historia` | `Astro.redirect` (sin código: 302) |
| `/memoria-anual-2024` | `/memoria-anual-2025` | 301 |

No existe `vercel.json` ni middleware con más redirecciones.

## Rutas dinámicas

### Noticias: `/posts/<slug>` (colección `src/content/posts`, 12 entradas)

- `/posts/2024-01-29-iniciamos-el-proyecto-la-cultura-vive-en-nuestro-barrio`
- `/posts/2024-03-21-arte-y-vida-de-coelemu-lleva-su-pasion-por-el-arte-a-santiago`
- `/posts/2024-10-29-las-comunidades-de-magdalena-y-vegas-de-itata-fueron-parte-de-los-territorios-beneficiados-por-el-programa-puntos-de-cultura-comunitaria-a-traves-de-un-proyecto-asociativo`
- `/posts/2024-12-27-5-juntas-vecinales-de-coelemu-seran-beneficiadas-por-nuestro-nuevo-proyecto-sociocultural`
- `/posts/2025-04-07-altos-de-monterrico-celebra-un-importante-hito-con-la-creacion-de-su-centro-cultural`
- `/posts/2025-06-04-corporacion-arte-y-vida-expone-ante-el-consejo-regional-de-nuble-sobre-su-trabajo-cultural-y-nuevos-desafios-territoriales`
- `/posts/2025-07-02-corporacion-arte-y-vida-culmina-exitosamente-proyecto-sociocultural-en-coelemu`
- `/posts/2025-08-31-visita-sol-del-illimani`
- `/posts/2025-11-24-big-band-raiquen`
- `/posts/2026-04-02-reactivemos-el-teatro`
- `/posts/2026-10-20-arte-y-vida-lleva-el-trabajo-audiovisual-de-coelemu-a-ficvaldivia-2026`
- `/posts/2026-11-26-raices-vivas-de-trehuaco`

(La lista crece cada vez que se publica una noticia. El nombre del archivo define la ruta: no renombrar archivos de `src/content/posts`.)

### Archivo de proyectos: `/proyectos/<año>` (`getArchiveYears()` en `src/lib/projectArchive.ts`)

- `/proyectos/2026`
- `/proyectos/2025`
- `/proyectos/2024`
- `/proyectos/2023`

## Endpoints

| Ruta | Archivo | Uso |
| --- | --- | --- |
| `POST /api/formularios/catastro-elencos` | `src/pages/api/formularios/catastro-elencos.ts` | Recibe el formulario de catastro de elencos |

## Archivos de `public/` que pueden estar enlazados desde fuera

No renombrar ni mover (se comparten en correos, redes y documentos):

- `/documentos/memoria-anual-2024-web.pdf`
- `/documentos/memoria-anual-2025-web.pdf`
- `/documentos/memoria-anual-2025.pdf`
- `/documentos/politica-acceso-arte-y-vida-2026.pdf`
- `/favicon.ico`, `/favicon.svg`, `/blanco-scaled.png` (ícono del sitio)
- Las fotos de `/fotos-web-actualizadas/…` y de la raíz de `public/` (1042 archivos en total), que pueden estar enlazadas desde noticias o redes.

## Cómo comprobarlo

Después de cada etapa, ejecutar `npm run build` y comparar las rutas de «prerendering static routes» con esta lista, y revisar a mano `/`, `/agenda` y `/catastro-elencos`.
