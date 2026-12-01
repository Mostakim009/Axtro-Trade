import { useEffect, useState } from 'react';
import { Newspaper, RefreshCw } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';

export interface EconomicNewsRow {
  id: string;
  event_time_utc: string;
  display_time: string;
  currency: string;
  impact: 'HIGH' | 'MEDIUM' | 'LOW';
  title: string;
  actual?: string | null;
  forecast?: string | null;
  previous?: string | null;
}

export default function RealTimeNewsCard() {
  const [items, setItems] = useState<EconomicNewsRow[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [onlyHigh, setOnlyHigh] = useState<boolean>(true);

  const loadNews = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('economic_news')
        .select('*')
        .order('event_time_utc', { ascending: true })
        .limit(12);

      if (onlyHigh) {
        query = query.eq('impact', 'HIGH');
      }

      const { data, error } = await query;
      if (!error && data) {
        setItems(data as EconomicNewsRow[]);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNews();
  }, [onlyHigh]);

  return (
    <div className="rounded-3xl bg-slate-950 border border-slate-800/90 p-6 shadow-xl">
      <div className="flex items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-400/30 flex items-center justify-center text-amber-400">
            <Newspaper className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-white font-bold text-lg tracking-tight">
              High-Impact Economic News
            </h3>
            <p className="text-slate-400 text-xs">
              Synced schedule • Forecast, Previous &amp; Actual
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setOnlyHigh((prev) => !prev)}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-900 border border-slate-700 text-slate-200 hover:border-amber-400/60 transition"
          >
            {onlyHigh ? 'HIGH Only' : 'All Impact'}
          </button>
          <button
            type="button"
            onClick={loadNews}
            className="p-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 hover:text-white transition"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {items.length === 0 && !loading ? (
        <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-6 text-center text-slate-400 text-sm">
          No scheduled events found right now. Connect your sync job to populate live calendar events.
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((ev) => (
            <div
              key={ev.id}
              className="rounded-2xl bg-slate-900/85 border border-slate-800 p-3.5 hover:border-amber-400/40 transition"
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-300">{ev.display_time}</span>
                  <span className="px-2 py-0.5 rounded bg-slate-800 text-white text-[11px] font-extrabold">
                    {ev.currency}
                  </span>
                </div>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${
                    ev.impact === 'HIGH'
                      ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                      : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                  }`}
                >
                  {ev.impact}
                </span>
              </div>

              <p className="text-sm font-bold text-white">{ev.title}</p>

              <div className="flex flex-wrap items-center gap-4 mt-1.5 text-[11px] text-slate-400">
                <span>
                  Actual: <strong className="text-emerald-300">{ev.actual || '—'}</strong>
                </span>
                <span>
                  Forecast: <strong className="text-slate-200">{ev.forecast || '—'}</strong>
                </span>
                <span>
                  Previous: <strong className="text-slate-200">{ev.previous || '—'}</strong>
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}