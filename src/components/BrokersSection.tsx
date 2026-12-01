import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';

interface BrokersSectionProps {
  onNavigate: (page: string) => void;
  links: {
    EXNESS_LINK: string;
    XM_LINK: string;
    QUOTEX_LINK: string;
    BINOLLA_LINK: string;
    IQ_OPTION_LINK: string;
  };
}

export const BrokersSection: React.FC<BrokersSectionProps> = ({ onNavigate, links }) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -30px 0px',
      }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const brokers = [
    {
      name: 'Exness',
      logo: '/brokers/exness.png',
      badge: 'Forex',
      subMeta: 'Forex • Min $10',
      description: 'Instant Cashback • Zero Extra Spread',
      ctaText: 'Sign Up Now',
      link: links.EXNESS_LINK,
    },
    {
      name: 'XM',
      logo: '/brokers/xm.png',
      badge: 'Forex',
      subMeta: 'Forex • Min $10',
      description: 'Standard & Ultra Low',
      ctaText: 'Sign Up Now',
      link: links.XM_LINK,
    },
    {
      name: 'Quotex',
      logo: '/brokers/quotex.png',
      badge: 'Binary',
      subMeta: 'Binary • Min $10',
      description: 'Binary Turnover Cashback • VIP Signals Unlocked',
      ctaText: 'Sign Up Now',
      link: links.QUOTEX_LINK,
    },
    {
      name: 'Binolla',
      logo: '/brokers/binolla.png',
      badge: 'Binary',
      subMeta: 'Binary • Min $10',
      description: 'Partner UID Rebate • Free TradingView Tools',
      ctaText: 'Sign Up Now',
      link: links.BINOLLA_LINK,
    },
    {
      name: 'IQ Option',
      logo: '/brokers/iq-option.png',
      badge: 'Binary • Verified IB',
      subMeta: 'Binary • Min $15',
      description: 'Official Partner Cashback • Weekly Settlement',
      ctaText: 'Sign Up Now',
      link: links.IQ_OPTION_LINK,
    },
  ];

  return (
    <section
      ref={sectionRef}
      id="brokers"
      className="relative py-20 px-4 sm:px-6 lg:px-8 bg-slate-950 border-t border-slate-800/60 overflow-hidden"
    >
      {/* Subtle 3D Ambient Glow */}
      <div
        className={`pointer-events-none absolute top-12 left-1/4 w-80 h-44 rounded-full bg-amber-400/10 blur-3xl transition-opacity duration-700 ${
          isVisible ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <div
        className={`pointer-events-none absolute bottom-12 right-1/4 w-80 h-44 rounded-full bg-emerald-400/10 blur-3xl transition-opacity duration-700 ${
          isVisible ? 'opacity-100' : 'opacity-0'
        }`}
      />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Header Row with Repeat Scroll Reveal */}
        <div
          className={`flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 transition-all duration-700 ease-out ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}
        >
          <div>
            <p className="text-xs font-bold tracking-widest uppercase text-amber-400 mb-2">
              OFFICIAL IB PARTNERS &amp; PAYOUT RAILS
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white mb-3">
              Our Supported Partner Brokers
            </h2>
            <p className="text-slate-400 text-sm sm:text-base max-w-2xl leading-relaxed">
              Choose your preferred broker below and open an account to unlock cashback rewards and VIP tools.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('register')}
            className="self-start md:self-auto px-5 py-3 rounded-xl bg-gradient-to-b from-emerald-300 to-emerald-400 hover:from-emerald-200 hover:to-emerald-400 text-slate-950 font-bold text-sm transition-all duration-300 hover:-translate-y-0.5 shadow-[0_10px_25px_-5px_rgba(16,185,129,0.35),inset_0_1px_0_rgba(255,255,255,0.45)]"
          >
            Connect Broker Account
          </button>
        </div>

        {/* 3-Column 3D Broker Grid with Repeat Staggered Scroll Animation */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {brokers.map((broker, index) => (
            <div
              key={broker.name}
              style={{
                transitionDelay: isVisible ? `${index * 100}ms` : '0ms',
              }}
              className={`group relative rounded-3xl bg-gradient-to-b from-slate-800/85 via-slate-900/95 to-slate-950 border border-slate-700/75 hover:border-amber-400/65 p-6 flex flex-col justify-between transition-all duration-500 ease-out hover:-translate-y-1.5 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.08)] hover:shadow-[0_24px_55px_-12px_rgba(245,158,11,0.2),inset_0_1px_0_rgba(255,255,255,0.14)] ${
                isVisible
                  ? 'opacity-100 translate-y-0 scale-100'
                  : 'opacity-0 translate-y-10 scale-[0.97]'
              }`}
            >
              <div>
                {/* Top Row: Blended Logo + Broker Name + Gold Badge */}
                <div className="flex items-start justify-between gap-3 mb-6">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <img
                      src={broker.logo}
                      alt={`${broker.name} logo`}
                      className="w-11 h-11 object-contain rounded-lg mix-blend-lighten shrink-0 group-hover:scale-105 transition-transform duration-300"
                    />
                    <span className="text-lg font-bold text-white truncate">
                      {broker.name}
                    </span>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="inline-block px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-400/30 text-amber-300 text-[11px] font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
                      {broker.badge}
                    </span>
                    <p className="text-[11px] text-slate-400 mt-1">{broker.subMeta}</p>
                  </div>
                </div>

                {/* Title & Subtitle */}
                <h3 className="text-xl font-bold text-white mb-1.5">{broker.name}</h3>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed mb-7">
                  {broker.description}
                </p>
              </div>

              {/* 3D Action Button */}
              <a
                href={broker.link}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-b from-emerald-300 to-emerald-400 hover:from-emerald-200 hover:to-emerald-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-1.5 transition-all duration-300 shadow-[0_8px_20px_-6px_rgba(16,185,129,0.4),inset_0_1px_0_rgba(255,255,255,0.45)] group-hover:translate-y-[-1px]"
              >
                <span>{broker.ctaText}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};