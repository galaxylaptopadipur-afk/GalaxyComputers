import React, { useState } from 'react';
import type { ProductImage } from '@/types';
import { Maximize2, ChevronLeft, ChevronRight } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';

interface ProductImageGalleryProps {
  images: ProductImage[];
  productName: string;
}

export const ProductImageGallery: React.FC<ProductImageGalleryProps> = ({
  images,
  productName,
}) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [fullscreenOpen, setFullscreenOpen] = useState(false);

  const fallbackImage = {
    id: 'fallback',
    productId: '',
    storagePath: '',
    publicUrl: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=800&auto=format&fit=crop&q=80',
    altText: productName,
    displayOrder: 1,
    isPrimary: true,
  };

  const imageList = images && images.length > 0 ? images : [fallbackImage];
  const activeImage = imageList[selectedIndex] || imageList[0]!;

  const handlePrev = () => {
    setSelectedIndex((prev) => (prev > 0 ? prev - 1 : imageList.length - 1));
  };

  const handleNext = () => {
    setSelectedIndex((prev) => (prev < imageList.length - 1 ? prev + 1 : 0));
  };

  return (
    <div className="space-y-4">
      {/* Main Preview Container */}
      <div className="relative aspect-[4/3] sm:aspect-[16/11] bg-slate-100 rounded-2xl overflow-hidden border border-slate-200 group">
        <img
          src={activeImage.publicUrl}
          alt={activeImage.altText || productName}
          className="w-full h-full object-cover select-none cursor-pointer"
          onClick={() => setFullscreenOpen(true)}
        />

        {/* Navigation arrows for multiple images */}
        {imageList.length > 1 && (
          <>
            <button
              onClick={handlePrev}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/80 hover:bg-white text-slate-800 shadow-md flex items-center justify-center transition-all opacity-80 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={handleNext}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/80 hover:bg-white text-slate-800 shadow-md flex items-center justify-center transition-all opacity-80 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100"
              aria-label="Next image"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}

        {/* Zoom trigger */}
        <button
          onClick={() => setFullscreenOpen(true)}
          className="absolute bottom-3 right-3 p-2 rounded-lg bg-navy-950/70 hover:bg-navy-950 text-white text-xs flex items-center space-x-1.5 backdrop-blur-xs transition-colors"
          title="Zoom full image"
        >
          <Maximize2 className="w-4 h-4" />
          <span className="hidden sm:inline">Zoom</span>
        </button>

        {/* Image count pill */}
        {imageList.length > 1 && (
          <div className="absolute top-3 right-3 px-2 py-1 rounded-md bg-navy-950/60 backdrop-blur-xs text-white text-[11px] font-medium">
            {selectedIndex + 1} / {imageList.length}
          </div>
        )}
      </div>

      {/* Thumbnails Strip */}
      {imageList.length > 1 && (
        <div className="flex items-center space-x-3 overflow-x-auto pb-2">
          {imageList.map((img, idx) => (
            <button
              key={img.id || idx}
              onClick={() => setSelectedIndex(idx)}
              className={`relative w-20 h-20 rounded-xl overflow-hidden border-2 flex-shrink-0 transition-all ${
                selectedIndex === idx
                  ? 'border-brand-600 ring-2 ring-brand-500/20 scale-95 shadow-xs'
                  : 'border-slate-200 opacity-70 hover:opacity-100'
              }`}
            >
              <img
                src={img.publicUrl}
                alt={img.altText || `${productName} thumbnail ${idx + 1}`}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {/* Fullscreen Zoom Modal */}
      <Modal
        isOpen={fullscreenOpen}
        onClose={() => setFullscreenOpen(false)}
        title={productName}
        description={activeImage.altText || undefined}
        maxWidth="2xl"
      >
        <div className="flex flex-col items-center justify-center">
          <img
            src={activeImage.publicUrl}
            alt={activeImage.altText || productName}
            className="max-h-[75vh] w-auto object-contain rounded-lg"
          />
        </div>
      </Modal>
    </div>
  );
};
