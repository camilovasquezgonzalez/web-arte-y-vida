# Arte y Vida · Dirección 3 «Archivo con color»

Guía de diseño aprobada (diciembre 2026) para el rediseño de arteyvida.cl.
Las pantallas de referencia están en `docs/diseno-d3/referencias/` (HTML con estilos en línea: úsalas como referencia visual y de medidas, no como código para copiar tal cual).

## Reglas que no se rompen

1. **No cambiar ninguna URL existente** ni eliminar contenido. Si una página cambia de nombre en el menú, su ruta sigue igual. Si algún día hay que mover una ruta, se agrega una redirección 301.
2. **Cambios chicos y reversibles**: una rama por etapa, revisión en la vista previa de Vercel antes de integrar.
3. **Primero la piel, después la estructura**: se reutiliza el contenido y las fuentes de datos actuales (Tcultura, colecciones de contenido, video de portada).
4. **Accesibilidad**: contraste AA, texto de cuerpo de 16 px como mínimo (17 px en formularios), áreas táctiles de 44 px o más, `prefers-reduced-motion` respetado, botones y enlaces reales (nada de `div` con clic).
5. **Peso**: fuentes instaladas en el sitio (Fontsource), imágenes en AVIF o WebP con `srcset`, video de portada con póster y sin reproducción automática en conexiones lentas.

## Relato (Brief Comunicacional 2027)

Una corporación, cuatro programas, un territorio. Cada programa tiene un verbo y un color:

| Programa | Verbo | Color | Texto encima |
| --- | --- | --- | --- |
| FormArte | Aprender | `#B8461F` | blanco |
| EduCultura | Encontrarse | `#E0A526` | `#1B1A16` |
| Memoria y Patrimonio | Recordar | `#22508F` | blanco |
| Acción Futuro | Cuidar | `#3F6E35` | blanco |
| Reactivemos el Teatro (iniciativa de Arte y Vida) | — | `#57287A` | blanco |

Mensaje rector: «Aprender, encontrarse, recordar y cuidar el territorio». Toda pieza dice a qué programa pertenece y tiene **una sola acción medible** (reservar, inscribirse o sumarse a la lista).

## Tokens

```css
:root {
  --papel: #F4EEE4;       /* fondo general */
  --tarjeta: #FFFFFF;
  --tinta: #1B1A16;       /* texto principal */
  --tinta-suave: #4A473E; /* texto secundario */
  --borde: #BDB4A4;       /* bordes de campos */
  --oscuro: #14201A;      /* solo portada, Memoria, pie, encabezados internos */
  --foto-fondo: #2A2E22;  /* fondo mientras carga el video o la foto */
  --crema: #F4EEE4;       /* texto sobre oscuro */
  --formarte: #B8461F;
  --educultura: #E0A526;
  --memoria: #22508F;
  --accion-futuro: #3F6E35;
  --teatro: #57287A;
  --radio-tarjeta: 18px;
  --radio-boton: 999px;
}
```

Sobre fondo oscuro, los acentos de texto usan versiones claras: memoria `#8FB0E0`, acción futuro `#A8C79A`, educultura `#E0A526`.

## Tipografía

- **Fraunces** (peso 300 a 400) para títulos, cifras y citas. H1 de 56 a 104 px con `clamp()`, interlineado de 0.92 a 1, espaciado -0.02em.
- **Inter** para texto, botones y menú: cuerpo de 16 a 21 px, etiquetas en 13 px, peso 700 y espaciado .08em en mayúscula.
- **IBM Plex Mono** (500) solo para fechas, horarios, créditos de foto y nombres científicos (en cursiva). Nunca para párrafos.

## Uso del fondo oscuro

El fondo oscuro va solo en la **portada** (video), el bloque de **Memoria y Patrimonio / archivo**, los **encabezados de páginas internas** y el **pie**. Todo lo demás va sobre `--papel` con tarjetas blancas.

## Componentes

- **Boton**: sólido, redondo (`--radio-boton`), padding 16×26, Inter 700. Variantes: el color de cada programa, `tinta` sobre claro y contorno crema sobre oscuro. En páginas que convierten (agenda, inscripción, reserva) siempre es sólido.
- **EtiquetaPrograma**: Inter 13 px, 700 y mayúscula, en el color del programa; en píldora rellena cuando va sobre foto.
- **TarjetaActividad**: tarjeta blanca con foto de 220 px arriba, la fecha en una caja del color del programa sobre la foto (mes en Mono y día en Fraunces), etiqueta de programa, título en Fraunces de 24 px, lugar y hora, y un botón del color del programa.
- **TarjetaPrograma**: foto de 250 px arriba y bloque de color entero abajo con verbo, nombre (Fraunces de 32 px), descripción y enlace.
- **TarjetaFlotante «Esta semana»**: sobre la portada, abajo a la derecha, con fondo papel, portada o foto, fecha en Mono, título y botón. Rota entre las próximas 3 actividades.
- **BloqueArchivo**: grilla de 12 columnas en fondo oscuro, con fotos asimétricas y su crédito en Mono, más una cita en Fraunces 300. Las fotos aparecen al hacer scroll (con GSAP ScrollTrigger o CSS), salvo con `prefers-reduced-motion`.
- **FichaEspecie** (Acción Futuro): foto recortada, nombre común en Fraunces, nombre científico en Mono cursiva, estado de conservación y quién la registró y dónde.
- **Filtros**: píldoras; la activa se rellena con el color del programa.

## De la página actual a la nueva (Inicio)

| Sección actual | Versión Dirección 3 |
| --- | --- |
| Video de fondo + «Arte y Cultura que transforma comunidades» | Portada oscura con el mismo video, H1 «Aprender, encontrarse, recordar y cuidar el territorio» y tarjeta flotante |
| Próximas actividades (Tcultura) | «Esta semana en Coelemu», 3 TarjetaActividad, con los mismos datos de Tcultura |
| Programas (4) | 4 TarjetaPrograma. Pendiente de decidir: renombrar InvestigAcción a «Memoria y Patrimonio» |
| Impacto 2024 | Cifras en Fraunces de 72 px con color de programa |
| Proyectos destacados | Se mantienen como tarjetas; Reactivemos el Teatro pasa a banda morada |
| Arte y Vida TV + Instagram | «Escucha y mira»: radio, 2 podcasts y videos |
| Noticias | Sin cambios de contenido, con el nuevo estilo de tarjeta |
| Amig@s | Banda ocre «Lo que hacemos juntos, se queda» |
| Alianzas | Logos en el pie, sobre fondo claro para que se lean |
| Ventana emergente de WhatsApp | Bloque dentro de la página («Siempre hay algo esta semana, y es gratis») |

Menú nuevo: Agenda, Programas, Teatro, Archivo, Escucha y mira, Nosotros, más los botones «Apoya» (contorno) y «Reservar entradas» (ocre). Cada ítem apunta a las rutas actuales mientras no existan las nuevas.

## Etapas

1. Respaldo: rama `rediseno-d3`, `docs/rutas-actuales.md` y capturas del antes.
2. Cimientos: tokens, fuentes y componentes, sin cambios visibles.
3. Piel: encabezado y pie, luego Inicio y luego el resto de las páginas, una por cambio.
4. Secciones nuevas, que se suman sin tocar lo existente: `/programas/<programa>`, Participa (catastro de elencos con Vercel y Google Sheets) y un filtro por programa en Proyectos.
5. Reserva propia en paralelo a Tcultura, prueba con usuarios, aviso «Renovamos la web: todo sigue donde estaba» y publicación.
