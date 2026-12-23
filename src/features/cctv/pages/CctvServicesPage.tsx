import React, { useState } from 'react';
import {
  Camera,
  Shield,
  ShieldCheck,
  Wrench,
  HardDrive,
  ArrowUpCircle,
  Phone,
  MessageSquare,
  CheckCircle2,
  Clock,
  MapPin,
  Building2,
  Home,
  Check,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Select } from '@/components/ui/Select';
import { enquiryRepository } from '@/lib/database/repositories';
import { isValidIndianPhone, createWhatsAppLink } from '@/lib/formatting/formatters';

export const CctvServicesPage: React.FC = () => {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [areaLocation, setAreaLocation] = useState('Sector 1, Gandhidham');
  const [serviceType, setServiceType] = useState('Complete CCTV System Installation');
  const [description, setDescription] = useState('');
  const [preferredMethod, setPreferredMethod] = useState<'whatsapp' | 'phone' | 'email'>('whatsapp');
  // Anti-spam honeypot
  const [honeypot, setHoneypot] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const gandhidhamAreas = [
    { label: 'Sector 1 (Near Oslo Road / Station)', value: 'Sector 1, Gandhidham' },
    { label: 'Sector 2 / 3 / 4 / 5', value: 'Sectors 2-5, Gandhidham' },
    { label: 'Adipur / Rambaug Road', value: 'Adipur, Gandhidham' },
    { label: 'DC-5 / Transport Nagar', value: 'Transport Nagar / DC-5' },
    { label: 'Kandla Free Trade Zone / Port Area', value: 'Kandla / KASEZ' },
    { label: 'Shinay / Industrial Estate', value: 'Shinay / GIDC' },
    { label: 'Other Gandhidham Area', value: 'Other Gandhidham Locality' },
  ];

  const serviceOptions = [
    { label: 'Complete New CCTV Installation (Bungalow/Shop)', value: 'Complete CCTV System Installation' },
    { label: 'CCTV Camera System Upgrade (to 4MP Full-Color)', value: 'CCTV System Upgrades' },
    { label: 'DVR/NVR Repair & Hard Disk Troubleshooting', value: 'DVR/NVR Repair' },
    { label: 'Commercial & Godown Annual Maintenance (AMC)', value: 'Commercial Annual Maintenance' },
    { label: 'Faulty Camera Replacement / Lens Cleaning', value: 'Camera Replacement' },
  ];

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!customerName.trim()) errs.customerName = 'Please enter your name.';
    if (!customerPhone.trim()) {
      errs.customerPhone = 'Please provide a contact phone number.';
    } else if (!isValidIndianPhone(customerPhone)) {
      errs.customerPhone = 'Please enter a valid 10-digit Indian phone number.';
    }
    if (customerEmail.trim() && !/^\S+@\S+\.\S+$/.test(customerEmail)) {
      errs.customerEmail = 'Please enter a valid email address.';
    }
    if (!description.trim()) {
      errs.description = 'Please briefly describe your camera requirement.';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (honeypot) {
      setIsSuccess(true);
      return;
    }

    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await enquiryRepository.create({
        enquiryType: 'cctv',
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        customerEmail: customerEmail.trim() || undefined,
        areaLocation,
        serviceType,
        description: description.trim(),
        preferredContactMethod: preferredMethod,
      });
      setIsSuccess(true);
    } catch (err: any) {
      setErrors({ form: err.message || 'Failed to submit lead. Please call us directly.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const whatsappDirect = createWhatsAppLink(
    '+919825012345',
    'Hello Galaxy Computers, I need CCTV camera installation or maintenance in Gandhidham. Please contact me.'
  );

  return (
    <div className="space-y-16 pb-16">
      {/* 1. HERO SECTION */}
      <section className="bg-gradient-to-b from-navy-950 via-slate-900 to-navy-950 text-white py-16 sm:py-24 border-b border-navy-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Headline and highlights */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-brand-500/20 text-brand-300 text-xs font-semibold">
                <Camera className="w-3.5 h-3.5 text-brand-400" />
                <span>Gandhidham CCTV Installation & Support</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
                High-Definition Security & CCTV Surveillance for{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-400 to-sky-300">
                  Gandhidham & Kutch
                </span>
              </h1>

              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
                Protect your home, retail showroom, port logistics office, and timber godown. We deliver end-to-end IP and HD CCTV setups with full-colour night vision and 24/7 mobile viewing.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs text-slate-300">
                <div className="flex items-center space-x-2">
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span>Authorized CP Plus & Hikvision Models</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span>Free Site Inspection in Gandhidham</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span>Clean PVC Conduit Casing Wiring</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span>Live Smartphone App Configuration</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 pt-4">
                <a
                  href="#lead-form"
                  className="inline-flex items-center justify-center px-5 py-3 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold text-sm transition-all shadow-sm"
                >
                  Book Free Site Visit
                </a>
                <a
                  href={whatsappDirect}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm transition-all"
                >
                  <MessageSquare className="w-4 h-4 mr-2" />
                  WhatsApp Us
                </a>
              </div>
            </div>

            {/* Quick Metrics / Guarantees card */}
            <div className="lg:col-span-5 bg-navy-900/90 rounded-2xl p-6 sm:p-8 border border-navy-800 space-y-6">
              <h3 className="text-base font-bold text-white uppercase tracking-wider">
                Surveillance Solutions
              </h3>
              <div className="space-y-4">
                <div className="flex items-start space-x-3.5">
                  <div className="w-10 h-10 rounded-lg bg-navy-800 text-brand-400 flex items-center justify-center flex-shrink-0">
                    <Home className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-white">Residential Bungalows & Flats</h4>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Front gate, parking, and perimeter surveillance with two-way audio and motion alerts.
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3.5">
                  <div className="w-10 h-10 rounded-lg bg-navy-800 text-brand-400 flex items-center justify-center flex-shrink-0">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-white">Commercial & Logistics Yards</h4>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Heavy-duty weather-sealed cameras for dust and salt-air resistance in Kutch transport complexes.
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3.5">
                  <div className="w-10 h-10 rounded-lg bg-navy-800 text-brand-400 flex items-center justify-center flex-shrink-0">
                    <Wrench className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-white">Annual Maintenance (AMC)</h4>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Scheduled quarterly inspections, lens cleaning, hard drive health monitoring, and fast breakdown response.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SERVICES BREAKDOWN GRID */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-xs font-bold uppercase tracking-wider text-brand-600 mb-1">
            Our CCTV Services
          </h2>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-navy-950">
            End-to-End Surveillance Engineering
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 mt-2">
            Every installation is carried out by trained technicians from our Gandhidham store.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 bg-white rounded-2xl border border-slate-200/90 shadow-xs space-y-3">
            <div className="w-12 h-12 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h4 className="text-base font-bold text-slate-900">Complete System Installation</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Full turn-key setup with HD/IP cameras, power supply SMPS, DVR/NVR, specialized surveillance hard drive, and smartphone app sync.
            </p>
          </div>

          <div className="p-6 bg-white rounded-2xl border border-slate-200/90 shadow-xs space-y-3">
            <div className="w-12 h-12 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
              <ArrowUpCircle className="w-6 h-6" />
            </div>
            <h4 className="text-base font-bold text-slate-900">System Upgrades</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Upgrade older low-resolution 720p analog cameras to crystal-clear 4MP/5MP smart full-colour cameras with AI person detection.
            </p>
          </div>

          <div className="p-6 bg-white rounded-2xl border border-slate-200/90 shadow-xs space-y-3">
            <div className="w-12 h-12 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
              <HardDrive className="w-6 h-6" />
            </div>
            <h4 className="text-base font-bold text-slate-900">DVR / NVR Repair</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Troubleshoot continuous beeping, hard drive recording failures, admin password resets, and backup video extraction for incidents.
            </p>
          </div>

          <div className="p-6 bg-white rounded-2xl border border-slate-200/90 shadow-xs space-y-3">
            <div className="w-12 h-12 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
              <Wrench className="w-6 h-6" />
            </div>
            <h4 className="text-base font-bold text-slate-900">Maintenance & Camera Repair</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Re-wiring chewed or damaged cables, outdoor camera lens cleaning, night vision IR LED repairs, and camera relocation.
            </p>
          </div>
        </div>
      </section>

      {/* 3. HIGH-CONVERSION LEAD GENERATION FORM */}
      <section id="lead-form" className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
          <div className="bg-navy-950 text-white p-6 sm:p-8 border-b border-navy-900">
            <div className="max-w-xl">
              <div className="text-brand-400 text-xs font-bold uppercase tracking-wider mb-1">
                Direct Gandhidham Store Lead
              </div>
              <h3 className="text-xl sm:text-2xl font-extrabold">
                Request a CCTV Camera Consultation or Site Visit
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                Fill out the details below. Our store technician will review your requirement and call you back promptly.
              </p>
            </div>
          </div>

          <div className="p-6 sm:p-10">
            {isSuccess ? (
              <div className="text-center py-12 space-y-4">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900">
                  CCTV Enquiry Received!
                </h3>
                <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                  Thank you, <span className="font-semibold text-slate-900">{customerName}</span>. Your request for CCTV services in <span className="font-semibold text-slate-900">{areaLocation}</span> has been logged. Our store manager will reach out via {preferredMethod} within a few hours.
                </p>
                <div className="pt-4">
                  <Button
                    variant="primary"
                    onClick={() => {
                      setIsSuccess(false);
                      setCustomerName('');
                      setCustomerPhone('');
                      setDescription('');
                    }}
                  >
                    Submit Another Request
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {errors.form && (
                  <div className="p-3 bg-red-50 text-red-700 text-xs rounded-lg border border-red-200">
                    {errors.form}
                  </div>
                )}

                {/* Honeypot field */}
                <div className="hidden" aria-hidden="true">
                  <input
                    type="text"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                    tabIndex={-1}
                    autoComplete="off"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Customer / Business Name"
                    placeholder="e.g. Ramesh Patel / Patel Logistics"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    error={errors.customerName}
                    required
                  />

                  <Input
                    label="Contact Phone Number"
                    placeholder="10-digit mobile number"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    error={errors.customerPhone}
                    hint="Indian mobile number"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Select
                    label="Gandhidham Area / Locality"
                    options={gandhidhamAreas}
                    value={areaLocation}
                    onChange={(e) => setAreaLocation(e.target.value)}
                    required
                  />

                  <Select
                    label="Service Type Required"
                    options={serviceOptions}
                    value={serviceType}
                    onChange={(e) => setServiceType(e.target.value)}
                    required
                  />
                </div>

                <Input
                  label="Email Address (Optional)"
                  type="email"
                  placeholder="your.email@example.com"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  error={errors.customerEmail}
                  hint="We can send written quotations via email if provided."
                />

                {/* Preferred Contact Method */}
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-slate-700">
                    Preferred Contact Method
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    <button
                      type="button"
                      onClick={() => setPreferredMethod('whatsapp')}
                      className={`py-2.5 px-3 rounded-lg border text-xs font-medium flex items-center justify-center space-x-2 transition-all ${
                        preferredMethod === 'whatsapp'
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-800 font-semibold'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <MessageSquare className="w-4 h-4 text-emerald-600" />
                      <span>WhatsApp</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPreferredMethod('phone')}
                      className={`py-2.5 px-3 rounded-lg border text-xs font-medium flex items-center justify-center space-x-2 transition-all ${
                        preferredMethod === 'phone'
                          ? 'border-brand-500 bg-brand-50 text-brand-800 font-semibold'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <Phone className="w-4 h-4 text-brand-600" />
                      <span>Phone Call</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPreferredMethod('email')}
                      className={`py-2.5 px-3 rounded-lg border text-xs font-medium flex items-center justify-center space-x-2 transition-all ${
                        preferredMethod === 'email'
                          ? 'border-slate-800 bg-slate-100 text-slate-900 font-semibold'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <span>Email Quote</span>
                    </button>
                  </div>
                </div>

                <Textarea
                  label="Brief Description of Requirement"
                  placeholder="e.g. Need 6 outdoor full-colour cameras for warehouse in Shinay GIDC with 1 month recording backup."
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  error={errors.description}
                  required
                />

                <div className="pt-2">
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    className="w-full font-semibold"
                    isLoading={isSubmitting}
                  >
                    Submit CCTV Requirement to Store
                  </Button>
                  <p className="text-[11px] text-slate-400 text-center mt-2">
                    We respect your privacy. Your phone number is strictly used by Galaxy Computers technicians for quotation follow-up.
                  </p>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
