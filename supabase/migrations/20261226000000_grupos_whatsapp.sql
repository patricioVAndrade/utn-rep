-- =====================================================================
-- Migración 22: grupo de WhatsApp de cada curso (Pato, 26/12/2026)
-- Vuelta atrás: supabase/rollback/20261226000000_grupos_whatsapp.sql
--
--  1. cursos.grupo_whatsapp: el link de invitación del grupo general del
--     curso (por ejemplo 4K1). Lo ve cualquiera, con o sin sesión (Pato).
--     Lo carga el admin desde Admin > Grupos de WhatsApp.
--  2. Solo se aceptan links de invitación de WhatsApp.
-- No cambia ningún curso ni ninguna reseña: arranca vacío.
-- =====================================================================

BEGIN;

ALTER TABLE public.cursos ADD COLUMN IF NOT EXISTS grupo_whatsapp text
  CHECK (grupo_whatsapp IS NULL OR grupo_whatsapp ~ '^https://chat\.whatsapp\.com/[A-Za-z0-9]{10,40}$');

COMMIT;

-- Verificación: tiene que dar una fila con true · true
SELECT
  EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'cursos' AND column_name = 'grupo_whatsapp') AS columna_creada,
  NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'cursos' AND cmd IN ('UPDATE', 'ALL')) AS solo_el_admin_lo_cambia;
