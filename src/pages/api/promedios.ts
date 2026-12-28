import type { APIRoute } from 'astro';
import { timingSafeEqual } from 'node:crypto';
import { json } from '../../lib/http';
import { supabase } from '../../lib/supabase';
import { armarPromedios } from '../../lib/promedios';

/**
 * GET /api/promedios (13/12)
 * Promedios de reseñas por materia y por curso, con sus links, para sitios amigos.
 * Pide "Authorization: Bearer PROMEDIOS_CLAVE" (la clave se carga en Vercel; sin
 * ella el endpoint queda cerrado). Solo lee números públicos: nada de textos ni usuarios.
 */
export const GET: APIRoute = async ({ request }) => {
  const clave = import.meta.env.PROMEDIOS_CLAVE || '';
  const dado = request.headers.get('authorization') || '';
  const esperado = `Bearer ${clave}`;
  if (!clave || dado.length !== esperado.length || !timingSafeEqual(Buffer.from(dado), Buffer.from(esperado))) {
    return json({ error: 'No autorizado.' }, 401);
  }

  const [m, d, s] = await Promise.all([
    supabase.from('materias').select('id, nombre, nivel, es_electiva').range(0, 1999),
    supabase.from('dictados').select('id, materia_id, cursos ( identificador )').range(0, 19999),
    supabase.from('stats_dictados').select('dictado_id, materia_id, cantidad, promedio').range(0, 19999),
  ]);
  const error = m.error || d.error || s.error;
  if (error) {
    console.error('[promedios]', error.message);
    return json({ error: 'No se pudieron leer los datos.' }, 500);
  }

  const res = json(armarPromedios(m.data as any, d.data as any, s.data as any));
  res.headers.set('Cache-Control', 'private, no-store');
  return res;
};
