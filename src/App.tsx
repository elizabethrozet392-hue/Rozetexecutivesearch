/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SiteContentProvider } from './context/SiteContentContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { BackToTop } from './components/BackToTop';
import { BrandedLoader } from './components/BrandedLoader';
import { EASE_EXECUTIVE } from './components/MotionPrimitives';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ExpertisePage } from './pages/ExpertisePage';
import { ApproachPage } from './pages/ApproachPage';
import { OrganizationsPage } from './pages/OrganizationsPage';
import { CandidatesPage } from './pages/CandidatesPage';
import { ContactPage } from './pages/ContactPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { NotFoundPage } from './pages/NotFoundPage';

interface RouteLocation {
  pathname: string;
  search: string;
  hash: string;
}

function normalizePathname(rawPath: string): string {
  const cleaned = rawPath.replace(/\/+$/, '').toLowerCase() || '/';
  if (
    cleaned === '/admin' ||
    cleaned.startsWith('/admin/') ||
    cleaned === '/admin-dashboard' ||
    cleaned === '/administrator'
  ) {
    return '/admin';
  }
  return cleaned;
}

function getCurrentLocation(): RouteLocation {
  const rawHash = window.location.hash;
  const hashLower = rawHash.toLowerCase();
  const isAdminHash = hashLower === '#/admin' || hashLower === '#admin';
  return {
    pathname: isAdminHash ? '/admin' : normalizePathname(window.location.pathname),
    search: window.location.search,
    hash: isAdminHash ? '' : rawHash,
  };
}

const PAGE_TITLES: Record<string, string> = {
  '/': 'ERozet Executive Search | Independent Executive Search & Talent Advisory',
  '/about': 'About Elizabeth Rozet | ERozet Executive Search',
  '/expertise': 'Areas of Expertise | ERozet Executive Search',
  '/approach': 'Our Approach | ERozet Executive Search',
  '/organizations': 'For Organizations | ERozet Executive Search',
  '/candidates': 'For Candidates | ERozet Executive Search',
  '/contact': 'Contact | ERozet Executive Search',
  '/privacy': 'Privacy Policy | ERozet Executive Search',
  '/admin': 'Private Administration | ERozet Executive Search',
};

function AppRouter() {
  const [location, setLocation] = useState<RouteLocation>(getCurrentLocation);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const onPopState = () => {
      setLocation(getCurrentLocation());
    };
    window.addEventListener('popstate', onPopState);
    window.addEventListener('hashchange', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('hashchange', onPopState);
    };
  }, []);

  useEffect(() => {
    document.title =
      PAGE_TITLES[location.pathname] || 'Page Not Found | ERozet Executive Search';
  }, [location.pathname]);

  const navigate = useCallback((target: string) => {
    const url = new URL(target, window.location.origin);
    const nextPath = normalizePathname(url.pathname);
    window.history.pushState({}, '', `${nextPath}${url.search}${url.hash}`);
    setLocation({
      pathname: nextPath,
      search: url.search,
      hash: url.hash,
    });
    if (!url.hash) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const isAdminRoute = location.pathname === '/admin';

  const renderPage = () => {
    const params = new URLSearchParams(location.search);
    switch (location.pathname) {
      case '/':
        return <HomePage onNavigate={navigate} />;
      case '/about':
        return <AboutPage onNavigate={navigate} />;
      case '/expertise':
        return <ExpertisePage onNavigate={navigate} hash={location.hash} />;
      case '/approach':
        return <ApproachPage onNavigate={navigate} />;
      case '/organizations':
        return <OrganizationsPage onNavigate={navigate} />;
      case '/candidates':
        return <CandidatesPage onNavigate={navigate} />;
      case '/contact':
        return (
          <ContactPage
            onNavigate={navigate}
            initialCategory={params.get('category') || undefined}
          />
        );
      case '/privacy':
        return <PrivacyPage onNavigate={navigate} />;
      case '/admin':
        return <AdminDashboardPage onNavigate={navigate} />;
      default:
        return <NotFoundPage onNavigate={navigate} />;
    }
  };

  if (isAdminRoute) {
    return <AdminDashboardPage onNavigate={navigate} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#20242B]">
      <BrandedLoader />
      <Navbar currentPath={location.pathname} onNavigate={navigate} />
      <main className="flex-1">
        {shouldReduceMotion ? (
          renderPage()
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.22, ease: EASE_EXECUTIVE }}
            >
              {renderPage()}
            </motion.div>
          </AnimatePresence>
        )}
      </main>
      <Footer onNavigate={navigate} />
      <BackToTop />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <SiteContentProvider>
        <AppRouter />
      </SiteContentProvider>
    </ErrorBoundary>
  );
}
