-- Vuelta atrás de supabase/migrations/20261226000000_grupos_whatsapp.sql
-- Saca los grupos de WhatsApp (los links cargados se pierden).
BEGIN;
ALTER TABLE public.cursos DROP COLUMN IF EXISTS grupo_whatsapp;
ALTER TABLE public.dictados DROP COLUMN IF EXISTS grupo_whatsapp;
COMMIT;
