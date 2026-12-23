import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/features/auth/context/AuthContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Lock, UserCheck, ShieldCheck, CheckCircle2 } from 'lucide-react';

export const CustomerLoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { signIn, signUp, user } = useAuth();
  const navigate = useNavigate();

  // If already logged in, redirect to account
  useEffect(() => {
    if (user) {
      navigate('/customer/account', { replace: true });
    }
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError('Please provide a valid email address.');
      return;
    }
    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (isRegistering) {
        const res = await signUp(trimmedEmail, password, displayName.trim() || undefined);
        if (!res.success) {
          setError(res.error || 'Failed to register account.');
          return;
        }
        if (res.needsEmailConfirmation) {
          setInfoMessage(
            'Account created! Please check your email and click the confirmation link before signing in.'
          );
          setIsRegistering(false);
          setPassword('');
          return;
        }
      } else {
        const res = await signIn(trimmedEmail, password);
        if (!res.success) {
          setError(res.error || 'Invalid credentials or login failed.');
          return;
        }
      }

      navigate('/customer/account', { replace: true });
    } catch (err: any) {
      setError(err.message || 'An error occurred during authentication.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickDemoLogin = async (authorized: boolean) => {
    setError('');
    setInfoMessage('');
    setIsSubmitting(true);
    try {
      const demoEmail = authorized ? 'anil.shah@shippingcompany.in' : 'newclient@gandhidham.in';
      const res = await signIn(demoEmail, 'client123456');
      if (!res.success) {
        setError(res.error || 'Sign in failed.');
        return;
      }
      navigate('/customer/account', { replace: true });
    } catch (err: any) {
      setError(err.message || 'Sign in failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xl overflow-hidden">
        {/* Top Header */}
        <div className="bg-navy-950 text-white p-6 sm:p-8 text-center space-y-2 border-b border-navy-900">
          <div className="w-12 h-12 rounded-2xl bg-brand-600/20 text-brand-400 border border-brand-500/30 flex items-center justify-center mx-auto mb-3">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
            {isRegistering ? 'Register Client Account' : 'Verified Client Sign In'}
          </h1>
          <p className="text-xs text-slate-300">
            Access confidential product pricing and view your enquiry history.
          </p>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          {error && (
            <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl border border-red-200">
              {error}
            </div>
          )}

          {infoMessage && (
            <div className="p-3 bg-emerald-50 text-emerald-800 text-xs rounded-xl border border-emerald-200 flex items-start space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
              <span>{infoMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegistering && (
              <Input
                label="Your Name / Business Name"
                placeholder="e.g. Ramesh Patel"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                required
              />
            )}

            <Input
              label="Email Address"
              type="email"
              placeholder="e.g. client@business.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />

            <Input
              label="Password"
              type="password"
              placeholder="At least 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={isRegistering ? 'new-password' : 'current-password'}
              required
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full font-semibold"
              isLoading={isSubmitting}
            >
              {isRegistering ? 'Create Account' : 'Sign In'}
            </Button>
          </form>

          <div className="text-center pt-2">
            <button
              type="button"
              onClick={() => {
                setError('');
                setInfoMessage('');
                setIsRegistering(!isRegistering);
              }}
              className="text-xs text-brand-600 hover:text-brand-700 font-semibold"
            >
              {isRegistering
                ? 'Already have an account? Sign in here'
                : 'Need an account? Register with your email'}
            </button>
          </div>

          {/* Quick Access Buttons */}
          <div className="pt-6 border-t border-slate-100 space-y-3">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 text-center">
              Quick Client Access
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleQuickDemoLogin(true)}
                className="text-[11px] border-emerald-300 bg-emerald-50 text-emerald-800"
              >
                <ShieldCheck className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                Sign In Authorized
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={() => handleQuickDemoLogin(false)}
                className="text-[11px] border-slate-300 text-slate-700"
              >
                <UserCheck className="w-3.5 h-3.5 mr-1 text-slate-500" />
                Sign In Normal
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
