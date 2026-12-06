/**
 * Función del servidor (Vercel) que recibe el formulario del catastro de elencos.
 *
 * Pasos: revisa spam → valida los datos → arma la fila → la guarda en Google Sheets.
 * Nunca escribe datos personales en los registros (logs) de Vercel.
 */
import type { APIRoute } from 'astro';
import { randomUUID } from 'node:crypto';
import { COLUMNS, FORM_ID, toSheetRow, validateCatastro, type FieldErrors } from '../../../lib/forms/catastro-elencos';
import { checkSpam } from '../../../lib/forms/antispam';
import { getFormsConfig } from '../../../lib/forms/config.server';
import { saveResponse } from '../../../lib/forms/storage.server';

export const prerender = false;

const PAGE = '/catastro-elencos';

type ApiBody =
  | { ok: true }
  | { ok: false; message: string; errors?: FieldErrors };

function wantsJson(request: Request): boolean {
  return (request.headers.get('accept') ?? '').includes('application/json');
}

function reply(request: Request, status: number, body: ApiBody): Response {
  if (wantsJson(request)) {
    return new Response(JSON.stringify(body), {
      status,
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
    });
  }
  // Navegadores sin JavaScript: volvemos a la página con un mensaje.
  const estado = body.ok ? 'enviado' : status === 400 ? 'revisar' : 'error';
  return new Response(null, { status: 303, headers: { Location: `${PAGE}?estado=${estado}#formulario` } });
}

export const POST: APIRoute = async ({ request }) => {
  const config = getFormsConfig();
  if (!config.secret || (!config.appsScriptUrl && !config.useLocalFile)) {
    console.error('[formularios] Faltan FORMULARIOS_APPS_SCRIPT_URL o FORMULARIOS_SECRETO.');
    return reply(request, 503, {
      ok: false,
      message: 'El formulario no está disponible en este momento. Escríbenos a corpo@arteyvida.cl.',
    });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return reply(request, 400, { ok: false, message: 'No pudimos leer el formulario. Inténtalo de nuevo.' });
  }

  const spam = checkSpam(form, FORM_ID, config.secret);
  if (!spam.ok) {
    console.warn(`[formularios] Envío rechazado por antispam (${spam.reason}).`);
    if (spam.reason === 'honeypot') return reply(request, 200, { ok: true }); // No le avisamos al robot.
    if (spam.reason === 'too-fast')
      return reply(request, 429, { ok: false, message: 'Enviaste el formulario muy rápido. Espera unos segundos y vuelve a intentarlo.' });
    return reply(request, 400, {
      ok: false,
      message: 'El formulario expiró. Recarga la página y vuelve a enviarlo (copia tus textos largos antes de recargar).',
    });
  }

  const result = validateCatastro(form);
  if (!result.ok) {
    return reply(request, 400, { ok: false, message: 'Revisa los campos marcados.', errors: result.errors });
  }

  const id = randomUUID();
  const saved = await saveResponse(config, FORM_ID, COLUMNS, toSheetRow(result.data, id));
  if (!saved.ok) {
    console.error(`[formularios] No se pudo guardar la respuesta ${id}: ${saved.error}`);
    return reply(request, 502, {
      ok: false,
      message: 'No pudimos guardar tu propuesta por un problema técnico. Inténtalo más tarde o escríbenos a corpo@arteyvida.cl.',
    });
  }

  return reply(request, 200, { ok: true });
};

export const ALL: APIRoute = () => new Response('Método no permitido', { status: 405, headers: { Allow: 'POST' } });
