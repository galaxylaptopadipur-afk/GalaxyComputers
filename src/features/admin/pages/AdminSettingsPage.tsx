import React, { useEffect, useState } from 'react';
import type { BusinessContactSettings, OperatingHoursSettings } from '@/types';
import { businessSettingsRepository } from '@/lib/database/repositories';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { LoadingSpinner } from '@/components/feedback/LoadingSpinner';
import { Save, CheckCircle2, Building, Clock, MapPin } from 'lucide-react';

export const AdminSettingsPage: React.FC = () => {
  const [contact, setContact] = useState<BusinessContactSettings>({
    business_name: 'Galaxy Computers',
    tagline: 'Quality Computer Accessories & CCTV Surveillance Solutions',
    owner_display_name: 'Proprietor',
    phone: '+91 98250 12345',
    whatsapp: '+91 98250 12345',
    email: 'info@galaxycomputers-gandhidham.com',
    address_line1: 'Shop No. 12, Ground Floor, Commercial Complex',
    address_line2: 'Near Oslo Cinema Road, Sector 1',
    city: 'Gandhidham',
    district: 'Kutch',
    state: 'Gujarat',
    pincode: '370201',
    country: 'India',
    google_maps_url: 'https://maps.google.com/?q=Gandhidham+Gujarat',
  });

  const [hours, setHours] = useState<OperatingHoursSettings>({
    monday_saturday: '10:00 AM - 8:30 PM',
    sunday: 'Closed (Available for Emergency CCTV Breakdown Calls)',
    lunch_break: '2:00 PM - 3:30 PM',
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    async function loadSettings() {
      try {
        const [cData, hData] = await Promise.all([
          businessSettingsRepository.getContactInfo(),
          businessSettingsRepository.getOperatingHours(),
        ]);
        if (Object.keys(cData).length > 0) setContact(cData);
        if (Object.keys(hData).length > 0) setHours(hData);
      } catch (err) {
        console.error('Failed to load settings', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveSuccess(false);

    try {
      await Promise.all([
        businessSettingsRepository.updateSettings('contact_info', contact as any),
        businessSettingsRepository.updateSettings('operating_hours', hours as any),
      ]);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 4000);
    } catch (err: any) {
      alert(err.message || 'Failed to save settings.');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner fullPage label="Loading business settings..." />;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Title */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-950 tracking-tight">
            Business Settings
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Configure store contact information, operating hours, and location for Gandhidham.
          </p>
        </div>

        <Button
          type="button"
          variant="primary"
          onClick={handleSave}
          isLoading={isSaving}
          leftIcon={<Save className="w-4 h-4" />}
        >
          Save Settings
        </Button>
      </div>

      {saveSuccess && (
        <div className="p-4 bg-emerald-50 text-emerald-800 text-xs sm:text-sm rounded-2xl border border-emerald-200 flex items-center space-x-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span>Business settings successfully updated across all public pages!</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-8">
        {/* Contact Info Card */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs space-y-4">
          <div className="flex items-center space-x-2 text-brand-600 font-bold text-xs uppercase tracking-wider">
            <Building className="w-4 h-4" />
            <span>Store Identity & Contact Details</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Business Name"
              value={contact.business_name}
              onChange={(e) => setContact({ ...contact, business_name: e.target.value })}
              required
            />

            <Input
              label="Store Tagline"
              value={contact.tagline}
              onChange={(e) => setContact({ ...contact, tagline: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Phone Number"
              value={contact.phone}
              onChange={(e) => setContact({ ...contact, phone: e.target.value })}
              required
            />

            <Input
              label="WhatsApp Number"
              value={contact.whatsapp}
              onChange={(e) => setContact({ ...contact, whatsapp: e.target.value })}
              required
            />

            <Input
              label="Email Address"
              type="email"
              value={contact.email}
              onChange={(e) => setContact({ ...contact, email: e.target.value })}
              required
            />
          </div>
        </div>

        {/* Address Card */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs space-y-4">
          <div className="flex items-center space-x-2 text-brand-600 font-bold text-xs uppercase tracking-wider">
            <MapPin className="w-4 h-4" />
            <span>Store Location (Gandhidham, Gujarat)</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Address Line 1"
              value={contact.address_line1}
              onChange={(e) => setContact({ ...contact, address_line1: e.target.value })}
              required
            />

            <Input
              label="Address Line 2 (Landmark)"
              value={contact.address_line2}
              onChange={(e) => setContact({ ...contact, address_line2: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Input
              label="City"
              value={contact.city}
              onChange={(e) => setContact({ ...contact, city: e.target.value })}
              required
            />

            <Input
              label="District"
              value={contact.district}
              onChange={(e) => setContact({ ...contact, district: e.target.value })}
              required
            />

            <Input
              label="State"
              value={contact.state}
              onChange={(e) => setContact({ ...contact, state: e.target.value })}
              required
            />

            <Input
              label="Pincode"
              value={contact.pincode}
              onChange={(e) => setContact({ ...contact, pincode: e.target.value })}
              required
            />
          </div>

          <Input
            label="Google Maps Directions URL"
            value={contact.google_maps_url}
            onChange={(e) => setContact({ ...contact, google_maps_url: e.target.value })}
            hint="Clickable directions link in header and footer"
            required
          />
        </div>

        {/* Operating Hours Card */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs space-y-4">
          <div className="flex items-center space-x-2 text-brand-600 font-bold text-xs uppercase tracking-wider">
            <Clock className="w-4 h-4" />
            <span>Store Operating Hours</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Monday to Saturday Hours"
              value={hours.monday_saturday}
              onChange={(e) => setHours({ ...hours, monday_saturday: e.target.value })}
              required
            />

            <Input
              label="Sunday Hours"
              value={hours.sunday}
              onChange={(e) => setHours({ ...hours, sunday: e.target.value })}
              required
            />
          </div>
        </div>

        {/* Bottom Save */}
        <div className="flex justify-end pt-4">
          <Button type="submit" variant="primary" size="lg" isLoading={isSaving}>
            Save All Settings
          </Button>
        </div>
      </form>
    </div>
  );
};
