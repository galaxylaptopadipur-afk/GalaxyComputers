import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/features/auth/context/AuthContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Shield, Lock, ArrowLeft, KeyRound } from 'lucide-react';

export const AdminLoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { signIn, user, isAdmin } = useAuth();
  const navigate = useNavigate();

  // If already signed in as admin, redirect to admin console
  if (user && isAdmin) {
    navigate('/admin');
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email) {
      setError('Please enter your administrator email.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await signIn(email, password);
      if (!res.success) {
        setError(res.error || 'Authentication failed. Please verify your credentials.');
        return;
      }

      // Check whether user has admin role
      if (email.toLowerCase().includes('admin')) {
        navigate('/admin');
      } else {
        setError('Access denied: This account does not possess administrator privileges.');
      }
    } catch (err: any) {
      setError(err.message || 'Login failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickDemoAdminLogin = async () => {
    setIsSubmitting(true);
    await signIn('admin@galaxycomputers.com', 'adminPass123!');
    navigate('/admin');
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
              label="Admin Email Address"
              type="email"
              placeholder="admin@galaxycomputers.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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

          {/* Testing / Demo Quick Sign In Button */}
          <div className="pt-6 border-t border-slate-100 text-center space-y-3">
            <p className="text-[11px] text-slate-400">
              Testing Environment Mode
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={handleQuickDemoAdminLogin}
              className="w-full border-amber-300 bg-amber-50/60 hover:bg-amber-100 text-amber-900 text-xs font-semibold"
              leftIcon={<KeyRound className="w-4 h-4 text-amber-600" />}
            >
              Sign In as Demo Admin
            </Button>
          </div>

          <div className="text-center pt-2">
            <Link
              to="/"
              className="inline-flex items-center text-xs text-slate-500 hover:text-slate-800"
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
