/**
 * Catastro de elencos · Reactivemos el Teatro 2027
 *
 * Fuente única de verdad para el formulario: opciones, validación y columnas
 * de la planilla de respuestas. Si cambias algo aquí, cambia en el formulario,
 * en la función del servidor y en la fila que llega a Google Sheets.
 *
 * Las opciones calzan con la pestaña "Listas" de la planilla
 * "RT-02 Cartelera y control de jornadas 2027".
 */

export const FORM_ID = 'catastro-elencos';

/** Cambia esta versión cada vez que cambie el texto de consentimiento o la política de privacidad. */
export const PRIVACY_NOTICE_VERSION = 'catastro-elencos-2026-12-v1';

export const ORIGENES = ['Local (Coelemu)', 'Regional (Ñuble)', 'Nacional'] as const;

export const DISCIPLINAS = [
  'Teatro',
  'Música',
  'Danza',
  'Títeres',
  'Cine',
  'Charla o conversatorio',
  'Otro',
] as const;

export const PUBLICOS = [
  'Todo público',
  'Familias',
  'Infancias',
  'Juventudes',
  'Personas mayores',
  'Comunidad escolar',
] as const;

export const DISPONIBILIDAD = [
  '1.er semestre (marzo a junio)',
  '2.º semestre (agosto a diciembre)',
  'Ambos semestres',
] as const;

export const CANALES = ['Mesa de Artistas y Gestores', 'Redes sociales', 'Contacto directo', 'Otro'] as const;

export const REGIONES = [
  'Arica y Parinacota',
  'Tarapacá',
  'Antofagasta',
  'Atacama',
  'Coquimbo',
  'Valparaíso',
  'Metropolitana de Santiago',
  "Libertador General Bernardo O'Higgins",
  'Maule',
  'Ñuble',
  'Biobío',
  'La Araucanía',
  'Los Ríos',
  'Los Lagos',
  'Aysén del General Carlos Ibáñez del Campo',
  'Magallanes y de la Antártica Chilena',
] as const;

/**
 * Columnas de la pestaña "Respuestas" de la planilla, en orden.
 * El Apps Script ubica cada dato por el NOMBRE de la columna, así que el equipo
 * puede agregar columnas propias (por ejemplo "Estado de revisión") sin romper nada.
 */
export const COLUMNS = [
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
] as const;

export type Column = (typeof COLUMNS)[number];
export type SheetRow = Record<Column, string | number>;

export interface CatastroData {
  artista: string;
  contacto: string;
  correo: string;
  telefono: string;
  comuna: string;
  region: string;
  origen: string;
  disciplina: string;
  disciplinaOtra: string;
  obra: string;
  descripcion: string;
  formato: string;
  duracion: number;
  integrantes: number;
  publico: string;
  honorario: number;
  tecnicos: string;
  linkVideo: string;
  linkRedes: string;
  linkDossier: string;
  disponibilidad: string;
  canal: string;
  canalOtro: string;
  consentimiento: boolean;
  contactoFuturo: boolean;
}

export type FieldErrors = Partial<Record<keyof CatastroData, string>>;

export type ValidationResult = { ok: true; data: CatastroData } | { ok: false; errors: FieldErrors };

/** Largo máximo de cada campo de texto. */
export const MAX = {
  artista: 150,
  contacto: 120,
  correo: 200,
  telefono: 30,
  comuna: 80,
  disciplinaOtra: 80,
  obra: 200,
  descripcion: 1500,
  formato: 200,
  tecnicos: 1500,
  link: 500,
  canalOtro: 150,
} as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function text(form: FormData, name: string): string {
  const value = form.get(name);
  if (typeof value !== 'string') return '';
  // Normaliza espacios y elimina caracteres de control (salvo saltos de línea).
  return value
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, '')
    .trim();
}

function oneOf<T extends readonly string[]>(value: string, options: T): value is T[number] {
  return (options as readonly string[]).includes(value);
}

function normalizeUrl(value: string): string | null {
  if (!value) return '';
  const candidate = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  try {
    const url = new URL(candidate);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    if (!url.hostname.includes('.')) return null;
    return url.toString();
  } catch {
    return null;
  }
}

function integer(value: string): number | null {
  // Acepta "350.000", "350000" o "$ 350.000".
  const digits = value.replace(/[$\s.]/g, '');
  if (!/^\d+$/.test(digits)) return null;
  return Number.parseInt(digits, 10);
}

export function validateCatastro(form: FormData): ValidationResult {
  const errors: FieldErrors = {};

  const required = (key: keyof CatastroData, value: string, message: string, max?: number) => {
    if (!value) errors[key] = message;
    else if (max && value.length > max) errors[key] = `Máximo ${max} caracteres.`;
    return value;
  };

  const optional = (key: keyof CatastroData, value: string, max: number) => {
    if (value.length > max) errors[key] = `Máximo ${max} caracteres.`;
    return value;
  };

  const artista = required('artista', text(form, 'artista'), 'Indica el nombre del artista o compañía.', MAX.artista);
  const contacto = required('contacto', text(form, 'contacto'), 'Indica el nombre de la persona de contacto.', MAX.contacto);

  const correo = text(form, 'correo').toLowerCase();
  if (!correo) errors.correo = 'Indica un correo de contacto.';
  else if (correo.length > MAX.correo || !EMAIL_RE.test(correo)) errors.correo = 'Revisa el formato del correo.';

  const telefono = text(form, 'telefono');
  const phoneDigits = telefono.replace(/\D/g, '');
  if (!telefono) errors.telefono = 'Indica un teléfono de contacto.';
  else if (telefono.length > MAX.telefono || phoneDigits.length < 8 || !/^[+\d\s()-]+$/.test(telefono))
    errors.telefono = 'Revisa el teléfono (por ejemplo, +56 9 1234 5678).';

  const comuna = required('comuna', text(form, 'comuna'), 'Indica la comuna.', MAX.comuna);

  const region = text(form, 'region');
  if (!oneOf(region, REGIONES)) errors.region = 'Selecciona una región.';

  const origen = text(form, 'origen');
  if (!oneOf(origen, ORIGENES)) errors.origen = 'Selecciona el origen del elenco.';

  const disciplina = text(form, 'disciplina');
  if (!oneOf(disciplina, DISCIPLINAS)) errors.disciplina = 'Selecciona una disciplina.';
  const disciplinaOtra = optional('disciplinaOtra', text(form, 'disciplinaOtra'), MAX.disciplinaOtra);
  if (disciplina === 'Otro' && !disciplinaOtra) errors.disciplinaOtra = 'Cuéntanos cuál es la disciplina.';

  const obra = required('obra', text(form, 'obra'), 'Indica el nombre de la obra o show.', MAX.obra);
  const descripcion = required('descripcion', text(form, 'descripcion'), 'Escribe una descripción breve.', MAX.descripcion);
  const formato = required('formato', text(form, 'formato'), 'Indica el formato (por ejemplo, obra de sala, concierto).', MAX.formato);

  const duracion = integer(text(form, 'duracion'));
  if (duracion === null || duracion < 5 || duracion > 600) errors.duracion = 'Indica la duración en minutos (entre 5 y 600).';

  const integrantes = integer(text(form, 'integrantes'));
  if (integrantes === null || integrantes < 1 || integrantes > 200) errors.integrantes = 'Indica cuántas personas integran el elenco.';

  const publico = text(form, 'publico');
  if (!oneOf(publico, PUBLICOS)) errors.publico = 'Selecciona el público objetivo principal.';

  const honorario = integer(text(form, 'honorario'));
  if (honorario === null || honorario > 100_000_000) errors.honorario = 'Indica el honorario bruto en pesos, solo números (por ejemplo, 350000).';

  const tecnicos = optional('tecnicos', text(form, 'tecnicos'), MAX.tecnicos);

  const links = {} as Record<'linkVideo' | 'linkRedes' | 'linkDossier', string>;
  for (const key of ['linkVideo', 'linkRedes', 'linkDossier'] as const) {
    const raw = text(form, key);
    const url = raw.length > MAX.link ? null : normalizeUrl(raw);
    if (url === null) errors[key] = 'Revisa el enlace (debe comenzar con https://).';
    links[key] = url ?? '';
  }

  const disponibilidad = text(form, 'disponibilidad');
  if (!oneOf(disponibilidad, DISPONIBILIDAD)) errors.disponibilidad = 'Selecciona tu disponibilidad.';

  const canal = text(form, 'canal');
  if (canal && !oneOf(canal, CANALES)) errors.canal = 'Selecciona una opción válida.';
  const canalOtro = optional('canalOtro', text(form, 'canalOtro'), MAX.canalOtro);

  const consentimiento = text(form, 'consentimiento') === 'si';
  if (!consentimiento) errors.consentimiento = 'Para enviar tu propuesta necesitamos tu consentimiento.';

  const contactoFuturo = text(form, 'contactoFuturo') === 'si';

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  return {
    ok: true,
    data: {
      artista,
      contacto,
      correo,
      telefono,
      comuna,
      region,
      origen,
      disciplina,
      disciplinaOtra: disciplina === 'Otro' ? disciplinaOtra : '',
      obra,
      descripcion,
      formato,
      duracion: duracion!,
      integrantes: integrantes!,
      publico,
      honorario: honorario!,
      tecnicos,
      ...links,
      disponibilidad,
      canal,
      canalOtro: canal === 'Otro' ? canalOtro : '',
      consentimiento,
      contactoFuturo,
    },
  };
}

/** Fecha y hora de Chile continental, en formato legible para la planilla. */
export function chileTimestamp(date = new Date()): string {
  const parts = new Intl.DateTimeFormat('es-CL', {
    timeZone: 'America/Santiago',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  return `${get('year')}-${get('month')}-${get('day')} ${get('hour')}:${get('minute')}:${get('second')}`;
}

export function toSheetRow(data: CatastroData, id: string, receivedAt = new Date()): SheetRow {
  return {
    'Fecha de recepción': chileTimestamp(receivedAt),
    'Artista o compañía': data.artista,
    'Persona de contacto': data.contacto,
    Correo: data.correo,
    Teléfono: data.telefono,
    Comuna: data.comuna,
    Región: data.region,
    'Origen del elenco': data.origen,
    Disciplina: data.disciplina === 'Otro' ? `Otro: ${data.disciplinaOtra}` : data.disciplina,
    'Nombre de la obra o show': data.obra,
    'Descripción breve': data.descripcion,
    'Formato y duración': `${data.formato} · ${data.duracion} min`,
    'Número de integrantes': data.integrantes,
    'Público objetivo': data.publico,
    'Honorario solicitado (bruto)': data.honorario,
    'Requerimientos técnicos': data.tecnicos,
    'Link video': data.linkVideo,
    'Link redes sociales': data.linkRedes,
    'Link dossier o rider': data.linkDossier,
    Disponibilidad: data.disponibilidad,
    '¿Cómo supo de la convocatoria?': data.canal === 'Otro' && data.canalOtro ? `Otro: ${data.canalOtro}` : data.canal,
    'Consentimiento datos': data.consentimiento ? 'Sí' : 'No',
    'Acepta contacto futuras convocatorias': data.contactoFuturo ? 'Sí' : 'No',
    'Versión aviso de privacidad': PRIVACY_NOTICE_VERSION,
    'ID respuesta': id,
  };
}
