/**
 * Lee la configuración de los formularios desde variables de entorno.
 * Nunca escribas la URL ni la clave aquí: van en Vercel (producción) o en .env (local).
 */
import { getSecret } from 'astro:env/server';

/** Clave solo para pruebas en tu computador. En producción se exige FORMULARIOS_SECRETO. */
const DEV_ONLY_SECRET = 'clave-solo-para-desarrollo-local';

export interface FormsConfig {
  appsScriptUrl: string | null;
  secret: string | null;
  /** true cuando estamos en local sin planilla conectada: las respuestas se guardan en un CSV local. */
  useLocalFile: boolean;
}

export function getFormsConfig(): FormsConfig {
  const appsScriptUrl = getSecret('FORMULARIOS_APPS_SCRIPT_URL')?.trim() || null;
  const configuredSecret = getSecret('FORMULARIOS_SECRETO')?.trim() || null;
  const isDev = import.meta.env.DEV;

  return {
    appsScriptUrl,
    secret: configuredSecret ?? (isDev ? DEV_ONLY_SECRET : null),
    useLocalFile: isDev && !appsScriptUrl,
  };
}
