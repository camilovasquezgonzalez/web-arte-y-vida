/**
 * Protección básica contra spam, sin servicios externos:
 *
 * 1. Campo invisible ("trampa"): las personas no lo ven ni lo llenan; muchos robots sí.
 * 2. Control de tiempo: la página entrega una "ficha" firmada con la hora en que se abrió.
 *    Si el formulario se envía demasiado rápido (menos de MIN_SECONDS), o la ficha es falsa
 *    o muy antigua, se rechaza. La firma impide que un robot invente la hora.
 */
import { createHmac, timingSafeEqual } from 'node:crypto';

export const HONEYPOT_FIELD = 'sitio_web';
export const TOKEN_FIELD = 'ficha';

const MIN_SECONDS = 5;
const MAX_AGE_HOURS = 48;

function sign(payload: string, secret: string): string {
  return createHmac('sha256', `antispam:${secret}`).update(payload).digest('base64url');
}

export function createFormToken(formId: string, secret: string, now = Date.now()): string {
  const payload = `${formId}.${now}`;
  return `${now}.${sign(payload, secret)}`;
}

export type SpamCheck = { ok: true } | { ok: false; reason: 'honeypot' | 'token' | 'too-fast' | 'expired' };

export function checkSpam(form: FormData, formId: string, secret: string, now = Date.now()): SpamCheck {
  const honeypot = form.get(HONEYPOT_FIELD);
  if (typeof honeypot === 'string' && honeypot.trim() !== '') return { ok: false, reason: 'honeypot' };

  const token = form.get(TOKEN_FIELD);
  if (typeof token !== 'string') return { ok: false, reason: 'token' };

  const [issuedRaw, signature] = token.split('.');
  const issued = Number(issuedRaw);
  if (!Number.isFinite(issued) || !signature) return { ok: false, reason: 'token' };

  const expected = Buffer.from(sign(`${formId}.${issued}`, secret));
  const received = Buffer.from(signature);
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) return { ok: false, reason: 'token' };

  const elapsed = (now - issued) / 1000;
  if (elapsed < MIN_SECONDS) return { ok: false, reason: 'too-fast' };
  if (elapsed > MAX_AGE_HOURS * 3600) return { ok: false, reason: 'expired' };

  return { ok: true };
}
