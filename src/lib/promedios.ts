// Promedios de reseñas para sitios amigos (Fede, 13/12): por materia y por curso,
// con los links a UTN REP. Mismo cálculo que el sitio: el promedio de un curso es
// el de sus reseñas y el de la materia es el de todas las reseñas de sus cursos.
import { compararCursos } from './format';
import { DOMINIO } from './seo';

export type StatDictado = { dictado_id: number; materia_id: number; cantidad: number; promedio: number };
export type MateriaFila = { id: number; nombre: string; nivel: number | null; es_electiva: boolean | null };
export type DictadoFila = { id: number; materia_id: number; cursos: { identificador: string } | { identificador: string }[] | null };

const one = <T>(x: T | T[] | null | undefined): T | null => (Array.isArray(x) ? x[0] ?? null : x ?? null);
/** Con un decimal, como se ve en el sitio. Sin reseñas, null. */
const redondear = (n: number, cantidad: number) => (cantidad ? Math.round(n * 10) / 10 : null);

export function armarPromedios(materias: MateriaFila[], dictados: DictadoFila[], stats: StatDictado[], ahora = new Date()) {
  const statDe = new Map(stats.map((s) => [s.dictado_id, s]));
  const dictadosDe = new Map<number, DictadoFila[]>();
  dictados.forEach((d) => dictadosDe.set(d.materia_id, [...(dictadosDe.get(d.materia_id) || []), d]));

  const lista = materias
    .filter((m) => dictadosDe.has(m.id))
    .map((m) => {
      const cursos = (dictadosDe.get(m.id) || [])
        .map((d) => {
          const s = statDe.get(d.id);
          const cantidad = s?.cantidad || 0;
          return {
            id: d.id,
            comision: one(d.cursos)?.identificador || '',
            url: `${DOMINIO}/dictado/${d.id}`,
            promedio: redondear(s?.promedio || 0, cantidad),
            cantidad,
            suma: (s?.promedio || 0) * cantidad,
          };
        })
        .sort((a, b) => compararCursos(a.comision, b.comision));
      const cantidad = cursos.reduce((a, c) => a + c.cantidad, 0);
      const suma = cursos.reduce((a, c) => a + c.suma, 0);
      return {
        id: m.id,
        nombre: m.nombre,
        anio: m.nivel,
        electiva: !!m.es_electiva,
        url: `${DOMINIO}/materia/${m.id}`,
        promedio: redondear(cantidad ? suma / cantidad : 0, cantidad),
        cantidad,
        dictados: cursos.map(({ suma: _s, ...c }) => c),
      };
    })
    .sort((a, b) => (a.anio ?? 9) - (b.anio ?? 9) || a.nombre.localeCompare(b.nombre, 'es'));

  return {
    actualizado: ahora.toISOString(),
    escala: { min: 1, max: 5 },
    fuente: 'UTN REP: reseñas de estudiantes de Ingeniería en Sistemas, UTN FRC. Sitio no oficial.',
    materias: lista,
  };
}
