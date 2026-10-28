# Free-Tier Capacity Plan & Sustainability Model — Galaxy Computers

**Target Market:** Gandhidham & Kutch Regional Area, Gujarat, India  
**Date Limits Verified:** October 29, 2026  
**Infrastructure Stack:** Cloudflare Pages Free + Supabase Free Tier  

---

## 1. Verified Free-Tier Quota Baseline

The following service quotas were verified as of **October 2026**:

### Supabase Free Tier
| Resource | Official Limit | Application Usage / Allocation | Quota Utilization Risk |
|---|---|---|---|
| **PostgreSQL Database Storage** | 500 MB | Relational tables, JSONB specs, audit logs | **Very Low** (< 15 MB for 1,000 products & 10,000 enquiries) |
| **Object Storage (Files/Images)**| 1.0 GB (1,000 MB) | Product photos, catalog assets | **Medium** (~2,000 WebP images @ 500 KB avg) |
| **Storage Egress (Bandwidth)**   | 2.0 GB / month | Direct media downloads from Supabase | **High** (Primary limiting factor if uncached) |
| **Monthly Active Users (MAU)**   | 50,000 MAU | Verified price-authorized customers & admins | **Zero** (< 500 B2B customers anticipated) |
| **API Requests**                 | 500,000 / month | REST / PostgREST queries | **Low** (~25,000 monthly queries expected) |
| **Max Single File Upload Size**  | 50 MB | Upload limit enforced in client & storage | Capped in UI to **5 MB** per image |

### Cloudflare Pages Free Tier
| Resource | Official Limit | Application Usage |
|---|---|---|
| **Bandwidth (Data Transfer)**    | **Unlimited** | HTML, CSS, JavaScript chunks, cached assets |
| **Static Requests**              | **Unlimited** | Edge delivery across 300+ global locations |
| **Production Builds**            | 500 builds / month | Automated Git deploys (~15-30 builds / month) |
| **Max Static File Size**         | 25 MB / file | Application bundle index is < 1 MB |
| **Project Total Files**          | 20,000 files | Application build output is ~30 files |

---

## 2. Mathematical Capacity Model

### Baseline Parameters & Assumptions
- **Target Inventory:** 250 Active Products (Refurbished laptops, desktop components, peripherals, CCTV kits)
- **Images per Product:** 3 images average (1 Hero + 2 Detail/Port angles)
- **Image Optimization:** Compressed WebP format, average **180 KB** per image.
- **Estimated Monthly Visitors:** 2,000 local visitors (Gandhidham, Adipur, Kandla, Anjar, Bhuj).
- **Average Products Viewed per Session:** 4 products.
- **Images Loaded per Product View:** 1 primary image + 2 thumbnails = ~250 KB per product view.

---

### Storage Consumption Calculations

$$\text{Total Images} = 250 \text{ products} \times 3 \text{ images} = 750 \text{ images}$$

$$\text{Total Image Storage} = 750 \text{ images} \times 180\text{ KB} = 135,000\text{ KB} \approx \mathbf{131.8\text{ MB}}$$

$$\text{Supabase 1 GB Storage Quota Utilization} = \frac{131.8\text{ MB}}{1,000\text{ MB}} = \mathbf{13.18\%}$$

> **Conclusion on Storage:** The 1 GB free storage easily accommodates up to **1,800 optimized product images** (over 600 unique products with 3 photos each) before approaching capacity.

---

### Monthly Bandwidth / Egress Analysis

Without Edge CDN caching:
$$\text{Gross Egress} = 2,000 \text{ visits} \times 4 \text{ products} \times 250\text{ KB} = 2,000,000\text{ KB} \approx \mathbf{1.91\text{ GB / month}}$$
*This approaches 95% of the Supabase 2.0 GB free monthly egress.*

With Cloudflare Edge CDN Caching & Browser Cache Headers:
- Product images use immutable cache headers (`Cache-Control: public, max-age=31536000, immutable`).
- Repeat visitor cache hit ratio: **~65% - 75%**.
- Cloudflare Edge CDN cache shield absorbs **~60%** of unique first-time downloads.

$$\text{Net Supabase Egress (with CDN)} = 1.91\text{ GB} \times (1 - 0.60) = \mathbf{0.76\text{ GB / month}}$$
$$\text{Supabase Free Egress Utilization} = \frac{0.76\text{ GB}}{2.0\text{ GB}} = \mathbf{38\%}$$

---

## 3. Limiting Factor & Proactive Safeguards

### Identifying the Bottleneck
The **2.0 GB monthly storage egress** on Supabase Free Tier is the first quota that will be constrained if traffic expands beyond 3,500 monthly visitors.

### Architecture Protections Implemented
1. **Responsive Thumbnail Rendering:** Product catalogue grid renders thumbnails (`w=300`) rather than full 4K camera captures.
2. **Lazy Loading:** `loading="lazy"` attribute applied to all non-hero product images.
3. **Client-Side Compression:** Images are converted and compressed before upload, preventing oversized 10 MB smartphone photos from reaching object storage.
4. **Decoupled Storage Interface (`IStorageService`):** The entire application accesses storage through an abstract adapter. If Supabase free egress is ever threatened, storage can be redirected to **Cloudflare R2** in under 15 minutes without touching any UI components.

---

## 4. Quota Exhaustion Failure Modes & Reliability

| Failure Scenario | System Behavior | Data Integrity Guarantee |
|---|---|---|
| **Image Storage Full (1.0 GB reached)** | Admin upload modal displays error: *"Storage quota reached. Please optimize images or upgrade storage provider."* | Product textual metadata, specs, and price remain saved. No database records are corrupted or deleted. |
| **Monthly Egress Exceeded (2.0 GB reached)** | Cloudflare CDN continues serving cached images. Uncached images fail gracefully with fallback placeholder icon. | Leads and enquiries continue functioning with 100% reliability because PostgreSQL database queries are unaffected. |
| **Database Storage Limit (500 MB reached)** | Alerts triggered at 80% (400 MB). Audit logs can be exported and pruned. | Enquiries are never silently lost; admin receives explicit database alert. |

---

## 5. Zero-Cost Scaling Path: Cloudflare R2 Migration

When Galaxy Computers scales beyond 500 products or 5,000 monthly visitors:
- **Cloudflare R2 Object Storage:**
  - **10 GB Storage:** $0.00 / month (10x larger than Supabase free storage).
  - **Egress Bandwidth:** **$0.00 (Zero Egress Fees permanently)**.
- **Migration Effort:** Switch the active adapter in `src/lib/storage/storageService.ts` from `SupabaseStorageAdapter` to `CloudflareR2Adapter` as documented in `MIGRATION_GUIDE.md`.

---

## 6. Database Backup & Disaster Recovery

### Free Tier Automated & Manual Backups
1. **Daily Logical Export:** Administrators can export entire catalogue and enquiry records as JSON directly from the Admin Dashboard.
2. **Supabase CLI Backup Command:**
   ```bash
   npx supabase db dump -f galaxy_backup_$(date +%Y%m%d).sql
   ```
3. **Point-in-Time Recovery Notice:** Free tier retains daily backups for 7 days. Critical business records (Enquiries & Price Authorizations) should be periodically exported to local off-site storage.
