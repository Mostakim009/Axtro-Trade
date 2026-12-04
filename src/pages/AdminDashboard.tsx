import { useState, useEffect } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Trash2,
  Wallet,
  Users,
  Clock,
  TrendingUp,
  Loader2,
  AlertCircle,
  Search,
  Save,
  BarChart3,
  User,
  Send,
  ArrowUpRight,
  Lock,
  LogOut,
  ArrowDownToLine,
  History,
  Link2,
} from 'lucide-react';

const ADMIN_PASSWORD = 'mostakim123';
const SESSION_KEY = 'tbm_admin_unlocked';
import { useAuthContext } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabaseClient';
import type { Profile, WithdrawRequest } from '@/lib/types';
import LiveControlCard from '@/components/LiveControlCard';
import { AdminSocialLinksManager } from '../components/AdminSocialLinksManager';
import AdminNotificationManager from '@/components/AdminNotificationManager';

interface AdminDashboardProps {
  onNavigate: (page: string) => void;
}

export default function AdminDashboard({ onNavigate }: AdminDashboardProps) {
  const { user, isAdmin, loading: authLoading } = useAuthContext();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'Pending' | 'Active'>('all');
  const [cashbackInputs, setCashbackInputs] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [unlocked, setUnlocked] = useState(
    typeof sessionStorage !== 'undefined' && sessionStorage.getItem(SESSION_KEY) === '1'
  );
  const [pwInput, setPwInput] = useState('');
  const [pwError, setPwError] = useState<string | null>(null);

  // Withdrawal management state
  const [withdrawals, setWithdrawals] = useState<WithdrawRequest[]>([]);
  const [withdrawalUsers, setWithdrawalUsers] = useState<Record<string, Profile>>({});
  const [activeTab, setActiveTab] = useState<'users' | 'withdrawals' | 'social_links'>('users');
  const [processingWdId, setProcessingWdId] = useState<string | null>(null);

  const fetchProfiles = async () => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      setActionError(error.message);
    } else {
      const rows = (data as Profile[]) ?? [];
      setProfiles(rows);
      const inputs: Record<string, string> = {};
      rows.forEach((p) => {
        inputs[p.id] = p.cashback_balance.toFixed(2);
      });
      setCashbackInputs(inputs);
    }
    setLoading(false);
  };

  const fetchWithdrawals = async () => {
    const { data, error } = await supabase
      .from('withdrawals')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      setActionError(error.message);
      return;
    }

    const wdList = (data as WithdrawRequest[]) ?? [];
    setWithdrawals(wdList);

    // Fetch profile info for each user who has a withdrawal
    const userIds = [...new Set(wdList.map((w) => w.user_id))];
    if (userIds.length > 0) {
      const { data: profData } = await supabase
        .from('profiles')
        .select('*')
        .in('id', userIds);
      const profMap: Record<string, Profile> = {};
      (profData as Profile[])?.forEach((p) => {
        profMap[p.id] = p;
      });
      setWithdrawalUsers(profMap);
    }
  };

  const handleApproveWithdrawal = async (id: string) => {
    setActionError(null);
    setSuccessMsg(null);
    setProcessingWdId(id);
    const { error } = await supabase
      .from('withdrawals')
      .update({ status: 'Approved', processed_at: new Date().toISOString() })
      .eq('id', id);

    if (error) {
      setActionError(error.message);
      setProcessingWdId(null);
      return;
    }
    setSuccessMsg('Withdrawal approved. Cashback balance deducted automatically.');
    setProcessingWdId(null);
    fetchWithdrawals();
    fetchProfiles();
  };

  const handleRejectWithdrawal = async (id: string) => {
    setActionError(null);
    setSuccessMsg(null);
    const note = prompt('Enter a reason for rejection (optional):') ?? '';
    setProcessingWdId(id);
    const { error } = await supabase
      .from('withdrawals')
      .update({ status: 'Rejected', admin_note: note, processed_at: new Date().toISOString() })
      .eq('id', id);

    if (error) {
      setActionError(error.message);
      setProcessingWdId(null);
      return;
    }
    setSuccessMsg('Withdrawal rejected.');
    setProcessingWdId(null);
    fetchWithdrawals();
  };

  useEffect(() => {
    if (!user) return;
    if (!isAdmin) {
      setLoading(false);
      return;
    }
    fetchProfiles();
    fetchWithdrawals();
  }, [user, isAdmin]);

  const handleApprove = async (id: string) => {
    setActionError(null);
    setSuccessMsg(null);
    const { error } = await supabase
      .from('profiles')
      .update({ status: 'Active', indicator_access: true })
      .eq('id', id);

    if (error) {
      setActionError(error.message);
      return;
    }
    setSuccessMsg('User approved successfully.');
    fetchProfiles();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this user submission? This cannot be undone.')) return;
    setActionError(null);
    setSuccessMsg(null);
    const { error } = await supabase.from('profiles').delete().eq('id', id);

    if (error) {
      setActionError(error.message);
      return;
    }
    setSuccessMsg('User deleted successfully.');
    fetchProfiles();
  };

  const handleUpdateCashback = async (id: string) => {
    setActionError(null);
    setSuccessMsg(null);
    const rawValue = cashbackInputs[id] ?? '0';
    const cashback = parseFloat(rawValue) || 0;

    setSavingId(id);
    const { error } = await supabase
      .from('profiles')
      .update({ cashback_balance: cashback })
      .eq('id', id);

    if (error) {
      setActionError(error.message);
      setSavingId(null);
      return;
    }
    setSuccessMsg('Cashback updated successfully.');
    setSavingId(null);
    fetchProfiles();
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pwInput === ADMIN_PASSWORD) {
      sessionStorage.setItem(SESSION_KEY, '1');
      setUnlocked(true);
      setPwError(null);
      setPwInput('');
    } else {
      setPwError('Incorrect password. Please try again.');
    }
  };

  const handleLock = () => {
    sessionStorage.removeItem(SESSION_KEY);
    setUnlocked(false);
    setPwInput('');
  };

  const filtered = profiles.filter((p) => {
    const matchesSearch =
      p.full_name.toLowerCase().includes(search.toLowerCase()) ||
      p.broker_uid.toLowerCase().includes(search.toLowerCase()) ||
      p.broker.toLowerCase().includes(search.toLowerCase()) ||
      (p.telegram_id ?? '').toLowerCase().includes(search.toLowerCase()) ||
      (p.tradingview_username ?? '').toLowerCase().includes(search.toLowerCase());
    const matchesStatus = filterStatus === 'all' || p.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: profiles.length,
    pending: profiles.filter((p) => p.status === 'Pending').length,
    active: profiles.filter((p) => p.status === 'Active').length,
    totalCashback: profiles.reduce((sum, p) => sum + p.cashback_balance, 0),
    pendingWithdrawals: withdrawals.filter((w) => w.status === 'Pending').length,
  };

  if (authLoading) {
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
          <h2 className="text-xl font-bold text-white mb-2">Admin Sign In Required</h2>
          <p className="text-slate-400 mb-6">Please sign in with your admin account.</p>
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

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center pt-20 px-4">
        <div className="text-center max-w-md">
          <XCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">Access Denied</h2>
          <p className="text-slate-400 mb-6">
            You don't have admin privileges. The admin email is{' '}
            <span className="text-emerald-400 font-medium">admin@tradingbymostakim.com</span>.
            Sign in with that account to access the admin panel.
          </p>
          <button
            onClick={() => onNavigate('dashboard')}
            className="px-6 py-3 rounded-xl bg-slate-800 text-white font-medium hover:bg-slate-700 transition-colors"
          >
            Go to User Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (!unlocked) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center pt-20 px-4 pb-12">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-emerald-500/5 blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-cyan-500/5 blur-3xl" />
        </div>

        <div className="relative w-full max-w-md">
          <div className="bg-slate-900/60 backdrop-blur-xl rounded-2xl border border-slate-800 p-8 shadow-2xl">
            <div className="text-center mb-8">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center mx-auto mb-5">
                <Lock className="w-8 h-8 text-slate-950" strokeWidth={2.5} />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">Admin Access</h2>
              <p className="text-slate-400 text-sm">
                Enter the admin password to unlock the management dashboard.
              </p>
            </div>

            {pwError && (
              <div className="flex items-center gap-2 px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/20 mb-5">
                <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
                <span className="text-red-300 text-sm">{pwError}</span>
              </div>
            )}

            <form onSubmit={handlePasswordSubmit} className="space-y-5">
              <div>
                <label className="block text-slate-300 text-sm font-medium mb-2">Admin Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                  <input
                    type="password"
                    required
                    autoFocus
                    value={pwInput}
                    onChange={(e) => {
                      setPwInput(e.target.value);
                      if (pwError) setPwError(null);
                    }}
                    placeholder="Enter password"
                    className="w-full pl-11 pr-4 py-3 rounded-xl bg-slate-950/50 border border-slate-700 text-white placeholder:text-slate-600 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-500 text-slate-950 font-bold flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-emerald-500/30 transition-all"
              >
                <Lock className="w-5 h-5" />
                Unlock Dashboard
              </button>
            </form>

            <button
              onClick={() => onNavigate('home')}
              className="w-full mt-4 text-slate-500 hover:text-slate-300 transition-colors text-sm text-center"
            >
              Back to home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 pt-24 pb-16">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 right-1/4 w-96 h-96 rounded-full bg-emerald-500/5 blur-3xl" />
      </div>

      <div className="relative max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6 text-slate-950" strokeWidth={2.5} />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">Admin Panel</h1>
              <p className="text-slate-400 text-sm">Axtro Trade — Manage user submissions &amp; cashback</p>
            </div>
          </div>

        <div className="mb-8">
          <LiveControlCard />
        </div>
        

        <div className="mt-8">
  <AdminNotificationManager />
</div>



          <button
            onClick={handleLock}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900/60 border border-slate-700 text-slate-400 hover:text-white hover:border-slate-600 transition-all text-sm font-medium shrink-0"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Lock Panel</span>
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-slate-900/40 rounded-2xl border border-slate-800 p-5">
            <div className="flex items-center justify-between mb-2">
              <Users className="w-5 h-5 text-emerald-400" />
            </div>
            <p className="text-slate-400 text-sm">Total Users</p>
            <p className="text-white font-bold text-2xl">{stats.total}</p>
          </div>
          <div className="bg-slate-900/40 rounded-2xl border border-slate-800 p-5">
            <div className="flex items-center justify-between mb-2">
              <Clock className="w-5 h-5 text-amber-400" />
            </div>
            <p className="text-slate-400 text-sm">Pending</p>
            <p className="text-white font-bold text-2xl">{stats.pending}</p>
          </div>
          <div className="bg-slate-900/40 rounded-2xl border border-slate-800 p-5">
            <div className="flex items-center justify-between mb-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            </div>
            <p className="text-slate-400 text-sm">Active</p>
            <p className="text-white font-bold text-2xl">{stats.active}</p>
          </div>
          <div className="bg-slate-900/40 rounded-2xl border border-slate-800 p-5">
            <div className="flex items-center justify-between mb-2">
              <Wallet className="w-5 h-5 text-cyan-400" />
            </div>
            <p className="text-slate-400 text-sm">Total Cashback</p>
            <p className="text-white font-bold text-2xl">${stats.totalCashback.toFixed(2)}</p>
          </div>
        </div>

        {/* Notifications */}
        {actionError && (
          <div className="flex items-center gap-2 px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/20 mb-4">
            <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
            <span className="text-red-300 text-sm">{actionError}</span>
          </div>
        )}
        {successMsg && (
          <div className="flex items-center gap-2 px-4 py-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 mb-4">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span className="text-emerald-300 text-sm">{successMsg}</span>
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab('users')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl border font-medium text-sm transition-all ${
              activeTab === 'users'
                ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                : 'bg-slate-900/50 border-slate-700 text-slate-400 hover:border-slate-600'
            }`}
          >
            <Users className="w-4 h-4" />
            Users
          </button>
          <button
            onClick={() => setActiveTab('withdrawals')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl border font-medium text-sm transition-all ${
              activeTab === 'withdrawals'
                ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                : 'bg-slate-900/50 border-slate-700 text-slate-400 hover:border-slate-600'
            }`}
          >
            <ArrowDownToLine className="w-4 h-4" />
            Withdrawals
            {stats.pendingWithdrawals > 0 && (
              <span className="ml-1 px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold">
                {stats.pendingWithdrawals}
              </span>
            )}
          </button>
          
          <button
            type="button"
            onClick={() => setActiveTab('social_links')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl border font-medium text-sm transition-all ${
              activeTab === 'social_links'
                ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                : 'bg-slate-900/50 border-slate-700 text-slate-400 hover:border-slate-600'
            }`}
          >
            <Link2 className="w-4 h-4" />
            Social Links
          </button>


        </div>
        {activeTab === 'social_links' && <AdminSocialLinksManager />}

        {/* Users Tab */}
        {activeTab === 'users' && (
        <>
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
            <input
              type="text"
              placeholder="Search by name, broker, UID, Telegram, or TradingView..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 rounded-xl bg-slate-900/50 border border-slate-700 text-white placeholder:text-slate-600 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition-all text-sm"
            />
          </div>
          <div className="flex gap-2">
            {(['all', 'Pending', 'Active'] as const).map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-4 py-2.5 rounded-xl border font-medium text-sm transition-all whitespace-nowrap ${
                  filterStatus === status
                    ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                    : 'bg-slate-900/50 border-slate-700 text-slate-400 hover:border-slate-600'
                }`}
              >
                {status === 'all' ? 'All' : status}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="bg-slate-900/40 rounded-2xl border border-slate-800 overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20 text-slate-500">
              <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="text-sm">No submissions found.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1200px]">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/50">
                    <th className="text-left px-5 py-4 text-slate-400 text-xs font-semibold uppercase tracking-wider whitespace-nowrap">
                      User Details
                    </th>
                    <th className="text-left px-5 py-4 text-slate-400 text-xs font-semibold uppercase tracking-wider whitespace-nowrap">
                      Broker Info
                    </th>
                    <th className="text-left px-5 py-4 text-slate-400 text-xs font-semibold uppercase tracking-wider whitespace-nowrap">
                      Status
                    </th>
                    <th className="text-left px-5 py-4 text-slate-400 text-xs font-semibold uppercase tracking-wider whitespace-nowrap">
                      Cashback / Rebate
                    </th>
                    <th className="text-right px-5 py-4 text-slate-400 text-xs font-semibold uppercase tracking-wider whitespace-nowrap">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filtered.map((profile) => (
                    <tr key={profile.id} className="hover:bg-slate-950/30 transition-colors group">
                      {/* User Details */}
                      <td className="px-5 py-4 align-top">
                        <div className="flex items-start gap-3">
                          <div className="w-9 h-9 rounded-lg bg-slate-800 flex items-center justify-center shrink-0 mt-0.5">
                            <User className="w-4 h-4 text-slate-400" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-white font-semibold text-sm">{profile.full_name}</p>
                            {profile.telegram_id && (
                              <div className="flex items-center gap-1.5 mt-1.5">
                                <Send className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                                <span className="text-slate-400 text-xs">{profile.telegram_id}</span>
                              </div>
                            )}
                            {profile.tradingview_username && (
                              <div className="flex items-center gap-1.5 mt-1">
                                <BarChart3 className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                                <span className="text-slate-400 text-xs">{profile.tradingview_username}</span>
                              </div>
                            )}
                            <p className="text-slate-600 text-xs mt-1.5">
                              {new Date(profile.created_at).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Broker Info */}
                      <td className="px-5 py-4 align-top">
                        <div className="space-y-2">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                              profile.broker === 'Exness'
                                ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20'
                                : 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/20'
                            }`}
                          >
                            {profile.broker === 'Exness' ? (
                              <TrendingUp className="w-3 h-3" />
                            ) : (
                              <BarChart3 className="w-3 h-3" />
                            )}
                            {profile.broker}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <span className="text-slate-500 text-xs">UID:</span>
                            <span className="text-slate-200 text-sm font-mono font-medium">
                              {profile.broker_uid}
                            </span>
                          </div>
                          {profile.indicator_access && (
                            <div className="flex items-center gap-1 text-emerald-400 text-xs">
                              <CheckCircle2 className="w-3 h-3" /> Indicator granted
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Status */}
                      <td className="px-5 py-4 align-top">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                            profile.status === 'Active'
                              ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20'
                              : 'bg-amber-500/10 text-amber-300 border border-amber-500/20'
                          }`}
                        >
                          {profile.status === 'Active' ? (
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          ) : (
                            <Clock className="w-3.5 h-3.5" />
                          )}
                          {profile.status}
                        </span>
                      </td>

                      {/* Cashback / Rebate */}
                      <td className="px-5 py-4 align-top">
                        <div className="flex items-center gap-2">
                          <div className="relative">
                            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm font-medium">
                              $
                            </span>
                            <input
                              type="number"
                              step="0.01"
                              min="0"
                              value={cashbackInputs[profile.id] ?? '0.00'}
                              onChange={(e) =>
                                setCashbackInputs((prev) => ({
                                  ...prev,
                                  [profile.id]: e.target.value,
                                }))
                              }
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  handleUpdateCashback(profile.id);
                                }
                              }}
                              className="w-28 pl-7 pr-2 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white text-sm font-medium focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition-all"
                            />
                          </div>
                          <button
                            onClick={() => handleUpdateCashback(profile.id)}
                            disabled={savingId === profile.id}
                            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-500/15 border border-emerald-500/25 text-emerald-300 text-xs font-semibold hover:bg-emerald-500/25 transition-colors disabled:opacity-50 whitespace-nowrap"
                          >
                            {savingId === profile.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            )}
                            Update
                          </button>
                        </div>
                        <div className="mt-2 flex items-center gap-2 text-xs">
                          <Wallet className="w-3.5 h-3.5 text-slate-600" />
                          <span className="text-slate-500">
                            Vol: <span className="text-slate-300 font-medium">{profile.trade_volume}</span> lots
                          </span>
                          <span className="text-slate-600">|</span>
                          <span className="text-slate-500">
                            Rate: <span className="text-slate-300 font-medium">${profile.commission_rate}</span>/lot
                          </span>
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4 align-top">
                        <div className="flex items-center justify-end gap-2">
                          {profile.status === 'Pending' ? (
                            <button
                              onClick={() => handleApprove(profile.id)}
                              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-500/15 border border-emerald-500/25 text-emerald-300 text-xs font-semibold hover:bg-emerald-500/25 transition-colors whitespace-nowrap"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                              Approve
                            </button>
                          ) : (
                            <span className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-800/50 border border-slate-700 text-slate-500 text-xs font-medium whitespace-nowrap">
                              <CheckCircle2 className="w-4 h-4" />
                              Active
                            </span>
                          )}
                          <button
                            onClick={() => handleDelete(profile.id)}
                            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-300 text-xs font-semibold hover:bg-red-500/20 transition-colors whitespace-nowrap"
                          >
                            <Trash2 className="w-4 h-4" />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Table legend / help */}
        {!loading && filtered.length > 0 && (
          <p className="text-slate-500 text-xs mt-4 text-center">
            Tip: Press <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-400 text-xs font-mono">Enter</kbd>{' '}
            in a cashback field to instantly save, or click the Update button.
          </p>
        )}
        </>
        )}

        {/* Withdrawals Tab */}
        {activeTab === 'withdrawals' && (
          <div className="bg-slate-900/40 rounded-2xl border border-slate-800 overflow-hidden">
            {withdrawals.length === 0 ? (
              <div className="text-center py-20 text-slate-500">
                <ArrowDownToLine className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p className="text-sm">No withdrawal requests yet.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px]">
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-950/50">
                      <th className="text-left px-5 py-4 text-slate-400 text-xs font-semibold uppercase tracking-wider whitespace-nowrap">
                        User
                      </th>
                      <th className="text-left px-5 py-4 text-slate-400 text-xs font-semibold uppercase tracking-wider whitespace-nowrap">
                        Amount
                      </th>
                      <th className="text-left px-5 py-4 text-slate-400 text-xs font-semibold uppercase tracking-wider whitespace-nowrap">
                        Binance Pay ID
                      </th>
                      <th className="text-left px-5 py-4 text-slate-400 text-xs font-semibold uppercase tracking-wider whitespace-nowrap">
                        Status
                      </th>
                      <th className="text-left px-5 py-4 text-slate-400 text-xs font-semibold uppercase tracking-wider whitespace-nowrap">
                        Date
                      </th>
                      <th className="text-right px-5 py-4 text-slate-400 text-xs font-semibold uppercase tracking-wider whitespace-nowrap">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {withdrawals.map((w) => {
                      const prof = withdrawalUsers[w.user_id];
                      return (
                        <tr key={w.id} className="hover:bg-slate-950/30 transition-colors">
                          <td className="px-5 py-4">
                            <p className="text-white font-semibold text-sm">{prof?.full_name ?? 'Unknown'}</p>
                            {prof?.broker && (
                              <p className="text-slate-500 text-xs mt-0.5">{prof.broker} · UID: {prof.broker_uid}</p>
                            )}
                          </td>
                          <td className="px-5 py-4">
                            <p className="text-emerald-400 font-bold text-lg">${w.amount.toFixed(2)}</p>
                            {prof && (
                              <p className="text-slate-500 text-xs">Balance: ${prof.cashback_balance.toFixed(2)}</p>
                            )}
                          </td>
                          <td className="px-5 py-4">
                            <p className="text-slate-200 text-sm font-mono font-medium">{w.binance_pay_id}</p>
                          </td>
                          <td className="px-5 py-4">
                            <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                              w.status === 'Approved'
                                ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20'
                                : w.status === 'Rejected'
                                ? 'bg-red-500/10 text-red-300 border border-red-500/20'
                                : 'bg-amber-500/10 text-amber-300 border border-amber-500/20'
                            }`}>
                              {w.status === 'Approved' ? <CheckCircle2 className="w-3.5 h-3.5" /> : w.status === 'Rejected' ? <XCircle className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                              {w.status}
                            </span>
                            {w.admin_note && (
                              <p className="text-slate-500 text-xs mt-1 italic max-w-[200px]">{w.admin_note}</p>
                            )}
                          </td>
                          <td className="px-5 py-4">
                            <p className="text-slate-300 text-sm">{new Date(w.created_at).toLocaleDateString()}</p>
                            {w.processed_at && (
                              <p className="text-slate-500 text-xs mt-0.5">Processed: {new Date(w.processed_at).toLocaleDateString()}</p>
                            )}
                          </td>
                          <td className="px-5 py-4">
                            <div className="flex items-center justify-end gap-2">
                              {w.status === 'Pending' && (
                                <>
                                  <button
                                    onClick={() => handleApproveWithdrawal(w.id)}
                                    disabled={processingWdId === w.id}
                                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-500/15 border border-emerald-500/25 text-emerald-300 text-xs font-semibold hover:bg-emerald-500/25 transition-colors whitespace-nowrap disabled:opacity-50"
                                  >
                                    {processingWdId === w.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                                    Approve
                                  </button>
                                  <button
                                    onClick={() => handleRejectWithdrawal(w.id)}
                                    disabled={processingWdId === w.id}
                                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-300 text-xs font-semibold hover:bg-red-500/20 transition-colors whitespace-nowrap disabled:opacity-50"
                                  >
                                    <XCircle className="w-4 h-4" />
                                    Reject
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
