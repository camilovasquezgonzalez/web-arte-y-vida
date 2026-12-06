/**
 * Formularios arteyvida.cl → Google Sheets
 * Corporación Cultural y Social Arte y Vida de Coelemu
 *
 * Este script recibe las respuestas que envía el sitio web y las agrega como filas
 * en esta planilla. Se pega en: Extensiones > Apps Script.
 *
 * SEGURIDAD
 * - La clave secreta NO va escrita aquí. Se guarda en:
 *   Configuración del proyecto (ícono de engranaje) > Propiedades del script >
 *   propiedad FORMULARIOS_SECRETO. Debe ser idéntica a la variable FORMULARIOS_SECRETO de Vercel.
 * - Sin la clave correcta, el script rechaza cualquier envío.
 *
 * IMPORTANTE PARA EL EQUIPO
 * - La fila 1 de cada pestaña de respuestas debe tener los encabezados. No insertes filas arriba.
 * - Puedes agregar columnas propias a la derecha (por ejemplo "Estado de revisión"): el script
 *   ubica cada dato por el nombre del encabezado, no por la posición.
 * - No cambies el nombre de los encabezados existentes: si lo haces, el script creará una
 *   columna nueva con el nombre original.
 */

/** Qué pestaña recibe cada formulario del sitio. */
var FORMULARIOS = {
  'catastro-elencos': 'Respuestas catastro',
};

/** Encabezados iniciales de cada pestaña (deben calzar con src/lib/forms/catastro-elencos.ts). */
var ENCABEZADOS = {
  'catastro-elencos': [
    'Fecha de recepción',
    'Artista o compañía',
    'Persona de contacto',
    'Correo',
    'Teléfono',
    'Comuna',
    'Región',
    'Origen del elenco',
    'Disciplina',
    'Nombre de la obra o show',
    'Descripción breve',
    'Formato y duración',
    'Número de integrantes',
    'Público objetivo',
    'Honorario solicitado (bruto)',
    'Requerimientos técnicos',
    'Link video',
    'Link redes sociales',
    'Link dossier o rider',
    'Disponibilidad',
    '¿Cómo supo de la convocatoria?',
    'Consentimiento datos',
    'Acepta contacto futuras convocatorias',
    'Versión aviso de privacidad',
    'ID respuesta',
  ],
};

/**
 * Ejecuta esta función UNA VEZ desde el editor (botón "Ejecutar") para:
 * 1. Crear la pestaña de respuestas con sus encabezados.
 * 2. Autorizar al script a escribir en esta planilla.
 */
function prepararPlanilla() {
  Object.keys(FORMULARIOS).forEach(function (formId) {
    var hoja = obtenerHoja_(formId);
    Logger.log('Pestaña lista: "' + hoja.getName() + '" con ' + hoja.getLastColumn() + ' columnas.');
  });
  if (!PropertiesService.getScriptProperties().getProperty('FORMULARIOS_SECRETO')) {
    Logger.log('ATENCIÓN: falta crear la propiedad del script FORMULARIOS_SECRETO.');
  }
}

/** Recibe los envíos del sitio web. */
function doPost(e) {
  try {
    var datos = JSON.parse((e && e.postData && e.postData.contents) || '{}');

    var secreto = PropertiesService.getScriptProperties().getProperty('FORMULARIOS_SECRETO');
    if (!secreto) return responder_({ ok: false, error: 'Falta configurar FORMULARIOS_SECRETO en las propiedades del script.' });
    if (datos.secret !== secreto) return responder_({ ok: false, error: 'Clave incorrecta.' });

    if (!FORMULARIOS.hasOwnProperty(datos.form)) return responder_({ ok: false, error: 'Formulario desconocido.' });
    if (!datos.row || typeof datos.row !== 'object') return responder_({ ok: false, error: 'Faltan los datos de la fila.' });

    var lock = LockService.getScriptLock();
    lock.waitLock(20000); // Evita que dos envíos simultáneos se pisen.
    try {
      var hoja = obtenerHoja_(datos.form);
      var encabezados = asegurarColumnas_(hoja, Object.keys(datos.row));
      var fila = encabezados.map(function (nombre) {
        return limpiarValor_(datos.row.hasOwnProperty(nombre) ? datos.row[nombre] : '');
      });
      hoja.getRange(hoja.getLastRow() + 1, 1, 1, fila.length).setValues([fila]);
    } finally {
      lock.releaseLock();
    }

    return responder_({ ok: true });
  } catch (error) {
    console.error(error);
    return responder_({ ok: false, error: 'Error en Apps Script: ' + error.message });
  }
}

/** Abrir la URL del script en el navegador sirve para comprobar que está activo. No muestra datos. */
function doGet() {
  return responder_({ ok: true, mensaje: 'Formularios Arte y Vida: activo.' });
}

// ───────────────────────── funciones internas ─────────────────────────

function obtenerHoja_(formId) {
  var libro = SpreadsheetApp.getActiveSpreadsheet();
  var nombre = FORMULARIOS[formId];
  var hoja = libro.getSheetByName(nombre);
  if (!hoja) {
    hoja = libro.insertSheet(nombre);
    var encabezados = ENCABEZADOS[formId] || [];
    if (encabezados.length) {
      hoja.getRange(1, 1, 1, encabezados.length).setValues([encabezados]).setFontWeight('bold').setWrap(true);
      hoja.setFrozenRows(1);
      hoja.setFrozenColumns(2);
    }
  }
  return hoja;
}

/** Devuelve los encabezados de la fila 1, agregando al final los que falten. */
function asegurarColumnas_(hoja, columnasRecibidas) {
  var ultima = hoja.getLastColumn();
  var encabezados = ultima > 0 ? hoja.getRange(1, 1, 1, ultima).getValues()[0].map(String) : [];
  var faltantes = columnasRecibidas.filter(function (c) {
    return encabezados.indexOf(c) === -1;
  });
  if (faltantes.length) {
    hoja.getRange(1, encabezados.length + 1, 1, faltantes.length).setValues([faltantes]).setFontWeight('bold');
    encabezados = encabezados.concat(faltantes);
  }
  return encabezados;
}

/**
 * Evita que un texto se interprete como fórmula (por ejemplo "=IMPORTXML(...)")
 * y que los teléfonos "+56 9…" se conviertan en números.
 */
function limpiarValor_(valor) {
  if (typeof valor === 'number' || typeof valor === 'boolean') return valor;
  var texto = String(valor == null ? '' : valor);
  if (/^[=+\-@\t\r]/.test(texto)) return "'" + texto;
  return texto;
}

function responder_(objeto) {
  return ContentService.createTextOutput(JSON.stringify(objeto)).setMimeType(ContentService.MimeType.JSON);
}
