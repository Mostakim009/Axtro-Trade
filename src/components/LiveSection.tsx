import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';

type LiveData = {
  is_live: boolean;
  youtube_url: string;
  title: string;
};

function getYouTubeEmbedUrl(url: string): string | null {
  if (!url) return null;
  try {
    const cleanUrl = url.trim();
    const watchMatch = cleanUrl.match(/[?&]v=([a-zA-Z0-9_-]{11})/);
    if (watchMatch?.[1]) {
      return `https://www.youtube.com/embed/${watchMatch[1]}?autoplay=1&mute=0`;
    }
    const shortMatch = cleanUrl.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/);
    if (shortMatch?.[1]) {
      return `https://www.youtube.com/embed/${shortMatch[1]}?autoplay=1&mute=0`;
    }
    const liveMatch = cleanUrl.match(/youtube\.com\/live\/([a-zA-Z0-9_-]{11})/);
    if (liveMatch?.[1]) {
      return `https://www.youtube.com/embed/${liveMatch[1]}?autoplay=1&mute=0`;
    }
    const embedMatch = cleanUrl.match(/youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/);
    if (embedMatch?.[1]) {
      return `https://www.youtube.com/embed/${embedMatch[1]}?autoplay=1&mute=0`;
    }
    return null;
  } catch {
    return null;
  }
}

function YouTubeLogo({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

export default function LiveSection() {
  const [live, setLive] = useState<LiveData | null>(null);

  useEffect(() => {
    const fetchLiveStatus = async () => {
      const { data } = await supabase
        .from('live_status')
        .select('is_live, youtube_url, title')
        .eq('id', 1)
        .single();

      if (data) setLive(data);
    };

    fetchLiveStatus();

    const channel = supabase
      .channel('live-section-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'live_status', filter: 'id=eq.1' },
        (payload) => {
          setLive(payload.new as LiveData);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  if (!live) return null;

  const embedUrl = getYouTubeEmbedUrl(live.youtube_url);
  const isActuallyLive = Boolean(live.is_live && live.youtube_url);

  // Live চালু থাকলে
  if (isActuallyLive) {
    return (
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 my-6">
        <div className="rounded-2xl border border-red-500/40 bg-gradient-to-r from-red-950/70 via-slate-900 to-slate-900 p-5 sm:p-6 space-y-5 shadow-lg shadow-red-950/30">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
            {/* বাম পাশ: লোগো + ব্যাজ + শিরোনাম + বিবরণ */}
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-red-600/20 border border-red-500/40 flex items-center justify-center text-red-500 shrink-0 mt-0.5">
                <YouTubeLogo className="w-6 h-6" />
              </div>

              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-red-600/20 border border-red-500/40 text-red-400 text-xs font-bold uppercase tracking-wider">
                  <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                  Live Now on YouTube
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-white">
                  {live.title || 'Live Market Analysis & Trading Session'}
                </h3>
                <p className="text-xs sm:text-sm text-slate-300">
                  সরাসরি YouTube Live সেশনে যুক্ত হয়ে লাইভ অ্যানালাইসিস ও ট্রেড দেখুন।
                </p>
              </div>
            </div>

            {/* মাঝখানের অংশ: 3D গ্লোয়িং Live বাটন */}
            <div className="flex items-center justify-center w-full lg:w-auto">
              <a
                href={live.youtube_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-6 py-2.5 rounded-xl bg-gradient-to-b from-red-500 via-red-600 to-red-700 text-white text-sm font-extrabold tracking-wide border border-red-300/40 border-b-4 border-b-red-950 shadow-[0_0_24px_rgba(239,68,68,0.85)] hover:shadow-[0_0_34px_rgba(239,68,68,1)] hover:brightness-110 active:translate-y-0.5 active:border-b-2 transition-all animate-pulse"
              >
                <span className="w-2.5 h-2.5 rounded-full bg-white shadow-[0_0_8px_#fff]" />
                <span>LIVE</span>
              </a>
            </div>

            {/* ডান পাশ: Join Live বাটন */}
            <a
              href={live.youtube_url}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-sm font-semibold transition"
            >
              <span>Join Live</span>
              <span>→</span>
            </a>
          </div>

          {/* সরাসরি লাইভ ভিডিও প্লেয়ার */}
          {embedUrl && (
            <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-red-500/30 bg-black shadow-2xl">
              <iframe
                src={embedUrl}
                title={live.title || 'YouTube Live Stream'}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
          )}
        </div>
      </section>
    );
  }

  // Live বন্ধ থাকলে (Offline অবস্থা দেখাবে)
  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 my-6">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 sm:p-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-red-500/80 shrink-0 mt-0.5">
            <YouTubeLogo className="w-6 h-6" />
          </div>

          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-slate-800 border border-slate-700 text-slate-400 text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-slate-500" />
              YouTube Offline
            </div>
            <h3 className="text-base sm:text-lg font-bold text-white">
              YouTube Live বর্তমানে অফলাইন আছে
            </h3>
            <p className="text-xs sm:text-sm text-slate-400">
              পরবর্তী লাইভ ট্রেডিং বা অ্যানালাইসিস সেশন শুরু হলে এখানেই লাইভ আপডেট পাবেন।
            </p>
          </div>
        </div>

        {/* মাঝখানে অফলাইন অবস্থায় নিভু/শান্ত 3D Live বাটন */}
        <div className="flex items-center justify-center w-full lg:w-auto">
          <span className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-slate-800/90 text-slate-400 text-xs font-bold tracking-wider border border-slate-700 border-b-4 border-b-slate-950 select-none">
            <span className="w-2 h-2 rounded-full bg-slate-500" />
            <span>LIVE OFF</span>
          </span>
        </div>

        {live.youtube_url && (
          <a
            href={live.youtube_url}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs sm:text-sm font-semibold transition"
          >
            <span>Visit YouTube</span>
            <span>↗</span>
          </a>
        )}
      </div>
    </section>
  );
}