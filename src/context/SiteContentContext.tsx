import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  GoogleAuthProvider,
  type User,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import {
  auth,
  db,
  getCachedGmailAccessToken,
  googleProvider,
  handleFirestoreError,
  isAuthorizedAdminEmail,
  OperationType,
  setCachedGmailAccessToken,
} from '../lib/firebase';
import {
  DEFAULT_FOUNDER_CONTENT,
  DEFAULT_HOME_CONTENT,
  DEFAULT_SITE_SETTINGS,
  type SiteContentFounder,
  type SiteContentHome,
  type SiteSettings,
} from '../data/siteContent';

interface SiteContentContextValue {
  homeContent: SiteContentHome;
  founderContent: SiteContentFounder;
  siteSettings: SiteSettings;
  contentLoading: boolean;
  refreshSiteContent: () => Promise<void>;
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  gmailAccessToken: string | null;
  signInWithGoogle: () => Promise<string | null>;
  clearGmailAccessToken: () => void;
  signOutAdmin: () => Promise<void>;
}

const SiteContentContext = createContext<SiteContentContextValue | undefined>(undefined);

export const SiteContentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [homeContent, setHomeContent] = useState<SiteContentHome>(DEFAULT_HOME_CONTENT);
  const [founderContent, setFounderContent] = useState<SiteContentFounder>(DEFAULT_FOUNDER_CONTENT);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [contentLoading, setContentLoading] = useState(true);

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [gmailAccessToken, setGmailAccessToken] = useState<string | null>(() =>
    getCachedGmailAccessToken()
  );

  const refreshSiteContent = useCallback(async () => {
    setContentLoading(true);
    try {
      const [homeSnap, founderSnap, settingsSnap] = await Promise.all([
        getDoc(doc(db, 'site_content', 'home')).catch((err) => {
          console.warn('Unable to fetch home content override:', err);
          return null;
        }),
        getDoc(doc(db, 'site_content', 'founder')).catch((err) => {
          console.warn('Unable to fetch founder content override:', err);
          return null;
        }),
        getDoc(doc(db, 'site_content', 'settings')).catch((err) => {
          console.warn('Unable to fetch site settings override:', err);
          return null;
        }),
      ]);

      if (homeSnap && homeSnap.exists()) {
        const data = homeSnap.data() as Partial<SiteContentHome>;
        setHomeContent({
          ...DEFAULT_HOME_CONTENT,
          ...data,
        });
      }
      if (founderSnap && founderSnap.exists()) {
        const data = founderSnap.data() as Partial<SiteContentFounder>;
        setFounderContent({
          ...DEFAULT_FOUNDER_CONTENT,
          ...data,
        });
      }
      if (settingsSnap && settingsSnap.exists()) {
        const data = settingsSnap.data() as Partial<SiteSettings>;
        setSiteSettings({
          ...DEFAULT_SITE_SETTINGS,
          ...data,
        });
      }
    } finally {
      setContentLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSiteContent();
  }, [refreshSiteContent]);

  useEffect(() => {
    let settled = false;
    const markAuthReady = (firebaseUser: User | null) => {
      settled = true;
      setUser(firebaseUser);
      if (!firebaseUser) {
        setCachedGmailAccessToken(null);
        setGmailAccessToken(null);
      }
      setAuthReady(true);
    };

    const authFallbackTimer = window.setTimeout(() => {
      if (!settled) {
        markAuthReady(auth.currentUser);
      }
    }, 2000);

    try {
      const pendingRedirect = window.sessionStorage.getItem('erozet_oauth_redirect_pending') === '1';
      if (pendingRedirect) {
        window.sessionStorage.removeItem('erozet_oauth_redirect_pending');
        getRedirectResult(auth)
          .then((result) => {
            if (result) {
              const credential = GoogleAuthProvider.credentialFromResult(result);
              const token = credential?.accessToken ?? null;
              if (token) {
                setCachedGmailAccessToken(token);
                setGmailAccessToken(token);
              }
            }
          })
          .catch((err) => {
            console.warn('Redirect sign-in check:', err);
          });
      }
    } catch {
      // sessionStorage unavailable
    }

    const unsubscribe = onAuthStateChanged(
      auth,
      (firebaseUser) => {
        window.clearTimeout(authFallbackTimer);
        markAuthReady(firebaseUser);
      },
      () => {
        window.clearTimeout(authFallbackTimer);
        markAuthReady(auth.currentUser);
      }
    );

    return () => {
      window.clearTimeout(authFallbackTimer);
      unsubscribe();
    };
  }, []);

  const isAdmin = Boolean(
    user && user.emailVerified && isAuthorizedAdminEmail(user.email)
  );

  const clearGmailAccessToken = useCallback(() => {
    setCachedGmailAccessToken(null);
    setGmailAccessToken(null);
  }, []);

  const signInWithGoogle = useCallback(async (): Promise<string | null> => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      const token = credential?.accessToken ?? null;
      setCachedGmailAccessToken(token);
      setGmailAccessToken(token);
      return token;
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: string }).code)
          : '';
      const isTopLevelWindow = typeof window !== 'undefined' && window.self === window.top;
      if (isTopLevelWindow && code.includes('popup-blocked')) {
        try {
          window.sessionStorage.setItem('erozet_oauth_redirect_pending', '1');
        } catch {
          // ignore
        }
        await signInWithRedirect(auth, googleProvider);
        return null;
      }
      if (error instanceof Error && error.message.includes('permission')) {
        handleFirestoreError(error, OperationType.GET, 'admins');
      }
      throw error;
    }
  }, []);

  const signOutAdmin = useCallback(async () => {
    setCachedGmailAccessToken(null);
    setGmailAccessToken(null);
    await signOut(auth);
  }, []);

  return (
    <SiteContentContext.Provider
      value={{
        homeContent,
        founderContent,
        siteSettings,
        contentLoading,
        refreshSiteContent,
        authReady,
        user,
        isAdmin,
        gmailAccessToken,
        signInWithGoogle,
        clearGmailAccessToken,
        signOutAdmin,
      }}
    >
      {children}
    </SiteContentContext.Provider>
  );
};

export function useSiteContent() {
  const ctx = useContext(SiteContentContext);
  if (!ctx) {
    throw new Error('useSiteContent must be used inside SiteContentProvider');
  }
  return ctx;
}
