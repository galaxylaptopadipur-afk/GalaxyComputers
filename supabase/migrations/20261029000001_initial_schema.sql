-- ==============================================================================
-- GALAXY COMPUTERS — MIGRATION 001: INITIAL SCHEMA
-- Local Business: Gandhidham, Gujarat, India
-- ==============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ------------------------------------------------------------------------------
-- 1. ENUMS
-- ------------------------------------------------------------------------------
CREATE TYPE product_availability AS ENUM (
  'in_stock',
  'out_of_stock',
  'on_request',
  'discontinued'
);

CREATE TYPE product_publication AS ENUM (
  'draft',
  'published',
  'hidden',
  'archived'
);

CREATE TYPE price_visibility_policy AS ENUM (
  'public',
  'restricted',
  'hidden'
);

CREATE TYPE enquiry_status AS ENUM (
  'new',
  'contacted',
  'negotiating',
  'converted',
  'closed',
  'spam'
);

CREATE TYPE enquiry_type AS ENUM (
  'product',
  'cctv',
  'general'
);

CREATE TYPE review_status AS ENUM (
  'pending',
  'approved',
  'rejected',
  'hidden'
);

-- ------------------------------------------------------------------------------
-- 2. CATEGORIES
-- ------------------------------------------------------------------------------
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL UNIQUE,
  slug VARCHAR(120) NOT NULL UNIQUE,
  description TEXT,
  display_order INT NOT NULL DEFAULT 0,
  is_archived BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_categories_slug ON categories(slug);
CREATE INDEX idx_categories_display_order ON categories(display_order);

-- ------------------------------------------------------------------------------
-- 3. PRODUCTS
-- ------------------------------------------------------------------------------
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(200) NOT NULL,
  slug VARCHAR(250) NOT NULL UNIQUE,
  brand VARCHAR(100) NOT NULL,
  model VARCHAR(100),
  category_id UUID NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  short_description VARCHAR(500) NOT NULL,
  full_description TEXT NOT NULL,
  availability_status product_availability NOT NULL DEFAULT 'in_stock',
  publication_status product_publication NOT NULL DEFAULT 'draft',
  price NUMERIC(12, 2) CHECK (price IS NULL OR price >= 0),
  price_visibility price_visibility_policy NOT NULL DEFAULT 'public',
  is_featured BOOLEAN NOT NULL DEFAULT false,
  specifications JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_by UUID,
  updated_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT check_specifications_is_array CHECK (jsonb_typeof(specifications) = 'array')
);

CREATE INDEX idx_products_slug ON products(slug);
CREATE INDEX idx_products_category_id ON products(category_id);
CREATE INDEX idx_products_brand ON products(brand);
CREATE INDEX idx_products_publication_status ON products(publication_status);
CREATE INDEX idx_products_availability_status ON products(availability_status);
CREATE INDEX idx_products_is_featured ON products(is_featured);
CREATE INDEX idx_products_created_at ON products(created_at DESC);

-- ------------------------------------------------------------------------------
-- 4. PRODUCT IMAGES
-- ------------------------------------------------------------------------------
CREATE TABLE product_images (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  storage_path TEXT NOT NULL,
  public_url TEXT NOT NULL,
  alt_text VARCHAR(255) NOT NULL DEFAULT '',
  display_order INT NOT NULL DEFAULT 0,
  is_primary BOOLEAN NOT NULL DEFAULT false,
  file_size_bytes INT NOT NULL DEFAULT 0,
  mime_type VARCHAR(50) NOT NULL DEFAULT 'image/webp',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_product_images_product_id ON product_images(product_id);
CREATE INDEX idx_product_images_display_order ON product_images(product_id, display_order);

-- ------------------------------------------------------------------------------
-- 5. CUSTOMER PRICE AUTHORIZATIONS
-- ------------------------------------------------------------------------------
CREATE TABLE customer_price_authorizations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_email VARCHAR(255) NOT NULL,
  user_id UUID, -- References auth.users when signed up
  is_authorized BOOLEAN NOT NULL DEFAULT false,
  notes TEXT,
  granted_by UUID,
  granted_at TIMESTAMPTZ,
  revoked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT unique_customer_email UNIQUE (customer_email)
);

CREATE INDEX idx_customer_price_authorizations_email ON customer_price_authorizations(customer_email);
CREATE INDEX idx_customer_price_authorizations_user_id ON customer_price_authorizations(user_id);
CREATE INDEX idx_customer_price_authorizations_status ON customer_price_authorizations(is_authorized);

-- ------------------------------------------------------------------------------
-- 6. ENQUIRIES
-- ------------------------------------------------------------------------------
CREATE TABLE enquiries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  enquiry_type enquiry_type NOT NULL DEFAULT 'general',
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  customer_name VARCHAR(150) NOT NULL,
  customer_phone VARCHAR(20) NOT NULL,
  customer_email VARCHAR(255),
  area_location VARCHAR(150), -- Gandhidham localities: e.g. Sector 1, Adipur, Shinay, DC-5
  service_type VARCHAR(100),   -- e.g. Installation, Maintenance, DVR Upgrade
  description TEXT NOT NULL,
  preferred_contact_method VARCHAR(20) NOT NULL DEFAULT 'phone',
  status enquiry_status NOT NULL DEFAULT 'new',
  internal_notes TEXT,
  customer_user_id UUID,       -- Optional link if authenticated
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_enquiries_status ON enquiries(status);
CREATE INDEX idx_enquiries_type ON enquiries(enquiry_type);
CREATE INDEX idx_enquiries_created_at ON enquiries(created_at DESC);
CREATE INDEX idx_enquiries_customer_user_id ON enquiries(customer_user_id);

-- ------------------------------------------------------------------------------
-- 7. REVIEWS
-- ------------------------------------------------------------------------------
CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_name VARCHAR(150) NOT NULL,
  rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review_text TEXT NOT NULL,
  customer_email VARCHAR(255),
  status review_status NOT NULL DEFAULT 'pending',
  owner_response TEXT,
  owner_response_by UUID,
  owner_response_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_reviews_status ON reviews(status);
CREATE INDEX idx_reviews_created_at ON reviews(created_at DESC);

-- ------------------------------------------------------------------------------
-- 8. ADMINISTRATORS
-- ------------------------------------------------------------------------------
CREATE TABLE administrators (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL UNIQUE, -- References auth.users
  email VARCHAR(255) NOT NULL UNIQUE,
  display_name VARCHAR(100) NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_administrators_user_id ON administrators(user_id);
CREATE INDEX idx_administrators_is_active ON administrators(is_active);

-- ------------------------------------------------------------------------------
-- 9. ADMIN AUDIT LOGS
-- ------------------------------------------------------------------------------
CREATE TABLE admin_audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  admin_user_id UUID NOT NULL,
  action VARCHAR(100) NOT NULL,
  target_resource VARCHAR(100) NOT NULL,
  resource_id VARCHAR(100),
  details JSONB DEFAULT '{}'::jsonb,
  ip_address VARCHAR(50),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_admin_audit_logs_created_at ON admin_audit_logs(created_at DESC);
CREATE INDEX idx_admin_audit_logs_action ON admin_audit_logs(action);

-- ------------------------------------------------------------------------------
-- 10. BUSINESS SETTINGS
-- ------------------------------------------------------------------------------
CREATE TABLE business_settings (
  key VARCHAR(100) PRIMARY KEY,
  value JSONB NOT NULL,
  updated_by UUID,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
