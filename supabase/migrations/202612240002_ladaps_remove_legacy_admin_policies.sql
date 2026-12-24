-- Nettoyage des anciennes politiques réservées aux administrateurs.
DROP POLICY IF EXISTS "LADAPS admins can read contact messages" ON public.contact_messages;
DROP POLICY IF EXISTS "LADAPS admins can update contact messages" ON public.contact_messages;
DROP POLICY IF EXISTS "LADAPS admins can read partnership requests" ON public.partnership_requests;
DROP POLICY IF EXISTS "LADAPS admins can update partnership requests" ON public.partnership_requests;
DROP POLICY IF EXISTS "LADAPS admins can read activity registrations" ON public.activity_registrations;
DROP POLICY IF EXISTS "LADAPS admins can update activity registrations" ON public.activity_registrations;
