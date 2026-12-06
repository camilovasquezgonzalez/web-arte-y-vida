# Cómo conectar el formulario con Google Sheets

Esta guía es para alguien sin conocimientos técnicos. Toma unos 20 minutos y se hace **una sola vez**.
Al terminar, cada propuesta enviada desde arteyvida.cl aparecerá como una fila nueva en la planilla.

Necesitas:
- Estar conectado a la cuenta institucional de Google (camilovasquez@arteyvida.cl).
- El archivo [`Formularios.gs`](Formularios.gs), que está en esta misma carpeta.
- Acceso al panel de Vercel del proyecto `web-arte-y-vida`.

---

## Paso 1 · Crear la clave secreta

La clave es una contraseña larga que comparten el sitio y la planilla. Así, solo el sitio puede escribir en la planilla.

1. Abre PowerShell (menú Inicio → escribe "PowerShell").
2. Pega este comando y presiona Enter:

   ```powershell
   $b = New-Object byte[] 32; [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b); -join ($b | ForEach-Object { $_.ToString('x2') })
   ```

3. Aparecerá una línea de 64 letras y números. **Esa es tu clave.** Guárdala por ahora en un lugar seguro (por ejemplo, el gestor de contraseñas de la corporación). No la envíes por WhatsApp ni por correo.

## Paso 2 · Crear la planilla

1. En Google Drive, entra a la **unidad compartida de Arte y Vida** y crea una planilla nueva.
   Nombre sugerido: **"Formularios web · Respuestas"**.
2. Compártela **solo con el equipo** que debe ver las respuestas (botón "Compartir"). No uses "Cualquier persona con el enlace".

No hace falta que escribas los encabezados: el script crea la pestaña **"Respuestas catastro"** con estas 25 columnas, en este orden:

| # | Columna | # | Columna |
|---|---|---|---|
| A | Fecha de recepción | N | Público objetivo |
| B | Artista o compañía | O | Honorario solicitado (bruto) |
| C | Persona de contacto | P | Requerimientos técnicos |
| D | Correo | Q | Link video |
| E | Teléfono | R | Link redes sociales |
| F | Comuna | S | Link dossier o rider |
| G | Región | T | Disponibilidad |
| H | Origen del elenco | U | ¿Cómo supo de la convocatoria? |
| I | Disciplina | V | Consentimiento datos |
| J | Nombre de la obra o show | W | Acepta contacto futuras convocatorias |
| K | Descripción breve | X | Versión aviso de privacidad |
| L | Formato y duración | Y | ID respuesta |
| M | Número de integrantes | | |

Las columnas que comparten nombre con la pestaña "Propuestas artísticas" de la planilla RT-02 (Fecha de recepción, Artista o compañía, Disciplina, Origen del elenco, Formato y duración, Público objetivo, Honorario solicitado (bruto) y Requerimientos técnicos) usan las mismas opciones, así que se pueden copiar y pegar directamente.

## Paso 3 · Pegar el script

1. En la planilla nueva, ve al menú **Extensiones → Apps Script**. Se abre una pestaña nueva.
2. Arriba a la izquierda, cambia el nombre "Proyecto sin título" por **"Formularios arteyvida.cl"**.
3. Verás un archivo `Código.gs` con unas líneas de ejemplo. **Borra todo** su contenido.
4. Abre el archivo `Formularios.gs` (en esta carpeta) con el Bloc de notas, copia todo y pégalo en `Código.gs`.
5. Presiona el ícono de disquete (**Guardar proyecto**) o `Ctrl + S`.

## Paso 4 · Guardar la clave en el script

1. En la barra izquierda del editor de Apps Script, haz clic en el **engranaje (Configuración del proyecto)**.
2. Baja hasta **Propiedades del script** → **Agregar propiedad del script**.
3. En **Propiedad** escribe exactamente: `FORMULARIOS_SECRETO`
4. En **Valor** pega la clave del Paso 1.
5. Haz clic en **Guardar propiedades del script**.

## Paso 5 · Preparar la planilla y dar permisos

1. Vuelve al editor (ícono `< >` en la barra izquierda).
2. Arriba, en el selector de funciones, elige **`prepararPlanilla`** y presiona **Ejecutar**.
3. Google pedirá permisos: **Revisar permisos** → elige la cuenta institucional → **Permitir**.
   (Si aparece "Google no verificó esta app", haz clic en **Configuración avanzada → Ir a Formularios arteyvida.cl**. Es normal: el script es de ustedes.)
4. Abajo verás el registro "Pestaña lista: Respuestas catastro con 25 columnas". Si dice "ATENCIÓN: falta crear la propiedad…", repite el Paso 4.
5. Revisa la planilla: debe haber aparecido la pestaña **"Respuestas catastro"** con los encabezados.

## Paso 6 · Publicar el script como aplicación web

1. Arriba a la derecha: **Implementar → Nueva implementación**.
2. Junto a "Seleccionar tipo", haz clic en el engranaje y elige **Aplicación web**.
3. Completa:
   - **Descripción:** `Formularios sitio web v1`
   - **Ejecutar como:** **Yo** (camilovasquez@arteyvida.cl)
   - **Quién tiene acceso:** **Cualquier usuario** (en inglés, *Anyone*)
4. Haz clic en **Implementar** y copia la **URL de la aplicación web** (termina en `/exec`).

> **¿Por qué "Cualquier usuario"?** Porque el servidor de Vercel no inicia sesión en Google. No es un riesgo para los datos: la URL **solo permite agregar filas, nunca leerlas**, y únicamente si se envía la clave secreta correcta.
>
> **Si no aparece la opción "Cualquier usuario"**, el administrador de Google Workspace de arteyvida.cl la tiene bloqueada. Se habilita en admin.google.com → Apps → Google Workspace → Drive y Documentos → Configuración de uso compartido.

Para comprobar que funciona, abre esa URL en el navegador: debe aparecer `{"ok":true,"mensaje":"Formularios Arte y Vida: activo."}`.

## Paso 7 · Configurar las variables en Vercel

1. Entra a [vercel.com](https://vercel.com) → proyecto **web-arte-y-vida** → **Settings → Environment Variables**.
2. Agrega estas dos variables, marcando los entornos **Production** y **Preview**:

   | Nombre | Valor |
   |---|---|
   | `FORMULARIOS_APPS_SCRIPT_URL` | La URL `/exec` del Paso 6 |
   | `FORMULARIOS_SECRETO` | La clave del Paso 1 |

3. Marca ambas como **Sensitive** si Vercel lo ofrece.
4. Los cambios se aplican en la **próxima publicación** del sitio.

## Paso 8 (opcional) · Probar desde tu computador con la planilla real

En la carpeta del sitio hay un archivo `.env` (no se sube a GitHub). Ábrelo con el Bloc de notas y agrega al final:

```
FORMULARIOS_APPS_SCRIPT_URL=la-url-del-paso-6
FORMULARIOS_SECRETO=la-clave-del-paso-1
```

Guarda, reinicia el sitio local (`npm run dev`) y envía una propuesta de prueba. Después borra esa fila de la planilla.

---

## Si algún día cambias el script

Cada vez que modifiques el código en Apps Script, tienes que publicar una versión nueva para que se aplique:
**Implementar → Administrar implementaciones → lápiz (Editar) → Versión: Nueva versión → Implementar**.
La URL se mantiene igual, así que no hay que tocar Vercel.

## Si hay que cambiar la clave

1. Genera una clave nueva (Paso 1).
2. Cámbiala en Apps Script (Paso 4) y en Vercel (Paso 7).
3. Vuelve a publicar el sitio. Mientras ambas no coincidan, el formulario mostrará un mensaje de error y pedirá escribir a corpo@arteyvida.cl.

## Exportar a CSV

En la planilla, con la pestaña "Respuestas catastro" abierta: **Archivo → Descargar → Valores separados por comas (.csv)**.
