import { isSupabaseConfigured } from '@/lib/database/supabase/SupabaseClient';
import { SupabaseAuthService, MockAuthService } from './AuthAdapters';
import type { IAuthService } from './IAuthService';

const forceMock = import.meta.env.VITE_ENABLE_MOCK_DATA === 'true' || !isSupabaseConfigured;

export const authService: IAuthService = forceMock
  ? new MockAuthService()
  : new SupabaseAuthService();
