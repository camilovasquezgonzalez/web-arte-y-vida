/**
 * Logos de aliados para el pie (Dirección 3: «logos en el pie, sobre fondo claro»).
 * Son los mismos archivos que muestra hoy la sección «Alianzas estratégicas» de Inicio
 * (src/pages/index.astro). Cuando se rediseñe Inicio, esa sección debería importar esta lista.
 *
 * `enClaro` dice cómo se ve el archivo sobre --papel:
 *  - 'original': el logo ya tiene color o tinta oscura.
 *  - 'oscurecer': el archivo es blanco o gris claro y se pasa a tinta con un filtro CSS.
 */
export interface Aliado {
  nombre: string;
  src: string;
  enClaro: 'original' | 'oscurecer';
  /** Ajuste visual para igualar el peso de logos con distinto margen interno. */
  escala?: number;
}

const carpeta = '/alianzas-estrategicas/trimmed';

export const aliados: Aliado[] = [
  { nombre: 'Municipalidad de Coelemu', src: `${carpeta}/logo-muni-escala-de-grises.webp`, enClaro: 'oscurecer', escala: 1.25 },
  { nombre: 'ELC', src: `${carpeta}/logo-elc-2025-film---tv-copyright-compliance-2025-blanco.webp`, enClaro: 'oscurecer' },
  // En index.astro figura como «Logo institucional vertical»; el archivo es el logo de Data Cultura.
  { nombre: 'Data Cultura', src: `${carpeta}/logo_blancovert.webp`, enClaro: 'oscurecer', escala: 1.2 },
  { nombre: 'Territorio Cultural Cooperativa', src: `${carpeta}/logo_grande_1.webp`, enClaro: 'original' },
  { nombre: 'Plus Ultra', src: `${carpeta}/plus-sin-fondo.webp`, enClaro: 'original', escala: 1.05 },
  { nombre: 'Sello PAOCC', src: `${carpeta}/sello-paocc-detalle_mesa-de-trabajo-1-copia-5.webp`, enClaro: 'oscurecer', escala: 1.15 },
];
