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

    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', select_policy, t);
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', update_policy, t);

    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR SELECT TO authenticated USING (
        coalesce((select auth.jwt()) -> ''app_metadata'' ->> ''role'', '''') = ''ladaps_admin''
        OR (
          coalesce((select auth.jwt()) -> ''app_metadata'' ->> ''role'', '''') = ''ladaps_manager''
          AND coalesce((select auth.jwt()) -> ''app_metadata'' -> ''permissions'', ''[]''::jsonb) ? %L
        )
      )',
      select_policy, t, resource
    );

    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR UPDATE TO authenticated
       USING (
        coalesce((select auth.jwt()) -> ''app_metadata'' ->> ''role'', '''') = ''ladaps_admin''
        OR (
          coalesce((select auth.jwt()) -> ''app_metadata'' ->> ''role'', '''') = ''ladaps_manager''
          AND coalesce((select auth.jwt()) -> ''app_metadata'' -> ''permissions'', ''[]''::jsonb) ? %L
        )
       )
       WITH CHECK (
        coalesce((select auth.jwt()) -> ''app_metadata'' ->> ''role'', '''') = ''ladaps_admin''
        OR (
          coalesce((select auth.jwt()) -> ''app_metadata'' ->> ''role'', '''') = ''ladaps_manager''
          AND coalesce((select auth.jwt()) -> ''app_metadata'' -> ''permissions'', ''[]''::jsonb) ? %L
        )
       )',
      update_policy, t, resource, resource
    );
  END LOOP;
END $$;