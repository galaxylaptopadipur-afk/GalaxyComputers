-- ==============================================================================
-- GALAXY COMPUTERS — SEED DATA
-- Local Business: Gandhidham, Gujarat, India
-- ==============================================================================

-- 1. SEED CATEGORIES
INSERT INTO categories (id, name, slug, description, display_order, is_archived) VALUES
  ('c1111111-1111-1111-1111-111111111111', 'Laptops & Desktops', 'laptops-desktops', 'New and quality refurbished business laptops, student notebooks, and custom office desktops.', 1, false),
  ('c2222222-2222-2222-2222-222222222222', 'CCTV & Surveillance', 'cctv-surveillance', 'High-definition IP & HD outdoor/indoor security cameras, DVR/NVR recorders, and installation kits.', 2, false),
  ('c3333333-3333-3333-3333-333333333333', 'RAM & High-Speed Storage', 'ram-storage', 'DDR4/DDR5 desktop and laptop RAM modules, ultra-fast NVMe M.2 SSDs, and external backup drives.', 3, false),
  ('c4444444-4444-4444-4444-444444444444', 'Power Adapters & Chargers', 'chargers-power-adapters', 'Original and certified replacement USB-C, barrel-pin laptop chargers, and desktop SMPS units.', 4, false),
  ('c5555555-5555-5555-5555-555555555555', 'Computer Components', 'computer-components', 'Motherboards, graphics cards, CPU coolers, cabinets, and PC repair hardware.', 5, false),
  ('c6666666-6666-6666-6666-666666666666', 'Keyboards, Mice & Accessories', 'keyboards-mice', 'Ergonomic wireless keyboards, precision optical mice, webcams, and USB hubs.', 6, false),
  ('c7777777-7777-7777-7777-777777777777', 'Networking & Wi-Fi Routers', 'networking-routers', 'Gigabit dual-band Wi-Fi routers, network switches, Cat6 patch cables, and Wi-Fi dongles.', 7, false),
  ('c8888888-8888-8888-8888-888888888888', 'Monitors & Displays', 'monitors-displays', 'IPS full HD office monitors, gaming high-refresh displays, and display cables.', 8, false)
ON CONFLICT (slug) DO NOTHING;

-- 2. SEED PRODUCTS
INSERT INTO products (
  id, name, slug, brand, model, category_id,
  short_description, full_description,
  availability_status, publication_status,
  price, price_visibility, is_featured, specifications
) VALUES
(
  'a1111111-1111-4111-8111-111111111111',
  'Dell Latitude 5420 Business Laptop (Refurbished Grade A)',
  'dell-latitude-5420-refurbished',
  'Dell',
  'Latitude 5420',
  'c1111111-1111-1111-1111-111111111111',
  'Tested Grade-A business laptop with 11th Gen Intel Core i5, 16GB RAM, and 512GB NVMe SSD. Ideal for office work and accounting.',
  'Dell Latitude 5420 is engineered for enterprise reliability. Thoroughly tested by Galaxy Computers technicians in Gandhidham with certified component diagnostics, clean thermal paste reapplication, and fresh Windows 11 Pro installation. Comes with our standard store warranty.',
  'in_stock',
  'published',
  28500.00,
  'restricted', -- Price restricted to verified clients
  true,
  '[
    {"group": "Performance", "key": "Processor", "value": "Intel Core i5-1145G7 (4 Cores, up to 4.40 GHz)", "unit": null, "type": "text", "order": 1},
    {"group": "Memory", "key": "RAM", "value": 16, "unit": "GB DDR4 (Expandable to 64GB)", "type": "number", "order": 2},
    {"group": "Storage", "key": "Storage Drive", "value": 512, "unit": "GB M.2 NVMe PCIe SSD", "type": "number", "order": 3},
    {"group": "Display", "key": "Screen Size", "value": "14.0-inch FHD (1920 x 1080) Anti-Glare", "unit": null, "type": "text", "order": 4},
    {"group": "Condition & Warranty", "key": "Condition", "value": "Refurbished - Grade A", "unit": null, "type": "text", "order": 5},
    {"group": "Condition & Warranty", "key": "Store Warranty", "value": "6 Months Galaxy Computers Store Warranty", "unit": null, "type": "text", "order": 6},
    {"group": "Condition & Warranty", "key": "Battery Backup", "value": "3.5 to 4.5 Hours tested", "unit": null, "type": "text", "order": 7}
  ]'::jsonb
),
(
  'a2222222-2222-4222-8222-222222222222',
  'CP Plus 4MP Guard+ Full-Color Outdoor Bullet CCTV Camera',
  'cp-plus-4mp-outdoor-bullet-camera',
  'CP Plus',
  'CP-GPC-T40PL2-S',
  'c2222222-2222-2222-2222-222222222222',
  'Weatherproof 4MP outdoor CCTV camera with full-colour night vision, built-in mic, and 20m IR range.',
  'Engineered for Indian harsh weather conditions, dust resistance in Kutch coastal climate, and 24/7 crystal-clear recording. Features built-in warm LED lights for colour video even in pitch-black conditions. Galaxy Computers provides professional installation in Gandhidham and Adipur.',
  'in_stock',
  'published',
  1850.00,
  'public',
  true,
  '[
    {"group": "Optics & Sensor", "key": "Sensor Resolution", "value": 4, "unit": "MP (2560 x 1440)", "type": "number", "order": 1},
    {"group": "Night Vision", "key": "Night Vision Type", "value": "Full-Color Warm LED & Smart IR", "unit": null, "type": "text", "order": 2},
    {"group": "Night Vision", "key": "Night Range", "value": 20, "unit": "Meters", "type": "number", "order": 3},
    {"group": "Audio", "key": "Built-in Microphone", "value": true, "unit": null, "type": "boolean", "order": 4},
    {"group": "Durability", "key": "Ingress Protection", "value": "IP67 Weatherproof & Dustproof", "unit": null, "type": "text", "order": 5},
    {"group": "Warranty", "key": "Manufacturer Warranty", "value": "2 Years Official CP Plus India Warranty", "unit": null, "type": "text", "order": 6}
  ]'::jsonb
),
(
  'a3333333-3333-4333-8333-333333333333',
  'Hikvision 8-Channel Turbo HD AcuSense DVR System',
  'hikvision-8ch-turbo-hd-dvr',
  'Hikvision',
  'iDS-7208HQHI-M1/S',
  'c2222222-2222-2222-2222-222222222222',
  '8-channel smart DVR with deep-learning human and vehicle target classification, H.265+ compression, and up to 10TB SATA support.',
  'Reduces false alarms caused by rain or leaves with AI AcuSense classification. Supports 8 analog cameras + 2 IP channels. Ideal for Gandhidham residential bungalows, godowns, shops, and transport offices.',
  'in_stock',
  'published',
  5200.00,
  'restricted', -- Price restricted
  true,
  '[
    {"group": "System", "key": "Channels", "value": 8, "unit": "BNC Channels + 2 IP Channels", "type": "number", "order": 1},
    {"group": "AI Analytics", "key": "False Alarm Filter", "value": "Human & Vehicle Target Classification", "unit": null, "type": "text", "order": 2},
    {"group": "Compression", "key": "Video Codec", "value": "H.265 Pro+ / H.265 / H.264", "unit": null, "type": "text", "order": 3},
    {"group": "Storage", "key": "SATA Capacity", "value": 10, "unit": "TB max per SATA slot", "type": "number", "order": 4},
    {"group": "Warranty", "key": "Warranty", "value": "2 Years Hikvision India Warranty", "unit": null, "type": "text", "order": 5}
  ]'::jsonb
),
(
  'a4444444-4444-4444-8444-444444444444',
  'Samsung 980 1TB PCIe 3.0 NVMe M.2 Internal SSD',
  'samsung-980-1tb-nvme-ssd',
  'Samsung',
  'MZ-V8V1T0BW',
  'c3333333-3333-3333-3333-333333333333',
  'Blazing fast NVMe SSD with up to 3,500 MB/s read speed. Perfect upgrade for laptops and desktops.',
  'Upgrade your slow PC or laptop in Gandhidham with Samsung 980 NVMe SSD. Experience instant boot times, smooth software launches, and reliable endurance backed by Samsung V-NAND technology. Free installation and OS cloning available at our shop.',
  'in_stock',
  'published',
  6499.00,
  'public',
  true,
  '[
    {"group": "Capacity & Interface", "key": "Capacity", "value": 1, "unit": "TB", "type": "number", "order": 1},
    {"group": "Capacity & Interface", "key": "Form Factor", "value": "M.2 2280 NVMe PCIe Gen 3.0 x4", "unit": null, "type": "text", "order": 2},
    {"group": "Speed", "key": "Sequential Read Speed", "value": 3500, "unit": "MB/s", "type": "number", "order": 3},
    {"group": "Speed", "key": "Sequential Write Speed", "value": 3000, "unit": "MB/s", "type": "number", "order": 4},
    {"group": "Endurance", "key": "TBW Rating", "value": 600, "unit": "TBW", "type": "number", "order": 5},
    {"group": "Warranty", "key": "Warranty", "value": "5 Years Limited Manufacturer Warranty", "unit": null, "type": "text", "order": 6}
  ]'::jsonb
),
(
  'a5555555-5555-4555-8555-555555555555',
  'Crucial 16GB DDR4 3200MHz Desktop RAM Module',
  'crucial-16gb-ddr4-3200mhz-ram',
  'Crucial',
  'CT16G4DFRA32A',
  'c3333333-3333-3333-3333-333333333333',
  'High-speed 16GB desktop memory module for multitasking, photo/video editing, and gaming.',
  'Boost your computer performance with authentic Crucial DDR4 3200MHz RAM. Tested for 100% stability on Intel and AMD motherboard chipsets. Tested and installed in Gandhidham.',
  'in_stock',
  'published',
  2750.00,
  'public',
  false,
  '[
    {"group": "Specifications", "key": "Memory Type", "value": "DDR4 UDIMM Non-ECC", "unit": null, "type": "text", "order": 1},
    {"group": "Specifications", "key": "Capacity", "value": 16, "unit": "GB", "type": "number", "order": 2},
    {"group": "Specifications", "key": "Speed", "value": 3200, "unit": "MT/s (MHz)", "type": "number", "order": 3},
    {"group": "Specifications", "key": "Voltage", "value": 1.2, "unit": "V", "type": "number", "order": 4},
    {"group": "Warranty", "key": "Warranty", "value": "10 Years Limited Warranty (Micron/Crucial)", "unit": null, "type": "text", "order": 5}
  ]'::jsonb
),
(
  'a6666666-6666-4666-8666-666666666666',
  'Dell 65W USB Type-C Original Laptop Power Adapter',
  'dell-65w-usb-c-laptop-charger',
  'Dell',
  'HA65NM190',
  'c4444444-4444-4444-4444-444444444444',
  'Original Dell 65W Type-C power adapter with power cord for Latitude, XPS, and Inspiron series.',
  'Avoid damaging your laptop battery with cheap duplicates. This genuine Dell 65W USB-C charger regulates voltage safely and includes built-in surge protection against voltage fluctuations.',
  'in_stock',
  'published',
  1950.00,
  'public',
  false,
  '[
    {"group": "Power", "key": "Output Wattage", "value": 65, "unit": "Watts", "type": "number", "order": 1},
    {"group": "Power", "key": "Connector Type", "value": "USB Type-C", "unit": null, "type": "text", "order": 2},
    {"group": "Power", "key": "Input Voltage", "value": "100-240V ~ 50-60Hz", "unit": null, "type": "text", "order": 3},
    {"group": "Protection", "key": "Surge Protection", "value": true, "unit": null, "type": "boolean", "order": 4},
    {"group": "Warranty", "key": "Warranty", "value": "1 Year Dell India Replacement Warranty", "unit": null, "type": "text", "order": 5}
  ]'::jsonb
),
(
  'a7777777-7777-4777-8777-777777777777',
  'TP-Link Archer AX12 Dual-Band Wi-Fi 6 Gigabit Router',
  'tp-link-archer-ax12-wifi6-router',
  'TP-Link',
  'Archer AX12',
  'c7777777-7777-7777-7777-777777777777',
  'Next-gen Wi-Fi 6 router with speeds up to 1.5 Gbps, 4 high-gain antennas, and beamforming technology.',
  'Eliminate dead zones in your Gandhidham home or office. With Wi-Fi 6 technology, connect more smartphones, CCTV cameras, smart TVs, and laptops simultaneously without lagging.',
  'in_stock',
  'published',
  2699.00,
  'public',
  false,
  '[
    {"group": "Wireless", "key": "Wi-Fi Standard", "value": "Wi-Fi 6 (802.11ax)", "unit": null, "type": "text", "order": 1},
    {"group": "Wireless", "key": "Speed", "value": "1201 Mbps (5GHz) + 300 Mbps (2.4GHz)", "unit": null, "type": "text", "order": 2},
    {"group": "Ports", "key": "Gigabit Ports", "value": "1 Gigabit WAN + 3 Gigabit LAN", "unit": null, "type": "text", "order": 3},
    {"group": "Antennas", "key": "Antenna Count", "value": 4, "unit": "High-gain antennas", "type": "number", "order": 4},
    {"group": "Security", "key": "WPA3 Support", "value": true, "unit": null, "type": "boolean", "order": 5},
    {"group": "Warranty", "key": "Warranty", "value": "3 Years TP-Link India Warranty", "unit": null, "type": "text", "order": 6}
  ]'::jsonb
),
(
  'a8888888-8888-4888-8888-888888888888',
  'Logitech MK270 Wireless Keyboard and Mouse Combo',
  'logitech-mk270-wireless-combo',
  'Logitech',
  'MK270',
  'c6666666-6666-6666-6666-666666666666',
  'Reliable 2.4 GHz wireless combo with long battery life, spill-resistant design, and nano USB receiver.',
  'The most trusted wireless keyboard and mouse combo for offices, schools, and home computer desks. Works up to 10 meters away with zero delays.',
  'in_stock',
  'published',
  1649.00,
  'public',
  false,
  '[
    {"group": "Connectivity", "key": "Wireless Type", "value": "2.4 GHz Advanced Wireless (10m range)", "unit": null, "type": "text", "order": 1},
    {"group": "Battery", "key": "Keyboard Battery Life", "value": 36, "unit": "Months (2x AAA)", "type": "number", "order": 2},
    {"group": "Battery", "key": "Mouse Battery Life", "value": 12, "unit": "Months (1x AA)", "type": "number", "order": 3},
    {"group": "Design", "key": "Spill Resistant", "value": true, "unit": null, "type": "boolean", "order": 4},
    {"group": "Warranty", "key": "Warranty", "value": "3 Years Logitech India Warranty", "unit": null, "type": "text", "order": 5}
  ]'::jsonb
),
(
  'a9999999-9999-4999-8999-999999999999',
  'Galaxy Custom Gaming / Workstation PC Build Package',
  'galaxy-custom-workstation-pc',
  'Galaxy Custom',
  'GC-STATION-2026',
  'c1111111-1111-1111-1111-111111111111',
  'Tailor-made desktop for video editors, architects (AutoCAD), 3D rendering, and esports gaming.',
  'Constructed on-demand at Galaxy Computers workshop in Gandhidham using premium certified components from ASUS, MSI, Intel, AMD, and Corsair. Customized exactly to your software requirements and budget.',
  'on_request',
  'published',
  NULL,
  'hidden', -- Price is hidden (negotiated custom package)
  true,
  '[
    {"group": "Customization", "key": "Processor Options", "value": "Intel Core i7/i9 or AMD Ryzen 7/9", "unit": null, "type": "text", "order": 1},
    {"group": "Customization", "key": "Graphics Options", "value": "NVIDIA GeForce RTX 4060 / 4070 / 4080", "unit": null, "type": "text", "order": 2},
    {"group": "Customization", "key": "RAM Options", "value": "32GB to 128GB DDR5", "unit": null, "type": "text", "order": 3},
    {"group": "Assembly & Testing", "key": "Stress Testing", "value": "24-Hour Thermal & Memory Benchmark Test", "unit": null, "type": "text", "order": 4},
    {"group": "Service", "key": "Local Support", "value": "1 Year Free On-site/In-store Support in Gandhidham", "unit": null, "type": "text", "order": 5}
  ]'::jsonb
)
ON CONFLICT (slug) DO NOTHING;

-- 3. SEED PRODUCT IMAGES
INSERT INTO product_images (
  id, product_id, storage_path, public_url, alt_text, display_order, is_primary
) VALUES
  ('b0000001-0000-4000-8000-000000000001', 'a1111111-1111-4111-8111-111111111111', 'products/dell-latitude-1.webp', 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=800&auto=format&fit=crop&q=80', 'Dell Latitude 5420 Refurbished Laptop Front View', 1, true),
  ('b0000002-0000-4000-8000-000000000002', 'a1111111-1111-4111-8111-111111111111', 'products/dell-latitude-2.webp', 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=800&auto=format&fit=crop&q=80', 'Dell Latitude 5420 Keyboard and Screen Details', 2, false),
  ('b0000003-0000-4000-8000-000000000003', 'a2222222-2222-4222-8222-222222222222', 'products/cp-plus-cctv-1.webp', 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?w=800&auto=format&fit=crop&q=80', 'CP Plus 4MP Outdoor Bullet CCTV Camera', 1, true),
  ('b0000004-0000-4000-8000-000000000004', 'a3333333-3333-4333-8333-333333333333', 'products/hikvision-dvr-1.webp', 'https://images.unsplash.com/photo-1544652478-6653e09f18a2?w=800&auto=format&fit=crop&q=80', 'Hikvision 8CH Turbo HD AcuSense DVR', 1, true),
  ('b0000005-0000-4000-8000-000000000005', 'a4444444-4444-4444-8444-444444444444', 'products/samsung-ssd-1.webp', 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=800&auto=format&fit=crop&q=80', 'Samsung 980 1TB NVMe M.2 SSD', 1, true),
  ('b0000006-0000-4000-8000-000000000006', 'a5555555-5555-4555-8555-555555555555', 'products/crucial-ram-1.webp', 'https://images.unsplash.com/photo-1562976540-1502c2145186?w=800&auto=format&fit=crop&q=80', 'Crucial 16GB DDR4 Desktop Memory', 1, true),
  ('b0000007-0000-4000-8000-000000000007', 'a6666666-6666-4666-8666-666666666666', 'products/dell-charger-1.webp', 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=800&auto=format&fit=crop&q=80', 'Dell 65W USB-C Laptop Charger Adapter', 1, true),
  ('b0000008-0000-4000-8000-000000000008', 'a7777777-7777-4777-8777-777777777777', 'products/tplink-router-1.webp', 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=800&auto=format&fit=crop&q=80', 'TP-Link Archer AX12 Wi-Fi 6 Router', 1, true),
  ('b0000009-0000-4000-8000-000000000009', 'a8888888-8888-4888-8888-888888888888', 'products/logitech-combo-1.webp', 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop&q=80', 'Logitech MK270 Wireless Keyboard and Mouse', 1, true),
  ('b0000010-0000-4000-8000-000000000010', 'a9999999-9999-4999-8999-999999999999', 'products/custom-pc-1.webp', 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=800&auto=format&fit=crop&q=80', 'Galaxy Custom Gaming and Workstation PC Build', 1, true)
ON CONFLICT (id) DO NOTHING;

-- 4. SEED APPROVED REVIEWS WITH OWNER RESPONSES
INSERT INTO reviews (
  id, customer_name, rating, review_text, customer_email, status, owner_response, owner_response_at
) VALUES
(
  'd1111111-1111-4111-8111-111111111111',
  'Rajesh V. Thacker',
  5,
  'Installed 6 CP Plus CCTV cameras at our timber warehouse in Gandhidham. Installation was clean with proper PVC conduits. Galaxy Computers team came on time and guided our staff on mobile viewing setup.',
  'rajesh.thacker@example.com',
  'approved',
  'Thank you Rajesh Bhai for trusting Galaxy Computers with your warehouse security. We are always a phone call away for any camera support!',
  NOW() - INTERVAL '5 days'
),
(
  'd2222222-2222-4222-8222-222222222222',
  'Pooja Patel',
  5,
  'Purchased a refurbished Dell Latitude laptop for my brother studying in engineering college. The laptop is in scratchless condition with good battery life. Very honest advice given by the shop owner.',
  'pooja.p@example.com',
  'approved',
  'Glad to hear that Pooja Ji! Wishing your brother great success in his studies. Remember you have 6 months store warranty.',
  NOW() - INTERVAL '12 days'
),
(
  'd3333333-3333-4333-8333-333333333333',
  'Dharmesh Solanki',
  5,
  'Upgraded my desktop with Samsung 1TB SSD and 16GB Crucial RAM. Boot time went from 3 minutes to just 12 seconds! Genuine products and fair pricing in Gandhidham.',
  'dharmesh.s@example.com',
  'approved',
  'Thank you Dharmesh Bhai for your feedback. Enjoy the superfast computing speed!',
  NOW() - INTERVAL '18 days'
)
ON CONFLICT (id) DO NOTHING;

-- 5. SEED CONFIGURABLE BUSINESS SETTINGS
INSERT INTO business_settings (key, value) VALUES
(
  'contact_info',
  '{
    "business_name": "Galaxy Computers",
    "tagline": "Quality Computer Accessories & CCTV Surveillance Solutions",
    "owner_display_name": "Proprietor",
    "phone": "+91 98250 12345",
    "whatsapp": "+91 98250 12345",
    "email": "info@galaxycomputers-gandhidham.com",
    "address_line1": "Shop No. 12, Ground Floor, Commercial Complex",
    "address_line2": "Near Oslo Cinema Road, Sector 1",
    "city": "Gandhidham",
    "district": "Kutch",
    "state": "Gujarat",
    "pincode": "370201",
    "country": "India",
    "google_maps_url": "https://maps.google.com/?q=Gandhidham+Gujarat"
  }'::jsonb
),
(
  'operating_hours',
  '{
    "monday_saturday": "10:00 AM - 8:30 PM",
    "sunday": "Closed (Available for Emergency CCTV Breakdown Calls)",
    "lunch_break": "2:00 PM - 3:30 PM"
  }'::jsonb
),
(
  'cctv_services_catalog',
  '{
    "hero_headline": "Professional CCTV Installation & Maintenance in Gandhidham & Kutch",
    "hero_subheading": "Securing homes, shops, timber yards, port logistics offices, and industrial factories with crystal-clear 24/7 video surveillance.",
    "services": [
      {
        "title": "Complete CCTV System Installation",
        "description": "End-to-end setup including HD/IP bullet and dome cameras, DVR/NVR configuration, casing-capping, cable laying, and smartphone live feed setup.",
        "icon": "ShieldCheck"
      },
      {
        "title": "CCTV System Upgrades & Expansions",
        "description": "Upgrade old blurry analog cameras to high-definition 4MP/5MP smart full-colour cameras with AI human detection.",
        "icon": "ArrowUpCircle"
      },
      {
        "title": "DVR / NVR Repair & Hard Drive Recovery",
        "description": "Troubleshoot recording failures, beep errors, hard disk replacement, password reset, and backup footage extraction.",
        "icon": "HardDrive"
      },
      {
        "title": "Annual Maintenance & Camera Troubleshooting",
        "description": "Lens cleaning, wire repair, power supply (SMPS) testing, night vision fix, and preventive maintenance for commercial sites.",
        "icon": "Wrench"
      }
    ]
  }'::jsonb
)
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
