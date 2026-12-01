import { useState } from 'react';
import {
  Mail,
  Lock,
  LogIn,
  AlertCircle,
  ArrowLeft,
  KeyRound,
  CheckCircle2,
  Eye,
  EyeOff,
} from 'lucide-react';
import { useAuthContext } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabaseClient';

interface AuthPageProps {
  mode: 'login' | 'register' | 'forgot-password' | 'reset-password';
  onNavigate: (page: string) => void;
}

export default function AuthPage({ mode, onNavigate }: AuthPageProps) {
  const { signIn, signUp, resetPassword } = useAuthContext();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const isRegister = mode === 'register';
  const isForgot = mode === 'forgot-password';
  const isReset = mode === 'reset-password';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);

    if (isForgot) {
      const result = await resetPassword(email);
      if (result.error) {
        setError(result.error);
      } else {
        setInfo('Password reset link sent! Check your email inbox (and spam folder) for a link to reset your password.');
      }
      setLoading(false);
      return;
    }

    if (isReset) {
      if (password.length < 6) {
        setError('Password must be at least 6 characters.');
        setLoading(false);
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        setLoading(false);
        return;
      }
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) {
        setError(updateError.message);
        setLoading(false);
        return;
      }
      setInfo('Password updated successfully! You can now sign in with your new password.');
      setLoading(false);
      return;
    }

    // Register or Login
    if (isRegister) {
      if (password.length < 6) {
        setError('Password must be at least 6 characters.');
        setLoading(false);
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        setLoading(false);
        return;
      }
    }

    const result = isRegister ? await signUp(email, password) : await signIn(email, password);

    if (result.error) {
      // Translate common Supabase errors to user-friendly messages
      let msg = result.error;
      if (msg.includes('already registered') || msg.includes('already been registered')) {
        msg = 'This email is already registered. Please sign in instead, or use "Forgot Password" if you forgot your password.';
      } else if (msg.includes('Invalid login credentials')) {
        msg = 'Incorrect email or password. Please try again, or use "Forgot Password" if you forgot your password.';
      }
      setError(msg);
      setLoading(false);
      return;
    }

    // Small delay to let auth state propagate
    setTimeout(() => {
      if (email.toLowerCase() === 'admin@AxtroTrade.com') {
        onNavigate('admin');
      } else if (isRegister) {
        onNavigate('registration-form');
      } else {
        onNavigate('dashboard');
      }
    }, 500);
  };

  const getTitle = () => {
    if (isRegister) return 'Create Your Account';
    if (isForgot) return 'Reset Your Password';
    if (isReset) return 'Set New Password';
    return 'Welcome Back';
  };

  const getSubtitle = () => {
    if (isRegister) return 'Sign up to access VIP signals, indicators, and cashback.';
    if (isForgot) return 'Enter your email and we will send you a link to reset your password.';
    if (isReset) return 'Choose a new password for your account.';
    return 'Sign in to access your trading dashboard.';
  };

  const showEmailField = !isReset;
  const showPasswordField = !isForgot;
  const showConfirmField = isRegister || isReset;

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4 pt-20 pb-12">
      {/* Background effects */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-emerald-500/5 blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-cyan-500/5 blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        <button
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors mb-6 text-sm"
        >
          <ArrowLeft className="w-4 h-4" /> Back to home
        </button>

        <div className="bg-slate-900/60 backdrop-blur-xl rounded-2xl border border-slate-800 p-8 shadow-2xl">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-8 justify-center">
            <div className="w-11 h-11 rounded-2xl bg-slate-900 border border-slate-700/80 overflow-hidden shadow-md shrink-0">
              <img
                src="/favicon.png"
                alt="Axtro Trade Logo"
                className="w-full h-full object-cover rounded-2xl"
              />
            </div>
            <span className="text-white font-extrabold text-xl tracking-tight">
              Axtro <span className="text-emerald-400">Trade</span>
            </span>
          </div>

          <h2 className="text-2xl font-bold text-white text-center mb-2">{getTitle()}</h2>
          <p className="text-slate-400 text-center mb-8 text-sm">{getSubtitle()}</p>

          {error && (
            <div className="flex items-start gap-2 px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/20 mb-6">
              <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
              <span className="text-red-300 text-sm">{error}</span>
            </div>
          )}

          {info && (
            <div className="flex items-start gap-2 px-4 py-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 mb-6">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <span className="text-emerald-300 text-sm">{info}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {showEmailField && (
              <div>
                <label className="block text-slate-300 text-sm font-medium mb-2">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full pl-11 pr-4 py-3 rounded-xl bg-slate-950/50 border border-slate-700 text-white placeholder:text-slate-600 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition-all"
                  />
                </div>
              </div>
            )}

            {showPasswordField && (
              <div>
                <label className="block text-slate-300 text-sm font-medium mb-2">
                  {isReset ? 'New Password' : 'Password'}
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-11 pr-12 py-3 rounded-xl bg-slate-950/50 border border-slate-700 text-white placeholder:text-slate-600 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
            )}

            {showConfirmField && (
              <div>
                <label className="block text-slate-300 text-sm font-medium mb-2">
                  {isReset ? 'Confirm New Password' : 'Confirm Password'}
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className={`w-full pl-11 pr-12 py-3 rounded-xl bg-slate-950/50 border text-white placeholder:text-slate-600 focus:ring-1 outline-none transition-all ${
                      confirmPassword.length > 0 && confirmPassword !== password
                        ? 'border-red-500/50 focus:ring-red-500'
                        : 'border-slate-700 focus:border-emerald-500 focus:ring-emerald-500'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                    aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                  >
                    {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {confirmPassword.length > 0 && confirmPassword !== password && (
                  <p className="text-red-400 text-xs mt-1.5">Passwords do not match</p>
                )}
                {confirmPassword.length > 0 && confirmPassword === password && (
                  <p className="text-emerald-400 text-xs mt-1.5 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Passwords match
                  </p>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-gradient-to-b from-emerald-300 via-emerald-400 to-teal-500 text-slate-950 font-extrabold tracking-tight flex items-center justify-center gap-2 shadow-[0_8px_22px_-4px_rgba(16,185,129,0.45),inset_0_1px_0_rgba(255,255,255,0.65)] hover:-translate-y-1 hover:scale-[1.01] hover:shadow-[0_14px_30px_-4px_rgba(20,184,166,0.55),inset_0_1px_0_rgba(255,255,255,0.8)] active:translate-y-0.5 active:scale-[0.99] active:shadow-[0_4px_12px_-2px_rgba(16,185,129,0.4)] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:scale-100"
            >
              {isForgot ? <Mail className="w-5 h-5" /> : isReset ? <KeyRound className="w-5 h-5" /> : <LogIn className="w-5 h-5" />}
              {loading ? 'Please wait...' : isForgot ? 'Send Reset Link' : isReset ? 'Update Password' : isRegister ? 'Create Account' : 'Sign In'}
            </button>
          </form>

          {/* Forgot password link (only on login) */}
          {!isRegister && !isForgot && !isReset && (
            <div className="text-center mt-4">
              <button
                onClick={() => onNavigate('forgot-password')}
                className="text-slate-400 hover:text-emerald-400 text-sm transition-colors"
              >
                Forgot your password?
              </button>
            </div>
          )}

          {/* Back to login from forgot/reset */}
          {(isForgot || isReset) && info && (
            <div className="text-center mt-6">
              <button
                onClick={() => onNavigate('login')}
                className="text-emerald-400 hover:text-emerald-300 font-medium text-sm"
              >
                Back to Sign In
              </button>
            </div>
          )}

          {/* Sign in / Sign up toggle */}
          {!isForgot && !isReset && (
            <p className="text-center text-slate-400 text-sm mt-6">
              {isRegister ? (
                <>
                  Already have an account?{' '}
                  <button
                    onClick={() => onNavigate('login')}
                    className="text-emerald-400 hover:text-emerald-300 font-medium"
                  >
                    Sign in
                  </button>
                </>
              ) : (
                <>
                  Don't have an account?{' '}
                  <button
                    onClick={() => onNavigate('register')}
                    className="text-emerald-400 hover:text-emerald-300 font-medium"
                  >
                    Sign up
                  </button>
                </>
              )}
            </p>
          )}

          {!isForgot && !isReset && !info && (
            <p className="text-center text-slate-600 text-xs mt-4">
              One account per email. If you already registered, just sign in.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}