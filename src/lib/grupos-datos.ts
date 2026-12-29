/** Los grupos de WhatsApp cargados (migración 22), para /grupos, cada año y el buscador. */
import { supabase } from './supabase';
import { compararCursos } from './format';

export type Grupo = { nombre: string; anio: number; url: string; turno?: string | null; materia?: string };

const one = (x: any) => (Array.isArray(x) ? x[0] || null : x || null);

/** Sin la migración 22 devuelve listas vacías y no se muestra nada. */
export async function gruposWhatsapp(): Promise<{ cursos: Grupo[]; intensivos: Grupo[] }> {
  const [{ data: cs }, { data: ds }] = await Promise.all([
    supabase.from('cursos').select('identificador, anio_carrera, turno, grupo_whatsapp').not('grupo_whatsapp', 'is', null),
    supabase.from('dictados').select('grupo_whatsapp, cursos ( identificador ), materias ( nombre, nivel )').not('grupo_whatsapp', 'is', null),
  ]);
  const cursos = (cs || [])
    .map((c: any) => ({ nombre: c.identificador, anio: c.anio_carrera, turno: c.turno, url: c.grupo_whatsapp }))
    .sort((a, b) => compararCursos(a.nombre, b.nombre));

  // Un grupo para varias comisiones de la misma materia (1H22/22 y 1H22/31) sale una sola vez, como "1H22"
  const porGrupo = new Map<string, Grupo>();
  (ds || []).forEach((d: any) => {
    const nombre = one(d.cursos)?.identificador || '';
    const materia = one(d.materias);
    const clave = `${materia?.nombre}|${d.grupo_whatsapp}`;
    const ya = porGrupo.get(clave);
    if (ya) ya.nombre = nombre.split('/')[0];
    else porGrupo.set(clave, { nombre, anio: materia?.nivel || 1, materia: materia?.nombre || '', url: d.grupo_whatsapp });
  });
  const intensivos = [...porGrupo.values()].sort((a, b) => (a.materia || '').localeCompare(b.materia || '', 'es') || compararCursos(a.nombre, b.nombre));
  return { cursos, intensivos };
}
