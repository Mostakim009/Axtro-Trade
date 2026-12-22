import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient.ts';

type LiveData = {
  is_live: boolean;
  youtube_url: string;
  title: string;
};

export default function LiveBanner() {
  return null;
  const [live, setLive] = useState<LiveData | null>(null);

  useEffect(() => {
    // প্রথমবার ডাটা আনা
    const fetchLiveStatus = async () => {
      const { data } = await supabase
        .from('live_status')
        .select('is_live, youtube_url, title')
        .eq('id', 1)
        .single();

      if (data) setLive(data);
    };

    fetchLiveStatus();

    // রিয়েল-টাইম আপডেট শোনা (আপনি অন/অফ করার সাথে সাথে সবার স্ক্রিনে বদলাবে)
    const channel = supabase
      .channel('live-status-changes')
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'live_status', filter: 'id=eq.1' },
        (payload) => {
          setLive(payload.new as LiveData);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  if (!live || !live.is_live || !live.youtube_url) return null;

  return (
    <div className="w-full bg-gradient-to-r from-red-950 via-slate-900 to-red-950 border-b border-red-500/40 px-4 py-3 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500" />
          </span>
          <span className="px-2 py-0.5 text-xs font-bold uppercase tracking-wider bg-red-600 text-white rounded">
            LIVE NOW
          </span>
          <p className="text-sm md:text-base font-medium text-white">
            {live.title || 'এখন YouTube-এ Live চলছে!'}
          </p>
        </div>

        <a
          href={live.youtube_url}
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-sm font-semibold transition shadow-lg shadow-red-600/20"
        >
          Join Live →
        </a>
      </div>
    </div>
  );
}