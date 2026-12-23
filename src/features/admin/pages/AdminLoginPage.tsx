import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/features/auth/context/AuthContext';
import { adminRepository } from '@/lib/database/repositories';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Shield, ArrowLeft } from 'lucide-react';

export const AdminLoginPage: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { signIn, signOut, user, isAdmin } = useAuth();
  const navigate = useNavigate();

  // If already signed in as admin, redirect to admin console
  useEffect(() => {
    if (user && isAdmin) {
      navigate('/admin', { replace: true });
    }
  }, [user, isAdmin, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmedUsername = username.trim();
    if (!trimmedUsername) {
      setError('Please enter your administrator username or email.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await signIn(trimmedUsername, password);
      if (!res.success || !res.user) {
        setError(res.error || 'Authentication failed. Please verify your credentials.');
        return;
      }

      const hasAdminAccess = await adminRepository.isAdmin(res.user.id);
      if (hasAdminAccess) {
        navigate('/admin', { replace: true });
      } else {
        await signOut();
        setError('Access denied: This account does not possess administrator privileges.');
      }
    } catch (err: any) {
      setError(err.message || 'Login failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex flex-col justify-center items-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200/90 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-navy-950 text-white p-8 text-center space-y-3 border-b border-navy-900">
          <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mx-auto shadow-inner">
            <Shield className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Galaxy Computers</h1>
          <p className="text-xs text-amber-400 font-semibold uppercase tracking-wider">
            Store Management Console
          </p>
        </div>

        {/* Form Body */}
        <div className="p-8 space-y-6">
          {error && (
            <div className="p-3.5 bg-red-50 text-red-700 text-xs rounded-xl border border-red-200">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Admin Username or Email"
              type="text"
              placeholder="galaxy_computers"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              required
            />

            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />

            <div className="pt-2">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="w-full font-semibold bg-navy-950 hover:bg-navy-900"
                isLoading={isSubmitting}
              >
                Sign In to Console
              </Button>
            </div>
          </form>

          <div className="text-center pt-2 border-t border-slate-100">
            <Link
              to="/"
              className="inline-flex items-center text-xs text-slate-500 hover:text-slate-800 pt-2"
            >
              <ArrowLeft className="w-3.5 h-3.5 mr-1" />
              Return to Public Storefront
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
