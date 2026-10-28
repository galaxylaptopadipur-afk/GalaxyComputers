import { supabase, isSupabaseConfigured } from '@/lib/database/supabase/SupabaseClient';
import type { IStorageService, UploadResult } from './IStorageService';

export class SupabaseStorageService implements IStorageService {
  private bucket = 'product-images';

  async uploadImage(file: File, folder = 'products'): Promise<UploadResult> {
    if (!isSupabaseConfigured) throw new Error('Supabase Storage is not configured.');

    // Validate file type
    const validMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'];
    if (!validMimes.includes(file.type)) {
      throw new Error('Unsupported image format. Please upload WebP, PNG, or JPEG.');
    }

    // Validate size (max 5MB)
    const maxSizeBytes = 5 * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      throw new Error('Image file is too large. Maximum allowed size is 5MB.');
    }

    const fileExt = file.name.split('.').pop() || 'webp';
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
    const storagePath = `${folder}/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from(this.bucket)
      .upload(storagePath, file, {
        cacheControl: '604800', // 7 days browser cache
        upsert: false,
      });

    if (uploadError) {
      throw new Error(`Failed to upload image: ${uploadError.message}`);
    }

    const { data: urlData } = supabase.storage.from(this.bucket).getPublicUrl(storagePath);

    return {
      storagePath,
      publicUrl: urlData.publicUrl,
      fileSizeBytes: file.size,
      mimeType: file.type,
    };
  }

  async deleteImage(storagePath: string): Promise<boolean> {
    if (!isSupabaseConfigured) return false;
    const { error } = await supabase.storage.from(this.bucket).remove([storagePath]);
    return !error;
  }

  getPublicUrl(storagePath: string): string {
    if (!isSupabaseConfigured) return storagePath;
    const { data } = supabase.storage.from(this.bucket).getPublicUrl(storagePath);
    return data.publicUrl;
  }
}

export class MockStorageService implements IStorageService {
  async uploadImage(file: File, folder = 'products'): Promise<UploadResult> {
    // Generate object URL for mock preview in tests/browser
    const fakeId = `${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const storagePath = `${folder}/${fakeId}-${file.name}`;
    const publicUrl = URL.createObjectURL(file);

    return {
      storagePath,
      publicUrl,
      fileSizeBytes: file.size,
      mimeType: file.type || 'image/webp',
    };
  }

  async deleteImage(_storagePath: string): Promise<boolean> {
    return true;
  }

  getPublicUrl(storagePath: string): string {
    return storagePath.startsWith('http') || storagePath.startsWith('blob:')
      ? storagePath
      : `https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=800&auto=format&fit=crop&q=80`;
  }
}
