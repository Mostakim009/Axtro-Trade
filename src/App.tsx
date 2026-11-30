import { useState, useEffect } from 'react';
import { AuthProvider, useAuthContext } from '@/hooks/useAuth';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import LandingPage from '@/pages/LandingPage';
import AuthPage from '@/pages/AuthPage';
import RegistrationForm from '@/pages/RegistrationForm';
import UserDashboard from '@/pages/UserDashboard';
import AdminDashboard from '@/pages/AdminDashboard';
import { Analytics } from "@vercel/analytics/react";
import LiveBanner from '@/components/LiveBanner';


function AppContent() {
  const { loading } = useAuthContext();
  const [page, setPage] = useState('home');

  // Sync with URL hash for basic routing
  useEffect(() => {
    const hash = window.location.hash.replace('#', '');
    if (hash) setPage(hash);
  }, []);

  const handleNavigate = (newPage: string) => {
    setPage(newPage);
    window.location.hash = newPage;
    window.scrollTo(0, 0);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-emerald-400 border-t-transparent animate-spin" />
      </div>
    );
  }

  const showFooter = page === 'home';

  const renderPage = () => {
    switch (page) {
      case 'login':
        return <AuthPage mode="login" onNavigate={handleNavigate} />;
      case 'register':
        return <AuthPage mode="register" onNavigate={handleNavigate} />;
      case 'forgot-password':
        return <AuthPage mode="forgot-password" onNavigate={handleNavigate} />;
      case 'reset-password':
        return <AuthPage mode="reset-password" onNavigate={handleNavigate} />;
      case 'registration-form':
        return <RegistrationForm onNavigate={handleNavigate} />;
      case 'dashboard':
        return <UserDashboard onNavigate={handleNavigate} />;
      case 'admin':
        return <AdminDashboard onNavigate={handleNavigate} />;
      case 'home':
      default:
        return <LandingPage onNavigate={handleNavigate} />;
    }
  };
   
  return ( 
    <div className="min-h-screen bg-slate-950">
      <LiveBanner />
      <Navbar currentPage={page} onNavigate={handleNavigate} />
      <main>{renderPage()}</main>
      {showFooter && <Footer onNavigate={handleNavigate} />}
      <Analytics />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
