/** Grupo de WhatsApp del curso (migración 22): el general, por ejemplo el del 4K1. */

/** Deja el link como lo guarda la base: sin espacios, con https, sin "?mode=…" ni "/" al final. Devuelve null si no es un link de grupo. */
export function limpiarGrupo(texto: unknown): string | null {
  if (typeof texto !== 'string') return null;
  const m = texto.trim().match(/^(?:https?:\/\/)?chat\.whatsapp\.com\/(?:invite\/)?([A-Za-z0-9]{10,40})\/?(?:[?#].*)?$/i);
  return m ? `https://chat.whatsapp.com/${m[1]}` : null;
}

/** El curso general de un subgrupo: 4K1A y 4K1B usan el grupo del 4K1. */
export function cursoGeneral(identificador: string | null | undefined): string | null {
  const m = String(identificador || '').toUpperCase().match(/^(\d[KH]\d+)[A-Z]$/);
  return m ? m[1] : null;
}

/**
 * Lee "4K1 https://chat.whatsapp.com/…" (una línea por curso). El curso puede ir antes o después
 * del link y con texto en el medio ("ISI 4K1 2026: …"). Lo que no se entiende vuelve en sinLeer.
 */
export function leerLineasGrupos(texto: string): { grupos: { curso: string; url: string }[]; sinLeer: string[] } {
  const grupos: { curso: string; url: string }[] = [];
  const sinLeer: string[] = [];
  for (const linea of texto.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)) {
    const link = linea.match(/(?:https?:\/\/)?chat\.whatsapp\.com\/\S+/i)?.[0];
    const url = limpiarGrupo(link);
    const curso = linea.replace(link || '', ' ').toUpperCase().match(/\b\d[KH]\d+[A-Z]?(?:\/\d+)?\b/)?.[0];
    if (url && curso) grupos.push({ curso, url });
    else sinLeer.push(linea);
  }
  return { grupos, sinLeer };
}
