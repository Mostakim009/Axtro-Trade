import React, { useEffect, useMemo, useState, useCallback } from 'react';
import {
  Calendar,
  Clock,
  Flame,
  RefreshCw,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Globe,
  Radio,
} from 'lucide-react';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

interface EconomicNewsItem {
  id: string;
  event_time_utc: string;
  display_time: string;
  currency: string;
  impact: 'HIGH' | 'MEDIUM' | 'LOW';
  title: string;
  actual: string | null;
  forecast: string | null;
  previous: string | null;
}

const CURRENCY_FLAGS: Record<string, string> = {
  USD: '🇺🇸',
  EUR: '🇪🇺',
  GBP: '🇬🇧',
  JPY: '🇯🇵',
  AUD: '🇦🇺',
  CAD: '🇨🇦',
  CHF: '🇨🇭',
  NZD: '🇳🇿',
  CNY: '🇨🇳',
};

function parseNumericValue(val: string | null): number | null {
  if (!val) return null;
  const cleaned = val.replace(/[^0-9.-]/g, '');
  const num = parseFloat(cleaned);
  return Number.isNaN(num) ? null : num;
}

function getActualDirection(
  actual: string | null,
  forecast: string | null
): 'up' | 'down' | 'neutral' {
  const a = parseNumericValue(actual);
  const f = parseNumericValue(forecast);
  if (a === null || f === null) return 'neutral';
  if (a > f) return 'up';
  if (a < f) return 'down';
  return 'neutral';
}

function formatEventClock(utcIso: string, displayTime: string, useBdTime: boolean): string {
  if (displayTime === 'All Day' || displayTime === 'Tentative') {
    return displayTime;
  }
  const date = new Date(utcIso);
  if (Number.isNaN(date.getTime())) return displayTime;

  if (!useBdTime) {
    const hh = String(date.getUTCHours()).padStart(2, '0');
    const mm = String(date.getUTCMinutes()).padStart(2, '0');
    return `${hh}:${mm} UTC`;
  }

  // Convert to Asia/Dhaka (UTC+6)
  const bdMs = date.getTime() + 6 * 60 * 60 * 1000;
  const bdDate = new Date(bdMs);
  let hours = bdDate.getUTCHours();
  const minutes = String(bdDate.getUTCMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${hours}:${minutes} ${ampm} BD`;
}

function formatCountdown(msDiff: number): string {
  if (msDiff <= 0) return 'Live / Released';
  const totalSec = Math.floor(msDiff / 1000);
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  if (hrs > 0) return `${hrs}h ${String(mins).padStart(2, '0')}m`;
  return `${mins}m ${String(secs).padStart(2, '0')}s`;
}

export default function HighImpactNewsWidget() {
  const [newsList, setNewsList] = useState<EconomicNewsItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [syncing, setSyncing] = useState<boolean>(false);
  const [useBdTime, setUseBdTime] = useState<boolean>(false);
  const [impactFilter, setImpactFilter] = useState<'ALL' | 'HIGH'>('ALL');
  const [currencyFilter, setCurrencyFilter] = useState<string>('ALL');
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  const fetchNewsFromDb = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('economic_news')
        .select('*')
        .order('event_time_utc', { ascending: true });

      if (!error && data) {
        setNewsList(data as EconomicNewsItem[]);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const handleManualSync = async () => {
    setSyncing(true);
    try {
      await supabase.functions.invoke('sync-ff-news');
      await fetchNewsFromDb();
    } finally {
      setSyncing(false);
    }
  };

  useEffect(() => {
    fetchNewsFromDb();
  }, [fetchNewsFromDb]);

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const availableCurrencies = useMemo(() => {
    const set = new Set<string>();
    newsList.forEach((n) => set.add(n.currency));
    return ['ALL', ...Array.from(set)];
  }, [newsList]);

  const filteredNews = useMemo(() => {
    return newsList.filter((item) => {
      if (impactFilter === 'HIGH' && item.impact !== 'HIGH') return false;
      if (currencyFilter !== 'ALL' && item.currency !== currencyFilter) return false;
      return true;
    });
  }, [newsList, impactFilter, currencyFilter]);

  const nextUpcomingEvent = useMemo(() => {
    return (
      newsList.find((item) => {
        if (item.display_time === 'All Day' || item.display_time === 'Tentative') return false;
        const eventMs = new Date(item.event_time_utc).getTime();
        return !Number.isNaN(eventMs) && eventMs > nowMs;
      }) || null
    );
  }, [newsList, nowMs]);

  const formattedHeaderDate = useMemo(() => {
    return new Date(nowMs).toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }, [nowMs]);

  const liveClockStr = useMemo(() => {
    const d = new Date(nowMs);
    if (!useBdTime) {
      return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}:${String(d.getUTCSeconds()).padStart(2, '0')} UTC`;
    }
    return d.toLocaleTimeString('en-US', {
      timeZone: 'Asia/Dhaka',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    }) + ' BD';
  }, [nowMs, useBdTime]);

  return (
    <div className="relative overflow-hidden rounded-2xl border border-amber-500/20 bg-gradient-to-b from-[#0f1623] via-[#0b101b] to-[#080c14] p-5 shadow-[0_20px_50px_rgba(0,0,0,0.55)]">
      {/* Subtle Top Gold Glow */}
      <div className="pointer-events-none absolute -top-24 left-1/2 h-40 w-80 -translate-x-1/2 rounded-full bg-amber-500/10 blur-3xl" />

      {/* Header */}
      <div className="relative flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-400 shadow-inner">
            <Calendar className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold tracking-tight text-white">
                Economic Calendar
              </h3>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-emerald-400">
                <Radio className="h-2.5 w-2.5 animate-pulse" />
                LIVE FEED
              </span>
            </div>
            <p className="text-xs text-slate-400">High &amp; medium impact market catalysts</p>
          </div>
        </div>

        {/* Timezone Toggle & Sync Button */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setUseBdTime((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900/90 px-2.5 py-1.5 text-[11px] font-medium text-slate-200 transition hover:border-amber-500/40 hover:text-amber-300"
            title="Switch between UTC and Bangladesh Time"
          >
            <Globe className="h-3.5 w-3.5 text-amber-400" />
            {useBdTime ? 'BD (UTC+6)' : 'UTC+00:00'}
          </button>

          <button
            type="button"
            onClick={handleManualSync}
            disabled={syncing}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1.5 text-[11px] font-semibold text-amber-300 transition hover:bg-amber-500/20 disabled:opacity-50"
            title="Sync latest Forex Factory events"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
            {syncing ? 'Syncing' : 'Sync'}
          </button>
        </div>
      </div>

      {/* Sub-header Date & Live Clock */}
      <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
        <span className="flex items-center gap-1.5 font-medium text-slate-300">
          <Clock className="h-3.5 w-3.5 text-amber-400" />
          {formattedHeaderDate}
        </span>
        <span className="font-mono text-[11px] text-amber-400/90">{liveClockStr}</span>
      </div>

      {/* Next Upcoming Event Spotlight Banner */}
      {nextUpcomingEvent && (
        <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-amber-500/25 bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent px-3.5 py-2.5">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-400">
              <Flame className="h-3 w-3" />
              Next Catalyst · {nextUpcomingEvent.currency}
            </div>
            <p className="truncate text-xs font-semibold text-white">
              {nextUpcomingEvent.title}
            </p>
          </div>
          <div className="shrink-0 rounded-lg border border-amber-500/30 bg-slate-950/80 px-2.5 py-1 text-right">
            <div className="text-[9px] uppercase tracking-wider text-slate-400">Starts in</div>
            <div className="font-mono text-xs font-bold text-amber-400">
              {formatCountdown(new Date(nextUpcomingEvent.event_time_utc).getTime() - nowMs)}
            </div>
          </div>
        </div>
      )}

      {/* Filter Bar */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-950/70 p-0.5">
          <button
            type="button"
            onClick={() => setImpactFilter('ALL')}
            className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
              impactFilter === 'ALL'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            All Impact
          </button>
          <button
            type="button"
            onClick={() => setImpactFilter('HIGH')}
            className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
              impactFilter === 'HIGH'
                ? 'bg-rose-500 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            High Only
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          {availableCurrencies.map((curr) => (
            <button
              key={curr}
              type="button"
              onClick={() => setCurrencyFilter(curr)}
              className={`rounded-md border px-2 py-0.5 text-[10px] font-bold transition ${
                currencyFilter === curr
                  ? 'border-amber-500/50 bg-amber-500/15 text-amber-300'
                  : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700 hover:text-slate-200'
              }`}
            >
              {curr}
            </button>
          ))}
        </div>
      </div>

      {/* News List */}
      <div className="mt-3.5 max-h-[370px] space-y-2.5 overflow-y-auto pr-1">
        {loading ? (
          Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="h-20 animate-pulse rounded-xl border border-slate-800/70 bg-slate-900/50"
            />
          ))
        ) : filteredNews.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 bg-slate-900/30 py-8 text-center">
            <AlertTriangle className="mb-2 h-6 w-6 text-amber-400/80" />
            <p className="text-xs font-medium text-slate-300">
              No economic events match this filter
            </p>
            <p className="mt-1 text-[11px] text-slate-500">
              Click Sync above to pull the latest calendar feed
            </p>
          </div>
        ) : (
          filteredNews.map((item) => {
            const direction = getActualDirection(item.actual, item.forecast);
            const isHigh = item.impact === 'HIGH';
            const eventMs = new Date(item.event_time_utc).getTime();
            const isPast =
              item.display_time !== 'All Day' &&
              item.display_time !== 'Tentative' &&
              !Number.isNaN(eventMs) &&
              eventMs < nowMs;

            return (
              <div
                key={item.id}
                className={`group relative rounded-xl border p-3.5 transition-all duration-200 ${
                  isHigh
                    ? 'border-rose-500/20 bg-[#111827]/90 hover:border-rose-500/40'
                    : 'border-slate-800/90 bg-[#0e1522]/85 hover:border-amber-500/30'
                } ${isPast ? 'opacity-75' : ''}`}
              >
                {/* Left Accent Bar */}
                <div
                  className={`absolute bottom-3 left-0 top-3 w-1 rounded-r-full ${
                    isHigh ? 'bg-rose-500' : 'bg-amber-400'
                  }`}
                />

                <div className="flex items-center justify-between gap-2 pl-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md border border-slate-700/80 bg-slate-950/90 px-2 py-0.5 font-mono text-[11px] font-semibold text-amber-300">
                      {formatEventClock(item.event_time_utc, item.display_time, useBdTime)}
                    </span>

                    <span className="inline-flex items-center gap-1 rounded-md border border-slate-700/70 bg-slate-800/80 px-2 py-0.5 text-[11px] font-bold text-white">
                      <span>{CURRENCY_FLAGS[item.currency] || '🌐'}</span>
                      {item.currency}
                    </span>

                    <span
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-extrabold tracking-wide ${
                        isHigh
                          ? 'border border-rose-500/30 bg-rose-500/15 text-rose-400'
                          : 'border border-amber-500/30 bg-amber-500/15 text-amber-300'
                      }`}
                    >
                      <Flame className="h-2.5 w-2.5" />
                      {item.impact}
                    </span>
                  </div>

                  {/* Actual Value Pill */}
                  {item.actual && (
                    <span
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-mono text-[11px] font-bold ${
                        direction === 'up'
                          ? 'border border-emerald-500/30 bg-emerald-500/15 text-emerald-400'
                          : direction === 'down'
                            ? 'border border-rose-500/30 bg-rose-500/15 text-rose-400'
                            : 'border border-slate-700 bg-slate-800 text-slate-200'
                      }`}
                    >
                      {direction === 'up' && <TrendingUp className="h-3 w-3" />}
                      {direction === 'down' && <TrendingDown className="h-3 w-3" />}
                      Actual: {item.actual}
                    </span>
                  )}
                </div>

                {/* Title */}
                <p className="mt-2 pl-2 text-sm font-semibold leading-snug text-white group-hover:text-amber-200">
                  {item.title}
                </p>

                {/* Forecast & Previous */}
                {(item.forecast || item.previous) && (
                  <div className="mt-2 flex items-center gap-4 pl-2 text-xs">
                    {item.forecast && (
                      <span className="text-slate-400">
                        Forecast:{' '}
                        <span className="font-mono font-semibold text-slate-200">
                          {item.forecast}
                        </span>
                      </span>
                    )}
                    {item.previous && (
                      <span className="text-slate-400">
                        Previous:{' '}
                        <span className="font-mono font-semibold text-slate-300">
                          {item.previous}
                        </span>
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      <p className="mt-3 text-center text-[11px] text-slate-500">
        Live Forex News· Manage risk during high-volatility releases
      </p>
    </div>
  );
}