import React from 'react';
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
    <section id="brokers" className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-950 border-t border-slate-800/60">
      <div className="max-w-7xl mx-auto">
        {/* Header Row */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <p className="text-xs font-bold tracking-widest uppercase text-amber-400 mb-2">
              OFFICIAL IB PARTNERS &amp; PAYOUT RAILS
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-3">
              Our Supported Partner Brokers
            </h2>
            <p className="text-slate-400 text-sm sm:text-base max-w-2xl">
              Choose your preferred broker below and open an account to unlock cashback rewards and VIP tools.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('register')}
            className="self-start md:self-auto px-5 py-3 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold text-sm transition-all shadow-lg shadow-emerald-500/20"
          >
            Connect Broker Account
          </button>
        </div>

        {/* 3-Column Broker Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {brokers.map((broker) => (
            <div
              key={broker.name}
              className="rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-emerald-500/40 p-6 flex flex-col justify-between transition-all duration-300"
            >
              <div>
                {/* Top Row: Logo + Gold Badge */}
                <div className="flex items-start justify-between gap-3 mb-6">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-white/95 p-1 flex items-center justify-center shrink-0">
                      <img
                        src={broker.logo}
                        alt={`${broker.name} logo`}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <span className="text-sm font-semibold text-slate-200">{broker.name}</span>
                  </div>

                  <div className="text-right">
                    <span className="inline-block px-2.5 py-1 rounded-md bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[11px] font-semibold">
                      {broker.badge}
                    </span>
                    <p className="text-[11px] text-slate-400 mt-1">{broker.subMeta}</p>
                  </div>
                </div>

                {/* Title & Subtitle */}
                <h3 className="text-xl font-bold text-white mb-1">{broker.name}</h3>
                <p className="text-xs sm:text-sm text-slate-400 mb-6">{broker.description}</p>
              </div>

              {/* Single Action Button */}
              <a
                href={broker.link}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-4 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold text-sm flex items-center justify-center gap-1.5 transition-colors"
              >
                {broker.ctaText}
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};