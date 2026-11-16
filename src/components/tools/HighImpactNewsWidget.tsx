import { useEffect, useState } from 'react';
import { Newspaper, AlertTriangle, TrendingUp, TrendingDown, Clock, RefreshCw } from 'lucide-react';

interface NewsItem {
  id: string;
  time: string;
  currency: string;
  title: string;
  impact: 'high' | 'medium';
  forecast?: string;
  previous?: string;
  actual?: string;
  direction?: 'up' | 'down' | 'neutral';
}

const HIGH_IMPACT_NEWS: NewsItem[] = [
  {
    id: '1',
    time: '12:30',
    currency: 'USD',
    title: 'Non-Farm Payrolls (NFP)',
    impact: 'high',
    forecast: '187K',
    previous: '175K',
    actual: '201K',
    direction: 'up',
  },
  {
    id: '2',
    time: '12:30',
    currency: 'USD',
    title: 'Unemployment Rate',
    impact: 'high',
    forecast: '3.8%',
    previous: '3.9%',
    actual: '3.7%',
    direction: 'down',
  },
  {
    id: '3',
    time: '14:00',
    currency: 'USD',
    title: 'ISM Manufacturing PMI',
    impact: 'high',
    forecast: '48.5',
    previous: '48.7',
    actual: '49.0',
    direction: 'up',
  },
  {
    id: '4',
    time: '09:00',
    currency: 'EUR',
    title: 'ECB Interest Rate Decision',
    impact: 'high',
    forecast: '4.25%',
    previous: '4.25%',
    actual: '4.25%',
    direction: 'neutral',
  },
  {
    id: '5',
    time: '07:00',
    currency: 'GBP',
    title: 'BoE Governor Speech',
    impact: 'high',
    forecast: '—',
    previous: '—',
  },
  {
    id: '6',
    time: '23:50',
    currency: 'JPY',
    title: 'BoJ Policy Rate',
    impact: 'high',
    forecast: '0.10%',
    previous: '0.10%',
  },
];

const currencyColors: Record<string, string> = {
  USD: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  EUR: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
  GBP: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
  JPY: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
  AUD: 'text-orange-400 bg-orange-500/10 border-orange-500/20',
  CAD: 'text-red-400 bg-red-500/10 border-red-500/20',
  CHF: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
};

export default function HighImpactNewsWidget() {
  const [now, setNow] = useState(new Date());
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setNow(new Date());
      setRefreshing(false);
    }, 800);
  };

  const todayStr = now.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const upcomingNews = [...HIGH_IMPACT_NEWS].sort((a, b) => a.time.localeCompare(b.time));

  return (
    <div className="bg-gradient-to-b from-slate-900/60 to-slate-900/30 rounded-2xl border border-slate-800 p-6 h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-red-500/10 flex items-center justify-center">
            <Newspaper className="w-5 h-5 text-red-400" />
          </div>
          <div>
            <h3 className="text-white font-bold text-base">High-Impact News</h3>
            <p className="text-slate-500 text-xs">Today's major market events</p>
          </div>
        </div>
        <button
          onClick={handleRefresh}
          className="text-slate-500 hover:text-emerald-400 transition-colors"
          aria-label="Refresh news"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Date */}
      <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-950/50 border border-slate-800 mb-4">
        <Clock className="w-3.5 h-3.5 text-slate-500" />
        <span className="text-slate-300 text-sm font-medium">{todayStr}</span>
        <span className="ml-auto text-slate-500 text-xs font-mono">
          {now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' })} UTC
        </span>
      </div>

      {/* News list */}
      <div className="flex-1 space-y-2.5 overflow-y-auto max-h-[420px] pr-1 -mr-1">
        {upcomingNews.map((item) => (
          <div
            key={item.id}
            className="p-3.5 rounded-xl bg-slate-950/40 border border-slate-800 hover:border-slate-700 transition-colors"
          >
            <div className="flex items-start justify-between gap-3 mb-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="text-slate-400 text-xs font-mono font-semibold shrink-0">
                  {item.time}
                </span>
                <span
                  className={`inline-flex items-center justify-center w-11 py-0.5 rounded text-[10px] font-bold border shrink-0 ${
                    currencyColors[item.currency] || 'text-slate-400 bg-slate-700/30 border-slate-600'
                  }`}
                >
                  {item.currency}
                </span>
                {item.impact === 'high' && (
                  <span className="flex items-center gap-1 text-red-400 text-[10px] font-semibold shrink-0">
                    <AlertTriangle className="w-3 h-3" />
                    HIGH
                  </span>
                )}
              </div>
              {item.actual && (
                <span
                  className={`flex items-center gap-1 text-xs font-bold shrink-0 ${
                    item.direction === 'up'
                      ? 'text-emerald-400'
                      : item.direction === 'down'
                      ? 'text-red-400'
                      : 'text-slate-400'
                  }`}
                >
                  {item.direction === 'up' && <TrendingUp className="w-3 h-3" />}
                  {item.direction === 'down' && <TrendingDown className="w-3 h-3" />}
                  {item.actual}
                </span>
              )}
            </div>
            <p className="text-white text-sm font-medium leading-snug mb-1.5">{item.title}</p>
            <div className="flex items-center gap-4 text-xs">
              {item.forecast && (
                <span className="text-slate-500">
                  Forecast: <span className="text-slate-300 font-medium">{item.forecast}</span>
                </span>
              )}
              {item.previous && (
                <span className="text-slate-500">
                  Previous: <span className="text-slate-300 font-medium">{item.previous}</span>
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      <p className="text-slate-600 text-[11px] mt-3 text-center">
        Showing today's scheduled high-impact events. Times shown in broker/server time.
      </p>
    </div>
  );
}
