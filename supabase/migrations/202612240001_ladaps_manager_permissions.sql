-- LADAPS-RDC: autorisations du back-office par rôle et permissions.
-- Les autorisations viennent exclusivement de app_metadata signé dans le JWT.
-- user_metadata n'est jamais utilisé pour décider d'un accès.

DO $$
DECLARE
  t text;
  resource text;
  select_policy text;
  update_policy text;
BEGIN
  FOR t, resource IN
    SELECT * FROM (VALUES
      ('contact_messages', 'messages'),
      ('partnership_requests', 'partnerships'),
      ('activity_registrations', 'registrations')
    ) AS v(table_name, permission_name)
  LOOP
    select_policy := 'LADAPS authorized users can read ' || resource;
    update_policy := 'LADAPS authorized users can update ' || resource;

    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I',
      'LADAPS admins can read ' || resource, t);
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I',
      'LADAPS admins can update ' || resource, t);
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', select_policy, t);
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', update_policy, t);

    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR SELECT TO authenticated USING (
        coalesce(auth.jwt() -> ''app_metadata'' ->> ''role'', '''') = ''ladaps_admin''
        OR (
          coalesce(auth.jwt() -> ''app_metadata'' ->> ''role'', '''') = ''ladaps_manager''
          AND coalesce(auth.jwt() -> ''app_metadata'' -> ''permissions'', ''[]''::jsonb) ? %L
        )
      )',
      select_policy, t, resource
    );

    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR UPDATE TO authenticated
       USING (
        coalesce(auth.jwt() -> ''app_metadata'' ->> ''role'', '''') = ''ladaps_admin''
        OR (
          coalesce(auth.jwt() -> ''app_metadata'' ->> ''role'', '''') = ''ladaps_manager''
          AND coalesce(auth.jwt() -> ''app_metadata'' -> ''permissions'', ''[]''::jsonb) ? %L
        )
       )
       WITH CHECK (
        coalesce(auth.jwt() -> ''app_metadata'' ->> ''role'', '''') = ''ladaps_admin''
        OR (
          coalesce(auth.jwt() -> ''app_metadata'' ->> ''role'', '''') = ''ladaps_manager''
          AND coalesce(auth.jwt() -> ''app_metadata'' -> ''permissions'', ''[]''::jsonb) ? %L
        )
       )',
      update_policy, t, resource, resource
    );

    EXECUTE format('REVOKE UPDATE ON TABLE public.%I FROM authenticated', t);
    EXECUTE format('GRANT UPDATE (status, admin_notes, updated_at) ON TABLE public.%I TO authenticated', t);
    EXECUTE format('GRANT SELECT ON TABLE public.%I TO authenticated', t);
  END LOOP;
END $$;
