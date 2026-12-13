# Capturas de la etapa 3b (13 de diciembre de 2026)

Inicio con la Dirección 3. Tomadas del servidor local (`npm run dev`) con Chrome sin interfaz, sección por sección:

- Escritorio: 1440 × 900. Celular: 390 × 844, con emulación táctil. `portada-tableta.png`: 900 px.
- `01` a `10`: portada, Esta semana, programas, Reactivemos el Teatro, impacto, archivo, Escucha y mira, noticias, Amig@s más WhatsApp, y pie.
- **Las actividades de las capturas son de prueba.** El día de las capturas Tcultura no tenía actividades próximas, así que se cargaron 3 actividades de ejemplo solo en local, para mostrar las tarjetas y la tarjeta flotante. Ese código ya no está en el sitio. `agenda-vacia-escritorio.png` muestra cómo se ve hoy la sección con la agenda real, que está vacía.
- El video de portada se pausó para que la captura salga nítida.

## Decisiones tomadas
- InvestigAcción se muestra como **Memoria y Patrimonio**, con las descripciones actuales de `src/data/programs.ts`.
- El feed de Instagram sale de Inicio. El enlace al perfil queda en «Escucha y mira» y en el pie, y la frase de la misión pasa a ser la cita del bloque de archivo.
- La ventana emergente de WhatsApp se quita solo en Inicio. La reemplaza un bloque con botón al mismo grupo, que no pide datos.
- Las tarjetas de programa todavía no son enlaces, porque las páginas `/programas/<programa>` llegan en la etapa 4.
- Las fotos de programas y del archivo salen del archivo actual (`public/fotos-web-actualizadas`). Hay que revisarlas y se pueden cambiar.

## Comprobación de enlaces (`<main>` de `/`, antes y después)
Se conservan todos los destinos internos:
- `/agenda`, `/proyectos`, `/nuestra-historia`, `/arte-y-vida-tv` y `/noticias`
- los 3 `/posts/…`, el PDF de la memoria 2024 y `/memoria-anual-2025`
- las anclas `/proyectos/2026#reactivemos-el-teatro-2026`, `/proyectos/2024#cultura-vive-en-tu-barrio-2024`, `/amigos#impacto` y `/amigos#planes`, que siguen existiendo
- Tcultura y el perfil de Instagram

Se conservan también las anclas propias de Inicio: `#proximas-actividades`, `#programas`, `#contenido` e `#instagram`.

Salen, como se acordó:
- las 6 publicaciones sueltas de Instagram
- «Visita nuestro Facebook», que sigue en el pie
- el tercer video de YouTube, porque ahora se muestran 2 (todos siguen en `/arte-y-vida-tv`)

Entran:
- `#esta-semana`
- la lista de YouTube del podcast «Entre Calles y Recuerdos»
- el grupo de WhatsApp

`npm run build` termina sin errores con las mismas 35 rutas.
