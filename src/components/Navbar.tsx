import { useState, useEffect } from 'react';
import { Menu, X, LayoutDashboard, LogOut, ShieldCheck } from 'lucide-react';
import { useAuthContext } from '@/hooks/useAuth';
import NotificationBell from './NotificationBell';

interface NavbarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

export default function Navbar({ currentPage, onNavigate }: NavbarProps) {
  const { user, isAdmin, signOut } = useAuthContext();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isAtTop, setIsAtTop] = useState(true);

  useEffect(() => {
    const handleScroll = () => {
      setIsAtTop(window.scrollY <= 30);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNav = (page: string) => {
    if (page.startsWith('#')) {
      const el = document.getElementById(page.slice(1));
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        setMobileOpen(false);
        return;
      }
    }
    onNavigate(page);
    setMobileOpen(false);
  };

  const navLinks = [
    { label: 'Home', page: 'home' },
    { label: 'Features', page: '#features' },
    { label: 'Brokers', page: '#brokers' },
    { label: 'Tools', page: '#tools' },
    { label: 'How It Works', page: '#how-it-works' },
  ];

  const isAuthPage =
    currentPage === 'login' ||
    currentPage === 'register' ||
    currentPage === 'signup' ||
    currentPage === 'auth';

  const showFloatingButtons = !user && !mobileOpen && !isAuthPage && isAtTop;

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 bg-slate-950/80 backdrop-blur-lg border-b border-slate-800">
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <button onClick={() => onNavigate('home')} className="flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-full overflow-hidden flex items-center justify-center">
                <img
                  src="/favicon.png"
                  alt="Axtro Trade Logo"
                  className="w-full h-full object-cover scale-110"
                />
              </div>
              <span className="text-white font-bold text-lg tracking-tight">
                Axtro <span className="text-emerald-400">Trade</span>
              </span>
            </button>

            {/* Desktop nav */}
            <div className="hidden md:flex items-center gap-6">
              {navLinks.map((link, i) => (
                <button
                  key={i}
                  onClick={() => handleNav(link.page)}
                  className="text-slate-300 hover:text-emerald-400 transition-colors text-sm font-medium"
                >
                  {link.label}
                </button>
              ))}

              <NotificationBell />

              {user ? (
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => handleNav('dashboard')}
                    className="flex items-center gap-2 text-slate-300 hover:text-emerald-400 transition-colors text-sm font-medium"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    Dashboard
                  </button>
                  {isAdmin && (
                    <button
                      onClick={() => handleNav('admin')}
                      className="flex items-center gap-2 text-slate-300 hover:text-emerald-400 transition-colors text-sm font-medium"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      Admin
                    </button>
                  )}
                  <button
                    onClick={signOut}
                    className="flex items-center gap-2 text-slate-400 hover:text-red-400 transition-colors text-sm font-medium"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => handleNav('login')}
                    className="text-slate-300 hover:text-white transition-colors text-sm font-medium"
                  >
                    Sign In
                  </button>
                  <button
                    onClick={() => handleNav('register')}
                    className="px-5 py-2 rounded-lg bg-gradient-to-r from-emerald-400 to-cyan-500 text-slate-950 font-semibold text-sm hover:shadow-lg hover:shadow-emerald-500/30 transition-all"
                  >
                    Get Started
                  </button>
                </div>
              )}
            </div>

            {/* Mobile right actions: Bell + Menu toggle */}
            <div className="flex items-center gap-2 md:hidden">
              <NotificationBell />
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="text-slate-300 hover:text-white p-1.5"
              >
                {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>

          {/* Mobile menu */}
          {mobileOpen && (
            <div className="md:hidden bg-slate-950 border-b border-slate-800 px-4 py-4 space-y-2">
              {navLinks.map((item) => (
                <button
                  key={item.page}
                  type="button"
                  onClick={() => handleNav(item.page)}
                  className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-200 hover:text-white hover:bg-slate-800/80 transition"
                >
                  {item.label}
                </button>
              ))}
              {user ? (
                <>
                  <button
                    onClick={() => handleNav('dashboard')}
                    className="flex items-center gap-2 text-slate-300 hover:text-emerald-400 transition-colors w-full py-2"
                  >
                    <LayoutDashboard className="w-4 h-4" /> Dashboard
                  </button>
                  {isAdmin && (
                    <button
                      onClick={() => handleNav('admin')}
                      className="flex items-center gap-2 text-slate-300 hover:text-emerald-400 transition-colors w-full py-2"
                    >
                      <ShieldCheck className="w-4 h-4" /> Admin Panel
                    </button>
                  )}
                  <button
                    onClick={signOut}
                    className="flex items-center gap-2 text-slate-400 hover:text-red-400 transition-colors w-full py-2"
                  >
                    <LogOut className="w-4 h-4" /> Sign Out
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => handleNav('login')}
                    className="block text-slate-300 hover:text-white transition-colors w-full py-2 text-left"
                  >
                    Sign In
                  </button>
                  <button
                    onClick={() => handleNav('register')}
                    className="block px-5 py-2 rounded-lg bg-gradient-to-r from-emerald-400 to-cyan-500 text-slate-950 font-semibold text-sm w-full"
                  >
                    Get Started
                  </button>
                </>
              )}
            </div>
          )}
        </nav>
      </header>

      {/* Mobile Floating Buttons */}
      {!user && !mobileOpen && !isAuthPage && (
        <div
          className={`md:hidden fixed top-[74px] left-0 right-0 z-40 px-4 transition-all duration-300 ease-out pointer-events-none ${
            showFloatingButtons
              ? 'opacity-100 translate-y-0'
              : 'opacity-0 -translate-y-6'
          }`}
        >
          <div className="grid grid-cols-2 gap-3 max-w-md mx-auto">
            <button
              type="button"
              onClick={() => handleNav('login')}
              className={`w-full py-2 px-4 rounded-full text-xs font-semibold text-white bg-slate-950/65 backdrop-blur-md border border-slate-700/80 shadow-[0_8px_24px_rgba(0,0,0,0.65)] hover:border-emerald-400/60 transition-all active:scale-95 ${
                showFloatingButtons ? 'pointer-events-auto' : 'pointer-events-none'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => handleNav('register')}
              className={`w-full py-2 px-4 rounded-full text-xs font-bold text-slate-950 bg-gradient-to-r from-emerald-400 to-cyan-400 shadow-[0_8px_24px_rgba(16,185,129,0.4)] hover:from-emerald-300 hover:to-cyan-300 transition-all active:scale-95 ${
                showFloatingButtons ? 'pointer-events-auto' : 'pointer-events-none'
              }`}
            >
              Get Started
            </button>
          </div>
        </div>
      )}
    </>
  );
}