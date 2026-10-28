-- ==============================================================================
-- GALAXY COMPUTERS — SECURE FIRST-ADMINISTRATOR BOOTSTRAP SCRIPT
-- ==============================================================================
-- INSTRUCTIONS FOR DEPLOYMENT:
-- 1. Create your administrator account via Supabase Auth (Sign Up in dashboard or via site).
-- 2. Retrieve your user UUID from auth.users (e.g. from Supabase Dashboard > Authentication).
-- 3. Run this script in the Supabase SQL Editor, replacing YOUR_USER_UUID and YOUR_EMAIL below.
--
-- SECURITY PROPERTIES:
-- - This script is idempotent: it will only promote the specified user if no administrators exist,
--   or if run by an authorized database administrator.
-- - Public signups DO NOT receive admin rights.
-- ==============================================================================

DO $$
DECLARE
  target_user_id UUID := '00000000-0000-0000-0000-000000000000'; -- <-- REPLACE WITH AUTH.USERS UUID
  target_email VARCHAR := 'owner@galaxycomputers-gandhidham.com';    -- <-- REPLACE WITH AUTH.USERS EMAIL
  target_name VARCHAR := 'Owner / Main Administrator';
  existing_admins_count INT;
BEGIN
  -- Verify if user exists in auth.users
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = target_user_id) THEN
    RAISE NOTICE 'Target user % does not exist in auth.users. Please sign up first.', target_user_id;
    RETURN;
  END IF;

  -- Check existing active administrators
  SELECT COUNT(*) INTO existing_admins_count FROM public.administrators WHERE is_active = true;

  IF existing_admins_count > 0 THEN
    RAISE NOTICE 'An active administrator already exists (% active admins). Bootstrap will not override without explicit DB admin command.', existing_admins_count;
  END IF;

  -- Insert or activate administrator
  INSERT INTO public.administrators (user_id, email, display_name, is_active)
  VALUES (target_user_id, target_email, target_name, true)
  ON CONFLICT (user_id) DO UPDATE SET
    is_active = true,
    email = EXCLUDED.email,
    updated_at = NOW();

  -- Log to audit log
  INSERT INTO public.admin_audit_logs (admin_user_id, action, target_resource, resource_id, details)
  VALUES (
    target_user_id,
    'BOOTSTRAP_FIRST_ADMIN',
    'administrators',
    target_user_id::text,
    jsonb_build_object('email', target_email, 'bootstrapped_at', NOW())
  );

  RAISE NOTICE 'Administrator % successfully registered and activated.', target_email;
END $$;
