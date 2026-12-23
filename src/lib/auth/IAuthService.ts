export interface AuthUser {
  id: string;
  email: string;
  displayName?: string;
}

export interface IAuthService {
  getCurrentUser(): Promise<AuthUser | null>;
  signIn(email: string, password?: string): Promise<{ user: AuthUser; error?: string }>;
  signUp(email: string, password?: string, displayName?: string): Promise<{ user: AuthUser | null; needsEmailConfirmation?: boolean; error?: string }>;
  changePassword(currentPassword: string, newPassword: string): Promise<{ success: boolean; error?: string }>;
  signOut(): Promise<void>;
  onAuthStateChange(callback: (user: AuthUser | null) => void): () => void;
}
