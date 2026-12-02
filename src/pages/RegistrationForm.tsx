import { useState } from 'react';
import {
  User,
  Send,
  BarChart3,
  CreditCard,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Loader2,
  Check,
} from 'lucide-react';
import { useAuthContext } from '@/hooks/useAuth';
import {
  supabase,
  EXNESS_LINK,
  XM_LINK,
  QUOTEX_LINK,
  BINOLLA_LINK,
  IQ_OPTION_LINK,
} from '@/lib/supabaseClient';

interface RegistrationFormProps {
  onNavigate: (page: string) => void;
}

type BrokerName = 'Exness' | 'XM' | 'Quotex' | 'Binolla' | 'IQ Option';

interface BrokerConfig {
  name: BrokerName;
  typeLabel: string;
  href: string;
  actionLabel: string;
  logoSrc: string;
  accentBg: string;
  accentBorder: string;
  accentText: string;
  activeClass: string;
  checkBadgeClass: string;
}

function AxtroBrandLogo() {
  return (
    <div className="w-12 h-12 rounded-xl border border-emerald-400/30 shadow-lg shadow-emerald-500/10 overflow-hidden shrink-0 bg-slate-900">
      <img
        src="/favicon.png"
        alt="Axtro Trade"
        className="w-full h-full object-cover"
      />
    </div>
  );
}

function BrokerLogo({ src, name }: { src: string; name: string }) {
  return (
    <span className="w-7 h-7 rounded-lg overflow-hidden border border-white/10 bg-slate-900 shrink-0 block">
      <img
        src={src}
        alt={name}
        className="w-full h-full object-cover"
      />
    </span>
  );
}

const BROKERS: BrokerConfig[] = [
  {
    name: 'Exness',
    typeLabel: 'Forex',
    href: EXNESS_LINK,
    actionLabel: 'Open Exness Account',
    logoSrc: '/brokers/exness.png',
    accentBg: 'bg-amber-400/10 hover:bg-amber-400/20',
    accentBorder: 'border-amber-400/30',
    accentText: 'text-amber-300',
    activeClass: 'bg-amber-400/15 border-amber-400 text-amber-200 shadow-md shadow-amber-500/15',
    checkBadgeClass: 'bg-amber-400 text-slate-950',
  },
  {
    name: 'XM',
    typeLabel: 'Forex',
    href: XM_LINK,
    actionLabel: 'Open XM Account',
    logoSrc: '/brokers/xm.png',
    accentBg: 'bg-rose-500/10 hover:bg-rose-500/20',
    accentBorder: 'border-rose-500/30',
    accentText: 'text-rose-300',
    activeClass: 'bg-rose-500/15 border-rose-500 text-rose-200 shadow-md shadow-rose-500/15',
    checkBadgeClass: 'bg-rose-500 text-white',
  },
  {
    name: 'Quotex',
    typeLabel: 'Binary',
    href: QUOTEX_LINK,
    actionLabel: 'Open Quotex Account',
    logoSrc: '/brokers/quotex.png',
    accentBg: 'bg-sky-500/10 hover:bg-sky-500/20',
    accentBorder: 'border-sky-500/30',
    accentText: 'text-sky-300',
    activeClass: 'bg-sky-500/15 border-sky-500 text-sky-200 shadow-md shadow-sky-500/15',
    checkBadgeClass: 'bg-sky-400 text-slate-950',
  },
  {
    name: 'Binolla',
    typeLabel: 'Binary',
    href: BINOLLA_LINK,
    actionLabel: 'Open Binolla Account',
    logoSrc: '/brokers/binolla.png',
    accentBg: 'bg-violet-500/10 hover:bg-violet-500/20',
    accentBorder: 'border-violet-500/30',
    accentText: 'text-violet-300',
    activeClass: 'bg-violet-500/15 border-violet-500 text-violet-200 shadow-md shadow-violet-500/15',
    checkBadgeClass: 'bg-violet-400 text-slate-950',
  },
  {
    name: 'IQ Option',
    typeLabel: 'Binary',
    href: IQ_OPTION_LINK,
    actionLabel: 'Open IQ Option Account',
    logoSrc: '/brokers/iq-option.png',
    accentBg: 'bg-orange-500/10 hover:bg-orange-500/20',
    accentBorder: 'border-orange-500/30',
    accentText: 'text-orange-300',
    activeClass: 'bg-orange-500/15 border-orange-500 text-orange-200 shadow-md shadow-orange-500/15',
    checkBadgeClass: 'bg-orange-400 text-slate-950',
  },
];

export default function RegistrationForm({ onNavigate }: RegistrationFormProps) {
  const { user } = useAuthContext();
  const [fullName, setFullName] = useState('');
  const [telegramId, setTelegramId] = useState('');
  const [tradingviewUsername, setTradingviewUsername] = useState('');
  const [broker, setBroker] = useState<BrokerName>('Exness');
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
          <div className="bg-slate-900/70 backdrop-blur-xl rounded-2xl border border-slate-800 p-8 shadow-2xl">
            <div className="flex justify-center mb-4">
              <AxtroBrandLogo />
            </div>
            <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto mb-5">
              <CheckCircle2 className="w-8 h-8 text-emerald-400" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-3">Registration Submitted!</h2>
            <p className="text-slate-400 mb-8 leading-relaxed">
              Your submission has been received with a status of{' '}
              <span className="text-amber-400 font-semibold">Pending</span>.
              You&apos;ll get access to your dashboard once the admin approves your account.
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
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-emerald-500/5 blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-cyan-500/5 blur-3xl" />
      </div>

      <div className="relative max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <button
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors mb-6 text-sm"
        >
          <ArrowLeft className="w-4 h-4" /> Back to home
        </button>

        <div className="bg-slate-900/70 backdrop-blur-xl rounded-2xl border border-slate-800 p-5 sm:p-8 shadow-2xl">
          {/* Header */}
          <div className="flex items-center gap-3.5 mb-2">
            <AxtroBrandLogo />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                  Axtro Trade
                </span>
                <span className="text-slate-600">•</span>
                <span className="text-[11px] text-slate-400">Partner Verification</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-white">Complete Your Registration</h2>
            </div>
          </div>
          <p className="text-slate-400 mb-6 text-xs sm:text-sm">
            Fill out the form below after opening your broker account. Your status will be set to
            <span className="text-amber-400 font-medium"> Pending </span>
            until approved.
          </p>

          {/* 2-per-row on mobile Broker Account Links with full readable text */}
          <div className="mb-7">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
              Quick Broker Account Links
            </p>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3">
              {BROKERS.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`group flex items-center justify-between gap-2 px-2.5 sm:px-3.5 py-2.5 sm:py-3 rounded-xl border transition-all ${item.accentBg} ${item.accentBorder}`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <BrokerLogo src={item.logoSrc} name={item.name} />
                    <div className="leading-tight">
                      <div className={`text-xs sm:text-sm font-bold ${item.accentText}`}>
                        {item.name}
                      </div>
                      <div className="text-[10px] sm:text-[11px] text-slate-300/90">
                        Open Account
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-white group-hover:translate-x-0.5 transition-all shrink-0" />
                </a>
              ))}
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 mb-6">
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
              <label className="block text-slate-300 text-sm font-medium mb-2">
                TradingView Username
              </label>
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

            {/* 2-per-row on mobile Broker Selection with Checkmark */}
            <div>
              <label className="block text-slate-300 text-sm font-medium mb-2">
                Selected Broker *
              </label>
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3">
                {BROKERS.map((item) => {
                  const isSelected = broker === item.name;
                  return (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => setBroker(item.name)}
                      className={`flex items-center justify-between gap-2 py-2.5 sm:py-3 px-2.5 sm:px-3.5 rounded-xl border transition-all font-medium text-xs sm:text-sm ${
                        isSelected
                          ? item.activeClass
                          : 'bg-slate-950/50 border-slate-700/90 text-slate-300 hover:border-slate-600 hover:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <BrokerLogo src={item.logoSrc} name={item.name} />
                        <span className="font-semibold leading-tight text-left">{item.name}</span>
                      </span>

                      {isSelected ? (
                        <span
                          className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${item.checkBadgeClass}`}
                          aria-label="Selected"
                        >
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </span>
                      ) : (
                        <span className="text-[10px] sm:text-[11px] px-1.5 py-0.5 rounded-md bg-slate-900/80 border border-slate-700/70 text-slate-400 shrink-0">
                          {item.typeLabel}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Broker UID */}
            <div>
              <label className="block text-slate-300 text-sm font-medium mb-2">
                Broker Account ID (UID) *
              </label>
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