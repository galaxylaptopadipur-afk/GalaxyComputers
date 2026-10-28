# Galaxy Computers — Product Catalogue & CCTV Lead Generation Platform

A production-grade, mobile-responsive web platform designed for **Galaxy Computers**, a computer accessories, refurbished business laptops, custom PC workstations, and CCTV security surveillance business operating in **Gandhidham, Gujarat, India**.

---

## 1. Business & Platform Objectives

1. **Showcase Hardware Catalogue:** Display laptops, components, SSD/RAM storage, power adapters, and peripherals with flexible data-driven technical specifications and multiple images.
2. **Direct Lead & Enquiry Generation:** Visitors can enquire directly via WhatsApp, phone, or structured forms without unnecessary checkout friction.
3. **CCTV Surveillance Lead Engine:** A high-converting landing page for residential, commercial, godown, and port logistics CCTV camera installations in Gandhidham and Kutch.
4. **Confidential Price Protection:** Administrator-governed pricing policies (`public`, `restricted`, `hidden`) where restricted B2B rates are cryptographically protected and never transmitted across the network to unauthorized visitors.
5. **Zero-Cost Sustainability:** Architected to run indefinitely on verified free-tier infrastructure (Cloudflare Pages + Supabase Free Tier).

---

## 2. Technology Stack & Hexagonal Architecture

```
+--------------------------------------------------------------------------+
|                          Presentation Layer                              |
|  - React 18 with Strict TypeScript                                       |
|  - Tailwind CSS with Deep Navy (#060B17) & Royal Cyan Design System      |
|  - React Router v6 with Dynamic Client Routing & Scroll Restoration      |
|  - Lucide Icons & Responsive Breakpoint Layouts                          |
+--------------------------------------------------------------------------+
                                     |
                                     v
+--------------------------------------------------------------------------+
|                 Decoupled Application & Domain Layer                     |
|  - Price Visibility Isolation Engine (zero CSS hiding)                  |
|  - Flexible Technical Specifications Parser & Normalizer                 |
|  - Anti-Spam Honeypot & Indian Mobile (+91) Validator                   |
|  - Atomic Last-Admin Safety Invariant Manager                           |
+--------------------------------------------------------------------------+
                                     |
         +---------------------------+---------------------------+
         |                                                       |
         v                                                       v
+----------------------------------+   +----------------------------------+
|      Repository Interfaces       |   |       Storage & Auth Ports       |
|  - IProductRepository            |   |  - IStorageService               |
|  - ICategoryRepository           |   |  - IAuthService                  |
|  - IEnquiryRepository            |   +----------------------------------+
|  - IReviewRepository             |                     |
|  - ICustomerAccessRepository     |                     |
|  - IAdminRepository              |                     |
|  - IBusinessSettingsRepository   |                     |
+----------------------------------+                     |
         |                                               |
         +-----------------------+-----------------------+
                                 |
         +-----------------------+-----------------------+
         |                                               |
         v                                               v
+----------------------------------+   +----------------------------------+
|    Supabase Postgres Adapter     |   |     In-Memory / Test Adapter     |
|  - RLS Policies & Security Views |   |  - Instant offline dev & tests   |
|  - Atomic DB Triggers            |   |  - 100% test coverage            |
+----------------------------------+   +----------------------------------+
```

---

## 3. Folder Structure

```
galaxycomputers3/
├── public/                       # Static public assets (Favicon, robots.txt, sitemap.xml)
├── src/
│   ├── app/                      # App root, router, and context providers
│   ├── components/
│   │   ├── feedback/             # EmptyState, ErrorMessage, LoadingSpinner, Toast
│   │   ├── layout/               # Header, Footer, PublicLayout, AdminLayout, CustomerLayout
│   │   └── ui/                   # Button, Badge, Card, Input, Modal, Select, Textarea
│   ├── features/
│   │   ├── admin/pages/          # Admin Dashboard, Products, Editor, Enquiries, etc.
│   │   ├── auth/context/         # AuthContext & useAuth hook
│   │   ├── cctv/pages/           # Dedicated CCTV Services Lead Generation page
│   │   ├── customers/pages/      # Verified Customer Portal & Sign-in
│   │   ├── products/             # Catalogue, ProductCard, Gallery, SpecsTable, Detail
│   │   ├── categories/           # Categories grid & taxonomy browser
│   │   └── reviews/              # Reviews list, rating stars, submission modal
│   ├── lib/
│   │   ├── auth/                 # IAuthService, SupabaseAuth, MockAuth
│   │   ├── database/             # Repository interfaces, Supabase & Mock adapters
│   │   ├── formatting/           # formatINR, isValidIndianPhone, createWhatsAppLink
│   │   └── storage/              # IStorageService, SupabaseStorage, MockStorage
│   ├── pages/                    # HomePage, ContactPage, NotFoundPage
│   ├── styles/                   # globals.css (Tailwind directives)
│   ├── test/                     # Vitest jsdom setup and mocks
│   ├── types/                    # Core TypeScript domain types
│   └── main.tsx                  # Application entry point
├── supabase/
│   ├── migrations/               # Version-controlled SQL migrations
│   │   ├── 20261029000001_initial_schema.sql
│   │   └── 20261029000002_security_and_rls.sql
│   ├── seed.sql                  # Seed data with realistic Gandhidham products & reviews
│   └── bootstrap_admin.sql       # Safe first-administrator bootstrap script
├── tests/
│   ├── unit/                     # Specifications, Price Visibility, Admin Invariant tests
│   ├── integration/              # Repository Boundary and Customer Access Flow tests
│   └── e2e/                      # 15 core business workflow tests
├── CAPACITY_PLAN.md              # Quota and bandwidth mathematical sustainability model
├── MIGRATION_GUIDE.md            # Vendor portability (Cloudflare R2, MongoDB, S3)
├── SECURITY.md                   # Security architecture, threat model, and RLS matrix
├── .env.example                  # Safe configuration placeholders
├── tailwind.config.js            # Design tokens & color system
├── tsconfig.json                 # Strict TypeScript configuration
└── vite.config.ts                # Bundler and code-splitting setup
```

---

## 4. Local Installation & Development

### Prerequisites
- Node.js `v18+` or `v20+` (Tested on `v22.20.0`)
- npm `v10+` or `v11+`

### Step 1: Clone and Install
```bash
git clone <repository-url> galaxycomputers3
cd galaxycomputers3
npm install
```

### Step 2: Environment Configuration
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

*By default, `VITE_ENABLE_MOCK_DATA=true` is enabled. You can immediately run the entire platform locally with realistic Gandhidham seed data without having live Supabase credentials!*

### Step 3: Run Development Server
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 5. Connecting Live Supabase Backend

1. **Create Free Project:** Sign in to [Supabase](https://supabase.com) and create a free PostgreSQL project.
2. **Execute Migrations:** Open the **SQL Editor** in the Supabase Dashboard:
   - Run `supabase/migrations/20261029000001_initial_schema.sql` (Creates tables, enums, indexes).
   - Run `supabase/migrations/20261029000002_security_and_rls.sql` (Enables RLS, secure price view, and atomic last-admin trigger).
   - Run `supabase/seed.sql` (Seeds Gandhidham categories, products, images, and reviews).
3. **Create Storage Bucket:**
   - Go to **Storage** > **New Bucket**.
   - Name the bucket `product-images`.
   - Toggle **Public bucket** to `ON`.
4. **Bootstrap First Administrator:**
   - Sign up your administrator email in Supabase Auth or through the site `/customer/login`.
   - Copy the User UUID from Supabase Authentication table.
   - Run `supabase/bootstrap_admin.sql`, replacing `target_user_id` and `target_email` with your credentials.
5. **Configure Frontend Environment:**
   Update `.env`:
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   VITE_ENABLE_MOCK_DATA=false
   ```

---

## 6. Testing

Run the Vitest test suite covering all unit, integration, invariant, and end-to-end flows:

```bash
# Run all tests once
npm test

# Run tests with file watch
npm run test:watch
```

### Test Suite Summary:
- **Specifications Engine:** Validates arbitrary key-value pairs, units, grouping, and non-empty checks.
- **Price Visibility Matrix:** Verifies that unauthorized callers receive `price: null` and `isPriceRestricted: true` for restricted items.
- **Atomic Last-Admin Safety:** Proves that deleting or deactivating the last active administrator fails with `INVARIANT_VIOLATION`.
- **Validation & Formatting:** Tests Indian mobile (+91) validation and INR currency output.
- **Review Moderation:** Confirms reviews enter `pending` state and owner responses are preserved.
- **Hexagonal Boundary:** Verifies provider independence and decoupling from vendor SDKs.
- **15 E2E Business Workflows:** Complete simulation from browsing to admin management.

---

## 7. Production Deployment (Cloudflare Pages)

The frontend is a static Vite Single Page Application (SPA), 100% compatible with Cloudflare Pages free tier (unlimited requests and bandwidth).

### Deployment Steps:
1. Push repository to GitHub or GitLab.
2. Sign in to [Cloudflare Dashboard](https://dash.cloudflare.com) > **Workers & Pages** > **Create Application** > **Pages** > **Connect to Git**.
3. Configure Build Settings:
   - **Framework preset:** `Vite`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Add Environment Variables:
   - `VITE_SUPABASE_URL`: Your Supabase URL
   - `VITE_SUPABASE_ANON_KEY`: Your Supabase public anon key
   - `VITE_ENABLE_MOCK_DATA`: `false`
5. Click **Save and Deploy**.
6. Cloudflare Pages automatically handles SPA routing and serves assets via global edge CDN.

---

## 8. Backup & Maintenance

1. **Database Backups:** Free-tier Supabase projects include automated daily backups. Manual backups can be taken at any time via `pg_dump`:
   ```bash
   pg_dump "postgres://postgres:[YOUR-PASSWORD]@db.[YOUR-PROJECT].supabase.co:5432/postgres" > backup.sql
   ```
2. **Object Storage Backups:** Images can be downloaded using the Supabase CLI:
   ```bash
   supabase storage download --bucket product-images ./local-backup
   ```
3. **Inactivity Pause:** Free-tier Supabase projects pause after 7 days of inactivity. An administrator visiting `/admin` or submitting a lead automatically keeps the instance active.
