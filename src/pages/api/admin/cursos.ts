import type { APIRoute } from 'astro';
import { supabaseAdmin } from '../../../lib/supabase-admin';
import { noAutorizado, requireAdmin } from '../../../lib/admin-guards';
import { json } from '../../../lib/http';
import { limpiarGrupo } from '../../../lib/grupos';


const ALLOWED_TURNOS = new Set(['MAÑANA', 'TARDE', 'NOCHE', 'INDEFINIDO']);
const ALLOWED_PERIODOS = new Set(['PRIMER_CUATRIMESTRE', 'SEGUNDO_CUATRIMESTRE', 'ANUAL']);

function normalizeTurno(turno: string): string {
  const trimmed = turno.trim().toUpperCase();
  if (trimmed === 'MANANA') return 'MAÑANA';
  return trimmed;
}

function inferAnioCarrera(identificador: string): number | null {
  const match = identificador.match(/\d/);
  if (!match) return null;
  const num = Number(match[0]);
  return Number.isInteger(num) ? num : null;
}

function normalizePeriodo(periodo: unknown): string | null {
  if (typeof periodo !== 'string') return null;
  const trimmed = periodo.trim().toUpperCase();
  if (!trimmed) return null;
  if (trimmed === 'PRIMER CUATRIMESTRE' || trimmed === '1ER CUATRIMESTRE' || trimmed === '1ER_CUATRIMESTRE' || trimmed === 'PRIMER_CUATRIMESTRE') return 'PRIMER_CUATRIMESTRE';
  if (trimmed === 'SEGUNDO CUATRIMESTRE' || trimmed === '2DO CUATRIMESTRE' || trimmed === '2DO_CUATRIMESTRE' || trimmed === 'SEGUNDO_CUATRIMESTRE') return 'SEGUNDO_CUATRIMESTRE';
  if (trimmed === 'ANUAL') return 'ANUAL';
  return null;
}

function normalizeBoolean(value: unknown): boolean {
  return value === true || value === 'true' || value === 1 || value === '1';
}

/**
 * POST /api/admin/cursos
 * Actions: create, set_grupos (links de los grupos de WhatsApp, migración 22)
 */
export const POST: APIRoute = async ({ request, cookies }) => {
  const user = await requireAdmin(request, cookies, { requireCsrf: true });
  if (!user) return noAutorizado(request);

  let body: any;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'Body inválido.' }, 400);
  }

  const { action } = body;

  if (action === 'create') {
    const { identificador, turno, anio_carrera } = body;

    if (!identificador || typeof identificador !== 'string' || identificador.trim().length < 2) {
      return json({ error: 'Identificador inválido (mínimo 2 caracteres).' }, 400);
    }

    const ident = identificador.trim().toUpperCase();
    const turnoNormalizado = normalizeTurno(String(turno || ''));
    if (!ALLOWED_TURNOS.has(turnoNormalizado)) {
      return json({ error: 'Turno inválido.' }, 400);
    }

    let anioNum = Number(anio_carrera);
    if (!Number.isInteger(anioNum) || anioNum < 1 || anioNum > 5) {
      const inferred = inferAnioCarrera(ident);
      anioNum = inferred ?? 0;
    }

    if (!Number.isInteger(anioNum) || anioNum < 1 || anioNum > 5) {
      return json({ error: 'Año de carrera inválido (1 a 5).' }, 400);
    }

    const { data: existing } = await supabaseAdmin
      .from('cursos')
      .select('id')
      .eq('identificador', ident)
      .maybeSingle();

    if (existing) {
      return json({ error: 'El curso ya existe.' }, 409);
    }

    const { data, error } = await supabaseAdmin
      .from('cursos')
      .insert({
        identificador: ident,
        anio_carrera: anioNum,
        turno: turnoNormalizado,
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating curso:', error);
      return json({ error: 'Error creando curso.' }, 500);
    }

    return json({ success: true, data }, 201);
  }

  // { grupos: [{ id, url }], intensivos: [{ dictado_id, url }] }: url vacía saca el grupo. Si hay algo mal no guarda ninguno.
  if (action === 'set_grupos') {
    const pedidos = [
      ...(Array.isArray(body.grupos) ? body.grupos : []).map((g: any) => ({ tabla: 'cursos' as const, id: Number(g?.id), url: g?.url })),
      ...(Array.isArray(body.intensivos) ? body.intensivos : []).map((g: any) => ({ tabla: 'dictados' as const, id: Number(g?.dictado_id), url: g?.url })),
    ];
    if (!pedidos.length || pedidos.length > 300) return json({ error: 'No hay grupos para guardar.' }, 400);

    const [{ data: cursos, error: errorCursos }, { data: dictados, error: errorDictados }] = await Promise.all([
      supabaseAdmin.from('cursos').select('id, identificador, grupo_whatsapp').range(0, 9999),
      supabaseAdmin.from('dictados').select('id, curso_id, grupo_whatsapp').range(0, 19999),
    ]);
    if (errorCursos || errorDictados) {
      console.error('Error leyendo grupos:', errorCursos || errorDictados);
      return json({ error: 'No se pudieron leer los grupos. ¿Corriste la migración 22?' }, 500);
    }
    const nombre = new Map((cursos || []).map((c: any) => [c.id, c.identificador as string]));
    const cursoDe = new Map((dictados || []).map((d: any) => [d.id, nombre.get(d.curso_id)]));
    const quedan = new Map((cursos || []).map((c: any) => [c.id, c.grupo_whatsapp as string | null]));
    const cambios: { tabla: 'cursos' | 'dictados'; id: number; ident: string; url: string | null }[] = [];
    for (const { tabla, id, url: crudo } of pedidos) {
      const ident = tabla === 'cursos' ? nombre.get(id) : cursoDe.get(id);
      if (!ident) return json({ error: 'Uno de los cursos no existe.' }, 400);
      const texto = String(crudo ?? '').trim();
      const url = texto ? limpiarGrupo(texto) : null;
      if (texto && !url) return json({ error: `El link del ${ident} no es de un grupo de WhatsApp.` }, 400);
      cambios.push({ tabla, id, ident, url });
      if (tabla === 'cursos') quedan.set(id, url);
    }
    // El mismo link en dos cursos es casi siempre un error al copiar (en los intensivos no: 1H22/22 y 1H22/31 comparten el del 1H22)
    for (const c of cambios) {
      const otro = c.tabla === 'cursos' && c.url && [...quedan].find(([id, u]) => id !== c.id && u === c.url);
      if (otro) return json({ error: `El ${c.ident} y el ${nombre.get(otro[0])} tienen el mismo link.` }, 400);
    }
    for (const c of cambios) {
      const { error } = await supabaseAdmin.from(c.tabla).update({ grupo_whatsapp: c.url }).eq('id', c.id);
      if (error) {
        console.error('Error guardando grupo:', error);
        return json({ error: `No se pudo guardar el grupo del ${c.ident}.` }, 500);
      }
    }
    return json({ success: true, guardados: cambios.length });
  }

  return json({ error: 'Acción no válida.' }, 400);
};
