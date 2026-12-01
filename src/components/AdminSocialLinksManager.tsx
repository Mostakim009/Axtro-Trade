import React, { useEffect, useState } from 'react';
import { AlertCircle, Check, Link2, Save } from 'lucide-react';
import { createClient } from '@supabase/supabase-js';
import type { SocialLinksData } from './ConnectWithUsSection';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ||
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY) as string;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

const INITIAL_LINKS: SocialLinksData = {
  telegram_url: 'https://t.me/FX_Admin_26',
  youtube_url: 'https://www.youtube.com/@TradingByMostakim',
  facebook_url: 'https://facebook.com',
  tiktok_url: 'https://www.tiktok.com/@TradingByMostakim',
  instagram_url: 'https://instagram.com',
  telegram_vip_url: 'https://t.me/FX_Admin_26',
};

export const AdminSocialLinksManager: React.FC = () => {
  const [form, setForm] = useState<SocialLinksData>(INITIAL_LINKS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const fetchCurrentLinks = async () => {
      setErrorMsg(null);
      const { data, error } = await supabase
        .from('site_links')
        .select('*')
        .eq('id', 'default')
        .maybeSingle();

      if (error) {
        setErrorMsg(`Failed to load links: ${error.message}`);
      } else if (data) {
        setForm({
          telegram_url: data.telegram_url || INITIAL_LINKS.telegram_url,
          youtube_url: data.youtube_url || INITIAL_LINKS.youtube_url,
          facebook_url: data.facebook_url || INITIAL_LINKS.facebook_url,
          tiktok_url: data.tiktok_url || INITIAL_LINKS.tiktok_url,
          instagram_url: data.instagram_url || INITIAL_LINKS.instagram_url,
          telegram_vip_url: data.telegram_vip_url || INITIAL_LINKS.telegram_vip_url,
        });
      }
      setLoading(false);
    };

    fetchCurrentLinks();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(false);
    setErrorMsg(null);

    const payload = {
      id: 'default',
      telegram_url: form.telegram_url.trim(),
      youtube_url: form.youtube_url.trim(),
      facebook_url: form.facebook_url.trim(),
      tiktok_url: form.tiktok_url.trim(),
      instagram_url: form.instagram_url.trim(),
      telegram_vip_url: form.telegram_vip_url.trim(),
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase
      .from('site_links')
      .upsert(payload, { onConflict: 'id' });

    setSaving(false);

    if (error) {
      setErrorMsg(`Save failed: ${error.message}`);
      return;
    }

    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  const fields: { key: keyof SocialLinksData; label: string; placeholder: string }[] = [
    { key: 'telegram_url', label: 'Telegram Link', placeholder: 'https://t.me/your_channel' },
    { key: 'youtube_url', label: 'YouTube Link', placeholder: 'https://youtube.com/@your_channel' },
    { key: 'facebook_url', label: 'Facebook Link', placeholder: 'https://facebook.com/your_page' },
    { key: 'tiktok_url', label: 'TikTok Link', placeholder: 'https://tiktok.com/@your_handle' },
    { key: 'instagram_url', label: 'Instagram Link', placeholder: 'https://instagram.com/your_handle' },
    { key: 'telegram_vip_url', label: 'Telegram VIP / Support Link', placeholder: 'https://t.me/your_vip' },
  ];

  if (loading) {
    return <div className="text-sm text-slate-400 py-6">Loading social links...</div>;
  }

  return (
    <form
      onSubmit={handleSave}
      className="rounded-2xl bg-slate-900 border border-slate-800 p-6 space-y-5"
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <Link2 className="w-5 h-5 text-amber-400" />
          <div>
            <h3 className="text-base font-bold text-white">Connect With Us — Live Links</h3>
            <p className="text-xs text-slate-400">
              Changes saved here update the landing page links immediately.
            </p>
          </div>
        </div>

        {savedNotice && (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 rounded-lg">
            <Check className="w-3.5 h-3.5" />
            Saved
          </span>
        )}
      </div>

      {errorMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-300">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {fields.map((field) => (
          <div key={field.key}>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              {field.label}
            </label>
            <input
              type="url"
              required
              value={form[field.key]}
              onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
              placeholder={field.placeholder}
              className="w-full rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 px-3.5 py-2.5 text-sm text-white outline-none transition"
            />
          </div>
        ))}
      </div>

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-b from-emerald-300 to-emerald-400 hover:from-emerald-200 hover:to-emerald-400 text-slate-950 font-bold text-sm transition disabled:opacity-60"
      >
        <Save className="w-4 h-4" />
        <span>{saving ? 'Saving...' : 'Save Links'}</span>
      </button>
    </form>
  );
};