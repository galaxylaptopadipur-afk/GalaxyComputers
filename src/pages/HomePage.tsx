import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Cpu,
  Shield,
  HardDrive,
  Laptop,
  Camera,
  ArrowRight,
  Phone,
  MessageSquare,
  MapPin,
  CheckCircle,
  Star,
  Clock,
  Sparkles,
  Wrench,
  Zap,
} from 'lucide-react';
import type { Product, Category, Review } from '@/types';
import {
  productRepository,
  categoryRepository,
  reviewRepository,
} from '@/lib/database/repositories';
import { ProductCard } from '@/features/products/components/ProductCard';
import { Button } from '@/components/ui/Button';
import { createWhatsAppLink } from '@/lib/formatting/formatters';

export const HomePage: React.FC = () => {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [prodResult, catList, reviewList] = await Promise.all([
          productRepository.listPublished({ isFeatured: true, pageSize: 6 }),
          categoryRepository.listActive(),
          reviewRepository.listApproved(),
        ]);
        setFeaturedProducts(prodResult.items);
        setCategories(catList);
        setReviews(reviewList.slice(0, 3));
      } catch (err) {
        console.error('Failed to load homepage data', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  const whatsappLink = createWhatsAppLink(
    '+919825012345',
    'Hello Galaxy Computers Gandhidham, I would like to enquire about your products and services.'
  );

  return (
    <div className="space-y-16 sm:space-y-24 pb-12">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-navy-950 via-navy-900 to-navy-950 text-white pt-12 pb-20 sm:pt-20 sm:pb-28">
        {/* Subtle Tech Grid Background */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b15_1px,transparent_1px),linear-gradient(to_bottom,#1e293b15_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            {/* Local Trust Pill */}
            <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-brand-950/80 border border-brand-500/30 text-brand-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-brand-400" />
              <span>Gandhidham’s Trusted Computer Store & CCTV Specialists</span>
            </div>

            {/* Headline */}
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
              Quality Computer Products &{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-400 via-sky-300 to-brand-500">
                Professional CCTV Services
              </span>
            </h1>

            {/* Subheading */}
            <p className="text-sm sm:text-base lg:text-lg text-slate-300 leading-relaxed max-w-2xl mx-auto">
              Serving Gandhidham, Adipur, and the Kutch region with tested business laptops, high-speed RAM & SSD storage, original power adapters, and reliable on-site security camera installation.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
              <Link to="/products" className="w-full sm:w-auto">
                <Button variant="accent" size="lg" className="w-full sm:w-auto font-semibold">
                  <span>Browse Product Catalogue</span>
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>

              <Link to="/cctv-services" className="w-full sm:w-auto">
                <Button
                  variant="outline"
                  size="lg"
                  className="w-full sm:w-auto text-white border-slate-700 hover:bg-slate-800"
                >
                  <Shield className="w-4 h-4 mr-2 text-brand-400" />
                  <span>Get CCTV Quote</span>
                </Button>
              </Link>

              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto"
              >
                <Button
                  variant="primary"
                  size="lg"
                  className="w-full sm:w-auto !bg-emerald-600 hover:!bg-emerald-500 !text-white !border-emerald-500"
                >
                  <MessageSquare className="w-4 h-4 mr-2" />
                  <span>WhatsApp Enquiries</span>
                </Button>
              </a>
            </div>

            {/* Highlights Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-10 border-t border-slate-800/80 text-left">
              <div className="flex items-center space-x-2.5">
                <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span className="text-xs text-slate-300 font-medium">100% Genuine Hardware</span>
              </div>
              <div className="flex items-center space-x-2.5">
                <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span className="text-xs text-slate-300 font-medium">On-Site CCTV Setup</span>
              </div>
              <div className="flex items-center space-x-2.5">
                <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span className="text-xs text-slate-300 font-medium">Direct Store Warranty</span>
              </div>
              <div className="flex items-center space-x-2.5">
                <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span className="text-xs text-slate-300 font-medium">Gandhidham Shop Support</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. PRODUCT CATEGORIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-8 gap-4">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-brand-600 mb-1">
              Store Catalogue
            </h2>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-navy-950">
              Explore by Category
            </h3>
          </div>
          <Link
            to="/categories"
            className="text-xs sm:text-sm font-semibold text-brand-600 hover:text-brand-700 flex items-center"
          >
            <span>View All Categories</span>
            <ArrowRight className="w-4 h-4 ml-1" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/products?category=${cat.id}`}
              className="group p-5 bg-white rounded-xl border border-slate-200/90 shadow-xs hover:border-brand-500 hover:shadow-md transition-all duration-200 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-lg bg-brand-50 text-brand-600 group-hover:bg-brand-600 group-hover:text-white transition-colors flex items-center justify-center">
                  {cat.slug.includes('cctv') ? (
                    <Camera className="w-5 h-5" />
                  ) : cat.slug.includes('laptop') ? (
                    <Laptop className="w-5 h-5" />
                  ) : cat.slug.includes('ram') || cat.slug.includes('storage') ? (
                    <HardDrive className="w-5 h-5" />
                  ) : (
                    <Cpu className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-900 group-hover:text-brand-600 transition-colors">
                    {cat.name}
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                    {cat.description}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 mt-4 flex items-center justify-between text-xs text-slate-400 group-hover:text-brand-600">
                <span className="font-medium text-[11px]">
                  {cat.productCount !== undefined ? `${cat.productCount} Items` : 'Browse'}
                </span>
                <ArrowRight className="w-3.5 h-3.5 transform group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. FEATURED PRODUCTS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-8 gap-4">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-brand-600 mb-1">
              Curated Stock
            </h2>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-navy-950">
              Featured Products & In-Store Deals
            </h3>
          </div>
          <Link
            to="/products"
            className="text-xs sm:text-sm font-semibold text-brand-600 hover:text-brand-700 flex items-center"
          >
            <span>See Full Catalogue</span>
            <ArrowRight className="w-4 h-4 ml-1" />
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-80 bg-slate-200 rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* 4. CCTV SURVEILLANCE HERO PROMO */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-navy-950 via-slate-900 to-navy-900 rounded-2xl p-6 sm:p-10 lg:p-12 text-white border border-navy-800 shadow-xl overflow-hidden relative">
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div className="space-y-4">
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-brand-500/20 text-brand-300 text-xs font-semibold">
                <Camera className="w-3.5 h-3.5" />
                <span>Security & Surveillance in Gandhidham</span>
              </div>
              <h3 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                Secure Your Home, Shop & Industrial Godown with Smart CCTV
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                We design and install customized CCTV systems for residential bungalows, shops, transport offices, and port timber yards in Gandhidham. Full-colour night vision, AI human classification, and smartphone live feed setup included.
              </p>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-300 pt-2">
                <li className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  <span>CP Plus & Hikvision HD & IP Camera Installation</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  <span>Free site inspection in Gandhidham & Adipur</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  <span>Quick repair, DVR password resets, and hard drive upgrades</span>
                </li>
              </ul>
              <div className="pt-4 flex flex-wrap gap-3">
                <Link to="/cctv-services">
                  <Button variant="accent" size="md" className="font-semibold">
                    Request CCTV Consultation
                  </Button>
                </Link>
                <a href={whatsappLink} target="_blank" rel="noopener noreferrer">
                  <Button
                    variant="outline"
                    size="md"
                    className="text-white border-slate-700 hover:bg-slate-800"
                  >
                    <MessageSquare className="w-4 h-4 mr-1.5 text-emerald-400" />
                    Quick WhatsApp Quote
                  </Button>
                </a>
              </div>
            </div>

            <div className="bg-navy-900/80 rounded-xl p-6 border border-navy-800 space-y-4">
              <h4 className="text-sm font-bold text-white uppercase tracking-wider">
                Why Local Customers Choose Galaxy Computers
              </h4>
              <div className="space-y-3">
                <div className="p-3 bg-navy-950/60 rounded-lg border border-navy-800">
                  <div className="text-xs font-bold text-brand-300">Clean Conduit Wiring</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    No messy hanging wires. We use protective PVC casing-capping suitable for Kutch heat and dust.
                  </div>
                </div>
                <div className="p-3 bg-navy-950/60 rounded-lg border border-navy-800">
                  <div className="text-xs font-bold text-brand-300">Mobile Live Feed Training</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    Our technicians configure your smartphone app and guide family and staff step-by-step.
                  </div>
                </div>
                <div className="p-3 bg-navy-950/60 rounded-lg border border-navy-800">
                  <div className="text-xs font-bold text-brand-300">Dedicated Service Warranty</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    Direct local support in Gandhidham. We resolve video feed glitches and power adaptor issues fast.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. VERIFIED STORE SERVICES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-xs font-bold uppercase tracking-wider text-brand-600 mb-1">
            Store Expertise
          </h2>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-navy-950">
            Professional Computer Services
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 mt-2">
            Verified hardware services performed at our Gandhidham workshop.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 bg-white rounded-xl border border-slate-200/90 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-lg bg-sky-50 text-brand-600 flex items-center justify-center">
              <Laptop className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-base text-slate-900">Laptop Repair & Diagnostics</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Screen replacements, keyboard fixes, battery diagnostics, hinge repair, and internal thermal cleaning for HP, Dell, Lenovo, and Asus laptops.
            </p>
          </div>

          <div className="p-6 bg-white rounded-xl border border-slate-200/90 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-lg bg-sky-50 text-brand-600 flex items-center justify-center">
              <Zap className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-base text-slate-900">SSD & RAM Speed Upgrades</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Speed up slow laptops and desktops. We clone your operating system to high-speed NVMe or SATA SSDs with zero data loss.
            </p>
          </div>

          <div className="p-6 bg-white rounded-xl border border-slate-200/90 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-lg bg-sky-50 text-brand-600 flex items-center justify-center">
              <Wrench className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-base text-slate-900">Custom Workstation & Office PCs</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Tailored desktop builds for commercial accounting (Tally), architects (AutoCAD), video editing, and educational institutions.
            </p>
          </div>
        </div>
      </section>

      {/* 6. REAL CUSTOMER REVIEWS & OWNER RESPONSES */}
      <section className="bg-slate-100/70 py-16 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-8 gap-4">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-brand-600 mb-1">
                Local Reputation
              </h2>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-navy-950">
                What Customers Say in Gandhidham
              </h3>
            </div>
            <Link
              to="/reviews"
              className="text-xs sm:text-sm font-semibold text-brand-600 hover:text-brand-700 flex items-center"
            >
              <span>Read All Reviews or Share Feedback</span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.map((review) => (
              <div
                key={review.id}
                className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center space-x-1 text-amber-400">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < review.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-xs text-slate-600 italic leading-relaxed">
                    "{review.reviewText}"
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100">
                  <div className="font-semibold text-xs text-slate-900">{review.customerName}</div>
                  <div className="text-[10px] text-slate-400">Verified Local Customer</div>

                  {review.ownerResponse && (
                    <div className="mt-3 p-2.5 bg-slate-50 rounded-lg border-l-2 border-brand-500 text-[11px] text-slate-600">
                      <span className="font-bold text-slate-800 block mb-0.5">Galaxy Computers:</span>
                      {review.ownerResponse}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. LOCAL STORE LOCATION & CONTACT SUMMARY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-10 shadow-sm grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
              <MapPin className="w-3.5 h-3.5 text-brand-600" />
              <span>Visit our Gandhidham Store</span>
            </div>
            <h3 className="text-2xl font-bold text-navy-950">
              Visit Galaxy Computers in Sector 1, Gandhidham
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              Drop by our shop to test refurbished business laptops, pick up computer accessories, or discuss your commercial CCTV camera requirements directly with the owner.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 text-xs text-slate-600">
              <div className="flex items-start space-x-3 p-3 bg-slate-50 rounded-lg">
                <MapPin className="w-5 h-5 text-brand-600 flex-shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-slate-900">Store Address</div>
                  <div className="text-slate-500 mt-0.5">
                    Shop No. 12, Ground Floor, Commercial Complex, Near Oslo Cinema Road, Sector 1, Gandhidham, Gujarat 370201
                  </div>
                </div>
              </div>

              <div className="flex items-start space-x-3 p-3 bg-slate-50 rounded-lg">
                <Clock className="w-5 h-5 text-brand-600 flex-shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-slate-900">Operating Hours</div>
                  <div className="text-slate-500 mt-0.5">
                    Monday to Saturday: 10:00 AM – 8:30 PM<br />
                    Sunday: Closed
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap gap-3">
              <a
                href="https://maps.google.com/?q=Gandhidham+Gujarat"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button variant="outline" size="sm" className="text-xs">
                  <MapPin className="w-3.5 h-3.5 mr-1 text-red-500" />
                  Get Google Maps Directions
                </Button>
              </a>

              <a href="tel:+919825012345">
                <Button variant="secondary" size="sm" className="text-xs">
                  <Phone className="w-3.5 h-3.5 mr-1 text-brand-600" />
                  Call +91 98250 12345
                </Button>
              </a>
            </div>
          </div>

          <div className="bg-navy-950 text-white rounded-xl p-6 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="text-amber-400 text-xs font-bold uppercase tracking-wider">
                Direct Deal Negotiation
              </div>
              <h4 className="text-lg font-bold">Looking for Bulk or Custom Quotes?</h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                We supply computer accessories and security cameras to schools, shipping offices, and shops across Kutch.
              </p>
            </div>

            <div className="pt-6">
              <Link to="/contact">
                <Button variant="accent" size="sm" className="w-full font-semibold">
                  Send Enquiry to Owner
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
