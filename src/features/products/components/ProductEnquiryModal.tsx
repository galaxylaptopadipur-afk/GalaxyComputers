import React, { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { enquiryRepository } from '@/lib/database/repositories';
import { isValidIndianPhone } from '@/lib/formatting/formatters';
import { CheckCircle2, MessageSquare, Phone, Mail } from 'lucide-react';
import type { Product } from '@/types';

interface ProductEnquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product;
}

export const ProductEnquiryModal: React.FC<ProductEnquiryModalProps> = ({
  isOpen,
  onClose,
  product,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [preferredMethod, setPreferredMethod] = useState<'phone' | 'whatsapp' | 'email'>('whatsapp');
  const [message, setMessage] = useState(
    `Hello, I am interested in ${product.name} (Brand: ${product.brand}). Please share the best price and availability details.`
  );
  // Anti-spam honeypot field (hidden from real users)
  const [honeypot, setHoneypot] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!customerName.trim()) {
      newErrors.customerName = 'Please enter your name.';
    }
    if (!customerPhone.trim()) {
      newErrors.customerPhone = 'Please provide a contact phone number.';
    } else if (!isValidIndianPhone(customerPhone)) {
      newErrors.customerPhone = 'Please enter a valid 10-digit Indian phone number.';
    }
    if (customerEmail.trim() && !/^\S+@\S+\.\S+$/.test(customerEmail)) {
      newErrors.customerEmail = 'Please enter a valid email address.';
    }
    if (!message.trim()) {
      newErrors.message = 'Please provide details of your enquiry.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Anti-abuse check: If honeypot is filled, silent reject
    if (honeypot) {
      setIsSuccess(true);
      return;
    }

    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await enquiryRepository.create({
        enquiryType: 'product',
        productId: product.id,
        productName: product.name,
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

  const handleReset = () => {
    setIsSuccess(false);
    setErrors({});
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleReset}
      title={isSuccess ? undefined : 'Enquire About Product'}
      description={isSuccess ? undefined : `Galaxy Computers • Gandhidham Store`}
      maxWidth="md"
    >
      {isSuccess ? (
        <div className="text-center py-4 space-y-4">
          <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-900">Enquiry Received!</h3>
          <p className="text-sm text-slate-600 max-w-sm mx-auto leading-relaxed">
            Thank you, <span className="font-semibold">{customerName}</span>. Your enquiry for{' '}
            <span className="font-semibold text-slate-900">{product.name}</span> has been logged. Our store manager in Gandhidham will contact you shortly via {preferredMethod}.
          </p>
          <div className="pt-2">
            <Button variant="primary" onClick={handleReset} className="w-full">
              Back to Product Details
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

          {/* Product Info Summary Box */}
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 flex items-center space-x-3">
            {product.images?.[0] && (
              <img
                src={product.images[0].publicUrl}
                alt={product.name}
                className="w-12 h-12 object-cover rounded-md border border-slate-200 flex-shrink-0"
              />
            )}
            <div className="min-w-0 flex-1">
              <h4 className="text-xs font-bold text-slate-900 truncate">{product.name}</h4>
              <p className="text-[11px] text-slate-500">
                Brand: <span className="font-medium">{product.brand}</span>
              </p>
            </div>
          </div>

          {/* Hidden Honeypot Input */}
          <div className="hidden" aria-hidden="true">
            <input
              type="text"
              name="website_secondary_check"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
            />
          </div>

          <Input
            label="Your Name"
            placeholder="e.g. Ramesh Patel"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            error={errors.customerName}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Phone Number"
              placeholder="10-digit Mobile Number"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              error={errors.customerPhone}
              hint="Indian mobile (+91)"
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

          {/* Preferred Contact Method */}
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-slate-700">
              Preferred Contact Method
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setPreferredMethod('whatsapp')}
                className={`py-2 px-3 rounded-lg border text-xs font-medium flex items-center justify-center space-x-1.5 transition-all ${
                  preferredMethod === 'whatsapp'
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-800 font-semibold'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                <span>WhatsApp</span>
              </button>

              <button
                type="button"
                onClick={() => setPreferredMethod('phone')}
                className={`py-2 px-3 rounded-lg border text-xs font-medium flex items-center justify-center space-x-1.5 transition-all ${
                  preferredMethod === 'phone'
                    ? 'border-brand-500 bg-brand-50 text-brand-800 font-semibold'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Phone className="w-3.5 h-3.5 text-brand-600" />
                <span>Call Phone</span>
              </button>

              <button
                type="button"
                onClick={() => setPreferredMethod('email')}
                className={`py-2 px-3 rounded-lg border text-xs font-medium flex items-center justify-center space-x-1.5 transition-all ${
                  preferredMethod === 'email'
                    ? 'border-slate-800 bg-slate-100 text-slate-900 font-semibold'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Mail className="w-3.5 h-3.5 text-slate-600" />
                <span>Email</span>
              </button>
            </div>
          </div>

          <Textarea
            label="Enquiry Requirement / Message"
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            error={errors.message}
            required
          />

          <div className="flex items-center justify-end space-x-3 pt-2">
            <Button type="button" variant="ghost" onClick={handleReset}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              Send Product Enquiry
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
};
