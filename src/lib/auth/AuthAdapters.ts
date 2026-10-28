import { supabase, isSupabaseConfigured } from '@/lib/database/supabase/SupabaseClient';
import type { IAuthService, AuthUser } from './IAuthService';
import { setMockAuthContext } from '@/lib/database/mock/MockRepositories';

export class SupabaseAuthService implements IAuthService {
  async getCurrentUser(): Promise<AuthUser | null> {
    if (!isSupabaseConfigured) return null;
    const { data } = await supabase.auth.getUser();
    if (!data?.user) return null;
    return {
      id: data.user.id,
      email: data.user.email || '',
      displayName: data.user.user_metadata?.display_name || data.user.email,
    };
  }

  async signIn(email: string, password?: string): Promise<{ user: AuthUser; error?: string }> {
    if (!isSupabaseConfigured) throw new Error('Supabase Auth is not configured.');
    if (!password) {
      // Magic link or OTP flow
      const { error } = await supabase.auth.signInWithOtp({ email });
      if (error) return { user: { id: '', email }, error: error.message };
      return { user: { id: '', email } };
    }

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.user) {
      return { user: { id: '', email }, error: error?.message || 'Login failed' };
    }

    return {
      user: {
        id: data.user.id,
        email: data.user.email || '',
        displayName: data.user.user_metadata?.display_name,
      },
    };
  }

  async signUp(email: string, password?: string, displayName?: string): Promise<{ user: AuthUser | null; error?: string }> {
    if (!isSupabaseConfigured) throw new Error('Supabase Auth is not configured.');
    if (!password) {
      const { error } = await supabase.auth.signInWithOtp({ email });
      if (error) return { user: null, error: error.message };
      return { user: { id: '', email, displayName } };
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { display_name: displayName },
      },
    });

    if (error || !data.user) {
      return { user: null, error: error?.message || 'Registration failed' };
    }

    return {
      user: {
        id: data.user.id,
        email: data.user.email || '',
        displayName,
      },
    };
  }

  async signOut(): Promise<void> {
    if (!isSupabaseConfigured) return;
    await supabase.auth.signOut();
  }

  onAuthStateChange(callback: (user: AuthUser | null) => void): () => void {
    if (!isSupabaseConfigured) return () => {};
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        callback({
          id: session.user.id,
          email: session.user.email || '',
          displayName: session.user.user_metadata?.display_name,
        });
      } else {
        callback(null);
      }
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }
}

export class MockAuthService implements IAuthService {
  private currentUser: AuthUser | null = null;
  private listeners: ((user: AuthUser | null) => void)[] = [];

  constructor() {
    // Check if user session was stored in localStorage for persistence across reloads
    try {
      const saved = localStorage.getItem('gc_mock_session');
      if (saved) {
        this.currentUser = JSON.parse(saved);
        this.updateMockContext(this.currentUser);
      }
    } catch {
      // ignore
    }
  }

  private updateMockContext(user: AuthUser | null) {
    if (!user) {
      setMockAuthContext({ isAdmin: false, isAuthorizedCustomer: false });
      return;
    }
    const isAdmin = user.email.toLowerCase().includes('admin');
    const isAuthorizedCustomer = user.email.toLowerCase().includes('anil.shah') || user.email.toLowerCase().includes('authorized');
    setMockAuthContext({
      isAdmin,
      isAuthorizedCustomer,
      userId: user.id,
      userEmail: user.email,
    });
  }

  async getCurrentUser(): Promise<AuthUser | null> {
    return this.currentUser;
  }

  async signIn(email: string, password?: string): Promise<{ user: AuthUser; error?: string }> {
    const isPasswordValid = !password || password.length >= 6;
    if (!isPasswordValid) {
      return { user: { id: '', email }, error: 'Password must be at least 6 characters' };
    }

    const isAdmin = email.toLowerCase().includes('admin');
    const user: AuthUser = {
      id: isAdmin ? 'u-admin-1' : `u-cust-${Date.now()}`,
      email,
      displayName: isAdmin ? 'Galaxy Admin' : email.split('@')[0],
    };

    this.currentUser = user;
    try {
      localStorage.setItem('gc_mock_session', JSON.stringify(user));
    } catch {
      // ignore
    }

    this.updateMockContext(user);
    this.listeners.forEach((cb) => cb(user));
    return { user };
  }

  async signUp(email: string, password?: string, displayName?: string): Promise<{ user: AuthUser | null; error?: string }> {
    if (password && password.length < 6) {
      return { user: null, error: 'Password must be at least 6 characters' };
    }
    const user: AuthUser = {
      id: `u-cust-${Date.now()}`,
      email,
      displayName: displayName || email.split('@')[0],
    };
    this.currentUser = user;
    try {
      localStorage.setItem('gc_mock_session', JSON.stringify(user));
    } catch {
      // ignore
    }
    this.updateMockContext(user);
    this.listeners.forEach((cb) => cb(user));
    return { user };
  }

  async signOut(): Promise<void> {
    this.currentUser = null;
    try {
      localStorage.removeItem('gc_mock_session');
    } catch {
      // ignore
    }
    this.updateMockContext(null);
    this.listeners.forEach((cb) => cb(null));
  }

  onAuthStateChange(callback: (user: AuthUser | null) => void): () => void {
    this.listeners.push(callback);
    callback(this.currentUser);
    return () => {
      this.listeners = this.listeners.filter((cb) => cb !== callback);
    };
  }
}
