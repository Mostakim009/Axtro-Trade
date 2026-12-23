import { useEffect, useRef } from 'react';
import {
  TrendingUp,
  Activity,
  Wallet,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Zap,
  Users,
  BarChart3,
  Gift,
  LineChart,
  Send,
  MessageCircle,
  Brain,
  Target,
  RotateCcw,
  Sparkles,
  Star,
  CandlestickChart,
  Layers,
} from 'lucide-react';
import { EXNESS_LINK, XM_LINK, QUOTEX_LINK, BINOLLA_LINK, IQ_OPTION_LINK } from '@/lib/supabaseClient';
import { Wrench } from 'lucide-react';
import HighImpactNewsWidget from '@/components/tools/HighImpactNewsWidget';
import MarketSessionClock from '@/components/tools/MarketSessionClock';
import { BrokersSection } from '../components/BrokersSection';
import LiveSection from '@/components/LiveSection';
import { ConnectWithUsSection } from '../components/ConnectWithUsSection';

interface LandingPageProps {
  onNavigate: (page: string) => void;
}

const TELEGRAM_LINK = 'https://t.me/Axtrotradeadmin';

export default function LandingPage({ onNavigate }: LandingPageProps) {
  const heroVideoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const video = heroVideoRef.current;
    if (!video) return;

    video.muted = true;
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {});
    }
  }, []);

  return (
    <div className="bg-slate-950">
      {/* ==================================================== */}
      {/* HERO SECTION */}
      {/* ==================================================== */}
      <section className="relative pt-36 pb-24 overflow-hidden">
        {/* Background video & glows */}
        <div className="absolute inset-0 overflow-hidden z-0 pointer-events-none">
          {/* Desktop video */}
          <video
            ref={heroVideoRef}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            disablePictureInPicture
            onCanPlay={() => {
              heroVideoRef.current?.play().catch(() => {});
            }}
            className="hidden md:block absolute inset-0 w-full h-full object-cover opacity-45"
          >
            <source src="/hero-bg.mp4" type="video/mp4" />
          </video>

          {/* Mobile video */}
          <video
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            disablePictureInPicture
            onCanPlay={(e) => {
              e.currentTarget.play().catch(() => {});
            }}
            className="block md:hidden absolute inset-0 w-full h-full object-cover opacity-45"
          >
            <source src="/hero-mobile.mp4" type="video/mp4" />
          </video>

          {/* Dark overlay so text and cards stay sharp */}
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/75 via-slate-950/55 to-slate-950" />

          <div className="absolute -top-40 -right-40 w-[500px] h-[500px] rounded-full bg-emerald-500/10 blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] rounded-full bg-cyan-500/10 blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-emerald-600/5 blur-3xl" />
          <div
            className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(16,185,129,0.08),_transparent_60%)]"
          />
        </div>

        {/* Grid pattern */}
        <div
          className="absolute inset-0 z-0 opacity-[0.03] pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px)',
            backgroundSize: '64px 64px',
          }}
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left: Content */}
            <div className="text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 mb-6">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-emerald-300 text-sm font-medium">Risk-Free Cashback Trading</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold text-white leading-[1.1] mb-6">
                Trade with{' '}
                <span className="bg-gradient-to-r from-emerald-400 via-cyan-400 to-emerald-400 bg-clip-text text-transparent">
                  Cashback Protection
                </span>
                {' '}on Exness, XM, IQ OPtion, Binolla & Quotex
              </h1>

              <p className="text-lg sm:text-xl text-slate-300 mb-8 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                Get partial cashback on losing trades, free ICT & SMC premium indicators,
                and daily profitable signals — all in one VIP platform.
              </p>

              {/* CTA Buttons */}
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 mb-6 w-full max-w-[270px] sm:max-w-3xl mx-auto lg:mx-0">
  {/* Exness */}
  <a
    href={EXNESS_LINK}
    target="_blank"
    rel="noopener noreferrer"
    className="group rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-amber-400 hover:shadow-[0_0_28px_-2px_rgba(251,191,36,0.45),inset_0_0_16px_rgba(251,191,36,0.12)] p-5 transition-all duration-200 shadow-lg flex flex-col items-center text-center gap-2.5"
  >
    <img
      src="/brokers/exness.png"
      alt="Exness logo"
      className="w-10 h-10 object-contain rounded-lg shrink-0"
    />
    <span className="text-base sm:text-lg font-bold text-white">Exness</span>
    <div className="mt-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-slate-950/90 border border-amber-400/40 text-xs font-bold text-amber-300 transition-all duration-200 ease-out group-hover:-translate-y-1.5 group-hover:scale-[1.04] group-hover:bg-amber-400 group-hover:text-slate-950 group-hover:border-amber-300 group-hover:shadow-[0_6px_16px_-2px_rgba(251,191,36,0.55)]">
      <span>Sign Up Now</span>
      <ArrowRight className="w-3.5 h-3.5 text-amber-300 group-hover:text-slate-950 group-hover:translate-x-0.5 transition-all" />
    </div>
  </a>

  {/* XM */}
  <a
    href={XM_LINK}
    target="_blank"
    rel="noopener noreferrer"
    className="group rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-emerald-400 hover:shadow-[0_0_28px_-2px_rgba(52,211,153,0.45),inset_0_0_16px_rgba(52,211,153,0.12)] p-5 transition-all duration-200 shadow-lg flex flex-col items-center text-center gap-2.5"
  >
    <img
      src="/brokers/xm.png"
      alt="XM logo"
      className="w-10 h-10 object-contain rounded-lg shrink-0"
    />
    <span className="text-base sm:text-lg font-bold text-white">XM</span>
    <div className="mt-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-slate-950/90 border border-emerald-400/40 text-xs font-bold text-emerald-300 transition-all duration-200 ease-out group-hover:-translate-y-1.5 group-hover:scale-[1.04] group-hover:bg-emerald-400 group-hover:text-slate-950 group-hover:border-emerald-300 group-hover:shadow-[0_6px_16px_-2px_rgba(52,211,153,0.55)]">
      <span>Sign Up Now</span>
      <ArrowRight className="w-3.5 h-3.5 text-emerald-300 group-hover:text-slate-950 group-hover:translate-x-0.5 transition-all" />
    </div>
  </a>

  {/* Quotex */}
  <a
    href={QUOTEX_LINK}
    target="_blank"
    rel="noopener noreferrer"
    className="group rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-amber-400 hover:shadow-[0_0_28px_-2px_rgba(251,191,36,0.45),inset_0_0_16px_rgba(251,191,36,0.12)] p-5 transition-all duration-200 shadow-lg flex flex-col items-center text-center gap-2.5"
  >
    <img
      src="/brokers/quotex.png"
      alt="Quotex logo"
      className="w-10 h-10 object-contain rounded-lg shrink-0"
    />
    <span className="text-base sm:text-lg font-bold text-white">Quotex</span>
    <div className="mt-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-slate-950/90 border border-amber-400/40 text-xs font-bold text-amber-300 transition-all duration-200 ease-out group-hover:-translate-y-1.5 group-hover:scale-[1.04] group-hover:bg-amber-400 group-hover:text-slate-950 group-hover:border-amber-300 group-hover:shadow-[0_6px_16px_-2px_rgba(251,191,36,0.55)]">
      <span>Sign Up Now</span>
      <ArrowRight className="w-3.5 h-3.5 text-amber-300 group-hover:text-slate-950 group-hover:translate-x-0.5 transition-all" />
    </div>
  </a>

  {/* Binolla */}
  <a
    href={BINOLLA_LINK}
    target="_blank"
    rel="noopener noreferrer"
    className="group rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-amber-400 hover:shadow-[0_0_28px_-2px_rgba(251,191,36,0.45),inset_0_0_16px_rgba(251,191,36,0.12)] p-5 transition-all duration-200 shadow-lg flex flex-col items-center text-center gap-2.5"
  >
    <img
      src="/brokers/binolla.png"
      alt="Binolla logo"
      className="w-10 h-10 object-contain rounded-lg shrink-0"
    />
    <span className="text-base sm:text-lg font-bold text-white">Binolla</span>
    <div className="mt-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-slate-950/90 border border-amber-400/40 text-xs font-bold text-amber-300 transition-all duration-200 ease-out group-hover:-translate-y-1.5 group-hover:scale-[1.04] group-hover:bg-amber-400 group-hover:text-slate-950 group-hover:border-amber-300 group-hover:shadow-[0_6px_16px_-2px_rgba(251,191,36,0.55)]">
      <span>Sign Up Now</span>
      <ArrowRight className="w-3.5 h-3.5 text-amber-300 group-hover:text-slate-950 group-hover:translate-x-0.5 transition-all" />
    </div>
  </a>

  {/* IQ Option */}
  <a
    href={IQ_OPTION_LINK}
    target="_blank"
    rel="noopener noreferrer"
    className="group rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-emerald-400 hover:shadow-[0_0_28px_-2px_rgba(52,211,153,0.45),inset_0_0_16px_rgba(52,211,153,0.12)] p-5 transition-all duration-200 shadow-lg flex flex-col items-center text-center gap-2.5"
  >
    <img
      src="/brokers/iq-option.png"
      alt="IQ Option logo"
      className="w-10 h-10 object-contain rounded-lg shrink-0"
    />
    <span className="text-base sm:text-lg font-bold text-white">IQ Option</span>
    <div className="mt-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-slate-950/90 border border-emerald-400/40 text-xs font-bold text-emerald-300 transition-all duration-200 ease-out group-hover:-translate-y-1.5 group-hover:scale-[1.04] group-hover:bg-emerald-400 group-hover:text-slate-950 group-hover:border-emerald-300 group-hover:shadow-[0_6px_16px_-2px_rgba(52,211,153,0.55)]">
      <span>Sign Up Now</span>
      <ArrowRight className="w-3.5 h-3.5 text-emerald-300 group-hover:text-slate-950 group-hover:translate-x-0.5 transition-all" />
    </div>
  </a>
</div>

<button
  type="button"
  onClick={() => onNavigate('register')}
  className="text-slate-400 hover:text-amber-300 transition-colors text-sm font-medium flex items-center gap-2 mx-auto lg:mx-0"
>
  Already opened an account? Submit your details here
  <ArrowRight className="w-4 h-4" />
</button>
            </div>
            {/* Right: Stats card */}
            <div className="relative">
              <div className="bg-slate-900/60 backdrop-blur-xl rounded-2xl border border-slate-800 p-8 shadow-2xl">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <p className="text-slate-400 text-sm">Platform Stats</p>
                    <p className="text-white font-bold text-lg">Live Overview</p>
                  </div>
                  <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                    <BarChart3 className="w-5 h-5 text-emerald-400" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-slate-950/50 rounded-xl p-4 border border-slate-800">
                    <div className="flex items-center gap-2 mb-2">
                      <Users className="w-4 h-4 text-emerald-400" />
                      <span className="text-slate-400 text-xs">Active Traders</span>
                    </div>
                    <p className="text-2xl font-bold text-white">3,200+</p>
                  </div>
                  <div className="bg-slate-950/50 rounded-xl p-4 border border-slate-800">
                    <div className="flex items-center gap-2 mb-2">
                      <Zap className="w-4 h-4 text-cyan-400" />
                      <span className="text-slate-400 text-xs">Signals / Month</span>
                    </div>
                    <p className="text-2xl font-bold text-white">150+</p>
                  </div>
                  <div className="bg-slate-950/50 rounded-xl p-4 border border-slate-800">
                    <div className="flex items-center gap-2 mb-2">
                      <Wallet className="w-4 h-4 text-emerald-400" />
                      <span className="text-slate-400 text-xs">Cashback Paid</span>
                    </div>
                    <p className="text-2xl font-bold text-white">$48K+</p>
                  </div>
                  <div className="bg-slate-950/50 rounded-xl p-4 border border-slate-800">
                    <div className="flex items-center gap-2 mb-2">
                      <LineChart className="w-4 h-4 text-cyan-400" />
                      <span className="text-slate-400 text-xs">Win Rate</span>
                    </div>
                    <p className="text-2xl font-bold text-white">82%</p>
                  </div>
                </div>

                {/* Mini chart */}
                <div className="bg-slate-950/50 rounded-xl p-4 border border-slate-800">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-slate-400 text-xs">Signal Performance</span>
                    <span className="text-emerald-400 text-xs font-semibold flex items-center gap-1">
                      <TrendingUp className="w-3 h-3" /> +24.6%
                    </span>
                  </div>
                  <div className="flex items-end gap-1.5 h-20">
                    {[40, 55, 45, 60, 50, 70, 65, 80, 75, 90, 85, 95].map((h, i) => (
                      <div
                        key={i}
                        className="flex-1 rounded-t bg-gradient-to-t from-emerald-500/40 to-emerald-400 transition-all hover:from-emerald-500/60 hover:to-emerald-300"
                        style={{ height: `${h}%` }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      <LiveSection />

    <section
  id="axtro-3d-walkthrough"
  className="w-full max-w-6xl mx-auto px-4 py-12"
>
  <div className="mb-5 text-center">
    <h2 className="text-2xl md:text-3xl font-bold text-white">
      Axtro Trade: ব্রোকার বাছাই থেকে লগইন পর্যন্ত
    </h2>
    <p className="text-slate-400 text-sm md:text-base mt-1">
      ধাপ অনুযায়ী এগিয়ে যান।
    </p>
  </div>

  <div className="w-full rounded-2xl overflow-hidden border border-cyan-500/20 bg-[#070b14] shadow-[0_0_50px_rgba(6,182,212,0.12)]">
    <iframe
      src="/walkthrough.html"
      title="Axtro Trade 3D Step-by-Step Guide"
      className="w-full h-[780px] md:h-[720px] border-0 block"
      loading="eager"
    />
  </div>
</section>







      {/* ==================================================== */}
      {/* KEY BENEFITS SECTION */}
      {/* ==================================================== */}
      <section id="features" className="py-24 relative scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 mb-4">
              <Gift className="w-4 h-4 text-emerald-400" />
              <span className="text-emerald-300 text-sm font-medium">What You Get</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4">
              Three Powerful Benefits
            </h2>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto">
              Everything you need to trade with confidence and minimize your risk.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
            {/* Benefit 1: Partial Cashback */}
            <div className="group relative bg-gradient-to-b from-slate-900/60 to-slate-900/30 rounded-2xl border border-slate-800 p-8 hover:border-emerald-500/30 transition-all duration-300 hover:shadow-xl hover:shadow-emerald-500/5 overflow-hidden">
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-b from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative">
                <div className="w-14 h-14 rounded-xl bg-emerald-500/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <RotateCcw className="w-7 h-7 text-emerald-400" />
                </div>
                <h3 className="text-xl font-bold text-white mb-3">Partial Cashback</h3>
                <p className="text-slate-400 leading-relaxed mb-5">
                  Get a specific percentage of your money back if a trade goes wrong.
                  Our cashback system protects your capital and reduces your trading risk.
                </p>
                <ul className="space-y-2.5">
                  {['Cashback on losing trades', 'Automatic rebate tracking', 'Withdraw to Binance Pay'].map((item) => (
                    <li key={item} className="flex items-center gap-2 text-slate-300 text-sm">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Benefit 2: Free ICT & SMC Indicators */}
            <div className="group relative bg-gradient-to-b from-slate-900/60 to-slate-900/30 rounded-2xl border border-slate-800 p-8 hover:border-cyan-500/30 transition-all duration-300 hover:shadow-xl hover:shadow-cyan-500/5 overflow-hidden md:scale-[1.03] lg:scale-105">
              {/* VIP badge */}
              <div className="absolute top-4 right-4 px-2.5 py-1 rounded-full bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 text-[10px] font-bold uppercase tracking-wider z-10">
                Most Popular
              </div>
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-b from-cyan-500/8 to-transparent opacity-100" />
              <div className="relative">
                <div className="w-14 h-14 rounded-xl bg-cyan-500/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <Brain className="w-7 h-7 text-cyan-400" />
                </div>
                <h3 className="text-xl font-bold text-white mb-3">Free ICT & SMC Indicators</h3>
                <p className="text-slate-400 leading-relaxed mb-5">
                  Get free access to premium Inner Circle Trader and Smart Money Concepts
                  indicators for TradingView. Professional tools used by elite traders.
                </p>
                <ul className="space-y-2.5">
                  {['ICT concepts & fair value gaps', 'SMC order blocks & liquidity', 'Smart entry markers on charts'].map((item) => (
                    <li key={item} className="flex items-center gap-2 text-slate-300 text-sm">
                      <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Benefit 3: Daily Signals */}
            <div className="group relative bg-gradient-to-b from-slate-900/60 to-slate-900/30 rounded-2xl border border-slate-800 p-8 hover:border-emerald-500/30 transition-all duration-300 hover:shadow-xl hover:shadow-emerald-500/5 overflow-hidden">
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-b from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative">
                <div className="w-14 h-14 rounded-xl bg-emerald-500/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <Target className="w-7 h-7 text-emerald-400" />
                </div>
                <h3 className="text-xl font-bold text-white mb-3">Daily Signals</h3>
                <p className="text-slate-400 leading-relaxed mb-5">
                  Real-time profitable trading signals for Forex and Binary options.
                  Our expert analysis identifies high-probability setups every day.
                </p>
                <ul className="space-y-2.5">
                  {['Forex & Binary signals', 'Entry, Stop Loss & Take Profit', 'Multiple timeframes'].map((item) => (
                    <li key={item} className="flex items-center gap-2 text-slate-300 text-sm">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================================================== */}
      {/* HOW TO JOIN / STEPS SECTION */}
      {/* ==================================================== */}
      <section id="how-it-works" className="py-24 bg-slate-900/30 border-y border-slate-800 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 mb-4">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <span className="text-cyan-300 text-sm font-medium">Simple Process</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4">
              How to Join in 3 Steps
            </h2>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto">
              From sign-up to your first signal in minutes. No complicated setup required.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 relative">
            {/* Connecting line */}
            <div className="hidden md:block absolute top-24 left-[16%] right-[16%] h-px bg-gradient-to-r from-emerald-500/40 via-cyan-500/40 to-emerald-500/40" />

            {[
              {
                step: '01',
                title: 'Open a Broker Account',
                desc: 'Click our affiliate link and register with Exness or XM for Forex, or Quotex for Binary trading. Use our link to qualify for cashback and VIP access.',
                icon: TrendingUp,
                color: 'emerald',
                link: EXNESS_LINK,
                linkLabel: 'Open Broker Account',
              },
              {
                step: '02',
                title: 'Submit Your Details',
                desc: 'Fill out our registration form with your broker account UID, TradingView username, and Telegram ID. This connects your account to our platform.',
                icon: ShieldCheck,
                color: 'cyan',
                link: null,
                linkLabel: 'Register Now',
                onNav: true,
              },
              {
                step: '03',
                title: 'Get Approved & Trade',
                desc: 'Once approved by our team, you get full access to daily signals, ICT & SMC indicators, and cashback tracking — all from your dashboard.',
                icon: Activity,
                color: 'emerald',
                link: null,
                linkLabel: 'Sign In',
                onNav: true,
                navPage: 'login',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="relative">
                  <div className="bg-slate-900/60 rounded-2xl border border-slate-800 p-8 h-full hover:border-slate-700 transition-all">
                    <div className="flex items-center justify-between mb-6">
                      <div
                        className={`w-14 h-14 rounded-xl flex items-center justify-center relative z-10 ${
                          item.color === 'emerald'
                            ? 'bg-emerald-500/10 border border-emerald-500/20'
                            : 'bg-cyan-500/10 border border-cyan-500/20'
                        }`}
                      >
                        <Icon
                          className={`w-7 h-7 ${item.color === 'emerald' ? 'text-emerald-400' : 'text-cyan-400'}`}
                        />
                      </div>
                      <span className="text-5xl font-bold text-slate-800">{item.step}</span>
                    </div>
                    <h3 className="text-xl font-bold text-white mb-3">{item.title}</h3>
                    <p className="text-slate-400 leading-relaxed mb-5">{item.desc}</p>
                    {item.link ? (
                      <a
                        href={item.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex items-center gap-2 text-sm font-semibold ${
                          item.color === 'emerald'
                            ? 'text-emerald-400 hover:text-emerald-300'
                            : 'text-cyan-400 hover:text-cyan-300'
                        } transition-colors`}
                      >
                        {item.linkLabel}
                        <ArrowRight className="w-4 h-4" />
                      </a>
                    ) : (
                      <button
                        onClick={() => onNavigate(item.navPage ?? 'register')}
                        className={`inline-flex items-center gap-2 text-sm font-semibold ${
                          item.color === 'emerald'
                            ? 'text-emerald-400 hover:text-emerald-300'
                            : 'text-cyan-400 hover:text-cyan-300'
                        } transition-colors`}
                      >
                        {item.linkLabel}
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      

      {/* BROKERS SECTION */}
      <BrokersSection
        onNavigate={onNavigate}
        links={{
          EXNESS_LINK,
          XM_LINK,
          QUOTEX_LINK,
          BINOLLA_LINK,
          IQ_OPTION_LINK,
        }}
      />


      {/* ==================================================== */}
      {/* TRADER'S USEFUL TOOLS & CALCULATORS */}
      {/* ==================================================== */}
      <section id="tools" className="py-24 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 mb-4">
              <Wrench className="w-4 h-4 text-emerald-400" />
              <span className="text-emerald-300 text-sm font-medium">Free Trading Tools</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4">
              Trader's Useful Tools & Calculators
            </h2>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto">
              Essential tools every trader needs daily — completely free to use, no sign-up required.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            <MarketSessionClock />
            <HighImpactNewsWidget />
          </div>
        </div>
      </section>

      <ConnectWithUsSection />

     {/* ==================================================== */}
      {/* FINAL CTA */}
      {/* ==================================================== */}
      <section className="py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative rounded-3xl bg-gradient-to-b from-slate-900 via-slate-900/95 to-slate-950 border border-amber-400/25 p-8 sm:p-12 lg:p-14 text-center overflow-hidden shadow-[0_25px_70px_-15px_rgba(0,0,0,0.85),0_0_45px_-12px_rgba(245,158,11,0.18)]">
            {/* 3D Ambient Glow */}
            <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-80 h-44 rounded-full bg-amber-400/10 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 right-10 w-72 h-44 rounded-full bg-emerald-400/10 blur-3xl" />

            <div className="relative z-10">
              <div className="flex items-center justify-center gap-1 mb-4 drop-shadow-[0_2px_10px_rgba(251,191,36,0.35)]">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 text-amber-400 fill-amber-400" />
                ))}
              </div>

              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white mb-4">
                Ready to Start Trading?
              </h2>

              <p className="text-slate-300/90 text-base sm:text-lg mb-9 max-w-xl mx-auto leading-relaxed">
                Open your broker account today and get instant access to VIP signals,
                premium ICT &amp; SMC indicators, and cashback rewards.
              </p>

              {/* Balanced 3D Broker Cards */}
              <div className="flex flex-wrap justify-center gap-4 max-w-4xl mx-auto">
                {/* Exness */}
                <a
                  href={EXNESS_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group w-full sm:w-[calc(50%-0.5rem)] lg:w-[calc(33.333%-0.67rem)] rounded-2xl bg-gradient-to-b from-slate-800/90 to-slate-950 border border-slate-700/80 hover:border-amber-400/70 px-4 py-3.5 transition-all duration-300 hover:-translate-y-1 shadow-[0_10px_25px_-5px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.08)] hover:shadow-[0_18px_35px_-5px_rgba(245,158,11,0.22),inset_0_1px_0_rgba(255,255,255,0.14)] flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 text-left">
                    <img
                      src="/brokers/exness.png"
                      alt="Exness logo"
                      className="w-10 h-10 object-contain rounded-lg mix-blend-lighten shrink-0 group-hover:scale-105 transition-transform"
                    />
                    <div>
                      <div className="text-sm font-bold text-white leading-snug">
                        Open Exness Account
                      </div>
                      <div className="text-[11px] text-amber-300/90 font-medium leading-tight mt-0.5">
                        Instant Cashback
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-amber-400 shrink-0 group-hover:translate-x-1 transition-transform" />
                </a>

                {/* XM */}
                <a
                  href={XM_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group w-full sm:w-[calc(50%-0.5rem)] lg:w-[calc(33.333%-0.67rem)] rounded-2xl bg-gradient-to-b from-slate-800/90 to-slate-950 border border-slate-700/80 hover:border-emerald-400/70 px-4 py-3.5 transition-all duration-300 hover:-translate-y-1 shadow-[0_10px_25px_-5px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.08)] hover:shadow-[0_18px_35px_-5px_rgba(16,185,129,0.22),inset_0_1px_0_rgba(255,255,255,0.14)] flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 text-left">
                    <img
                      src="/brokers/xm.png"
                      alt="XM logo"
                      className="w-10 h-10 object-contain rounded-lg mix-blend-lighten shrink-0 group-hover:scale-105 transition-transform"
                    />
                    <div>
                      <div className="text-sm font-bold text-white leading-snug">
                        Open XM Account
                      </div>
                      <div className="text-[11px] text-emerald-300/90 font-medium leading-tight mt-0.5">
                        Low Spread Rebate
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-emerald-400 shrink-0 group-hover:translate-x-1 transition-transform" />
                </a>

                {/* Quotex */}
                <a
                  href={QUOTEX_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group w-full sm:w-[calc(50%-0.5rem)] lg:w-[calc(33.333%-0.67rem)] rounded-2xl bg-gradient-to-b from-slate-800/90 to-slate-950 border border-slate-700/80 hover:border-amber-400/70 px-4 py-3.5 transition-all duration-300 hover:-translate-y-1 shadow-[0_10px_25px_-5px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.08)] hover:shadow-[0_18px_35px_-5px_rgba(245,158,11,0.22),inset_0_1px_0_rgba(255,255,255,0.14)] flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 text-left">
                    <img
                      src="/brokers/quotex.png"
                      alt="Quotex logo"
                      className="w-10 h-10 object-contain rounded-lg mix-blend-lighten shrink-0 group-hover:scale-105 transition-transform"
                    />
                    <div>
                      <div className="text-sm font-bold text-white leading-snug">
                        Open Quotex Account
                      </div>
                      <div className="text-[11px] text-amber-300/90 font-medium leading-tight mt-0.5">
                        VIP Signals Access
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-amber-400 shrink-0 group-hover:translate-x-1 transition-transform" />
                </a>

                {/* Binolla */}
                <a
                  href={BINOLLA_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group w-full sm:w-[calc(50%-0.5rem)] lg:w-[calc(33.333%-0.67rem)] rounded-2xl bg-gradient-to-b from-slate-800/90 to-slate-950 border border-slate-700/80 hover:border-amber-400/70 px-4 py-3.5 transition-all duration-300 hover:-translate-y-1 shadow-[0_10px_25px_-5px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.08)] hover:shadow-[0_18px_35px_-5px_rgba(245,158,11,0.22),inset_0_1px_0_rgba(255,255,255,0.14)] flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 text-left">
                    <img
                      src="/brokers/binolla.png"
                      alt="Binolla logo"
                      className="w-10 h-10 object-contain rounded-lg mix-blend-lighten shrink-0 group-hover:scale-105 transition-transform"
                    />
                    <div>
                      <div className="text-sm font-bold text-white leading-snug">
                        Open Binolla Account
                      </div>
                      <div className="text-[11px] text-amber-300/90 font-medium leading-tight mt-0.5">
                        Partner Rebate
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-amber-400 shrink-0 group-hover:translate-x-1 transition-transform" />
                </a>

                {/* IQ Option */}
                <a
                  href={IQ_OPTION_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group w-full sm:w-[calc(50%-0.5rem)] lg:w-[calc(33.333%-0.67rem)] rounded-2xl bg-gradient-to-b from-slate-800/90 to-slate-950 border border-slate-700/80 hover:border-emerald-400/70 px-4 py-3.5 transition-all duration-300 hover:-translate-y-1 shadow-[0_10px_25px_-5px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.08)] hover:shadow-[0_18px_35px_-5px_rgba(16,185,129,0.22),inset_0_1px_0_rgba(255,255,255,0.14)] flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 text-left">
                    <img
                      src="/brokers/iq-option.png"
                      alt="IQ Option logo"
                      className="w-10 h-10 object-contain rounded-lg mix-blend-lighten shrink-0 group-hover:scale-105 transition-transform"
                    />
                    <div>
                      <div className="text-sm font-bold text-white leading-snug">
                        Open IQ Option Account
                      </div>
                      <div className="text-[11px] text-emerald-300/90 font-medium leading-tight mt-0.5">
                        Verified IB Rewards
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-emerald-400 shrink-0 group-hover:translate-x-1 transition-transform" />
                </a>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('register')}
                className="mt-7 text-amber-300/90 hover:text-amber-300 transition-colors text-sm font-medium inline-flex items-center gap-1.5"
              >
                Already have a broker account? Register here
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}