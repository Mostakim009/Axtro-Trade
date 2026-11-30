import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';

export default function LiveControlCard() {
  const [isLive, setIsLive] = useState(false);
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [title, setTitle] = useState('Live Market Analysis & Trading Session');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    supabase
      .from('live_status')
      .select('*')
      .eq('id', 1)
      .single()
      .then(({ data }) => {
        if (data) {
          setIsLive(data.is_live);
          setYoutubeUrl(data.youtube_url || '');
          setTitle(data.title || '');
        }
      });
  }, []);

  const handleSave = async (nextLiveState: boolean) => {
    setSaving(true);
    setMsg('');

    const { error } = await supabase
      .from('live_status')
      .update({
        is_live: nextLiveState,
        youtube_url: youtubeUrl.trim(),
        title: title.trim(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', 1);

    setSaving(false);
    if (error) {
      setMsg('Error: ' + error.message);
    } else {
      setIsLive(nextLiveState);
      setMsg(nextLiveState ? '🔴 Live চালু হয়েছে!' : '⚫ Live বন্ধ করা হয়েছে।');
    }
  };

  return (
    <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/80 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-white">YouTube Live Control</h3>
        <span
          className={`px-3 py-1 rounded-full text-xs font-semibold ${
            isLive
              ? 'bg-red-500/20 text-red-400 border border-red-500/40'
              : 'bg-slate-800 text-slate-400'
          }`}
        >
          {isLive ? '● LIVE ACTIVE' : '○ OFFLINE'}
        </span>
      </div>

      <div className="space-y-3">
        <div>
          <label className="block text-xs text-slate-400 mb-1">Live Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="যেমন: XAUUSD Live Trading Session"
            className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white text-sm"
          />
        </div>

        <div>
          <label className="block text-xs text-slate-400 mb-1">YouTube Live Link</label>
          <input
            type="url"
            value={youtubeUrl}
            onChange={(e) => setYoutubeUrl(e.target.value)}
            placeholder="https://www.youtube.com/watch?v=..."
            className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white text-sm"
          />
        </div>
      </div>

      <div className="flex items-center gap-3 pt-2">
        <button
          onClick={() => handleSave(true)}
          disabled={saving || !youtubeUrl.trim()}
          className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white text-sm font-semibold transition"
        >
          {saving ? 'Saving...' : '🔴 Go Live (ON)'}
        </button>

        <button
          onClick={() => handleSave(false)}
          disabled={saving || !isLive}
          className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 text-sm font-semibold transition"
        >
          End Live (OFF)
        </button>
      </div>

      {msg && <p className="text-xs text-emerald-400">{msg}</p>}
    </div>
  );
}