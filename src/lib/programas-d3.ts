/**
 * Programas de la Dirección 3 (docs/diseno-d3/DISENO.md, «Relato»).
 * Los colores viven en src/styles/tokens.css; aquí solo se nombran las variables.
 *
 * No reemplaza a src/data/programs.ts, que sigue usando el sitio actual.
 */
export type ClavePrograma = 'formarte' | 'educultura' | 'memoria' | 'accion-futuro' | 'teatro';

export interface ProgramaD3 {
  clave: ClavePrograma;
  nombre: string;
  verbo?: string;
  /** Variable CSS del color del programa. */
  color: string;
  /** Color del texto encima del color del programa. */
  textoEncima: string;
  /**
   * Si el color alcanza contraste AA (4.5:1) como texto sobre papel o blanco.
   * EduCultura (ocre) no: sus etiquetas sobre claro van en píldora rellena.
   */
  legibleSobreClaro: boolean;
}

export const programasD3: Record<ClavePrograma, ProgramaD3> = {
  formarte: { clave: 'formarte', nombre: 'FormArte', verbo: 'Aprender', color: 'var(--formarte)', textoEncima: '#FFFFFF', legibleSobreClaro: true },
  educultura: { clave: 'educultura', nombre: 'EduCultura', verbo: 'Encontrarse', color: 'var(--educultura)', textoEncima: 'var(--tinta)', legibleSobreClaro: false },
  memoria: { clave: 'memoria', nombre: 'Memoria y Patrimonio', verbo: 'Recordar', color: 'var(--memoria)', textoEncima: '#FFFFFF', legibleSobreClaro: true },
  'accion-futuro': { clave: 'accion-futuro', nombre: 'Acción Futuro', verbo: 'Cuidar', color: 'var(--accion-futuro)', textoEncima: '#FFFFFF', legibleSobreClaro: true },
  teatro: { clave: 'teatro', nombre: 'Reactivemos el Teatro', color: 'var(--teatro)', textoEncima: '#FFFFFF', legibleSobreClaro: true },
};

const normalizar = (texto: string) =>
  texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z]/g, '');

/** Nombres que usa hoy el sitio o las fuentes de datos, sin cambiar ningún contenido. */
const alias: Record<string, ClavePrograma> = {
  formarte: 'formarte',
  talleres: 'formarte',
  educultura: 'educultura',
  memoriaypatrimonio: 'memoria',
  memoria: 'memoria',
  investigaccion: 'memoria', // nombre actual; el cambio de nombre está pendiente de decidir
  accionfuturo: 'accion-futuro',
  reactivemoselteatro: 'teatro',
  teatro: 'teatro',
};

/** Busca un programa por clave o por cualquier nombre conocido. Devuelve undefined si no lo reconoce. */
export function programaPorNombre(nombre?: string | null): ProgramaD3 | undefined {
  if (!nombre) return undefined;
  const clave = alias[normalizar(nombre)];
  return clave ? programasD3[clave] : undefined;
}
