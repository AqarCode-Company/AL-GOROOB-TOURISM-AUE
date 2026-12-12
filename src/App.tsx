import { useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth, testConnection } from './lib/firebase.ts';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { PublicWebsite } from './components/public/PublicWebsite.tsx';
import { AdminDashboard } from './components/admin/AdminDashboard.tsx';
import { PageTransition } from './components/ui/index.ts';
import type { Language, PublicPageRoute } from './lib/types.ts';

type AppRouteState = { kind: 'admin' } | { kind: 'public'; publicRoute: PublicPageRoute };

function parseLocationPath(pathname: string): AppRouteState {
  if (pathname.startsWith('/admin')) {
    return { kind: 'admin' };
  }
  if (pathname.startsWith('/services/')) {
    const slug = pathname.replace('/services/', '').split('/')[0] || 'global-flight-tickets';
    return { kind: 'public', publicRoute: { page: 'service', slug } };
  }
  if (pathname === '/packages') {
    return { kind: 'public', publicRoute: { page: 'packages' } };
  }
  if (pathname === '/about') {
    return { kind: 'public', publicRoute: { page: 'about' } };
  }
  if (pathname === '/contact') {
    return { kind: 'public', publicRoute: { page: 'contact' } };
  }
  return { kind: 'public', publicRoute: { page: 'home' } };
}

export default function App() {
  const [routeState, setRouteState] = useState<AppRouteState>(() => {
    if (typeof window === 'undefined') {
      return { kind: 'public', publicRoute: { page: 'home' } };
    }
    return parseLocationPath(window.location.pathname);
  });

  const [lang, setLang] = useState<Language>(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('ag_lang');
      if (saved === 'ar' || saved === 'en') return saved;
    }
    return 'en';
  });

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.localStorage.getItem('ag_theme') === 'dark';
    }
    return false;
  });

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [quotaExceeded, setQuotaExceeded] = useState(false);

  useEffect(() => {
    const onQuotaExceeded = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  useEffect(() => {
    testConnection();
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    window.localStorage.setItem('ag_lang', lang);
  }, [lang]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    window.localStorage.setItem('ag_theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  useEffect(() => {
    const isAr = lang === 'ar';
    if (routeState.kind === 'admin') {
      document.title = isAr ? 'لوحة الإدارة — الغروب للسياحة' : 'Admin Console — Al Goroob Tourism LLC';
    } else if (routeState.publicRoute.page === 'packages') {
      document.title = isAr ? 'الباقات السياحية — الغروب للسياحة' : 'Packages & Offers — Al Goroob Tourism LLC';
    } else if (routeState.publicRoute.page === 'about') {
      document.title = isAr ? 'عن الغروب للسياحة — الشارقة' : 'About Us — Al Goroob Tourism LLC';
    } else if (routeState.publicRoute.page === 'contact') {
      document.title = isAr ? 'تواصل معنا — الغروب للسياحة' : 'Contact Sharjah Office — Al Goroob Tourism LLC';
    } else {
      document.title = isAr
        ? 'الغروب للسياحة ذ.م.م — رحلتك تبدأ بثقة'
        : 'Al Goroob Tourism LLC — Your Journey Begins With Confidence';
    }
  }, [routeState, lang]);

  useEffect(() => {
    const handlePopState = () => {
      setRouteState(parseLocationPath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigatePath = (targetPath: string) => {
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    setRouteState(parseLocationPath(targetPath));
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const toggleLang = () => setLang((prev) => (prev === 'en' ? 'ar' : 'en'));
  const toggleDarkMode = () => setDarkMode((prev) => !prev);

  return (
    <MotionConfig reducedMotion="user">
      <ErrorBoundary>
        {quotaExceeded && (
          <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
            <span>
              Google Maps Platform quota reached. If you are the app owner, visit{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-amber-950 hover:text-amber-800"
              >
                maps developer site
              </a>{' '}
              for instructions to update your account.
            </span>
          </div>
        )}
        <PageTransition routeKey={routeState.kind === 'admin' ? 'admin' : 'public'}>
          {routeState.kind === 'admin' ? (
            <AdminDashboard
              user={user}
              authReady={authReady}
              lang={lang}
              darkMode={darkMode}
              onToggleDarkMode={toggleDarkMode}
              onToggleLang={toggleLang}
              onNavigatePublic={() => navigatePath('/')}
            />
          ) : (
            <PublicWebsite
              lang={lang}
              darkMode={darkMode}
              currentRoute={routeState.publicRoute}
              onToggleDarkMode={toggleDarkMode}
              onToggleLang={toggleLang}
              onNavigatePath={navigatePath}
              onNavigateAdmin={() => navigatePath('/admin')}
            />
          )}
        </PageTransition>
      </ErrorBoundary>
    </MotionConfig>
  );
}
