import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import type {
  Product,
  Category,
  ProductAvailability,
  ProductPublication,
  PriceVisibility,
  ProductSpecification,
  ProductImage,
} from '@/types';
import { productRepository, categoryRepository } from '@/lib/database/repositories';
import { storageService } from '@/lib/storage/storageService';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Select } from '@/components/ui/Select';
import { LoadingSpinner } from '@/components/feedback/LoadingSpinner';
import { slugify } from '@/lib/formatting/formatters';
import {
  ArrowLeft,
  Save,
  Plus,
  Trash2,
  Upload,
  Star,
  ArrowUp,
  ArrowDown,
  Layers,
  Sparkles,
} from 'lucide-react';

export const AdminProductEditorPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);
  const navigate = useNavigate();

  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(isEditing);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  // Form Fields
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [fullDescription, setFullDescription] = useState('');
  const [availabilityStatus, setAvailabilityStatus] = useState<ProductAvailability>('in_stock');
  const [publicationStatus, setPublicationStatus] = useState<ProductPublication>('published');
  const [price, setPrice] = useState<string>('');
  const [priceVisibility, setPriceVisibility] = useState<PriceVisibility>('public');
  const [isFeatured, setIsFeatured] = useState(false);

  // Specifications
  const [specifications, setSpecifications] = useState<ProductSpecification[]>([
    { group: 'Performance', key: 'Processor / Chipset', value: '', unit: '', type: 'text', order: 1 },
  ]);

  // Images
  const [images, setImages] = useState<ProductImage[]>([]);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  // Load Categories & Existing Product if editing
  useEffect(() => {
    async function loadData() {
      try {
        const catList = await categoryRepository.listAll();
        setCategories(catList);
        if (catList.length > 0 && !categoryId) {
          setCategoryId(catList[0]!.id);
        }

        if (id) {
          const product = await productRepository.getById(id);
          if (!product) {
            setError('Product not found.');
            return;
          }

          setName(product.name);
          setSlug(product.slug);
          setBrand(product.brand);
          setModel(product.model || '');
          setCategoryId(product.categoryId);
          setShortDescription(product.shortDescription);
          setFullDescription(product.fullDescription);
          setAvailabilityStatus(product.availabilityStatus);
          setPublicationStatus(product.publicationStatus);
          setPrice(product.price !== null ? product.price.toString() : '');
          setPriceVisibility(product.priceVisibility);
          setIsFeatured(product.isFeatured);
          setSpecifications(
            product.specifications.length > 0
              ? product.specifications
              : [{ group: 'General', key: '', value: '', unit: '', type: 'text', order: 1 }]
          );
          setImages(product.images || []);
        }
      } catch (err: any) {
        setError(err.message || 'Failed to load editor data.');
      } finally {
        setIsLoading(false);
      }
    }

    loadData();
  }, [id]);

  // Auto-generate slug when name changes in create mode
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newName = e.target.value;
    setName(newName);
    if (!isEditing) {
      setSlug(slugify(newName));
    }
  };

  // Specification operations
  const handleAddSpec = () => {
    setSpecifications([
      ...specifications,
      {
        group: specifications[specifications.length - 1]?.group || 'General',
        key: '',
        value: '',
        unit: '',
        type: 'text',
        order: specifications.length + 1,
      },
    ]);
  };

  const handleRemoveSpec = (index: number) => {
    setSpecifications(specifications.filter((_, idx) => idx !== index));
  };

  const handleSpecChange = (index: number, field: keyof ProductSpecification, val: any) => {
    const updated = [...specifications];
    updated[index] = { ...updated[index]!, [field]: val };
    setSpecifications(updated);
  };

  // Image upload
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploadingImage(true);
    try {
      const file = files[0]!;
      const uploadRes = await storageService.uploadImage(file, 'products');

      const newImage: ProductImage = {
        id: `img-${Date.now()}`,
        productId: id || '',
        storagePath: uploadRes.storagePath,
        publicUrl: uploadRes.publicUrl,
        altText: `${name || 'Product'} photo`,
        displayOrder: images.length + 1,
        isPrimary: images.length === 0,
        fileSizeBytes: uploadRes.fileSizeBytes,
        mimeType: uploadRes.mimeType,
      };

      setImages([...images, newImage]);
    } catch (err: any) {
      alert(err.message || 'Image upload failed.');
    } finally {
      setIsUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleSetPrimaryImage = (index: number) => {
    const updated = images.map((img, idx) => ({
      ...img,
      isPrimary: idx === index,
    }));
    setImages(updated);
  };

  const handleRemoveImage = (index: number) => {
    const removed = images[index];
    if (removed) {
      storageService.deleteImage(removed.storagePath).catch(() => {});
    }
    const updated = images.filter((_, idx) => idx !== index);
    if (updated.length > 0 && !updated.some((img) => img.isPrimary)) {
      updated[0]!.isPrimary = true;
    }
    setImages(updated);
  };

  const handleMoveImage = (index: number, direction: 'up' | 'down') => {
    if (
      (direction === 'up' && index === 0) ||
      (direction === 'down' && index === images.length - 1)
    ) {
      return;
    }
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    const updated = [...images];
    const temp = updated[index]!;
    updated[index] = updated[targetIdx]!;
    updated[targetIdx] = temp;
    setImages(updated);
  };

  // Save product
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Please provide a product title.');
      return;
    }
    if (!brand.trim()) {
      setError('Please provide the product brand name.');
      return;
    }
    if (!categoryId) {
      setError('Please select a product category.');
      return;
    }
    if (!shortDescription.trim()) {
      setError('Please provide a brief description.');
      return;
    }

    setIsSaving(true);
    try {
      const cleanSpecs = specifications.filter((s) => s.key && s.value !== '');
      const parsedPrice = price.trim() ? parseFloat(price) : null;

      const payload = {
        name: name.trim(),
        slug: slug.trim() || slugify(name),
        brand: brand.trim(),
        model: model.trim() || undefined,
        categoryId,
        shortDescription: shortDescription.trim(),
        fullDescription: fullDescription.trim() || shortDescription.trim(),
        availabilityStatus,
        publicationStatus,
        price: parsedPrice,
        priceVisibility,
        isFeatured,
        specifications: cleanSpecs,
        images,
      };

      if (isEditing && id) {
        await productRepository.update(id, payload);
      } else {
        await productRepository.create(payload);
      }

      navigate('/admin/products');
    } catch (err: any) {
      setError(err.message || 'Failed to save product.');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner fullPage label="Loading editor..." />;
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-16">
      {/* Top Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-200">
        <div className="flex items-center space-x-3">
          <Link to="/admin/products" className="p-2 rounded-lg text-slate-500 hover:bg-slate-200 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-navy-950">
              {isEditing ? `Edit: ${name}` : 'Create New Product'}
            </h1>
            <p className="text-xs text-slate-500">
              Galaxy Computers • Gandhidham Store Stock Editor
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant="primary"
          onClick={handleSubmit}
          isLoading={isSaving}
          leftIcon={<Save className="w-4 h-4" />}
        >
          {isEditing ? 'Save Changes' : 'Publish Product'}
        </Button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 text-red-700 text-xs rounded-xl border border-red-200">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* SECTION 1: Basic Information */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-brand-600">
            1. Basic Information
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Product Title"
              placeholder="e.g. Dell Latitude 5420 Business Laptop"
              value={name}
              onChange={handleNameChange}
              required
            />

            <Input
              label="URL Slug"
              placeholder="e.g. dell-latitude-5420-laptop"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              hint="SEO search-engine-friendly identifier"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Brand"
              placeholder="e.g. Dell, CP Plus, Samsung"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              required
            />

            <Input
              label="Model Number (Optional)"
              placeholder="e.g. 5420 / MZ-V8V1T0BW"
              value={model}
              onChange={(e) => setModel(e.target.value)}
            />

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Category <span className="text-red-500">*</span>
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full py-2.5 px-3 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                required
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <Textarea
            label="Short Description (Listing card preview)"
            placeholder="Brief 1-2 sentence description shown in product cards..."
            rows={2}
            value={shortDescription}
            onChange={(e) => setShortDescription(e.target.value)}
            required
          />

          <Textarea
            label="Full Description"
            placeholder="Comprehensive description, store warranty details, test results, and packaging..."
            rows={4}
            value={fullDescription}
            onChange={(e) => setFullDescription(e.target.value)}
            required
          />
        </div>

        {/* SECTION 2: Stock, Publication & Price Visibility Policy */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-brand-600">
            2. Availability, Lifecycle & Price Policy
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Availability */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Availability Status
              </label>
              <select
                value={availabilityStatus}
                onChange={(e) => setAvailabilityStatus(e.target.value as ProductAvailability)}
                className="w-full py-2.5 px-3 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                <option value="in_stock">In Stock</option>
                <option value="out_of_stock">Out of Stock</option>
                <option value="on_request">On Request</option>
                <option value="discontinued">Discontinued</option>
              </select>
            </div>

            {/* Publication */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Publication Status
              </label>
              <select
                value={publicationStatus}
                onChange={(e) => setPublicationStatus(e.target.value as ProductPublication)}
                className="w-full py-2.5 px-3 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                <option value="published">Published (Visible)</option>
                <option value="draft">Draft (Not public)</option>
                <option value="hidden">Hidden (Unlisted)</option>
                <option value="archived">Archived (Reference only)</option>
              </select>
            </div>

            {/* Featured Checkbox */}
            <div className="flex items-center pt-7">
              <label className="flex items-center space-x-2 text-sm font-medium text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="w-4 h-4 rounded text-brand-600 focus:ring-brand-500"
                />
                <span>Show on Homepage Featured Section</span>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-100">
            {/* Price Input */}
            <Input
              label="Product Price (INR ₹)"
              type="number"
              step="0.01"
              placeholder="e.g. 28500"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              hint="Leave blank if negotiated or custom package."
            />

            {/* Price Visibility Policy */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Price Visibility Policy <span className="text-red-500">*</span>
              </label>
              <select
                value={priceVisibility}
                onChange={(e) => setPriceVisibility(e.target.value as PriceVisibility)}
                className="w-full py-2.5 px-3 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                <option value="public">Public: Everyone can view price</option>
                <option value="restricted">Restricted: Only authorized clients view price</option>
                <option value="hidden">Hidden: Price not displayed (Enquire for deal)</option>
              </select>
              <p className="text-[11px] text-slate-500 mt-1">
                When set to Restricted, anonymous users and unverified visitors NEVER receive the price.
              </p>
            </div>
          </div>
        </div>

        {/* SECTION 3: Flexible Specifications Builder */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-brand-600">
                3. Technical Specifications
              </h2>
              <p className="text-xs text-slate-500">
                Arbitrary key-value pairs with grouping and units (no DB migration needed).
              </p>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAddSpec}
              leftIcon={<Plus className="w-3.5 h-3.5" />}
            >
              Add Spec Field
            </Button>
          </div>

          <div className="space-y-3">
            {specifications.map((spec, idx) => (
              <div
                key={idx}
                className="p-3 bg-slate-50/80 rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
              >
                {/* Group */}
                <div className="sm:col-span-3">
                  <input
                    type="text"
                    placeholder="Group (e.g. Memory)"
                    value={spec.group || ''}
                    onChange={(e) => handleSpecChange(idx, 'group', e.target.value)}
                    className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg"
                  />
                </div>

                {/* Key */}
                <div className="sm:col-span-3">
                  <input
                    type="text"
                    placeholder="Key (e.g. RAM)"
                    value={spec.key}
                    onChange={(e) => handleSpecChange(idx, 'key', e.target.value)}
                    className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg font-medium"
                  />
                </div>

                {/* Value */}
                <div className="sm:col-span-3">
                  {spec.type === 'boolean' ? (
                    <select
                      value={spec.value ? 'true' : 'false'}
                      onChange={(e) => handleSpecChange(idx, 'value', e.target.value === 'true')}
                      className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg"
                    >
                      <option value="true">Yes / Supported</option>
                      <option value="false">No / Not Available</option>
                    </select>
                  ) : (
                    <input
                      type={spec.type === 'number' ? 'number' : 'text'}
                      placeholder="Value"
                      value={spec.value.toString()}
                      onChange={(e) => handleSpecChange(idx, 'value', e.target.value)}
                      className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg"
                    />
                  )}
                </div>

                {/* Unit */}
                <div className="sm:col-span-2">
                  <input
                    type="text"
                    placeholder="Unit (e.g. GB)"
                    value={spec.unit || ''}
                    onChange={(e) => handleSpecChange(idx, 'unit', e.target.value)}
                    className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg"
                  />
                </div>

                {/* Remove Action */}
                <div className="sm:col-span-1 text-right">
                  <button
                    type="button"
                    onClick={() => handleRemoveSpec(idx)}
                    className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg hover:bg-slate-200"
                    title="Remove field"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* SECTION 4: Product Images Management */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-brand-600">
                4. Product Imagery
              </h2>
              <p className="text-xs text-slate-500">
                Upload multiple images. Mark the primary cover image and reorder as needed.
              </p>
            </div>

            <label className="cursor-pointer">
              <input
                type="file"
                accept="image/webp,image/png,image/jpeg"
                onChange={handleImageUpload}
                disabled={isUploadingImage}
                className="hidden"
              />
              <span className="inline-flex items-center px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 transition-colors shadow-xs">
                <Upload className="w-3.5 h-3.5 mr-1.5 text-brand-600" />
                {isUploadingImage ? 'Uploading...' : 'Upload Image'}
              </span>
            </label>
          </div>

          {images.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500 border border-dashed border-slate-200 rounded-xl">
              No images uploaded yet. Click "Upload Image" to add product pictures.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {images.map((img, idx) => (
                <div
                  key={img.id || idx}
                  className={`relative rounded-xl border-2 overflow-hidden bg-slate-50 p-2 space-y-2 ${
                    img.isPrimary ? 'border-brand-600 ring-2 ring-brand-500/20' : 'border-slate-200'
                  }`}
                >
                  <div className="aspect-[4/3] rounded-lg overflow-hidden bg-slate-200">
                    <img src={img.publicUrl} alt={img.altText} className="w-full h-full object-cover" />
                  </div>

                  <div className="flex items-center justify-between text-xs pt-1">
                    <button
                      type="button"
                      onClick={() => handleSetPrimaryImage(idx)}
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center ${
                        img.isPrimary
                          ? 'bg-brand-600 text-white'
                          : 'bg-slate-200 text-slate-600 hover:bg-brand-100 hover:text-brand-700'
                      }`}
                    >
                      <Star className="w-3 h-3 mr-0.5" />
                      {img.isPrimary ? 'Primary' : 'Make Primary'}
                    </button>

                    <div className="flex items-center space-x-1">
                      <button
                        type="button"
                        onClick={() => handleMoveImage(idx, 'up')}
                        disabled={idx === 0}
                        className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30"
                        title="Move left"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveImage(idx, 'down')}
                        disabled={idx === images.length - 1}
                        className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30"
                        title="Move right"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(idx)}
                        className="p-1 text-red-500 hover:text-red-700"
                        title="Remove image"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Bottom Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-200">
          <Link to="/admin/products">
            <Button type="button" variant="ghost">
              Cancel
            </Button>
          </Link>

          <Button type="submit" variant="primary" size="lg" isLoading={isSaving}>
            {isEditing ? 'Save Product Changes' : 'Create & Publish Product'}
          </Button>
        </div>
      </form>
    </div>
  );
};
