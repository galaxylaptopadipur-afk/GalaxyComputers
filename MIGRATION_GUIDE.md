# Infrastructure Portability & Migration Guide — Galaxy Computers

**Document Purpose:** Complete architectural guide and step-by-step procedures for switching Database, Object Storage, and Authentication providers without rewriting UI components or compromising security invariants.

---

## 1. Architectural Portability Principles

Galaxy Computers follows a **Hexagonal (Ports & Adapters)** architecture:
1. **Zero UI Coupling:** No React component or page directly imports `@supabase/supabase-js`, `aws-sdk`, or any vendor SDK.
2. **Abstract Boundaries:**
   - **Database:** Accessed strictly through typed repository interfaces defined in `src/lib/database/interfaces.ts`.
   - **Object Storage:** Accessed strictly through `IStorageService` defined in `src/lib/storage/IStorageService.ts`.
   - **Authentication:** Accessed strictly through `IAuthService` defined in `src/lib/auth/IAuthService.ts`.
3. **Decoupled Security Invariants:** Security rules (price masking, last-admin protection, review moderation) are implemented inside adapters or database triggers, ensuring the presentation layer remains completely portable.

---

## 2. Object Storage Migration: Moving from Supabase Storage to Cloudflare R2

### Why Migrate?
Supabase Free Tier limits storage egress to 2.0 GB/month. **Cloudflare R2 provides 10 GB of storage and 100% free data egress (0 egress fees)**, making it the ideal upgrade path when traffic expands.

### Step 1: Create Cloudflare R2 Bucket
1. Log in to your Cloudflare Dashboard > **R2 Object Storage**.
2. Click **Create Bucket** and name it `galaxy-products`.
3. Under **Bucket Settings** > **Public Development URL** or **Custom Domain**, attach a custom subdomain (e.g., `images.galaxycomputers.in`).

### Step 2: Implement the `CloudflareR2Adapter`
Create `src/lib/storage/CloudflareR2Adapter.ts`:
```typescript
import { IStorageService, UploadResult, ImageMetadata } from './IStorageService';

export class CloudflareR2StorageAdapter implements IStorageService {
  private publicBaseUrl: string;
  private uploadEndpoint: string;

  constructor(publicBaseUrl: string, uploadEndpoint: string) {
    this.publicBaseUrl = publicBaseUrl.replace(/\/$/, '');
    this.uploadEndpoint = uploadEndpoint;
  }

  async uploadImage(file: File, productId: string, isPrimary = false): Promise<UploadResult> {
    const ext = file.name.split('.').pop() || 'webp';
    const filename = `${productId}/${Date.now()}-${Math.random().toString(36).substring(2, 7)}.${ext}`;
    
    // Upload via pre-signed URL or Cloudflare Worker endpoint
    const response = await fetch(`${this.uploadEndpoint}?key=${encodeURIComponent(filename)}`, {
      method: 'PUT',
      body: file,
      headers: { 'Content-Type': file.type }
    });

    if (!response.ok) {
      throw new Error(`R2 Upload failed: ${response.statusText}`);
    }

    return {
      storagePath: filename,
      publicUrl: `${this.publicBaseUrl}/${filename}`,
      sizeBytes: file.size,
      mimeType: file.type
    };
  }

  async deleteImage(storagePath: string): Promise<boolean> {
    const response = await fetch(`${this.uploadEndpoint}?key=${encodeURIComponent(storagePath)}`, {
      method: 'DELETE'
    });
    return response.ok;
  }

  getImageUrl(storagePath: string): string {
    return `${this.publicBaseUrl}/${storagePath}`;
  }

  async getImageMetadata(storagePath: string): Promise<ImageMetadata | null> {
    const res = await fetch(this.getImageUrl(storagePath), { method: 'HEAD' });
    if (!res.ok) return null;
    return {
      storagePath,
      publicUrl: this.getImageUrl(storagePath),
      sizeBytes: parseInt(res.headers.get('content-length') || '0', 10),
      mimeType: res.headers.get('content-type') || 'image/webp'
    };
  }

  async listProductImages(productId: string): Promise<string[]> {
    return [];
  }
}
```

### Step 3: Image Migration Script (Rclone / Node.js)
To transfer existing product images from Supabase Storage to Cloudflare R2:
```bash
# Using rclone S3-compatible transfer
rclone copy \
  :s3,provider=Other,endpoint=https://<project-id>.supabase.co/storage/v1/s3,access_key_id=<KEY>,secret_access_key=<SECRET>:product-images \
  :s3,provider=Cloudflare,endpoint=https://<cf-account-id>.r2.cloudflarestorage.com,access_key_id=<R2_KEY>,secret_access_key=<R2_SECRET>:galaxy-products \
  --progress
```

### Step 4: Switch Application Storage Provider
Update `src/lib/storage/storageService.ts`:
```typescript
export const storageService: IStorageService = 
  import.meta.env.VITE_STORAGE_PROVIDER === 'cloudflare_r2'
    ? new CloudflareR2StorageAdapter(import.meta.env.VITE_R2_PUBLIC_URL, import.meta.env.VITE_R2_UPLOAD_ENDPOINT)
    : new SupabaseStorageAdapter(supabase);
```
Set in `.env`:
```env
VITE_STORAGE_PROVIDER=cloudflare_r2
VITE_R2_PUBLIC_URL=https://images.galaxycomputers.in
VITE_R2_UPLOAD_ENDPOINT=https://api.galaxycomputers.in/r2-upload
```

---

## 3. Database Migration: Replacing Supabase with Self-Hosted PostgreSQL or MongoDB

### Moving to Self-Hosted PostgreSQL
Because all database queries are standard relational operations and migrations are strictly written in PostgreSQL standard SQL (`supabase/migrations/`), moving to self-hosted PostgreSQL (e.g. Railway, Render, DigitalOcean, or on-premise hardware in Gandhidham) requires:

1. **Apply Migrations to Target DB:**
   ```bash
   psql -h pg.galaxycomputers.in -U galaxy_admin -d galaxy_db -f supabase/migrations/20261029000001_initial_schema.sql
   psql -h pg.galaxycomputers.in -U galaxy_admin -d galaxy_db -f supabase/migrations/20261029000002_security_and_rls.sql
   ```
2. **Export & Import Data:**
   ```bash
   pg_dump -h <supabase_host> -U postgres -d postgres -t categories -t products -t product_images -t reviews -t business_settings > galaxy_data.sql
   psql -h pg.galaxycomputers.in -U galaxy_admin -d galaxy_db -f galaxy_data.sql
   ```
3. **Deploy PostgREST or Custom REST Backend:**
   Point PostgREST or your Node/FastAPI service to the database. The React frontend continues communicating via the standard `IProductRepository` without changing a single line of React UI code.

### Moving to MongoDB
To replace relational storage with MongoDB:
1. Implement `MongoProductRepository implements IProductRepository` in `src/lib/database/mongo/MongoProductRepository.ts`.
2. Store `specifications` as an embedded document array inside product collections.
3. Enforce the **price masking rule** inside the Mongo API route:
   ```javascript
   if (product.price_visibility === 'restricted' && !isAuthorizedCustomer(req.user)) {
     product.price = null;
   }
   ```
4. Plug `MongoRepositories` into `src/lib/database/repositories.ts`.

---

## 4. Authentication Migration: Moving to Firebase Auth or Lucia

1. **Interface Compliance:** Implement `IAuthService`:
   - `getCurrentUser()`
   - `signIn(email, password)`
   - `signOut()`
   - `signUp(email, password)`
   - `isAdmin()`
   - `isPriceAuthorized()`
2. **Preserving Admin Memberships:**
   - Maintain the `administrators` table keyed by email rather than provider-specific UUIDs.
   - When a user signs in with the new auth provider, resolve their email against the `administrators` table.
3. **Preserving Price Authorizations:**
   - Map `customer_price_authorizations.customer_email` to the customer's verified email.

---

## 5. Verification Checklist Post-Migration

After executing any provider migration, run the automated architectural test suite:
```bash
# Verify all domain invariants and repository boundaries remain intact
npx vitest run tests/unit/repositoryBoundary.test.ts
npx vitest run tests/integration/priceVisibility.test.ts
npx vitest run tests/integration/adminInvariant.test.ts
```

| Verification Step | Expected Outcome | Pass/Fail |
|---|---|---|
| **Restricted Price Inaccessibility** | Anonymous request to `/products` returns `price: null` | [ ] |
| **Authorized Price Retrieval** | Authorized customer login returns real price | [ ] |
| **Last-Admin Deletion Attempt** | Removing sole active administrator throws exception | [ ] |
| **Image URLs Accessible** | Product thumbnails render with HTTP 200 from new storage URL | [ ] |
| **Audit Log Appends** | Changes to admin settings create immutable records in audit log | [ ] |
