# Security Policy and Architecture — Galaxy Computers

**Project:** Galaxy Computers (Gandhidham, Gujarat, India)  
**Last Security Audit & Verification:** October 29, 2026  
**Document Status:** Production Ready  

---

## 1. Security Architecture & Threat Model

The Galaxy Computers web application is architected according to the **Principle of Least Privilege**, **Defense-in-Depth**, and **Zero-Trust Client Boundaries**. The application is designed as a public-facing product catalogue and lead generation platform that handles sensitive customer contact details, B2B confidential wholesale pricing, and administrative business operations.

```
+-----------------------------------------------------------------------------+
|                               TRUST BOUNDARY 0                              |
|                             Untrusted Client Browser                        |
|  - Anonymous Visitors                                                       |
|  - Form Submitters (Enquiries, Reviews)                                     |
|  - Potential Adversaries (Scrapers, Script Kiddies)                         |
+-----------------------------------------------------------------------------+
                                      |
                     [HTTPS / TLS 1.3 Strict Transport]
                                      v
+-----------------------------------------------------------------------------+
|                               TRUST BOUNDARY 1                              |
|                      Edge Delivery (Cloudflare Pages)                       |
|  - Content Security Policy (CSP), X-Content-Type-Options, HSTS              |
|  - DDoS & Bot Filtering                                                     |
+-----------------------------------------------------------------------------+
                                      |
                           [Public Anon Key (JWT)]
                                      v
+-----------------------------------------------------------------------------+
|                               TRUST BOUNDARY 2                              |
|                    Supabase PostgreSQL Engine & Storage                     |
|  - Row Level Security (RLS) on ALL tables                                   |
|  - Security-Definer View (`products_public_view`) for Price Masking         |
|  - PostgreSQL Atomic Triggers (`trg_prevent_last_admin_removal`)            |
|  - Managed Object Storage Policies (Admin-only uploads)                     |
+-----------------------------------------------------------------------------+
```

### Threat Model Matrix

| Threat ID | Threat Description | Attack Vector | Implemented Mitigation | Residual Risk |
|---|---|---|---|---|
| **T-01** | B2B Restricted Price Scraping | Anonymous user queries public API or inspects browser DOM/JS bundle | Price masking via `products_public_view` returning `NULL` for unauthorized callers. No restricted prices sent to client. | None at data layer. Authorized customers could manually share screenshots. |
| **T-02** | Last Administrator Lockout | Admin deactivates self or concurrent admin removals leave zero admins | PostgreSQL trigger `trg_prevent_last_admin_removal` with `FOR UPDATE` table lock ensuring `>= 1` active admin atomically. | Database superuser manual SQL override if Supabase console is accessed directly. |
| **T-03** | Form Spam / Flooding | Automated bots submitting thousands of fake enquiries or reviews | Client & server honeypot (`website_url` hidden field), Indian mobile regex validation (`+91 [6-9]\d{9}`), and rate-limit guidelines. | Sophisticated human-solved captcha bypass (can add Cloudflare Turnstile if needed). |
| **T-04** | Unauthorized Admin Elevation | Attacker registers via public auth and modifies profile `is_admin = true` | `administrators` table is completely segregated from user metadata; RLS forbids public INSERT; bootstrap script requires direct SQL execution. | Compromise of Supabase dashboard or service-role key. |
| **T-05** | Customer Data Leakage | Competitor queries `enquiries` table to steal business leads | Strict RLS: `enquiries` SELECT policy requires `is_active_admin()` = true or `customer_id = auth.uid()`. Anonymous cannot read. | None. Verified by automated integration tests. |
| **T-06** | Malicious File Upload | Attacker uploads web shell or executable script to product storage | Supabase Storage bucket policy restricts INSERT to verified active admins. Mime type and size validation enforced. | Zero public file write access. |
| **T-07** | Review Impersonation / Fake Reviews | Public user submits reviews pretending to be the owner | All submitted reviews default to `pending` status. Public view filters strictly by `status = 'approved'`. Owner replies require admin role. | Low. Moderate queue regularly. |
| **T-08** | Stored XSS | Attacker injects `<script>` into review comments or enquiry fields | React JSX automatic escaping; HTML injection prevented; specifications sanitized as structured typed key-values. | Low. No `dangerouslySetInnerHTML` in codebase. |

---

## 2. Row Level Security (RLS) Permission Matrix

Every PostgreSQL table in the `supabase/migrations/` schema has Row Level Security explicitly enabled (`ALTER TABLE ... ENABLE ROW LEVEL SECURITY;`).

| Table Name | Anonymous Visitor (`anon`) | Authenticated Customer (`authenticated`) | Active Administrator (`admin`) |
|---|---|---|---|
| `categories` | `SELECT` (active = true) | `SELECT` (active = true) | `SELECT`, `INSERT`, `UPDATE`, `DELETE` |
| `products` (base table) | **NO DIRECT ACCESS** (Enforced via RLS) | `SELECT` (Own authorized products only) | `ALL` (`SELECT`, `INSERT`, `UPDATE`, `DELETE`) |
| `products_public_view` | `SELECT` (Prices masked to `NULL` if restricted/hidden) | `SELECT` (Prices visible if authorized for customer) | `SELECT` (Full unmasked pricing) |
| `product_images` | `SELECT` (All images) | `SELECT` (All images) | `ALL` (`SELECT`, `INSERT`, `UPDATE`, `DELETE`) |
| `customer_price_authorizations` | **NO ACCESS** | `SELECT` (Own records only: `customer_id = auth.uid()`) | `ALL` (Grant, Revoke, Audit) |
| `enquiries` | `INSERT` (New enquiry creation) | `INSERT`, `SELECT` (Own enquiries only) | `ALL` (Read leads, update status, internal notes) |
| `reviews` | `INSERT` (Pending status), `SELECT` (Approved only) | `INSERT` (Pending status), `SELECT` (Approved only) | `ALL` (Approve, Reject, Hide, Reply) |
| `administrators` | **NO ACCESS** | **NO ACCESS** | `SELECT`, `INSERT`, `UPDATE` (Protected by trigger) |
| `admin_audit_logs` | **NO ACCESS** | **NO ACCESS** | `SELECT` (Append-only by system, no UPDATE/DELETE) |
| `business_settings` | `SELECT` (Public details only) | `SELECT` (Public details only) | `SELECT`, `UPDATE` |

---

## 3. Price Protection Protocol

### Non-Negotiable Principle: Zero CSS Hiding
Unlike amateur web applications that send confidential wholesale prices to the browser and hide them with `display: none` or blur filters, Galaxy Computers enforces price visibility at the **PostgreSQL database engine layer**.

### Database View Implementation
```sql
CREATE OR REPLACE VIEW products_public_view AS
SELECT 
    p.id,
    p.name,
    p.slug,
    p.brand,
    p.model,
    p.category_id,
    p.short_description,
    p.full_description,
    p.specifications,
    p.availability,
    p.price_visibility,
    -- PRICE MASKING RULE:
    CASE 
        WHEN p.price_visibility = 'public' THEN p.price
        WHEN p.price_visibility = 'restricted' AND (is_active_admin() OR is_authorized_customer()) THEN p.price
        ELSE NULL 
    END AS price,
    p.featured,
    p.created_at,
    p.updated_at
FROM products p
WHERE p.status = 'published';
```

- When an unauthenticated visitor or unauthorized customer queries `products_public_view`, the `price` column returns raw SQL `NULL`.
- Even if an attacker opens DevTools Network tab, inspects JSON payloads, or runs direct `curl` requests against the Supabase REST endpoint, the price value **does not exist in the HTTP response**.
- When an administrator revokes a customer's authorization, subsequent requests immediately evaluate to `NULL` without token invalidation latency.

---

## 4. Administrator Security & Last-Admin Invariant

### The Invariant
> **There must ALWAYS be at least one active administrator.** No administrator can delete or deactivate the last remaining administrator, whether by accident, malice, or concurrent race condition.

### PostgreSQL Concurrency-Safe Trigger
```sql
CREATE OR REPLACE FUNCTION check_last_admin_invariant()
RETURNS TRIGGER AS $$
DECLARE
    active_count INT;
BEGIN
    -- Acquire exclusive transaction lock on administrators table to prevent race conditions
    PERFORM 1 FROM administrators FOR UPDATE;

    SELECT COUNT(*) INTO active_count 
    FROM administrators 
    WHERE is_active = true AND id != OLD.id;

    IF active_count < 1 THEN
        RAISE EXCEPTION 'Invariant Violation: Cannot remove or deactivate the last active administrator.';
    END IF;

    RETURN OLD;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

### Bootstrap Security
- There are **no hardcoded default credentials** (e.g. `admin/admin` or `admin@galaxy.com`).
- Public user registration never assigns the admin role.
- Initial administrator bootstrapping is performed strictly via direct SQL script execution (`supabase/bootstrap_admin.sql`) during database provisioning, requiring database superuser access.

---

## 5. Input Sanitization & Anti-Spam Protection

### Honeypot Technique
Public forms (Contact, CCTV Enquiry, Product Enquiry) include a hidden form field `website_url`:
- Invisible to human visitors via CSS positioning and screen-reader accessibility tags.
- Automated spam bots automatically populate all input fields.
- Form submission handlers immediately reject any request where `website_url` is non-empty, silently neutralizing bots without spending database write operations.

### Indian Phone Number Validation
To ensure high-quality local leads for Gandhidham:
- Phone numbers are validated against official Indian Telecom E.164 patterns:
  `^(\+91[\-\s]?)?[6789]\d{9}$`
- Rejects international spam bots and invalid numbers before writing to database.

---

## 6. Audit Logging & Non-Repudiation

All security-sensitive administrative actions are logged to the `admin_audit_logs` table:
- Administrator invites and status changes.
- Price authorization grants and revocations.
- Product creation, status updates, and deletions.
- Review moderation and owner replies.
- Business settings adjustments.

`admin_audit_logs` has no `UPDATE` or `DELETE` RLS policies granted to any role, ensuring tamper-resistance.

---

## 7. Operational Incident Response & Key Rotation

In the event of suspected credential compromise:

### Step 1: Rotate Supabase API Keys
1. Log in to the [Supabase Dashboard](https://supabase.com/dashboard).
2. Navigate to **Project Settings** > **API**.
3. Under **Project API Keys**, click **Generate New JWT Secret** and rotate both `anon` and `service_role` keys.
4. Immediately update the environment variables in Cloudflare Pages and trigger a redeployment.

### Step 2: Audit Active Administrators
Run the following SQL query in the Supabase SQL Editor:
```sql
SELECT email, is_active, created_at, last_sign_in_at 
FROM administrators 
JOIN auth.users ON administrators.user_id = auth.users.id;
```
Deactivate any suspicious accounts:
```sql
UPDATE administrators SET is_active = false WHERE email = 'compromised@example.com';
```

### Step 3: Inspect Audit Logs
```sql
SELECT action, entity_type, entity_id, actor_email, details, created_at 
FROM admin_audit_logs 
ORDER BY created_at DESC 
LIMIT 100;
```

---

## 8. Reporting Security Vulnerabilities

If you discover a security vulnerability in this application:
1. **Do not disclose it publicly or open a public GitHub issue.**
2. Send an email to: `security@galaxycomputers-example.com` (replace with verified owner email upon handover).
3. Include detailed reproduction steps, payload examples, and affected components.
4. The team will acknowledge receipt within 48 hours and provide a remediation timeline.
