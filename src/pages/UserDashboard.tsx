import { useState, useEffect } from 'react';
import {
  TrendingUp,
  BarChart3,
  Wallet,
  Clock,
  CheckCircle2,
  XCircle,
  Loader2,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  ArrowDownToLine,
  Send,
  History,
} from 'lucide-react';
import { useAuthContext } from '@/hooks/useAuth';
import { supabase, EXNESS_LINK, QUOTEX_LINK } from '@/lib/supabaseClient';
import type { Profile, WithdrawRequest } from '@/lib/types';
import SignalGenerator from '@/components/SignalGenerator';

interface UserDashboardProps {
  onNavigate: (page: string) => void;
}

export default function UserDashboard({ onNavigate }: UserDashboardProps) {
  const { user, loading: authLoading } = useAuthContext();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  // Withdrawal state
  const [withdrawals, setWithdrawals] = useState<WithdrawRequest[]>([]);
  const [showWithdrawForm, setShowWithdrawForm] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [binancePayId, setBinancePayId] = useState('');
  const [withdrawLoading, setWithdrawLoading] = useState(false);
  const [withdrawError, setWithdrawError] = useState<string | null>(null);
  const [withdrawSuccess, setWithdrawSuccess] = useState<string | null>(null);

  const fetchWithdrawals = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('withdrawals')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    setWithdrawals((data as WithdrawRequest[]) ?? []);
  };

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    setWithdrawError(null);
    setWithdrawSuccess(null);

    const amount = parseFloat(withdrawAmount);
    if (!amount || amount <= 0) {
      setWithdrawError('Please enter a valid amount.');
      return;
    }
    if (amount < 1) {
      setWithdrawError('Minimum withdrawal amount is $1.00.');
      return;
    }
    if (amount > (profile?.cashback_balance ?? 0)) {
      setWithdrawError('Amount exceeds your available cashback balance.');
      return;
    }
    if (!binancePayId.trim()) {
      setWithdrawError('Please enter your Binance Pay ID.');
      return;
    }

    setWithdrawLoading(true);
    const { error } = await supabase.from('withdrawals').insert({
      user_id: user!.id,
      amount,
      binance_pay_id: binancePayId.trim(),
    });

    if (error) {
      setWithdrawError(error.message);
      setWithdrawLoading(false);
      return;
    }

    setWithdrawSuccess('Withdrawal request submitted! Admin will process it soon.');
    setWithdrawAmount('');
    setBinancePayId('');
    setShowWithdrawForm(false);
    setWithdrawLoading(false);
    fetchWithdrawals();
  };

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();

      setProfile(data as Profile | null);
      setLoading(false);
      fetchWithdrawals();
    })();
  }, [user]);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center pt-20">
        <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center pt-20 px-4">
        <div className="text-center max-w-md">
          <AlertCircle className="w-12 h-12 text-amber-400 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">Sign In Required</h2>
          <p className="text-slate-400 mb-6">Please sign in to access your dashboard.</p>
          <button
            onClick={() => onNavigate('login')}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-500 text-slate-950 font-bold"
          >
            Sign In
          </button>
        </div>
      </div>
    );
  }

  // No profile yet — user needs to fill the registration form
  if (!profile) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center pt-20 px-4">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto mb-4">
            <ShieldCheck className="w-8 h-8 text-emerald-400" />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">Complete Your Registration</h2>
          <p className="text-slate-400 mb-6">
            You've signed in, but haven't submitted your broker details yet. Complete the
            registration form to get access to signals, indicators, and cashback.
          </p>
          <button
            onClick={() => onNavigate('registration-form')}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-500 text-slate-950 font-bold flex items-center gap-2 mx-auto"
          >
            Complete Registration <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  const isActive = profile.status === 'Active';

  return (
    <div className="min-h-screen bg-slate-950 pt-24 pb-16">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-emerald-500/5 blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-1">
              Welcome, <span className="text-emerald-400">{profile.full_name}</span>
            </h1>
            <p className="text-slate-400 text-sm">
              {profile.broker} · UID: {profile.broker_uid}
            </p>
          </div>
          <div
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium ${
              isActive
                ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-300'
                : 'bg-amber-500/10 border border-amber-500/20 text-amber-300'
            }`}
          >
            {isActive ? <CheckCircle2 className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
            {isActive ? 'Active' : 'Pending Approval'}
          </div>
        </div>

        {!isActive && (
          <div className="flex items-start gap-3 px-5 py-4 rounded-xl bg-amber-500/10 border border-amber-500/20 mb-8">
            <Clock className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-amber-200 text-sm font-medium">Your account is pending approval.</p>
              <p className="text-amber-300/70 text-sm mt-1">
                Once the admin approves your submission, you'll get full access to signals,
                TradingView indicators, and cashback tracking.
              </p>
            </div>
          </div>
        )}

        {/* Stats cards */}
        <div className="grid sm:grid-cols-3 gap-4 mb-8">
          {/* Indicator Access */}
          <div className="bg-slate-900/40 rounded-2xl border border-slate-800 p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-lg bg-cyan-500/10 flex items-center justify-center">
                <BarChart3 className="w-5 h-5 text-cyan-400" />
              </div>
              {profile.indicator_access ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              ) : (
                <XCircle className="w-5 h-5 text-slate-600" />
              )}
            </div>
            <p className="text-slate-400 text-sm">Indicator Access</p>
            <p className="text-white font-bold text-lg">
              {profile.indicator_access ? 'Granted' : 'Locked'}
            </p>
            <p className="text-slate-500 text-xs mt-1">
              {profile.indicator_access
                ? `TradingView: ${profile.tradingview_username || 'N/A'}`
                : 'Pending admin approval'}
            </p>
          </div>

          {/* Cashback Balance */}
          <div className="bg-slate-900/40 rounded-2xl border border-slate-800 p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                <Wallet className="w-5 h-5 text-emerald-400" />
              </div>
            </div>
            <p className="text-slate-400 text-sm">Cashback Balance</p>
            <p className="text-white font-bold text-2xl">
              ${profile.cashback_balance.toFixed(2)}
            </p>
            <p className="text-slate-500 text-xs mt-1">
              Volume: {profile.trade_volume} lots · Rate: ${profile.commission_rate}/lot
            </p>
          </div>

          {/* Account Status */}
          <div className="bg-slate-900/40 rounded-2xl border border-slate-800 p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-emerald-400" />
              </div>
            </div>
            <p className="text-slate-400 text-sm">Account Status</p>
            <p className="text-white font-bold text-lg">{profile.status}</p>
            <p className="text-slate-500 text-xs mt-1">
              Joined {new Date(profile.created_at).toLocaleDateString()}
            </p>
          </div>
        </div>

        {isActive ? (
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Signal Generator */}
            <div className="lg:col-span-2">
              <SignalGenerator />
            </div>

            {/* Side panel */}
            <div className="space-y-6">
              {/* Indicator Access Detail */}
              <div className="bg-slate-900/40 rounded-2xl border border-slate-800 p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-cyan-500/10 flex items-center justify-center">
                    <BarChart3 className="w-5 h-5 text-cyan-400" />
                  </div>
                  <h3 className="text-white font-bold">Indicator Access</h3>
                </div>
                {profile.indicator_access ? (
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                      <span className="text-emerald-300 text-sm font-medium">Pine Script Access Granted</span>
                    </div>
                    <div className="space-y-3">
                      <div className="bg-slate-950/50 rounded-lg p-3 border border-slate-800">
                        <p className="text-slate-500 text-xs mb-1">TradingView Username</p>
                        <p className="text-white text-sm font-medium">
                          {profile.tradingview_username || 'Not provided'}
                        </p>
                      </div>
                      <div className="bg-slate-950/50 rounded-lg p-3 border border-slate-800">
                        <p className="text-slate-500 text-xs mb-1">Indicator Status</p>
                        <p className="text-emerald-400 text-sm font-medium">Active</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <XCircle className="w-5 h-5 text-slate-600" />
                      <span className="text-slate-400 text-sm">Access not yet granted</span>
                    </div>
                    <p className="text-slate-500 text-sm">
                      The admin will grant your TradingView indicator access soon.
                    </p>
                  </div>
                )}
              </div>

              {/* Cashback Detail */}
              <div className="bg-slate-900/40 rounded-2xl border border-slate-800 p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                    <Wallet className="w-5 h-5 text-emerald-400" />
                  </div>
                  <h3 className="text-white font-bold">Cashback Tracker</h3>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between items-center py-2 border-b border-slate-800">
                    <span className="text-slate-400 text-sm">Trade Volume</span>
                    <span className="text-white font-semibold text-sm">{profile.trade_volume} lots</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-slate-800">
                    <span className="text-slate-400 text-sm">Commission Rate</span>
                    <span className="text-white font-semibold text-sm">${profile.commission_rate}/lot</span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-slate-300 text-sm font-medium">Total Cashback</span>
                    <span className="text-emerald-400 font-bold text-lg">
                      ${profile.cashback_balance.toFixed(2)}
                    </span>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-slate-800">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-slate-400 text-xs">Available Balance</span>
                    <span className="text-emerald-400 text-xs font-semibold">Min withdraw: $8.00</span>
                  </div>
                </div>

                {/* Withdraw button - সবসময় দেখাবে */}
                <button
                  onClick={() => {
                    setShowWithdrawForm(!showWithdrawForm);
                    setWithdrawError(null);
                    setWithdrawSuccess(null);
                  }}
                  className="w-full mt-4 flex items-center justify-center gap-2 py-3 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 text-sm font-semibold hover:bg-amber-500/25 transition-all"
                >
                  <ArrowDownToLine className="w-4 h-4" />
                  Withdraw Cashback
                </button>

                {/* Withdraw form */}
                {showWithdrawForm && (
                  <form onSubmit={handleWithdraw} className="mt-4 space-y-3 p-4 rounded-xl bg-slate-950/50 border border-slate-800">
                    {withdrawError && (
                      <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/20">
                        <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                        <span className="text-red-300 text-xs">{withdrawError}</span>
                      </div>
                    )}
                    <div>
                      <label className="block text-slate-400 text-xs mb-1">Amount (USD)</label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm">$</span>
                        <input
                          type="number"
                          step="0.01"
                          min="8"
                          max={profile.cashback_balance >= 8 ? profile.cashback_balance : undefined}
                          required
                          autoFocus
                          value={withdrawAmount}
                          onChange={(e) => setWithdrawAmount(e.target.value)}
                          placeholder="8.00"
                          className="w-full pl-7 pr-3 py-2.5 rounded-lg bg-slate-900 border border-slate-700 text-white text-sm focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none transition-all"
                        />
                      </div>
                      <p className="text-slate-500 text-xs mt-1">Minimum: $8.00 · Available: ${profile.cashback_balance.toFixed(2)}</p>
                    </div>
                    <div>
                      <label className="block text-slate-400 text-xs mb-1">Binance Pay ID</label>
                      <input
                        type="text"
                        required
                        value={binancePayId}
                        onChange={(e) => setBinancePayId(e.target.value)}
                        placeholder="Enter your Binance Pay ID"
                        className="w-full px-3 py-2.5 rounded-lg bg-slate-900 border border-slate-700 text-white text-sm focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none transition-all"
                      />
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        disabled={withdrawLoading || profile.cashback_balance < 8}
                        className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg bg-amber-500/20 border border-amber-500/30 text-amber-300 text-sm font-semibold hover:bg-amber-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {withdrawLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                        {profile.cashback_balance < 8 ? 'Minimum $8.00 Required' : 'Submit Request'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowWithdrawForm(false)}
                        className="px-4 py-2.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-400 text-sm font-medium hover:text-white transition-all"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                {withdrawSuccess && (
                  <div className="mt-3 flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span className="text-emerald-300 text-xs">{withdrawSuccess}</span>
                  </div>
                )}
              </div>

              {/* Withdrawal History */}
              {withdrawals.length > 0 && (
                <div className="bg-slate-900/40 rounded-2xl border border-slate-800 p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-lg bg-amber-500/10 flex items-center justify-center">
                      <History className="w-5 h-5 text-amber-400" />
                    </div>
                    <h3 className="text-white font-bold">Withdrawal History</h3>
                  </div>
                  <div className="space-y-2">
                    {withdrawals.map((w) => (
                      <div key={w.id} className="flex items-center justify-between py-2.5 px-3 rounded-lg bg-slate-950/40 border border-slate-800/60">
                        <div>
                          <p className="text-white text-sm font-semibold">${w.amount.toFixed(2)}</p>
                          <p className="text-slate-500 text-xs">
                            {new Date(w.created_at).toLocaleDateString()} · Binance: {w.binance_pay_id}
                          </p>
                          {w.admin_note && (
                            <p className="text-slate-500 text-xs mt-0.5 italic">Note: {w.admin_note}</p>
                          )}
                        </div>
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${
                          w.status === 'Approved'
                            ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20'
                            : w.status === 'Rejected'
                            ? 'bg-red-500/10 text-red-300 border border-red-500/20'
                            : 'bg-amber-500/10 text-amber-300 border border-amber-500/20'
                        }`}>
                          {w.status === 'Approved' ? <CheckCircle2 className="w-3 h-3" /> : w.status === 'Rejected' ? <XCircle className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                          {w.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Pending state — show broker links and info */
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-slate-900/40 rounded-2xl border border-slate-800 p-6">
              <h3 className="text-white font-bold mb-4">Your Broker Account</h3>
              <div className="space-y-3">
                <div className="flex justify-between py-2 border-b border-slate-800">
                  <span className="text-slate-400 text-sm">Broker</span>
                  <span className="text-white font-semibold text-sm">{profile.broker}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-800">
                  <span className="text-slate-400 text-sm">Account UID</span>
                  <span className="text-white font-semibold text-sm">{profile.broker_uid}</span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-slate-400 text-sm">Telegram</span>
                  <span className="text-white font-semibold text-sm">{profile.telegram_id || 'N/A'}</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-900/40 rounded-2xl border border-slate-800 p-6">
              <h3 className="text-white font-bold mb-4">Need Another Broker Account?</h3>
              <p className="text-slate-400 text-sm mb-4">
                You can open accounts with both brokers to maximize your trading opportunities.
              </p>
              <div className="space-y-3">
                <a
                  href={EXNESS_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-sm font-medium hover:bg-emerald-500/20 transition-all"
                >
                  Open Exness Account <ArrowRight className="w-4 h-4" />
                </a>
                <a
                  href={QUOTEX_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 py-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 text-sm font-medium hover:bg-cyan-500/20 transition-all"
                >
                  Open Quotex Account <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
