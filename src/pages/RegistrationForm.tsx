import { useState } from 'react';
import {
  TrendingUp,
  User,
  Send,
  BarChart3,
  CreditCard,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Loader2,
} from 'lucide-react';
import { useAuthContext } from '@/hooks/useAuth';
import { supabase, EXNESS_LINK, XM_LINK, QUOTEX_LINK, BINOLLA_LINK, IQ_OPTION_LINK } from '@/lib/supabaseClient';

interface RegistrationFormProps {
  onNavigate: (page: string) => void;
}

export default function RegistrationForm({ onNavigate }: RegistrationFormProps) {
  const { user } = useAuthContext();
  const [fullName, setFullName] = useState('');
  const [telegramId, setTelegramId] = useState('');
  const [tradingviewUsername, setTradingviewUsername] = useState('');
const [broker, setBroker] = useState<'Exness' | 'XM' | 'Quotex' | 'Binolla' | 'IQ Option'>('Exness');
  const [brokerUid, setBrokerUid] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setError(null);

  if (!user) {
    setError('Please sign in first.');
    return;
  }

  setLoading(true);

  try {
    const { error: insertError } = await supabase.from('profiles').insert({
      id: user.id,
      full_name: fullName,
      telegram_id: telegramId || null,
      tradingview_username: tradingviewUsername || null,
      broker,
      broker_uid: brokerUid,
      status: 'Pending',
    });

    if (insertError) {
      if (insertError.code === '23505') {
        setError('This account has already submitted a registration.');
      } else {
        setError(insertError.message || 'Failed to submit registration.');
      }
      return;
    }

    setSuccess(true);
  } catch (err: any) {
    setError(err?.message || 'Something went wrong while submitting.');
  } finally {
    setLoading(false);
  }
};

  if (success) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4 pt-20 pb-12">
        <div className="relative w-full max-w-md text-center">
          <div className="bg-slate-900/60 backdrop-blur-xl rounded-2xl border border-slate-800 p-8 shadow-2xl">
            <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-8 h-8 text-emerald-400" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-3">Registration Submitted!</h2>
            <p className="text-slate-400 mb-8 leading-relaxed">
              Your submission has been received with a status of <span className="text-amber-400 font-semibold">Pending</span>.
              You'll get access to your dashboard once the admin approves your account.
            </p>
            <button
              onClick={() => onNavigate('dashboard')}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-500 text-slate-950 font-bold hover:shadow-lg hover:shadow-emerald-500/30 transition-all"
            >
              Go to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 pt-24 pb-16">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-emerald-500/5 blur-3xl" />
      </div>

      <div className="relative max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <button
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors mb-6 text-sm"
        >
          <ArrowLeft className="w-4 h-4" /> Back to home
        </button>

        <div className="bg-slate-900/60 backdrop-blur-xl rounded-2xl border border-slate-800 p-8 shadow-2xl">
          {/* Header */}
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-slate-950" strokeWidth={2.5} />
            </div>
            <h2 className="text-2xl font-bold text-white">Complete Your Registration</h2>
          </div>
          <p className="text-slate-400 mb-8 text-sm">
            Fill out the form below after opening your broker account. Your status will be set to
            <span className="text-amber-400 font-medium"> Pending </span>
            until approved.
          </p>

          {/* Broker links reminder */}
<div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
  <a
    href={EXNESS_LINK}
    target="_blank"
    rel="noopener noreferrer"
    className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-sm font-medium hover:bg-emerald-500/20 transition-all"
  >
    Open Exness Account <ArrowRight className="w-4 h-4" />
  </a>

  <a
    href={XM_LINK}
    target="_blank"
    rel="noopener noreferrer"
    className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-300 text-sm font-medium hover:bg-blue-500/20 transition-all"
  >
    Open XM Account <ArrowRight className="w-4 h-4" />
  </a>

  <a
    href={QUOTEX_LINK}
    target="_blank"
    rel="noopener noreferrer"
    className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 text-sm font-medium hover:bg-cyan-500/20 transition-all"
  >
    Open Quotex Account <ArrowRight className="w-4 h-4" />
  </a>

  <a
    href={BINOLLA_LINK}
    target="_blank"
    rel="noopener noreferrer"
    className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-300 text-sm font-medium hover:bg-amber-500/20 transition-all"
  >
    Open Binolla Account <ArrowRight className="w-4 h-4" />
  </a>

  <a
    href={IQ_OPTION_LINK}
    target="_blank"
    rel="noopener noreferrer"
    className="sm:col-span-2 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-sm font-medium hover:bg-indigo-500/20 transition-all"
  >
    Open IQ Option Account <ArrowRight className="w-4 h-4" />
  </a>
</div>

          {error && (
            <div className="flex items-center gap-2 px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/20 mb-6">
              <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
              <span className="text-red-300 text-sm">{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Full Name */}
            <div>
              <label className="block text-slate-300 text-sm font-medium mb-2">Full Name *</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="John Doe"
                  className="w-full pl-11 pr-4 py-3 rounded-xl bg-slate-950/50 border border-slate-700 text-white placeholder:text-slate-600 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition-all"
                />
              </div>
            </div>

            {/* Telegram ID */}
            <div>
              <label className="block text-slate-300 text-sm font-medium mb-2">Telegram ID</label>
              <div className="relative">
                <Send className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                <input
                  type="text"
                  value={telegramId}
                  onChange={(e) => setTelegramId(e.target.value)}
                  placeholder="@username or Telegram ID"
                  className="w-full pl-11 pr-4 py-3 rounded-xl bg-slate-950/50 border border-slate-700 text-white placeholder:text-slate-600 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition-all"
                />
              </div>
            </div>

            {/* TradingView Username */}
            <div>
              <label className="block text-slate-300 text-sm font-medium mb-2">TradingView Username</label>
              <div className="relative">
                <BarChart3 className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                <input
                  type="text"
                  value={tradingviewUsername}
                  onChange={(e) => setTradingviewUsername(e.target.value)}
                  placeholder="Your TradingView username"
                  className="w-full pl-11 pr-4 py-3 rounded-xl bg-slate-950/50 border border-slate-700 text-white placeholder:text-slate-600 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition-all"
                />
              </div>
            </div>

            {/* Broker Selection */}
<div>
  <label className="block text-slate-300 text-sm font-medium mb-2">Selected Broker *</label>
  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
    <button
      type="button"
      onClick={() => setBroker('Exness')}
      className={`flex items-center justify-center gap-2 py-3 px-2 rounded-xl border transition-all font-medium text-sm ${
        broker === 'Exness'
          ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
          : 'bg-slate-950/50 border-slate-700 text-slate-400 hover:border-slate-600'
      }`}
    >
      <TrendingUp className="w-4 h-4 shrink-0" /> Exness (Forex)
    </button>

    <button
      type="button"
      onClick={() => setBroker('XM')}
      className={`flex items-center justify-center gap-2 py-3 px-2 rounded-xl border transition-all font-medium text-sm ${
        broker === 'XM'
          ? 'bg-blue-500/20 border-blue-500 text-blue-300'
          : 'bg-slate-950/50 border-slate-700 text-slate-400 hover:border-slate-600'
      }`}
    >
      <TrendingUp className="w-4 h-4 shrink-0" /> XM (Forex)
    </button>

    <button
      type="button"
      onClick={() => setBroker('Quotex')}
      className={`flex items-center justify-center gap-2 py-3 px-2 rounded-xl border transition-all font-medium text-sm ${
        broker === 'Quotex'
          ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300'
          : 'bg-slate-950/50 border-slate-700 text-slate-400 hover:border-slate-600'
      }`}
    >
      <BarChart3 className="w-4 h-4 shrink-0" /> Quotex (Binary)
    </button>

    <button
      type="button"
      onClick={() => setBroker('Binolla')}
      className={`flex items-center justify-center gap-2 py-3 px-2 rounded-xl border transition-all font-medium text-sm ${
        broker === 'Binolla'
          ? 'bg-amber-500/20 border-amber-500 text-amber-300'
          : 'bg-slate-950/50 border-slate-700 text-slate-400 hover:border-slate-600'
      }`}
    >
      <BarChart3 className="w-4 h-4 shrink-0" /> Binolla (Binary)
    </button>

    <button
      type="button"
      onClick={() => setBroker('IQ Option')}
      className={`col-span-2 sm:col-span-2 flex items-center justify-center gap-2 py-3 px-2 rounded-xl border transition-all font-medium text-sm ${
        broker === 'IQ Option'
          ? 'bg-indigo-500/20 border-indigo-500 text-indigo-300'
          : 'bg-slate-950/50 border-slate-700 text-slate-400 hover:border-slate-600'
      }`}
    >
      <BarChart3 className="w-4 h-4 shrink-0" /> IQ Option (Binary)
    </button>
  </div>
</div>

            {/* Broker UID */}
            <div>
              <label className="block text-slate-300 text-sm font-medium mb-2">Broker Account ID (UID) *</label>
              <div className="relative">
                <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                <input
                  type="text"
                  required
                  value={brokerUid}
                  onChange={(e) => setBrokerUid(e.target.value)}
                  placeholder="Your broker account UID"
                  className="w-full pl-11 pr-4 py-3 rounded-xl bg-slate-950/50 border border-slate-700 text-white placeholder:text-slate-600 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-500 text-slate-950 font-bold flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-emerald-500/30 transition-all disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" /> Submitting...
                </>
              ) : (
                'Submit Registration'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
