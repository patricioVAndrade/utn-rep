-- =====================================================================
-- Migración 22: grupo de WhatsApp de cada curso (Pato, 26 y 29/12/2026)
-- Vuelta atrás: supabase/rollback/20261226000000_grupos_whatsapp.sql
--
--  1. cursos.grupo_whatsapp: el link de invitación del grupo general del
--     curso (por ejemplo 4K1). Lo ve cualquiera, con o sin sesión (Pato).
--     Lo carga el admin desde Admin > Grupos de WhatsApp.
--  2. dictados.grupo_whatsapp: el de una materia en un curso. Lo usan los
--     intensivos (H), que tienen un grupo por materia. Le gana al general.
--  3. Solo se aceptan links de invitación de WhatsApp.
-- No cambia ningún curso ni ninguna reseña: arranca vacío. Se puede correr
-- dos veces sin problema.
-- =====================================================================

BEGIN;

ALTER TABLE public.cursos ADD COLUMN IF NOT EXISTS grupo_whatsapp text
  CHECK (grupo_whatsapp IS NULL OR grupo_whatsapp ~ '^https://chat\.whatsapp\.com/[A-Za-z0-9]{10,40}$');
ALTER TABLE public.dictados ADD COLUMN IF NOT EXISTS grupo_whatsapp text
  CHECK (grupo_whatsapp IS NULL OR grupo_whatsapp ~ '^https://chat\.whatsapp\.com/[A-Za-z0-9]{10,40}$');

COMMIT;

-- Verificación: tiene que dar una fila con 2 · true
SELECT
  (SELECT count(*) FROM information_schema.columns WHERE table_schema = 'public' AND table_name IN ('cursos', 'dictados') AND column_name = 'grupo_whatsapp') AS columnas,
  NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename IN ('cursos', 'dictados') AND cmd IN ('UPDATE', 'ALL')) AS solo_el_admin_lo_cambia;
