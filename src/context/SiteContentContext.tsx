import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  isAuthorizedAdminEmail,
  OperationType,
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
  signInWithGoogle: () => Promise<void>;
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
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const isAdmin = Boolean(
    user && user.emailVerified && isAuthorizedAdminEmail(user.email)
  );

  const signInWithGoogle = useCallback(async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      if (error instanceof Error && error.message.includes('permission')) {
        handleFirestoreError(error, OperationType.GET, 'admins');
      }
      throw error;
    }
  }, []);

  const signOutAdmin = useCallback(async () => {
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
        signInWithGoogle,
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
