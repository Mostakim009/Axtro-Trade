import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { supabase } from '../lib/supabaseClient'; // আপনার supabase client path অনুযায়ী ঠিক করে নেবেন

export interface SocialLinksData {
  telegram_url: string;
  youtube_url: string;
  facebook_url: string;
  tiktok_url: string;
  instagram_url: string;
  telegram_vip_url: string;
}

const DEFAULT_LINKS: SocialLinksData = {
  telegram_url: 'https://t.me/FX_Admin_26',
  youtube_url: 'https://www.youtube.com/@TradingByMostakim',
  facebook_url: 'https://facebook.com',
  tiktok_url: 'https://www.tiktok.com/@TradingByMostakim',
  instagram_url: 'https://instagram.com',
  telegram_vip_url: 'https://t.me/FX_Admin_26',
};

interface ConnectWithUsSectionProps {
  overrideLinks?: Partial<SocialLinksData>;
}

const TelegramBrandIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" aria-hidden="true">
    <path
      d="M21.2 4.4L2.9 11.5c-1.2.5-1.2 1.2-.2 1.5l4.7 1.5 10.9-6.9c.5-.3 1-.1.6.2l-8.8 8-.3 4.8c.5 0 .7-.2 1-.5l2.3-2.2 4.8 3.5c.9.5 1.5.2 1.7-.8l3.1-14.6c.3-1.2-.4-1.7-1.5-1.2z"
      fill="#38BDF8"
    />
  </svg>
);

const YouTubeBrandIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" aria-hidden="true">
    <path
      d="M21.6 7.2a2.75 2.75 0 0 0-1.94-1.95C17.95 4.8 12 4.8 12 4.8s-5.95 0-7.66.45A2.75 2.75 0 0 0 2.4 7.2 28.7 28.7 0 0 0 1.95 12c0 1.65.15 3.25.45 4.8a2.75 2.75 0 0 0 1.94 1.95c1.71.45 7.66.45 7.66.45s5.95 0 7.66-.45a2.75 2.75 0 0 0 1.94-1.95c.3-1.55.45-3.15.45-4.8s-.15-3.25-.45-4.8z"
      fill="#EF4444"
    />
    <path d="M10 15.2l5.1-3.2L10 8.8v6.4z" fill="#FFFFFF" />
  </svg>
);

const FacebookBrandIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="10" fill="#3B82F6" />
    <path
      d="M14.7 12.9h-1.8v6.5h-2.7v-6.5H8.9v-2.3h1.3V8.9c0-1.8.8-2.9 2.9-2.9h1.8v2.3h-1.1c-.8 0-.9.3-.9.9v1.4h2l-.2 2.3z"
      fill="#FFFFFF"
    />
  </svg>
);

const TikTokBrandIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" aria-hidden="true">
    <path
      d="M16.6 3c.4 1.8 1.5 3.1 3.4 3.5v2.8c-1.3 0-2.5-.4-3.4-1.1v6.4c0 3.4-2.8 5.9-6.2 5.9-3.4 0-6.1-2.7-6.1-6.1 0-3.5 2.9-6.2 6.4-6.1v2.9c-1.9-.1-3.5 1.3-3.5 3.2 0 1.8 1.4 3.2 3.2 3.2 1.9 0 3.3-1.4 3.3-3.4V3h2.9z"
      fill="#F43F5E"
    />
  </svg>
);

const InstagramBrandIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="igGrad3D" x1="3" y1="21" x2="21" y2="3" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F59E0B" />
        <stop offset="50%" stopColor="#EC4899" />
        <stop offset="100%" stopColor="#8B5CF6" />
      </linearGradient>
    </defs>
    <rect x="3" y="3" width="18" height="18" rx="5" fill="url(#igGrad3D)" />
    <circle cx="12" cy="12" r="4" stroke="#FFFFFF" strokeWidth="2" />
    <circle cx="17.3" cy="6.7" r="1.2" fill="#FFFFFF" />
  </svg>
);

const TelegramVipBrandIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" aria-hidden="true">
    <path
      d="M21.2 4.4L2.9 11.5c-1.2.5-1.2 1.2-.2 1.5l4.7 1.5 10.9-6.9c.5-.3 1-.1.6.2l-8.8 8-.3 4.8c.5 0 .7-.2 1-.5l2.3-2.2 4.8 3.5c.9.5 1.5.2 1.7-.8l3.1-14.6c.3-1.2-.4-1.7-1.5-1.2z"
      fill="#FBBF24"
    />
  </svg>
);

export const ConnectWithUsSection: React.FC<ConnectWithUsSectionProps> = ({ overrideLinks }) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [links, setLinks] = useState<SocialLinksData>({
    ...DEFAULT_LINKS,
    ...overrideLinks,
  });

  useEffect(() => {
    setLinks((prev) => ({ ...prev, ...overrideLinks }));
  }, [overrideLinks]);

  useEffect(() => {
    let isMounted = true;

    const loadLinks = async () => {
      try {
        const { data, error } = await supabase
          .from('site_links')
          .select('*')
          .eq('id', 'default')
          .single();

        if (!error && data && isMounted) {
          setLinks({
            telegram_url: data.telegram_url || DEFAULT_LINKS.telegram_url,
            youtube_url: data.youtube_url || DEFAULT_LINKS.youtube_url,
            facebook_url: data.facebook_url || DEFAULT_LINKS.facebook_url,
            tiktok_url: data.tiktok_url || DEFAULT_LINKS.tiktok_url,
            instagram_url: data.instagram_url || DEFAULT_LINKS.instagram_url,
            telegram_vip_url: data.telegram_vip_url || DEFAULT_LINKS.telegram_vip_url,
          });
        }
      } catch {
        // Fallback to default links silently
      }
    };

    loadLinks();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const channels = [
    {
      name: 'Telegram Channel',
      subtitle: 'Join our community for live updates & cashback alerts',
      cta: 'Join',
      url: links.telegram_url,
      accent: 'amber' as const,
      icon: <TelegramBrandIcon />,
    },
    {
      name: 'YouTube',
      subtitle: 'Subscribe for ICT, SMC analysis & trading psychology',
      cta: 'Subscribe',
      url: links.youtube_url,
      accent: 'emerald' as const,
      icon: <YouTubeBrandIcon />,
    },
    {
      name: 'Facebook',
      subtitle: 'Follow our page for daily setups & community posts',
      cta: 'Follow',
      url: links.facebook_url,
      accent: 'amber' as const,
      icon: <FacebookBrandIcon />,
    },
    {
      name: 'TikTok',
      subtitle: 'Short market breakdowns, tips & quick trade recaps',
      cta: 'Follow',
      url: links.tiktok_url,
      accent: 'emerald' as const,
      icon: <TikTokBrandIcon />,
    },
    {
      name: 'Instagram',
      subtitle: 'Daily reels, chart snapshots & trader highlights',
      cta: 'Follow',
      url: links.instagram_url,
      accent: 'amber' as const,
      icon: <InstagramBrandIcon />,
    },
    {
      name: 'Telegram VIP',
      subtitle: 'Direct support & VIP member access channel',
      cta: 'Open',
      url: links.telegram_vip_url,
      accent: 'emerald' as const,
      icon: <TelegramVipBrandIcon />,
    },
  ];

  return (
    <section
      ref={sectionRef}
      id="connect-with-us"
      style={{ fontFamily: "Inter, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" }}
      className="relative py-20 px-4 sm:px-6 lg:px-8 bg-slate-950 border-t border-slate-800/60 overflow-hidden"
    >
      {/* 3D Ambient Glows */}
      <div className="pointer-events-none absolute top-12 left-1/4 w-80 h-44 rounded-full bg-amber-400/10 blur-3xl" />
      <div className="pointer-events-none absolute bottom-12 right-1/4 w-80 h-44 rounded-full bg-emerald-400/10 blur-3xl" />

      <div className="relative z-10 max-w-6xl mx-auto">
        {/* Section Heading */}
        <div
          className={`text-center max-w-2xl mx-auto mb-12 transition-all duration-700 ease-out ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}
        >
          <p className="text-xs font-bold tracking-wide text-amber-400 mb-2">
            Official Channels &amp; Support
          </p>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white mb-3">
            Connect With Us
          </h2>
          <p className="text-sm sm:text-base text-slate-300 font-normal leading-relaxed">
            Stay connected across our official platforms for signals, indicators, and support.
          </p>
        </div>

        {/* 3-Column 3D Social Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {channels.map((item, idx) => {
            const isAmber = item.accent === 'amber';
            return (
              <a
                key={item.name}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                style={{ transitionDelay: isVisible ? `${idx * 90}ms` : '0ms' }}
                className={`group relative rounded-3xl bg-gradient-to-b from-slate-800/85 via-slate-900/95 to-slate-950 border border-slate-700/75 p-6 flex flex-col justify-between transition-all duration-500 ease-out hover:-translate-y-1.5 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.08)] ${
                  isAmber
                    ? 'hover:border-amber-400/65 hover:shadow-[0_24px_55px_-12px_rgba(245,158,11,0.22),inset_0_1px_0_rgba(255,255,255,0.14)]'
                    : 'hover:border-emerald-400/65 hover:shadow-[0_24px_55px_-12px_rgba(16,185,129,0.22),inset_0_1px_0_rgba(255,255,255,0.14)]'
                } ${
                  isVisible
                    ? 'opacity-100 translate-y-0 scale-100'
                    : 'opacity-0 translate-y-10 scale-[0.97]'
                }`}
              >
                <div>
                  <div className="flex items-center gap-4 mb-4">
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 bg-slate-950/90 border shadow-[0_8px_18px_rgba(0,0,0,0.55),inset_0_1px_1px_rgba(255,255,255,0.12)] group-hover:scale-105 group-hover:-translate-y-0.5 transition-all duration-300 ${
                        isAmber ? 'border-amber-400/30' : 'border-emerald-400/30'
                      }`}
                    >
                      {item.icon}
                    </div>
                    <h3 className="text-lg sm:text-xl font-bold tracking-tight text-white">
                      {item.name}
                    </h3>
                  </div>

                  <p className="text-sm text-slate-300 font-normal leading-relaxed mb-7 text-center">
                    {item.subtitle}
                  </p>
                </div>

                {/* Centered 3D Action Button that lifts upward on hover */}
                <div className="pt-2 flex justify-center">
                  <span
                    className={`inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold tracking-tight transition-all duration-300 translate-y-1 group-hover:-translate-y-1.5 group-hover:scale-[1.03] ${
                      isAmber
                        ? 'bg-gradient-to-b from-amber-300 to-amber-400 text-slate-950 shadow-[0_6px_16px_-4px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.5)] group-hover:shadow-[0_14px_26px_-4px_rgba(245,158,11,0.5),inset_0_1px_0_rgba(255,255,255,0.65)]'
                        : 'bg-gradient-to-b from-emerald-300 to-emerald-400 text-slate-950 shadow-[0_6px_16px_-4px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.5)] group-hover:shadow-[0_14px_26px_-4px_rgba(16,185,129,0.5),inset_0_1px_0_rgba(255,255,255,0.65)]'
                    }`}
                  >
                    <span>{item.cta}</span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </span>
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
};