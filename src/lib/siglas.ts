/**
 * Abreviaturas de las materias para el buscador ("SOP", "DSI", "PYE").
 * Lista aprobada por Pato el 16/12/2026 (casi todas salen de los PDF de horarios
 * de la facultad). La primera de cada fila es la principal.
 *
 * Cada fila reconoce la materia por el comienzo de su nombre ya normalizado
 * (sin tildes, en minúscula y con "I" como "1"), así anda aunque en la base
 * el nombre esté cortado o con un error de tipeo ("Probabilidad y Estadísitica").
 * Las siglas van en minúscula y sin espacios.
 */
const LISTA: [RegExp, string[]][] = [
  // 1.er año
  [/^algebra/, ['aga']],
  [/^algoritmos y estructuras/, ['aed']],
  [/^analisis matematico 1\b/, ['am1', 'ami']],
  [/^arquitectura de computadoras/, ['aco']],
  [/^fisica 1\b/, ['fis1', 'fisi']],
  [/^ingenieria y sociedad/, ['iys']],
  [/^ingles 1\b/, ['ing1']],
  [/^logica y estructuras/, ['led']],
  [/^sistemas y procesos/, ['spn']],
  // 2.º año
  [/^analisis de sistemas/, ['asi']],
  [/^analisis matematico 2\b/, ['am2', 'amii']],
  [/^fisica 2\b/, ['fis2', 'fisii']],
  [/^paradigmas/, ['ppr']],
  [/^probabilidad y estad/, ['pye', 'est']],
  [/^sintaxis/, ['ssl']],
  [/^sistemas operativos/, ['sop', 'so']],
  // 3.er año
  [/^analisis numerico/, ['an']],
  [/^backend/, ['bda']],
  [/^bases? de datos/, ['bdd']],
  [/^comunicacion de datos/, ['com', 'cdd']],
  [/^desarrollo de software/, ['ds', 'dsw', 'dsoft']],
  [/^diseno de sistemas/, ['dsi']],
  [/^economia/, ['eco']],
  [/^ingles 2\b/, ['ing2']],
  [/^seminario/, ['sem']],
  // 4.º año
  [/^administracion de sistemas/, ['adsi']],
  [/^comunicacion multimedial/, ['cmd']],
  [/^desarrollo de aplicaciones con objetos/, ['dao']],
  [/^(desarrollo y operaciones|devops)/, ['devops']],
  [/^experiencia e interfaces/, ['uix']],
  [/^gestion industrial/, ['gip']],
  [/^gestion de la mejora/, ['gmp']],
  [/^green software/, ['green', 'gsw']],
  [/^ingenieria y calidad/, ['isw', 'ics']],
  [/^investigacion operativa/, ['iop']],
  [/^legislacion/, ['leg']],
  [/^redes de datos/, ['red']],
  [/^seguridad en el desarrollo/, ['sds']],
  [/^simulacion/, ['sim']],
  [/^tecnologias? para la automatizacion/, ['ta', 'tpa']],
  // 5.º año
  [/^ciencia de datos/, ['cd']],
  [/^consultoria/, ['con']],
  [/^creatividad e innovacion/, ['cii']],
  [/^creatividad y desarrollo/, ['cdev']],
  [/^decisiones en escenarios/, ['dec']],
  [/^(desarrollo con tecnologias blockchain|blockchain)/, ['dtb']],
  [/^emprendimientos/, ['et']],
  [/^gerenciamiento estrategico/, ['gee']],
  [/^gestion gerencial/, ['gg']],
  [/^habilidades blandas/, ['hb']],
  [/^ingenieria de software de fuentes/, ['swl']],
  [/^integracion de aplicaciones/, ['iaw']],
  [/^inteligencia artificial/, ['ia', 'iar']],
  [/^practica profesional/, ['pps']],
  [/^proyecto final/, ['pf', 'proy']],
  [/^seguridad en los sistemas/, ['ssi']],
  [/^sistemas de gestion/, ['sg', 'sgo']],
  [/^testing de software/, ['tso']],
];

const cache = new Map<string, string[]>();

/** Abreviaturas de la materia, a partir de su nombre ya normalizado (vacío si no tiene). */
export function siglasDe(nombreNormalizado: string): string[] {
  let s = cache.get(nombreNormalizado);
  if (!s) {
    s = LISTA.find(([patron]) => patron.test(nombreNormalizado))?.[1] ?? [];
    cache.set(nombreNormalizado, s);
  }
  return s;
}
