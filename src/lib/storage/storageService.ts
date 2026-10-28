import { isSupabaseConfigured } from '@/lib/database/supabase/SupabaseClient';
import { SupabaseStorageService, MockStorageService } from './StorageAdapters';
import type { IStorageService } from './IStorageService';

const forceMock = import.meta.env.VITE_ENABLE_MOCK_DATA === 'true' || !isSupabaseConfigured;

export const storageService: IStorageService = forceMock
  ? new MockStorageService()
  : new SupabaseStorageService();
