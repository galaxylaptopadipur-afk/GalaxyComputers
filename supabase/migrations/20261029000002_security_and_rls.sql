-- ==============================================================================
-- GALAXY COMPUTERS — MIGRATION 002: ROW LEVEL SECURITY & INVARIANTS
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. HELPER SECURITY FUNCTIONS
-- ------------------------------------------------------------------------------

-- Check if current authenticated user is an active administrator
CREATE OR REPLACE FUNCTION public.is_active_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.administrators
    WHERE user_id = auth.uid()
      AND is_active = true
  );
$$;

-- Check if current authenticated user has active customer price authorization
CREATE OR REPLACE FUNCTION public.is_authorized_customer()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.customer_price_authorizations
    WHERE (
      user_id = auth.uid() OR
      lower(customer_email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    )
      AND is_authorized = true
      AND revoked_at IS NULL
  );
$$;

-- ------------------------------------------------------------------------------
-- 2. MANDATORY INVARIANT: ATOMIC LAST-ADMIN CHECK TRIGGER
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.check_last_admin_invariant()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  active_count INT;
BEGIN
  -- If attempting to delete an administrator OR deactivating one:
  IF (TG_OP = 'DELETE' AND OLD.is_active = true) OR
     (TG_OP = 'UPDATE' AND OLD.is_active = true AND NEW.is_active = false) THEN
     
    -- Lock all active admin rows with FOR UPDATE to prevent race conditions
    SELECT COUNT(*) INTO active_count
    FROM public.administrators
    WHERE is_active = true
    FOR UPDATE;

    -- If 1 or fewer active administrators exist, reject the operation
    IF active_count <= 1 THEN
      RAISE EXCEPTION 'INVARIANT_VIOLATION: Cannot remove or deactivate the last active administrator.';
    END IF;
  END IF;

  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  ELSE
    RETURN NEW;
  END IF;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_last_admin_removal ON public.administrators;
CREATE TRIGGER trg_prevent_last_admin_removal
  BEFORE UPDATE OR DELETE ON public.administrators
  FOR EACH ROW
  EXECUTE FUNCTION public.check_last_admin_invariant();

-- ------------------------------------------------------------------------------
-- 3. SECURE PRICE VIEW
-- Zero CSS hiding: Non-authorized callers receive NULL for restricted/hidden prices!
-- ------------------------------------------------------------------------------
CREATE OR REPLACE VIEW public.products_public_view AS
SELECT
  p.id,
  p.name,
  p.slug,
  p.brand,
  p.model,
  p.category_id,
  p.short_description,
  p.full_description,
  p.availability_status,
  p.publication_status,
  p.price_visibility,
  p.is_featured,
  p.specifications,
  p.created_at,
  p.updated_at,
  -- Secure price masking:
  CASE
    WHEN p.price_visibility = 'public' THEN p.price
    WHEN p.price_visibility = 'restricted' AND (public.is_active_admin() OR public.is_authorized_customer()) THEN p.price
    ELSE NULL
  END AS price,
  -- Boolean indicators for frontend UI prompt states without revealing numbers:
  (p.price_visibility = 'restricted' AND NOT (public.is_active_admin() OR public.is_authorized_customer())) AS is_price_restricted,
  (p.price_visibility = 'hidden') AS is_price_hidden
FROM public.products p
WHERE p.publication_status = 'published';

-- ------------------------------------------------------------------------------
-- 4. ROW LEVEL SECURITY (RLS) POLICIES
-- ------------------------------------------------------------------------------

-- CATEGORIES
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view unarchived categories"
  ON public.categories FOR SELECT
  USING (is_archived = false OR public.is_active_admin());

CREATE POLICY "Only admins can insert categories"
  ON public.categories FOR INSERT
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Only admins can update categories"
  ON public.categories FOR UPDATE
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Only admins can delete categories"
  ON public.categories FOR DELETE
  USING (public.is_active_admin());

-- Check if a product is published without exposing the base products table directly
CREATE OR REPLACE FUNCTION public.is_product_published(p_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.products
    WHERE id = p_id
      AND publication_status = 'published'
  );
$$;

-- PRODUCTS
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- Restrict direct SELECT on base products table to active admins only.
-- Public visitors and customers MUST query products_public_view, which masks restricted/hidden prices to NULL.
CREATE POLICY "Only admins can directly view products table"
  ON public.products FOR SELECT
  USING (public.is_active_admin());

CREATE POLICY "Only admins can insert products"
  ON public.products FOR INSERT
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Only admins can update products"
  ON public.products FOR UPDATE
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Only admins can delete products"
  ON public.products FOR DELETE
  USING (public.is_active_admin());

-- PRODUCT IMAGES
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view images for visible products"
  ON public.product_images FOR SELECT
  USING (
    public.is_product_published(product_images.product_id) OR public.is_active_admin()
  );

CREATE POLICY "Only admins can insert product images"
  ON public.product_images FOR INSERT
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Only admins can update product images"
  ON public.product_images FOR UPDATE
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Only admins can delete product images"
  ON public.product_images FOR DELETE
  USING (public.is_active_admin());

-- ENQUIRIES
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;

-- Anyone can submit an enquiry (lead generation)
CREATE POLICY "Public can submit enquiries"
  ON public.enquiries FOR INSERT
  WITH CHECK (true);

-- Authenticated customers can see only their own enquiries
CREATE POLICY "Customers can view their own enquiries"
  ON public.enquiries FOR SELECT
  USING (
    (auth.uid() IS NOT NULL AND customer_user_id = auth.uid()) OR
    public.is_active_admin()
  );

-- Only admins can update enquiries (change status, add internal notes)
CREATE POLICY "Only admins can update enquiries"
  ON public.enquiries FOR UPDATE
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Only admins can delete enquiries"
  ON public.enquiries FOR DELETE
  USING (public.is_active_admin());

-- REVIEWS
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

-- Anyone can submit a review, but status must be 'pending' by default
CREATE POLICY "Public can submit reviews"
  ON public.reviews FOR INSERT
  WITH CHECK (status = 'pending' OR public.is_active_admin());

-- Public can view ONLY approved reviews
CREATE POLICY "Public can view approved reviews"
  ON public.reviews FOR SELECT
  USING (status = 'approved' OR public.is_active_admin());

-- Only admins can moderate or respond to reviews
CREATE POLICY "Only admins can update reviews"
  ON public.reviews FOR UPDATE
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Only admins can delete reviews"
  ON public.reviews FOR DELETE
  USING (public.is_active_admin());

-- CUSTOMER PRICE AUTHORIZATIONS
ALTER TABLE public.customer_price_authorizations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage price authorizations"
  ON public.customer_price_authorizations FOR ALL
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Customers can view own authorization status"
  ON public.customer_price_authorizations FOR SELECT
  USING (auth.uid() IS NOT NULL AND (user_id = auth.uid() OR lower(customer_email) = lower(coalesce(auth.jwt() ->> 'email', ''))));

-- Authenticated customers can submit a pending authorization request (is_authorized MUST be false)
CREATE POLICY "Customers can request pending price authorization"
  ON public.customer_price_authorizations FOR INSERT
  WITH CHECK (
    auth.uid() IS NOT NULL AND
    user_id = auth.uid() AND
    is_authorized = false AND
    revoked_at IS NULL
  );

-- ADMINISTRATORS
ALTER TABLE public.administrators ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view administrator accounts"
  ON public.administrators FOR SELECT
  USING (public.is_active_admin());

CREATE POLICY "Admins can insert administrator accounts"
  ON public.administrators FOR INSERT
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins can update administrator accounts"
  ON public.administrators FOR UPDATE
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins can delete administrator accounts"
  ON public.administrators FOR DELETE
  USING (public.is_active_admin());

-- ADMIN AUDIT LOGS
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view audit logs"
  ON public.admin_audit_logs FOR SELECT
  USING (public.is_active_admin());

CREATE POLICY "Admins can insert audit logs"
  ON public.admin_audit_logs FOR INSERT
  WITH CHECK (public.is_active_admin());

-- BUSINESS SETTINGS
ALTER TABLE public.business_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view business settings"
  ON public.business_settings FOR SELECT
  USING (true);

CREATE POLICY "Only admins can update business settings"
  ON public.business_settings FOR ALL
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

-- ------------------------------------------------------------------------------
-- 5. STORAGE BUCKET POLICIES (Supabase Storage 'product-images')
-- ------------------------------------------------------------------------------
-- Note: In Supabase dashboard or storage API, the 'product-images' bucket is created as PUBLIC.
-- SELECT on storage.objects where bucket_id = 'product-images' is public.
-- INSERT, UPDATE, DELETE on storage.objects where bucket_id = 'product-images'
-- requires public.is_active_admin() = true.
