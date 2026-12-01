import { Send, MessageCircle } from 'lucide-react';
import { EXNESS_LINK, QUOTEX_LINK } from '@/lib/supabaseClient';

interface FooterProps {
  onNavigate: (page: string) => void;
}

export default function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-slate-950 border-t border-slate-800 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-11 h-11 rounded-2xl bg-slate-900 border border-slate-700/80 overflow-hidden shadow-md shrink-0">
                <img
                  src="/favicon.png"
                  alt="Axtro Trade Logo"
                  className="w-full h-full object-cover rounded-2xl"
                />
              </div>
              <span className="text-white font-extrabold text-xl tracking-tight">
                Axtro <span className="text-emerald-400">Trade</span>
              </span>
            </div>
            <p className="text-slate-300/85 text-sm max-w-md leading-relaxed">
              Premium Forex and Binary trading signals, TradingView indicators, and cashback rewards.
              Join our VIP community and trade with confidence.
            </p>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-4 uppercase tracking-wider">Quick Links</h4>
            <ul className="space-y-2">
              <li>
                <button onClick={() => onNavigate('home')} className="text-slate-400 hover:text-emerald-400 transition-colors text-sm">
                  Home
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('register')} className="text-slate-400 hover:text-emerald-400 transition-colors text-sm">
                  Register
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('login')} className="text-slate-400 hover:text-emerald-400 transition-colors text-sm">
                  Sign In
                </button>
              </li>
            </ul>
          </div>

          {/* Broker links */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-4 uppercase tracking-wider">Open Account</h4>
            <ul className="space-y-2">
              <li>
                <a href={EXNESS_LINK} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-emerald-400 transition-colors text-sm flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  Exness Forex
                </a>
              </li>
              <li>
                <a href={QUOTEX_LINK} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-emerald-400 transition-colors text-sm flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                  Quotex Binary
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-8 border-t border-slate-800">
          <p className="text-slate-500 text-sm">
            &copy; {new Date().getFullYear()} Axtro Trade. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <a href="https://t.me/Axtrotradeadmin" target="_blank" rel="noopener noreferrer" className="text-slate-500 hover:text-emerald-400 transition-colors" aria-label="Telegram">
              <Send className="w-5 h-5" />
            </a>
            <a href="https://t.me/Axtrotradeadmin" target="_blank" rel="noopener noreferrer" className="text-slate-500 hover:text-emerald-400 transition-colors" aria-label="Contact">
              <MessageCircle className="w-5 h-5" />
            </a>
          </div>
          <p className="text-slate-600 text-xs text-center md:text-right max-w-md">
            Trading involves risk. Past performance is not indicative of future results.
          </p>
        </div>
      </div>
    </footer>
  );
}