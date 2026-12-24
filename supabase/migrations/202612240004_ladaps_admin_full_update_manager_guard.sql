-- Le rôle administrateur peut modifier tous les champs d'un dossier.
-- Les responsables restent limités aux champs de suivi.
CREATE OR REPLACE FUNCTION public.ladaps_manager_column_guard()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $function$
DECLARE
  actor_role text;
  allowed_manager_columns text[] := ARRAY['status', 'admin_notes', 'updated_at'];
BEGIN
  actor_role := coalesce((select auth.jwt() -> 'app_metadata' ->> 'role'), '');

  IF actor_role = 'ladaps_manager' THEN
    IF (pg_catalog.to_jsonb(NEW) - allowed_manager_columns)
       IS DISTINCT FROM
       (pg_catalog.to_jsonb(OLD) - allowed_manager_columns) THEN
      RAISE EXCEPTION 'Les responsables de service peuvent uniquement modifier le statut et les notes internes.'
        USING ERRCODE = '42501';
    END IF;
  ELSIF actor_role <> 'ladaps_admin' THEN
    RAISE EXCEPTION 'Rôle LADAPS non autorisé.'
      USING ERRCODE = '42501';
  END IF;

  RETURN NEW;
END;
$function$;

DO $$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'contact_messages',
    'partnership_requests',
    'activity_registrations'
  ]
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS ladaps_manager_column_guard ON public.%I', t);
    EXECUTE format(
      'CREATE TRIGGER ladaps_manager_column_guard
       BEFORE UPDATE ON public.%I
       FOR EACH ROW EXECUTE FUNCTION public.ladaps_manager_column_guard()',
      t
    );

    EXECUTE format('REVOKE UPDATE (status, admin_notes, updated_at) ON TABLE public.%I FROM authenticated', t);
    EXECUTE format('REVOKE UPDATE ON TABLE public.%I FROM authenticated', t);
    EXECUTE format('GRANT UPDATE ON TABLE public.%I TO authenticated', t);
  END LOOP;
END $$;