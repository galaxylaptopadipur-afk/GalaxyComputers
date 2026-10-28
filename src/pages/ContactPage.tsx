import React, { useState } from 'react';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  MessageSquare,
  CheckCircle2,
  ExternalLink,
  Shield,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { enquiryRepository } from '@/lib/database/repositories';
import { isValidIndianPhone, createWhatsAppLink } from '@/lib/formatting/formatters';

export const ContactPage: React.FC = () => {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [message, setMessage] = useState('');
  const [preferredMethod, setPreferredMethod] = useState<'phone' | 'whatsapp' | 'email'>('phone');
  const [honeypot, setHoneypot] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!customerName.trim()) errs.customerName = 'Please enter your name.';
    if (!customerPhone.trim()) {
      errs.customerPhone = 'Please provide a contact number.';
    } else if (!isValidIndianPhone(customerPhone)) {
      errs.customerPhone = 'Please enter a valid 10-digit Indian mobile number.';
    }
    if (customerEmail.trim() && !/^\S+@\S+\.\S+$/.test(customerEmail)) {
      errs.customerEmail = 'Please enter a valid email address.';
    }
    if (!message.trim()) {
      errs.message = 'Please enter your query or message.';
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
        enquiryType: 'general',
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        customerEmail: customerEmail.trim() || undefined,
        description: message.trim(),
        preferredContactMethod: preferredMethod,
      });
      setIsSuccess(true);
    } catch (err: any) {
      setErrors({ form: err.message || 'Failed to submit enquiry. Please call us directly.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const whatsappLink = createWhatsAppLink(
    '+919825012345',
    'Hello Galaxy Computers Gandhidham, I would like to get in touch.'
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Title */}
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-navy-950 tracking-tight">
          Contact Galaxy Computers
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Visit our store in Sector 1, Gandhidham, call us directly, or submit a message below.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Info Panel (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-xs space-y-6">
            <h2 className="text-lg font-bold text-navy-950 border-b border-slate-100 pb-3">
              Store Contact Details
            </h2>

            <div className="space-y-5 text-sm text-slate-600">
              <div className="flex items-start space-x-3.5">
                <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 text-xs uppercase tracking-wider">
                    Store Location
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Shop No. 12, Ground Floor, Commercial Complex, Near Oslo Cinema Road, Sector 1, Gandhidham, Kutch, Gujarat 370201
                  </p>
                  <a
                    href="https://maps.google.com/?q=Gandhidham+Gujarat"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center text-xs font-semibold text-brand-600 hover:text-brand-700 mt-2"
                  >
                    <span>View on Google Maps</span>
                    <ExternalLink className="w-3 h-3 ml-1" />
                  </a>
                </div>
              </div>

              <div className="flex items-start space-x-3.5">
                <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center flex-shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 text-xs uppercase tracking-wider">
                    Phone & WhatsApp
                  </h3>
                  <p className="text-xs text-slate-600 mt-1">
                    Call: <a href="tel:+919825012345" className="font-medium text-slate-900 hover:text-brand-600">+91 98250 12345</a>
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    WhatsApp: <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="font-medium text-emerald-600 hover:underline">+91 98250 12345</a>
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-3.5">
                <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center flex-shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 text-xs uppercase tracking-wider">
                    Email Enquiries
                  </h3>
                  <p className="text-xs text-slate-600 mt-1">
                    info@galaxycomputers-gandhidham.com
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-3.5">
                <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center flex-shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 text-xs uppercase tracking-wider">
                    Working Hours
                  </h3>
                  <p className="text-xs text-slate-600 mt-1">
                    Monday to Saturday: 10:00 AM – 8:30 PM
                  </p>
                  <p className="text-xs text-amber-700 mt-0.5 font-medium">
                    Sunday: Closed (Available for Emergency CCTV breakdowns)
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Form Panel (7 cols) */}
        <div className="lg:col-span-7">
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-xs">
            <h2 className="text-lg font-bold text-navy-950 mb-1">Send a Message</h2>
            <p className="text-xs text-slate-500 mb-6">
              Have a question about product stock or need custom computer advice? Send us a message and our proprietor will respond promptly.
            </p>

            {isSuccess ? (
              <div className="text-center py-8 space-y-4">
                <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">Message Received!</h3>
                <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                  Thank you, <span className="font-semibold text-slate-900">{customerName}</span>. Your message has reached Galaxy Computers in Gandhidham. We will contact you via {preferredMethod} soon.
                </p>
                <div className="pt-2">
                  <Button
                    variant="primary"
                    onClick={() => {
                      setIsSuccess(false);
                      setMessage('');
                    }}
                  >
                    Send Another Message
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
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

                <Input
                  label="Your Full Name"
                  placeholder="e.g. Bharat Shah"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  error={errors.customerName}
                  required
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Mobile Phone Number"
                    placeholder="10-digit Mobile Number"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    error={errors.customerPhone}
                    hint="Indian mobile number"
                    required
                  />

                  <Input
                    label="Email Address (Optional)"
                    type="email"
                    placeholder="your.email@example.com"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    error={errors.customerEmail}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-slate-700">
                    Preferred Response Method
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    <button
                      type="button"
                      onClick={() => setPreferredMethod('phone')}
                      className={`py-2 px-3 rounded-lg border text-xs font-medium ${
                        preferredMethod === 'phone'
                          ? 'border-brand-500 bg-brand-50 text-brand-800 font-semibold'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      Phone Call
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreferredMethod('whatsapp')}
                      className={`py-2 px-3 rounded-lg border text-xs font-medium ${
                        preferredMethod === 'whatsapp'
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-800 font-semibold'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      WhatsApp
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreferredMethod('email')}
                      className={`py-2 px-3 rounded-lg border text-xs font-medium ${
                        preferredMethod === 'email'
                          ? 'border-slate-800 bg-slate-100 text-slate-900 font-semibold'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      Email
                    </button>
                  </div>
                </div>

                <Textarea
                  label="Your Query / Requirement"
                  placeholder="How can we assist you with computers, accessories, or CCTV in Gandhidham?"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  error={errors.message}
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
                    Submit Enquiry
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
